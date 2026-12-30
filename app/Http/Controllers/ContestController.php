<?php

namespace App\Http\Controllers;

use App\Models\Contest;
use App\Models\ContestClarification;
use App\Models\ContestProblem;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Services\Contest\ScoreboardService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ContestController extends Controller
{
    public function index(): Response
    {
        $now = now();

        $contests = Contest::query()
            ->where('is_public', true)
            ->withCount('participants')
            ->orderByDesc('start_at')
            ->get()
            ->map(function (Contest $contest) use ($now): array {
                $status = $now->lt($contest->start_at)
                    ? 'upcoming'
                    : ($now->lte($contest->end_at) ? 'running' : 'ended');

                return [
                    'id' => $contest->id,
                    'slug' => $contest->slug,
                    'title' => $contest->title,
                    'type' => $contest->type->value,
                    'status' => $status,
                    'start_at' => $contest->start_at->toIso8601String(),
                    'end_at' => $contest->end_at->toIso8601String(),
                    'participants_count' => $contest->participants_count,
                ];
            });

        return Inertia::render('Contests/Index', [
            'contests' => $contests,
        ]);
    }

    public function show(Request $request, Contest $contest): Response
    {
        $user = $request->user();

        if (! $contest->is_public && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }

        $now = now();
        $hasStarted = $now->gte($contest->start_at);
        $status = $now->lt($contest->start_at)
            ? 'upcoming'
            : ($now->lte($contest->end_at) ? 'running' : 'ended');

        $participant = $user
            ? $contest->participants()->where('user_id', $user->id)->first()
            : null;
        $isRegistered = $participant !== null;
        $durationSeconds = max(0, $contest->start_at->diffInSeconds($contest->end_at));
        $virtualEndsAt = $participant?->virtual_started_at?->copy()->addSeconds($durationSeconds);

        $canSeeProblems = $hasStarted || ($user !== null && $user->isSetterOrAdmin());

        $problems = $canSeeProblems
            ? $contest->problems()->with('problem:id,slug,title,time_limit_ms,memory_limit_kb,scoring_type')->get()->map(fn (ContestProblem $cp): array => [
                'id' => $cp->problem_id,
                'label' => $cp->label,
                'title' => $cp->problem?->title ?? '',
                'slug' => $cp->problem?->slug ?? '',
                'time_limit_ms' => $cp->problem?->time_limit_ms ?? 1000,
                'memory_limit_kb' => $cp->problem?->memory_limit_kb ?? 262144,
            ])
            : [];

        $clarifications = $contest->clarifications()
            ->with(['user:id,username', 'problem:id,title'])
            ->when(! $user || ! $user->isSetterOrAdmin(), function ($query) use ($user): void {
                $query->where(function ($q) use ($user): void {
                    $q->where('is_public', true);
                    if ($user) {
                        $q->orWhere('user_id', $user->id);
                    }
                });
            })
            ->latest()
            ->get()
            ->map(fn (ContestClarification $clar): array => [
                'id' => $clar->id,
                'problem_title' => $clar->problem?->title,
                'username' => $clar->user->username,
                'question' => $clar->question,
                'answer' => $clar->answer,
                'is_public' => $clar->is_public,
                'created_at' => $clar->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Contests/Show', [
            'contest' => [
                'id' => $contest->id,
                'slug' => $contest->slug,
                'title' => $contest->title,
                'description_md' => $contest->description_md ?? '',
                'type' => $contest->type->value,
                'status' => $status,
                'start_at' => $contest->start_at->toIso8601String(),
                'end_at' => $contest->end_at->toIso8601String(),
                'freeze_at' => $contest->freeze_at?->toIso8601String(),
                'is_registered' => $isRegistered,
                'can_see_problems' => $canSeeProblems,
                'virtual_ends_at' => $virtualEndsAt?->toIso8601String(),
            ],
            'problems' => $problems,
            'clarifications' => $clarifications,
        ]);
    }

    public function register(Request $request, Contest $contest): RedirectResponse
    {
        if (! $contest->is_public) {
            abort(404);
        }

        $contest->participants()->firstOrCreate(
            ['user_id' => $request->user()->id],
            ['registered_at' => now()],
        );

        return back()->with('success', 'Anda berhasil terdaftar di kontes ini.');
    }

    public function startVirtual(Request $request, Contest $contest): RedirectResponse
    {
        if (! $contest->is_public || now()->lte($contest->end_at)) {
            abort(403, 'Virtual contest hanya tersedia setelah kontes selesai.');
        }

        $participant = $contest->participants()->firstOrCreate(
            ['user_id' => $request->user()->id],
            ['registered_at' => now()],
        );

        if ($participant->virtual_started_at === null) {
            $participant->update(['virtual_started_at' => now()]);
        }

        return back()->with('success', 'Sesi Virtual Contest dimulai!');
    }

    public function showProblem(Request $request, Contest $contest, string $label): Response
    {
        $user = $request->user();
        $isStaff = $user !== null && $user->isSetterOrAdmin();

        if (! $contest->is_public && ! $isStaff) {
            abort(404);
        }

        if (now()->lt($contest->start_at) && ! $isStaff) {
            abort(403, 'Kontes belum dimulai.');
        }

        $contestProblem = $contest->problems()
            ->where('label', strtoupper($label))
            ->with('problem')
            ->firstOrFail();

        $problem = $contestProblem->problem;
        $disk = Storage::disk('local');

        $samples = $problem->testCases()
            ->where('is_sample', true)
            ->get()
            ->map(fn (ProblemTestCase $tc): array => [
                'id' => $tc->id,
                'input' => $disk->exists($tc->input_path) ? (string) $disk->get($tc->input_path) : '',
                'output' => $disk->exists($tc->output_path) ? (string) $disk->get($tc->output_path) : '',
            ]);

        $recentSubmissions = $user
            ? Submission::query()
                ->where('user_id', $user->id)
                ->where('problem_id', $problem->id)
                ->where('contest_id', $contest->id)
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (Submission $sub): array => [
                    'id' => $sub->id,
                    'verdict' => $sub->verdict->value,
                    'verdict_label' => $sub->verdict->label(),
                    'score' => $sub->score,
                    'created_at' => $sub->created_at?->toIso8601String(),
                ])
            : [];

        $languages = collect(config('grader.languages', []))
            ->map(fn (array $lang, string $code): array => [
                'code' => $code,
                'name' => $lang['name'],
            ])
            ->values();

        return Inertia::render('Problems/Show', [
            'problem' => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => "{$contestProblem->label}. {$problem->title}",
                'statement_md' => $problem->statement_md,
                'time_limit_ms' => $problem->time_limit_ms,
                'memory_limit_kb' => $problem->memory_limit_kb,
                'scoring_type' => $problem->scoring_type->value,
                'samples' => $samples,
            ],
            'languages' => $languages,
            'recentSubmissions' => $recentSubmissions,
            'contestContext' => [
                'id' => $contest->id,
                'slug' => $contest->slug,
                'title' => $contest->title,
            ],
        ]);
    }

    public function scoreboard(Request $request, Contest $contest, ScoreboardService $scoreboardService): Response
    {
        $user = $request->user();

        if (! $contest->is_public && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }

        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';
        $includeFrozen = $user !== null && $user->isSetterOrAdmin() && $request->boolean('unfrozen');

        $scoreboard = $scoreboardService->build($contest, $region, $includeFrozen);

        return Inertia::render('Contests/Scoreboard', [
            'contest' => [
                'id' => $contest->id,
                'slug' => $contest->slug,
                'title' => $contest->title,
                'type' => $contest->type->value,
                'start_at' => $contest->start_at->toIso8601String(),
                'end_at' => $contest->end_at->toIso8601String(),
            ],
            'region' => $region,
            'scoreboard' => $scoreboard,
        ]);
    }

    public function storeClarification(Request $request, Contest $contest): RedirectResponse
    {
        $validated = $request->validate([
            'problem_id' => ['nullable', 'integer', 'exists:problems,id'],
            'question' => ['required', 'string', 'max:2000'],
        ]);

        $contest->clarifications()->create([
            'problem_id' => $validated['problem_id'] ?? null,
            'user_id' => $request->user()->id,
            'question' => $validated['question'],
            'is_public' => false,
        ]);

        return back()->with('success', 'Pertanyaan klarifikasi telah dikirim ke juri.');
    }

    public function answerClarification(Request $request, Contest $contest, ContestClarification $clarification): RedirectResponse
    {
        if ($clarification->contest_id !== $contest->id) {
            abort(404);
        }

        $validated = $request->validate([
            'answer' => ['required', 'string', 'max:2000'],
            'is_public' => ['boolean'],
        ]);

        $clarification->update([
            'answer' => $validated['answer'],
            'is_public' => (bool) ($validated['is_public'] ?? false),
            'answered_at' => now(),
        ]);

        return back()->with('success', 'Klarifikasi berhasil dijawab.');
    }
}

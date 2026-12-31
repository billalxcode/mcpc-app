<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\ContestClarification;
use App\Models\ContestParticipant;
use App\Models\ContestProblem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Contest\ScoreboardService;
use App\Services\Problem\ProblemViewService;
use App\Services\Submission\SubmissionAnalyticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class ContestController extends Controller
{
    public function __construct(
        private ProblemViewService $problemView,
        private SubmissionAnalyticsService $submissionAnalytics,
    ) {}

    public function index(): Response
    {
        $contests = Contest::query()
            ->where('is_public', true)
            ->withCount(['participants', 'problems'])
            ->with(['participants.user:id,name'])
            ->orderByDesc('start_at')
            ->get()
            ->map(fn (Contest $contest): array => $this->mapContestSummary($contest));

        return Inertia::render('Contests/Index', [
            'contests' => $contests,
            'summary' => [
                'running' => $contests->where('status', 'running')->count(),
                'upcoming' => $contests->where('status', 'upcoming')->count(),
                'ended' => $contests->where('status', 'ended')->count(),
                'totalParticipants' => $contests->sum('participants_count'),
            ],
        ]);
    }

    public function show(Request $request, Contest $contest): Response
    {
        $user = $request->user();
        if (! $contest->is_public && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }

        $canSeeProblems = now()->gte($contest->start_at) || ($user !== null && $user->isSetterOrAdmin());
        $participant = $user ? $contest->participants()->where('user_id', $user->id)->first() : null;
        $subQuery = Submission::query()->where('contest_id', $contest->id);

        return Inertia::render('Contests/Show', [
            'contest' => $this->mapContestDetail($contest, $participant, $canSeeProblems),
            'problems' => $canSeeProblems ? $this->loadContestProblems($contest) : [],
            'clarifications' => $this->loadClarifications($contest, $user),
            'analytics' => [
                'participantsCount' => $contest->participants()->count(),
                'verdictStatus' => $this->submissionAnalytics->buildVerdictStatus($subQuery),
            ],
        ]);
    }

    public function register(Request $request, Contest $contest): RedirectResponse
    {
        if (! $contest->is_public) {
            abort(404);
        }
        $contest->participants()->firstOrCreate(['user_id' => $request->user()->id], ['registered_at' => now()]);

        return back()->with('success', 'Anda berhasil terdaftar di kontes ini.');
    }

    public function startVirtual(Request $request, Contest $contest): RedirectResponse
    {
        if (! $contest->is_public || now()->lte($contest->end_at)) {
            abort(403, 'Virtual contest hanya tersedia setelah kontes selesai.');
        }

        $participant = $contest->participants()->firstOrCreate(['user_id' => $request->user()->id], ['registered_at' => now()]);
        if ($participant->virtual_started_at === null) {
            $participant->update(['virtual_started_at' => now()]);
        }

        return back()->with('success', 'Sesi Virtual Contest dimulai!');
    }

    public function showProblem(Request $request, Contest $contest, string $label): Response
    {
        $user = $request->user();
        $this->assertCanViewContestProblem($contest, $user);

        $cp = $contest->problems()->where('label', strtoupper($label))->with('problem')->firstOrFail();

        return Inertia::render('Problems/Show', [
            'problem' => $this->mapContestProblem($cp),
            'languages' => $this->problemView->availableLanguages(),
            'recentSubmissions' => $this->problemView->recentSubmissions($user, $cp->problem, $contest->id),
            'contestContext' => ['id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title],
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

        return Inertia::render('Contests/Scoreboard', [
            'contest' => ['id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title, 'type' => $contest->type->value, 'start_at' => $contest->start_at->toIso8601String(), 'end_at' => $contest->end_at->toIso8601String()],
            'region' => $region,
            'scoreboard' => $scoreboardService->build($contest, $region, $includeFrozen),
        ]);
    }

    public function storeClarification(Request $request, Contest $contest): RedirectResponse
    {
        $validated = $request->validate(['problem_id' => ['nullable', 'integer', 'exists:problems,id'], 'question' => ['required', 'string', 'max:2000']]);
        $contest->clarifications()->create(['problem_id' => $validated['problem_id'] ?? null, 'user_id' => $request->user()->id, 'question' => $validated['question'], 'is_public' => false]);

        return back()->with('success', 'Pertanyaan klarifikasi telah dikirim ke juri.');
    }

    public function answerClarification(Request $request, Contest $contest, ContestClarification $clarification): RedirectResponse
    {
        if ($clarification->contest_id !== $contest->id) {
            abort(404);
        }
        $validated = $request->validate(['answer' => ['required', 'string', 'max:2000'], 'is_public' => ['boolean']]);
        $clarification->update(['answer' => $validated['answer'], 'is_public' => (bool) ($validated['is_public'] ?? false), 'answered_at' => now()]);

        return back()->with('success', 'Klarifikasi berhasil dijawab.');
    }

    private function assertCanViewContestProblem(Contest $contest, ?User $user): void
    {
        $isStaff = $user !== null && $user->isSetterOrAdmin();
        if (! $contest->is_public && ! $isStaff) {
            abort(404);
        }
        if (now()->lt($contest->start_at) && ! $isStaff) {
            abort(403, 'Kontes belum dimulai.');
        }
    }

    private function resolveStatus(Contest $contest): string
    {
        $now = now();
        if ($now->lt($contest->start_at)) {
            return 'upcoming';
        }

        return $now->lte($contest->end_at) ? 'running' : 'ended';
    }

    /**
     * @return array<string, mixed>
     */
    private function mapContestSummary(Contest $contest): array
    {
        $avatars = $contest->participants
            ->take(3)
            ->map(fn (ContestParticipant $cp): ?string => $cp->user?->name)
            ->filter()
            ->values()
            ->all();

        return [
            'id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title,
            'type' => $contest->type->value, 'status' => $this->resolveStatus($contest),
            'start_at' => $contest->start_at->toIso8601String(), 'end_at' => $contest->end_at->toIso8601String(),
            'participants_count' => $contest->participants_count,
            'problems_count' => (int) ($contest->problems_count ?? 0),
            'participant_avatars' => $avatars,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapContestDetail(Contest $contest, ?ContestParticipant $participant, bool $canSeeProblems): array
    {
        $duration = max(0, $contest->start_at->diffInSeconds($contest->end_at));
        $virtualEndsAt = $participant?->virtual_started_at?->copy()->addSeconds($duration);

        return [
            'id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title,
            'description_md' => $contest->description_md ?? '', 'type' => $contest->type->value,
            'status' => $this->resolveStatus($contest), 'start_at' => $contest->start_at->toIso8601String(),
            'end_at' => $contest->end_at->toIso8601String(), 'freeze_at' => $contest->freeze_at?->toIso8601String(),
            'is_registered' => $participant !== null, 'can_see_problems' => $canSeeProblems,
            'virtual_ends_at' => $virtualEndsAt?->toIso8601String(),
        ];
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function loadContestProblems(Contest $contest): Collection
    {
        $acceptedByProblem = Submission::query()
            ->where('contest_id', $contest->id)
            ->where('verdict', Verdict::Accepted)
            ->get(['problem_id', 'user_id'])
            ->groupBy('problem_id')
            ->map(fn (Collection $rows): int => $rows->pluck('user_id')->unique()->count());

        return $contest->problems()->with('problem:id,slug,title,time_limit_ms,memory_limit_kb,scoring_type')->get()
            ->map(fn (ContestProblem $cp): array => [
                'id' => $cp->problem_id, 'label' => $cp->label, 'title' => $cp->problem?->title ?? '',
                'slug' => $cp->problem?->slug ?? '', 'time_limit_ms' => $cp->problem?->time_limit_ms ?? 1000,
                'memory_limit_kb' => $cp->problem?->memory_limit_kb ?? 262144,
                'solved_count' => (int) $acceptedByProblem->get($cp->problem_id, 0),
            ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function loadClarifications(Contest $contest, ?User $user): Collection
    {
        return $contest->clarifications()
            ->with(['user:id,username', 'problem:id,title'])
            ->when(! $user || ! $user->isSetterOrAdmin(), fn ($q) => $q->where(fn ($sub) => $sub->where('is_public', true)->when($user, fn ($u) => $u->orWhere('user_id', $user->id))))
            ->latest()
            ->get()
            ->map(fn (ContestClarification $c): array => [
                'id' => $c->id, 'problem_title' => $c->problem?->title, 'username' => $c->user->username,
                'question' => $c->question, 'answer' => $c->answer, 'is_public' => $c->is_public,
                'created_at' => $c->created_at?->toIso8601String(),
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapContestProblem(ContestProblem $cp): array
    {
        $problem = $cp->problem;

        return [
            'id' => $problem->id, 'slug' => $problem->slug, 'title' => "{$cp->label}. {$problem->title}",
            'statement_md' => $problem->statement_md, 'time_limit_ms' => $problem->time_limit_ms,
            'memory_limit_kb' => $problem->memory_limit_kb, 'scoring_type' => $problem->scoring_type->value,
            'samples' => $this->problemView->readSamples($problem),
        ];
    }
}

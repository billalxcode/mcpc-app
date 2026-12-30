<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Contest;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\SubmissionResult;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SubmissionController extends Controller
{
    public function index(Request $request): Response
    {
        $username = $request->string('username')->trim()->value();
        $verdict = $request->string('verdict')->trim()->value();

        $submissions = Submission::query()
            ->with(['user:id,username,is_majalengka_verified', 'problem:id,slug,title'])
            ->when($username !== '', function ($query) use ($username): void {
                $query->whereHas('user', fn ($q) => $q->where('username', 'like', "%{$username}%"));
            })
            ->when(Verdict::tryFrom($verdict) !== null, function ($query) use ($verdict): void {
                $query->where('verdict', $verdict);
            })
            ->latest()
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Submission $submission): array => [
                'id' => $submission->id,
                'username' => $submission->user->username,
                'is_majalengka_verified' => $submission->user->is_majalengka_verified,
                'problem_slug' => $submission->problem->slug,
                'problem_title' => $submission->problem->title,
                'language_code' => $submission->language_code,
                'verdict' => $submission->verdict->value,
                'verdict_label' => $submission->verdict->label(),
                'score' => $submission->score,
                'max_time_ms' => $submission->max_time_ms,
                'max_memory_kb' => $submission->max_memory_kb,
                'created_at' => $submission->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Submissions/Index', [
            'submissions' => $submissions,
            'filters' => [
                'username' => $username,
                'verdict' => $verdict,
            ],
        ]);
    }

    public function store(Request $request, Problem $problem): RedirectResponse
    {
        $user = $request->user();

        if (! $problem->is_public && ! $user->isSetterOrAdmin()) {
            abort(404);
        }

        $languageCodes = array_keys((array) config('grader.languages', []));

        $validated = $request->validate([
            'language_code' => ['required', 'string', Rule::in($languageCodes)],
            'source_code' => ['required_without:source_file', 'nullable', 'string', 'max:65536'],
            'source_file' => ['nullable', 'file', 'max:256'],
            'contest_id' => ['nullable', 'integer', 'exists:contests,id'],
        ]);

        $contestId = $validated['contest_id'] ?? null;

        if ($contestId !== null) {
            $contest = Contest::findOrFail($contestId);

            if (! $user->isSetterOrAdmin()) {
                $participant = $contest->participants()->where('user_id', $user->id)->first();
                if (! $participant) {
                    return back()->withErrors([
                        'source_code' => 'Anda harus terdaftar di kontes untuk mengirim solusi.',
                    ]);
                }

                $inOfficialWindow = now()->gte($contest->start_at) && now()->lte($contest->end_at);
                $durationSeconds = max(0, $contest->start_at->diffInSeconds($contest->end_at));
                $inVirtualWindow = $participant->virtual_started_at !== null
                    && now()->gte($participant->virtual_started_at)
                    && now()->lte($participant->virtual_started_at->copy()->addSeconds($durationSeconds));

                if (! $inOfficialWindow && ! $inVirtualWindow) {
                    return back()->withErrors([
                        'source_code' => 'Kontes tidak sedang berlangsung.',
                    ]);
                }
            }

            $belongsToContest = $contest->problems()->where('problem_id', $problem->id)->exists();
            if (! $belongsToContest) {
                abort(404);
            }
        }

        $sourceCode = (string) ($validated['source_code'] ?? '');

        if ($request->hasFile('source_file')) {
            $sourceCode = (string) file_get_contents($request->file('source_file')->getRealPath());
        }

        $submission = Submission::create([
            'user_id' => $user->id,
            'problem_id' => $problem->id,
            'contest_id' => $contestId,
            'language_code' => $validated['language_code'],
            'source_code' => $sourceCode,
            'verdict' => Verdict::Pending,
            'score' => 0,
        ]);

        JudgeSubmissionJob::dispatch($submission);

        return redirect()
            ->route('submissions.show', $submission)
            ->with('success', 'Solusi dikirim ke antrean grader.');
    }

    public function show(Request $request, Submission $submission): Response
    {
        $submission->load([
            'user:id,username,is_majalengka_verified',
            'problem:id,slug,title,scoring_type',
            'results.testCase.subtask:id,name',
        ]);

        $user = $request->user();
        $canViewSource = $user !== null && ($user->id === $submission->user_id || $user->isSetterOrAdmin());

        return Inertia::render('Submissions/Show', [
            'submission' => [
                'id' => $submission->id,
                'user_id' => $submission->user_id,
                'username' => $submission->user->username,
                'is_majalengka_verified' => $submission->user->is_majalengka_verified,
                'problem_slug' => $submission->problem->slug,
                'problem_title' => $submission->problem->title,
                'scoring_type' => $submission->problem->scoring_type->value,
                'language_code' => $submission->language_code,
                'verdict' => $submission->verdict->value,
                'verdict_label' => $submission->verdict->label(),
                'score' => $submission->score,
                'max_time_ms' => $submission->max_time_ms,
                'max_memory_kb' => $submission->max_memory_kb,
                'compile_time_ms' => $submission->compile_time_ms,
                'total_eval_time_ms' => $submission->total_eval_time_ms,
                'queue_wait_ms' => $submission->queue_wait_ms,
                'compile_output' => $canViewSource ? $submission->compile_output : null,
                'source_code' => $canViewSource ? $submission->source_code : null,
                'can_view_source' => $canViewSource,
                'judged_at' => $submission->judged_at?->toIso8601String(),
                'created_at' => $submission->created_at?->toIso8601String(),
                'results' => $submission->results->values()->map(fn (SubmissionResult $result, int $index): array => [
                    'id' => $result->id,
                    'order' => $index + 1,
                    'subtask_name' => $result->testCase?->subtask?->name,
                    'verdict' => $result->verdict->value,
                    'verdict_label' => $result->verdict->label(),
                    'time_ms' => $result->time_ms,
                    'cpu_time_ms' => $result->cpu_time_ms,
                    'wall_time_ms' => $result->wall_time_ms,
                    'memory_kb' => $result->memory_kb,
                ]),
            ],
        ]);
    }

    public function rejudge(Submission $submission): RedirectResponse
    {
        $submission->update([
            'verdict' => Verdict::Pending,
            'score' => 0,
            'compile_output' => null,
        ]);

        JudgeSubmissionJob::dispatch($submission);

        return back()->with('success', "Submission #{$submission->id} dimasukkan ke antrean rejudge.");
    }
}

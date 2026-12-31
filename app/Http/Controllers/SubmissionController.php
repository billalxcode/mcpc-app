<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\SubmissionResult;
use App\Services\Submission\SubmissionAnalyticsService;
use App\Services\Submission\SubmissionCreationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SubmissionController extends Controller
{
    public function __construct(
        private SubmissionCreationService $creationService,
        private SubmissionAnalyticsService $analyticsService,
    ) {}

    public function index(Request $request): Response
    {
        $filters = [
            'username' => $request->string('username')->trim()->value(),
            'verdict' => $request->string('verdict')->trim()->value(),
        ];

        $submissions = Submission::query()
            ->with(['user:id,name,username,avatar_path,is_majalengka_verified', 'problem:id,slug,title', 'contest:id,slug,title'])
            ->when($filters['username'] !== '', fn ($q) => $q->whereHas('user', fn ($u) => $u->where('username', 'like', "%{$filters['username']}%")))
            ->when(Verdict::tryFrom($filters['verdict']) !== null, fn ($q) => $q->where('verdict', $filters['verdict']))
            ->latest()
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Submission $sub): array => $this->mapListRow($sub));

        $baseQuery = Submission::query();

        return Inertia::render('Submissions/Index', [
            'submissions' => $submissions,
            'filters' => $filters,
            'analytics' => [
                'verdictStatus' => $this->analyticsService->buildVerdictStatus($baseQuery),
                'activityTrend' => $this->analyticsService->buildActivityTrend($baseQuery),
                'performance' => $this->analyticsService->buildPerformanceStats($baseQuery),
            ],
        ]);
    }

    public function store(Request $request, Problem $problem): RedirectResponse
    {
        $user = $request->user();
        if (! $problem->is_public && ! $user->isSetterOrAdmin()) {
            abort(404);
        }

        $validated = $this->validateSubmission($request);
        $sourceCode = $this->resolveSourceCode($request, $validated);
        $submission = $this->creationService->createAndDispatch($user, $problem, $validated['language_code'], $sourceCode, $validated['contest_id'] ?? null);

        return redirect()->route('submissions.show', $submission)->with('success', 'Solusi dikirim ke antrean grader.');
    }

    public function show(Request $request, Submission $submission): Response
    {
        $submission->load(['user:id,username,is_majalengka_verified', 'problem:id,slug,title,scoring_type', 'results.testCase.subtask:id,name']);
        $user = $request->user();
        $canViewSource = $user !== null && ($user->id === $submission->user_id || $user->isSetterOrAdmin());

        return Inertia::render('Submissions/Show', ['submission' => $this->mapDetail($submission, $canViewSource)]);
    }

    public function rejudge(Submission $submission): RedirectResponse
    {
        $submission->update(['verdict' => Verdict::Pending, 'score' => 0, 'compile_output' => null]);
        JudgeSubmissionJob::dispatch($submission);

        return back()->with('success', "Submission #{$submission->id} dimasukkan ke antrean rejudge.");
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSubmission(Request $request): array
    {
        return $request->validate([
            'language_code' => ['required', 'string', Rule::in(array_keys((array) config('grader.languages', [])))],
            'source_code' => ['required_without:source_file', 'nullable', 'string', 'max:65536'],
            'source_file' => ['nullable', 'file', 'max:256'],
            'contest_id' => ['nullable', 'integer', 'exists:contests,id'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveSourceCode(Request $request, array $validated): string
    {
        if ($request->hasFile('source_file')) {
            return (string) file_get_contents($request->file('source_file')->getRealPath());
        }

        return (string) ($validated['source_code'] ?? '');
    }

    /**
     * @return array<string, mixed>
     */
    private function mapListRow(Submission $sub): array
    {
        return [
            'id' => $sub->id,
            'user_name' => $sub->user->name,
            'user_avatar_url' => $sub->user->avatarUrl(),
            'username' => $sub->user->username,
            'is_majalengka_verified' => $sub->user->is_majalengka_verified,
            'problem_slug' => $sub->problem->slug,
            'problem_title' => $sub->problem->title,
            'contest_slug' => $sub->contest?->slug,
            'contest_title' => $sub->contest?->title,
            'language_code' => $sub->language_code,
            'verdict' => $sub->verdict->value,
            'verdict_label' => $sub->verdict->label(),
            'score' => $sub->score,
            'max_time_ms' => $sub->max_time_ms,
            'max_memory_kb' => $sub->max_memory_kb,
            'compile_time_ms' => $sub->compile_time_ms,
            'total_eval_time_ms' => $sub->total_eval_time_ms,
            'created_at' => $sub->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapDetail(Submission $sub, bool $canViewSource): array
    {
        return [
            'id' => $sub->id, 'user_id' => $sub->user_id, 'username' => $sub->user->username,
            'is_majalengka_verified' => $sub->user->is_majalengka_verified, 'problem_slug' => $sub->problem->slug,
            'problem_title' => $sub->problem->title, 'scoring_type' => $sub->problem->scoring_type->value,
            'language_code' => $sub->language_code, 'verdict' => $sub->verdict->value, 'verdict_label' => $sub->verdict->label(),
            'score' => $sub->score, 'max_time_ms' => $sub->max_time_ms, 'max_memory_kb' => $sub->max_memory_kb,
            'compile_time_ms' => $sub->compile_time_ms, 'total_eval_time_ms' => $sub->total_eval_time_ms,
            'queue_wait_ms' => $sub->queue_wait_ms, 'compile_output' => $canViewSource ? $sub->compile_output : null,
            'source_code' => $canViewSource ? $sub->source_code : null, 'can_view_source' => $canViewSource,
            'judged_at' => $sub->judged_at?->toIso8601String(), 'created_at' => $sub->created_at?->toIso8601String(),
            'results' => $sub->results->values()->map(fn (SubmissionResult $res, int $idx): array => $this->mapResultRow($res, $idx)),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapResultRow(SubmissionResult $result, int $index): array
    {
        return [
            'id' => $result->id, 'order' => $index + 1, 'subtask_name' => $result->testCase?->subtask?->name,
            'verdict' => $result->verdict->value, 'verdict_label' => $result->verdict->label(),
            'time_ms' => $result->time_ms, 'cpu_time_ms' => $result->cpu_time_ms,
            'wall_time_ms' => $result->wall_time_ms, 'memory_kb' => $result->memory_kb,
        ];
    }
}

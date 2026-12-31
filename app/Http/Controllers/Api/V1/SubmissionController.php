<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Verdict;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SubmissionResource;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\SubmissionResult;
use App\Services\Submission\SubmissionCreationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class SubmissionController extends Controller
{
    public function __construct(private SubmissionCreationService $creationService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $username = $request->string('username')->trim()->value();
        $verdict = $request->string('verdict')->trim()->value();

        $submissions = Submission::query()
            ->with(['user:id,name,username,avatar_path,is_majalengka_verified', 'problem:id,slug,title'])
            ->when($username !== '', fn ($q) => $q->whereHas('user', fn ($u) => $u->where('username', 'like', "%{$username}%")))
            ->when(Verdict::tryFrom($verdict) !== null, fn ($q) => $q->where('verdict', $verdict))
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return SubmissionResource::collection($submissions);
    }

    public function store(Request $request, Problem $problem): JsonResponse
    {
        $user = $request->user();
        if (! $problem->is_public && ! $user->isSetterOrAdmin()) {
            abort(404);
        }

        $validated = $this->validateSubmit($request);
        $submission = $this->creationService->createAndDispatch($user, $problem, $validated['language_code'], $validated['source_code'], $validated['contest_id'] ?? null);
        $submission->load(['user:id,name,username,avatar_path', 'problem:id,slug,title']);

        return (new SubmissionResource($submission))->response()->setStatusCode(201);
    }

    public function show(Request $request, Submission $submission): JsonResponse
    {
        $submission->load(['user:id,name,username,avatar_path', 'problem:id,slug,title', 'results.testCase.subtask:id,name']);
        $user = $request->user('sanctum');
        $canViewSource = $user !== null && ($user->id === $submission->user_id || $user->isSetterOrAdmin());

        return response()->json([
            'submission' => [
                ...(new SubmissionResource($submission))->resolve($request),
                'can_view_source' => $canViewSource,
                'source_code' => $canViewSource ? $submission->source_code : null,
                'compile_output' => $canViewSource ? $submission->compile_output : null,
            ],
            'results' => $submission->results->values()->map(fn (SubmissionResult $res, int $idx): array => [
                'order' => $idx + 1, 'subtask_name' => $res->testCase?->subtask?->name,
                'verdict' => $res->verdict->value, 'verdict_label' => $res->verdict->label(),
                'time_ms' => $res->time_ms, 'cpu_time_ms' => $res->cpu_time_ms,
                'wall_time_ms' => $res->wall_time_ms, 'memory_kb' => $res->memory_kb,
            ]),
        ]);
    }

    public function rejudge(Request $request, Submission $submission): JsonResponse
    {
        if (! $request->user()->isSetterOrAdmin()) {
            abort(403);
        }

        $submission->update(['verdict' => Verdict::Pending, 'score' => 0, 'compile_output' => null]);
        JudgeSubmissionJob::dispatch($submission);
        $submission->load(['user:id,name,username,avatar_path', 'problem:id,slug,title']);

        return response()->json(['submission' => new SubmissionResource($submission)]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSubmit(Request $request): array
    {
        $codes = array_keys(config('grader.languages', []));

        return $request->validate([
            'language_code' => ['required', 'string', Rule::in($codes)],
            'source_code' => ['required', 'string', 'max:262144'],
            'contest_id' => ['nullable', 'integer', 'exists:contests,id'],
        ]);
    }
}

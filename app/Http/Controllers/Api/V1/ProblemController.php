<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Verdict;
use App\Http\Controllers\Controller;
use App\Http\Controllers\ProblemRunController;
use App\Http\Resources\Api\V1\ProblemResource;
use App\Models\Problem;
use App\Services\Grader\GraderClientInterface;
use App\Services\Problem\ProblemViewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProblemController extends Controller
{
    public function __construct(private ProblemViewService $viewService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $search = $request->string('search')->trim()->value();
        $scoring = $request->string('scoring_type')->trim()->value();
        $difficulty = $request->string('difficulty')->trim()->value();

        $problems = Problem::query()
            ->where('is_public', true)
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%"))
            ->when($scoring !== '', fn ($q) => $q->where('scoring_type', $scoring))
            ->when($difficulty !== '', fn ($q) => $q->where('difficulty', $difficulty))
            ->withCount(['submissions', 'submissions as accepted_count' => fn ($q) => $q->where('verdict', Verdict::Accepted)])
            ->orderBy('title')
            ->paginate(25)
            ->withQueryString();

        return ProblemResource::collection($problems);
    }

    public function show(Request $request, Problem $problem): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $problem->is_public && ! $user?->isSetterOrAdmin()) {
            abort(404);
        }

        $canViewEditorial = $this->viewService->canViewEditorial($user, $problem);

        return response()->json([
            'problem' => [
                ...(new ProblemResource($problem))->resolve($request),
                'statement_md' => $problem->statement_md,
                'editorial_md' => $canViewEditorial ? $problem->editorial_md : null,
                'can_view_editorial' => $canViewEditorial,
            ],
            'languages' => $this->viewService->availableLanguages(),
        ]);
    }

    public function run(Request $request, Problem $problem, GraderClientInterface $grader): JsonResponse
    {
        $request->setUserResolver(fn () => $request->user('sanctum'));

        return app(ProblemRunController::class)($request, $problem, $grader);
    }

    public function languages(): JsonResponse
    {
        return response()->json(['languages' => $this->viewService->availableLanguages()]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Problem\ProblemViewService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProblemController extends Controller
{
    public function __construct(private ProblemViewService $viewService) {}

    public function index(Request $request): Response
    {
        $filters = $this->extractFilters($request);
        $solvedIds = $this->solvedProblemIds($request->user());
        $problems = $this->queryPublicProblems($filters)
            ->map(fn (Problem $problem): array => $this->mapArchiveRow($problem, $solvedIds));

        return Inertia::render('Problems/Index', [
            'problems' => $problems,
            'filters' => $filters,
            'summary' => $this->buildArchiveSummary($request->user()),
        ]);
    }

    public function show(Request $request, Problem $problem): Response
    {
        $user = $request->user();
        if (! $problem->is_public && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }

        $canViewEditorial = $this->viewService->canViewEditorial($user, $problem);

        return Inertia::render('Problems/Show', [
            'problem' => $this->mapProblemDetail($problem, $canViewEditorial),
            'languages' => $this->viewService->availableLanguages(),
            'recentSubmissions' => $this->viewService->recentSubmissions($user, $problem),
        ]);
    }

    /**
     * @return array{search: string, scoring_type: string, difficulty: string}
     */
    private function extractFilters(Request $request): array
    {
        return [
            'search' => $request->string('search')->trim()->value(),
            'scoring_type' => $request->string('scoring_type')->trim()->value(),
            'difficulty' => $request->string('difficulty')->trim()->value(),
        ];
    }

    /**
     * @return array<int, int>
     */
    private function solvedProblemIds(?User $user): array
    {
        if (! $user) {
            return [];
        }

        return Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')
            ->unique()
            ->all();
    }

    /**
     * @param  array{search: string, scoring_type: string, difficulty: string}  $filters
     * @return Collection<int, Problem>
     */
    private function queryPublicProblems(array $filters)
    {
        return Problem::query()
            ->where('is_public', true)
            ->withCount([
                'submissions as submissions_count',
                'submissions as accepted_count' => fn ($q) => $q->where('verdict', Verdict::Accepted),
            ])
            ->when($filters['search'] !== '', fn ($q) => $q->where(fn ($sub) => $sub->where('title', 'like', "%{$filters['search']}%")->orWhere('slug', 'like', "%{$filters['search']}%")))
            ->when(in_array($filters['scoring_type'], ['icpc', 'ioi'], true), fn ($q) => $q->where('scoring_type', $filters['scoring_type']))
            ->when(in_array($filters['difficulty'], ['easy', 'medium', 'hard'], true), fn ($q) => $q->where('difficulty', $filters['difficulty']))
            ->orderBy('id')
            ->get();
    }

    /**
     * @param  array<int, int>  $solvedIds
     * @return array<string, mixed>
     */
    private function mapArchiveRow(Problem $problem, array $solvedIds): array
    {
        return [
            'id' => $problem->id, 'slug' => $problem->slug, 'title' => $problem->title,
            'scoring_type' => $problem->scoring_type->value, 'difficulty' => $problem->difficulty,
            'tags' => $problem->tags ?? [], 'time_limit_ms' => $problem->time_limit_ms,
            'memory_limit_kb' => $problem->memory_limit_kb, 'solved' => in_array($problem->id, $solvedIds, true),
            'submissions_count' => (int) ($problem->submissions_count ?? 0),
            'accepted_count' => (int) ($problem->accepted_count ?? 0),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapProblemDetail(Problem $problem, bool $canViewEditorial): array
    {
        return [
            'id' => $problem->id, 'slug' => $problem->slug, 'title' => $problem->title,
            'statement_md' => $problem->statement_md, 'editorial_md' => $canViewEditorial ? $problem->editorial_md : null,
            'can_view_editorial' => $canViewEditorial, 'time_limit_ms' => $problem->time_limit_ms,
            'memory_limit_kb' => $problem->memory_limit_kb, 'scoring_type' => $problem->scoring_type->value,
            'samples' => $this->viewService->readSamples($problem),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildArchiveSummary(?User $user): array
    {
        $all = Problem::query()->where('is_public', true)->get(['id', 'difficulty', 'scoring_type']);
        $solvedIds = $user ? $this->solvedProblemIds($user) : Submission::query()->where('verdict', Verdict::Accepted)->pluck('problem_id')->unique()->all();
        $solvedSet = array_fill_keys($solvedIds, true);
        $tiers = $this->buildTierStats($all, $solvedSet);

        return [
            'totalCount' => $all->count(),
            'solvedCount' => $all->filter(fn (Problem $p): bool => isset($solvedSet[$p->id]))->count(),
            'icpcCount' => $all->filter(fn (Problem $p): bool => $p->scoring_type->value === 'icpc')->count(),
            'ioiCount' => $all->filter(fn (Problem $p): bool => $p->scoring_type->value === 'ioi')->count(),
            'difficultyProgress' => [
                'averagePercent' => $all->count() > 0 ? (int) round(($all->filter(fn (Problem $p): bool => isset($solvedSet[$p->id]))->count() / $all->count()) * 100) : 0,
                'caption' => $user ? 'Progres selesai Anda' : 'Rasio terselesaikan',
                'items' => $tiers,
            ],
        ];
    }

    /**
     * @param  Collection<int, Problem>  $all
     * @param  array<int, bool>  $solvedSet
     * @return array<int, array<string, mixed>>
     */
    private function buildTierStats($all, array $solvedSet): array
    {
        $specs = [
            ['key' => 'hard', 'label' => 'Hard', 'tone' => 'magenta'],
            ['key' => 'medium', 'label' => 'Medium', 'tone' => 'cobalt'],
            ['key' => 'easy', 'label' => 'Easy', 'tone' => 'emerald'],
        ];

        return array_map(function (array $spec) use ($all, $solvedSet): array {
            $sub = $all->where('difficulty', $spec['key']);
            $solved = $sub->filter(fn (Problem $p): bool => isset($solvedSet[$p->id]))->count();
            $pct = $sub->count() > 0 ? (int) round(($solved / $sub->count()) * 100) : 0;

            return [...$spec, 'count' => $sub->count(), 'solvedCount' => $solved, 'progressPercent' => $pct];
        }, $specs);
    }
}

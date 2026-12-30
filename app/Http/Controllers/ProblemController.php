<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProblemController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $scoringType = $request->string('scoring_type')->trim()->value();
        $difficulty = $request->string('difficulty')->trim()->value();
        $user = $request->user();

        $solvedProblemIds = $user
            ? Submission::query()
                ->where('user_id', $user->id)
                ->where('verdict', Verdict::Accepted)
                ->pluck('problem_id')
                ->unique()
                ->all()
            : [];

        $problems = Problem::query()
            ->where('is_public', true)
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($q) use ($search): void {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->when(in_array($scoringType, ['icpc', 'ioi'], true), function ($query) use ($scoringType): void {
                $query->where('scoring_type', $scoringType);
            })
            ->when(in_array($difficulty, ['easy', 'medium', 'hard'], true), function ($query) use ($difficulty): void {
                $query->where('difficulty', $difficulty);
            })
            ->orderBy('id')
            ->get()
            ->map(fn (Problem $problem): array => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => $problem->title,
                'scoring_type' => $problem->scoring_type->value,
                'difficulty' => $problem->difficulty,
                'tags' => $problem->tags ?? [],
                'time_limit_ms' => $problem->time_limit_ms,
                'memory_limit_kb' => $problem->memory_limit_kb,
                'solved' => in_array($problem->id, $solvedProblemIds, true),
            ]);

        return Inertia::render('Problems/Index', [
            'problems' => $problems,
            'filters' => [
                'search' => $search,
                'scoring_type' => $scoringType,
                'difficulty' => $difficulty,
            ],
        ]);
    }

    public function show(Request $request, Problem $problem): Response
    {
        $user = $request->user();

        if (! $problem->is_public && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }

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

        $hasSolved = $user !== null && Submission::query()
            ->where('user_id', $user->id)
            ->where('problem_id', $problem->id)
            ->where('verdict', Verdict::Accepted)
            ->exists();

        $canViewEditorial = $user !== null && ($user->isSetterOrAdmin() || $hasSolved);

        return Inertia::render('Problems/Show', [
            'problem' => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => $problem->title,
                'statement_md' => $problem->statement_md,
                'editorial_md' => $canViewEditorial ? $problem->editorial_md : null,
                'can_view_editorial' => $canViewEditorial,
                'time_limit_ms' => $problem->time_limit_ms,
                'memory_limit_kb' => $problem->memory_limit_kb,
                'scoring_type' => $problem->scoring_type->value,
                'samples' => $samples,
            ],
            'languages' => $languages,
            'recentSubmissions' => $recentSubmissions,
        ]);
    }
}

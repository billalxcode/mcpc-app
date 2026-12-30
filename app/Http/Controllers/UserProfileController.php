<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function show(User $user): Response
    {
        $solvedIds = $this->solvedProblemIds($user);

        return Inertia::render('Users/Show', [
            'profile' => $this->mapProfile($user, $solvedIds->count()),
            'solvedProblems' => $this->loadSolvedProblems($solvedIds),
            'recentSubmissions' => $this->loadRecentSubmissions($user),
        ]);
    }

    /**
     * @return Collection<int, int>
     */
    private function solvedProblemIds(User $user): Collection
    {
        return Submission::query()->where('user_id', $user->id)->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')->unique()->values();
    }

    /**
     * @return array<string, mixed>
     */
    private function mapProfile(User $user, int $solvedCount): array
    {
        return [
            'name' => $user->name, 'username' => $user->username, 'institution' => $user->institution,
            'city' => $user->city, 'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => $solvedCount, 'total_submissions' => Submission::where('user_id', $user->id)->count(),
        ];
    }

    /**
     * @param  Collection<int, int>  $solvedIds
     * @return Collection<int, array<string, mixed>>
     */
    private function loadSolvedProblems(Collection $solvedIds): Collection
    {
        return Problem::query()->whereIn('id', $solvedIds)->where('is_public', true)->orderBy('title')
            ->get(['id', 'slug', 'title', 'scoring_type'])
            ->map(fn (Problem $p): array => ['slug' => $p->slug, 'title' => $p->title, 'scoring_type' => $p->scoring_type->value]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function loadRecentSubmissions(User $user): Collection
    {
        return Submission::query()->where('user_id', $user->id)->with('problem:id,slug,title')->latest()->limit(15)->get()
            ->map(fn (Submission $sub): array => [
                'id' => $sub->id, 'problem_slug' => $sub->problem->slug, 'problem_title' => $sub->problem->title,
                'language_code' => $sub->language_code, 'verdict' => $sub->verdict->value,
                'verdict_label' => $sub->verdict->label(), 'score' => $sub->score, 'created_at' => $sub->created_at?->toIso8601String(),
            ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function show(User $user): Response
    {
        $solvedProblemIds = Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')
            ->unique()
            ->values();

        $solvedProblems = Problem::query()
            ->whereIn('id', $solvedProblemIds)
            ->where('is_public', true)
            ->orderBy('title')
            ->get(['id', 'slug', 'title', 'scoring_type'])
            ->map(fn (Problem $problem): array => [
                'slug' => $problem->slug,
                'title' => $problem->title,
                'scoring_type' => $problem->scoring_type->value,
            ]);

        $recentSubmissions = Submission::query()
            ->where('user_id', $user->id)
            ->with('problem:id,slug,title')
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn (Submission $sub): array => [
                'id' => $sub->id,
                'problem_slug' => $sub->problem->slug,
                'problem_title' => $sub->problem->title,
                'language_code' => $sub->language_code,
                'verdict' => $sub->verdict->value,
                'verdict_label' => $sub->verdict->label(),
                'score' => $sub->score,
                'created_at' => $sub->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Users/Show', [
            'profile' => [
                'name' => $user->name,
                'username' => $user->username,
                'institution' => $user->institution,
                'city' => $user->city,
                'is_majalengka_verified' => $user->is_majalengka_verified,
                'solved_count' => $solvedProblemIds->count(),
                'total_submissions' => Submission::where('user_id', $user->id)->count(),
            ],
            'solvedProblems' => $solvedProblems,
            'recentSubmissions' => $recentSubmissions,
        ]);
    }
}

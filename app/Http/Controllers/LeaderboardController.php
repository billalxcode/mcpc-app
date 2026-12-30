<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function index(Request $request): Response
    {
        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';

        $rows = User::query()
            ->when($region === 'majalengka', function ($query): void {
                $query->where('is_majalengka_verified', true);
            })
            ->with(['submissions' => function ($query): void {
                $query->where('verdict', Verdict::Accepted)
                    ->select(['id', 'user_id', 'problem_id']);
            }])
            ->get(['id', 'name', 'username', 'institution', 'city', 'is_majalengka_verified'])
            ->map(function (User $user): array {
                $solvedCount = $user->submissions->pluck('problem_id')->unique()->count();

                return [
                    'user_id' => $user->id,
                    'username' => $user->username,
                    'name' => $user->name,
                    'institution' => $user->institution,
                    'city' => $user->city,
                    'is_majalengka_verified' => $user->is_majalengka_verified,
                    'solved_count' => $solvedCount,
                    'accepted_submissions' => $user->submissions->count(),
                ];
            })
            ->sort(function (array $a, array $b): int {
                if ($a['solved_count'] !== $b['solved_count']) {
                    return $b['solved_count'] <=> $a['solved_count'];
                }

                if ($a['accepted_submissions'] !== $b['accepted_submissions']) {
                    return $b['accepted_submissions'] <=> $a['accepted_submissions'];
                }

                return strcmp((string) $a['username'], (string) $b['username']);
            })
            ->values()
            ->map(fn (array $row, int $index): array => [
                ...$row,
                'rank' => $index + 1,
            ]);

        return Inertia::render('Leaderboard/Index', [
            'region' => $region,
            'rows' => $rows,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function index(Request $request): Response
    {
        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';

        return Inertia::render('Leaderboard/Index', [
            'region' => $region,
            'rows' => $this->buildRankedRows($region),
        ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function buildRankedRows(string $region): Collection
    {
        return User::query()
            ->when($region === 'majalengka', fn ($q) => $q->where('is_majalengka_verified', true))
            ->with(['submissions' => fn ($q) => $q->where('verdict', Verdict::Accepted)->select(['id', 'user_id', 'problem_id'])])
            ->get(['id', 'name', 'username', 'institution', 'city', 'is_majalengka_verified'])
            ->map(fn (User $user): array => $this->mapUserRow($user))
            ->sort(fn (array $a, array $b): int => $this->compareRows($a, $b))
            ->values()
            ->map(fn (array $row, int $index): array => [...$row, 'rank' => $index + 1]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapUserRow(User $user): array
    {
        return [
            'user_id' => $user->id, 'username' => $user->username, 'name' => $user->name,
            'institution' => $user->institution, 'city' => $user->city,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => $user->submissions->pluck('problem_id')->unique()->count(),
            'accepted_submissions' => $user->submissions->count(),
        ];
    }

    /**
     * @param  array<string, mixed>  $a
     * @param  array<string, mixed>  $b
     */
    private function compareRows(array $a, array $b): int
    {
        if ($a['solved_count'] !== $b['solved_count']) {
            return $b['solved_count'] <=> $a['solved_count'];
        }
        if ($a['accepted_submissions'] !== $b['accepted_submissions']) {
            return $b['accepted_submissions'] <=> $a['accepted_submissions'];
        }

        return strcmp((string) $a['username'], (string) $b['username']);
    }
}

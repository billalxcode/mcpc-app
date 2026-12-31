<?php

namespace App\Services\Leaderboard;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

class LeaderboardService
{
    /**
     * @return array<string, mixed>
     */
    public function buildPayload(string $region): array
    {
        $allUsers = $this->loadUsers();
        $scopedUsers = $this->filterUsersByRegion($allUsers, $region);
        $rows = $this->buildRankedRows($scopedUsers);

        return [
            'region' => $region,
            'rows' => $rows,
            'stats' => $this->buildStats($allUsers, $rows, $scopedUsers),
        ];
    }

    /**
     * @return Collection<int, User>
     */
    private function loadUsers(): Collection
    {
        return User::query()
            ->with(['submissions:id,user_id,problem_id,verdict,language_code'])
            ->get(['id', 'name', 'username', 'institution', 'city', 'avatar_path', 'is_majalengka_verified']);
    }

    /**
     * @param  Collection<int, User>  $users
     * @return Collection<int, User>
     */
    private function filterUsersByRegion(Collection $users, string $region): Collection
    {
        if ($region !== 'majalengka') {
            return $users;
        }

        return $users->where('is_majalengka_verified', true)->values();
    }

    /**
     * @param  Collection<int, User>  $users
     * @return Collection<int, array<string, mixed>>
     */
    private function buildRankedRows(Collection $users): Collection
    {
        return $users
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
        $accepted = $user->submissions->where('verdict', Verdict::Accepted);
        $total = $user->submissions->count();
        $acCount = $accepted->count();

        return [
            'user_id' => $user->id, 'username' => $user->username, 'name' => $user->name,
            'institution' => $user->institution, 'city' => $user->city, 'avatar_url' => $user->avatarUrl(),
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => $accepted->pluck('problem_id')->unique()->count(),
            'accepted_submissions' => $acCount, 'total_submissions' => $total,
            'acceptance_rate' => $total > 0 ? (int) round(($acCount / $total) * 100) : 0,
            'preferred_language' => $this->detectTopLanguage($accepted, $user->submissions),
            'accepted_languages' => $accepted->pluck('language_code')->filter()->unique()->values()->all(),
        ];
    }

    /**
     * @param  Collection<int, Submission>  $accepted
     * @param  Collection<int, Submission>  $all
     */
    private function detectTopLanguage(Collection $accepted, Collection $all): ?string
    {
        $source = $accepted->isNotEmpty() ? $accepted : $all;
        $top = $source->pluck('language_code')->filter()->countBy()->sortDesc()->keys()->first();

        return is_string($top) ? $top : null;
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

    /**
     * @param  Collection<int, User>  $allUsers
     * @param  Collection<int, array<string, mixed>>  $rows
     * @param  Collection<int, User>  $scopedUsers
     * @return array<string, mixed>
     */
    private function buildStats(Collection $allUsers, Collection $rows, Collection $scopedUsers): array
    {
        return [
            'publicProblemsCount' => Problem::query()->where('is_public', true)->count(),
            'regionBreakdown' => $this->buildRegionBreakdown($allUsers),
            'kpis' => $this->buildKpis($rows),
            'solveTiers' => $this->buildSolveTiers($rows),
            'languageBreakdown' => $this->buildLanguageBreakdown($scopedUsers),
        ];
    }

    /**
     * @param  Collection<int, User>  $allUsers
     * @return array{all: int, majalengka: int, general: int}
     */
    private function buildRegionBreakdown(Collection $allUsers): array
    {
        $majalengka = $allUsers->where('is_majalengka_verified', true)->count();

        return [
            'all' => $allUsers->count(),
            'majalengka' => $majalengka,
            'general' => $allUsers->count() - $majalengka,
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return array<string, mixed>
     */
    private function buildKpis(Collection $rows): array
    {
        $total = $rows->count();
        $active = $rows->filter(fn (array $r): bool => $r['solved_count'] > 0)->count();
        $totalAc = (int) $rows->sum('accepted_submissions');
        $totalSubs = (int) $rows->sum('total_submissions');

        return [
            'activeSolvers' => $active, 'totalParticipants' => $total,
            'activePercent' => $total > 0 ? (int) round(($active / $total) * 100) : 0,
            'topNames' => $rows->take(3)->pluck('name')->values()->all(),
            'totalAccepted' => $totalAc, 'totalSubmissions' => $totalSubs,
            'acceptanceRate' => $totalSubs > 0 ? (int) round(($totalAc / $totalSubs) * 100) : 0,
            'averageSolved' => $total > 0 ? round($rows->sum('solved_count') / $total, 1) : 0,
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return array<int, array<string, mixed>>
     */
    private function buildSolveTiers(Collection $rows): array
    {
        return [
            ['key' => 'zero', 'label' => '0 Soal', 'count' => $this->countBracket($rows, 0, 0), 'hex' => '#D1D5DB'],
            ['key' => 'starter', 'label' => '1-2 Soal', 'count' => $this->countBracket($rows, 1, 2), 'hex' => '#1A76FF'],
            ['key' => 'mid', 'label' => '3-5 Soal', 'count' => $this->countBracket($rows, 3, 5), 'hex' => '#FF368B'],
            ['key' => 'high', 'label' => '6+ Soal', 'count' => $this->countBracket($rows, 6, null), 'hex' => '#0FAA28'],
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    private function countBracket(Collection $rows, int $min, ?int $max): int
    {
        return $rows->filter(function (array $row) use ($min, $max): bool {
            $solved = (int) $row['solved_count'];
            $upperOk = $max === null || $solved <= $max;

            return $solved >= $min && $upperOk;
        })->count();
    }

    /**
     * @param  Collection<int, User>  $scopedUsers
     * @return array<int, array<string, mixed>>
     */
    private function buildLanguageBreakdown(Collection $scopedUsers): array
    {
        $counts = $scopedUsers->flatMap(fn (User $u): Collection => $u->submissions)
            ->where('verdict', Verdict::Accepted)
            ->pluck('language_code')
            ->filter()
            ->countBy()
            ->sortDesc()
            ->take(5);

        return $this->formatLanguageCounts($counts);
    }

    /**
     * @param  Collection<string, int>  $counts
     * @return array<int, array<string, mixed>>
     */
    private function formatLanguageCounts(Collection $counts): array
    {
        $languages = config('grader.languages', []);
        $tones = ['emerald', 'cobalt', 'magenta'];

        return $counts->keys()->values()->map(function (string $code, int $idx) use ($counts, $languages, $tones): array {
            return [
                'code' => $code,
                'label' => $languages[$code]['name'] ?? strtoupper($code),
                'count' => (int) $counts->get($code, 0),
                'tone' => $tones[$idx % count($tones)],
            ];
        })->all();
    }
}

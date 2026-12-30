<?php

namespace App\Services\Home;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class DashboardMetricsService
{
    /**
     * @return array<string, mixed>
     */
    public function build(?User $user): array
    {
        $scopedUser = $user;

        return [
            'kpis' => $this->buildKpis($scopedUser),
            'difficultyProgress' => $this->buildDifficultyProgress($scopedUser),
            'verdictStatus' => $this->buildVerdictStatus($scopedUser),
            'activityTrend' => $this->buildActivityTrend($scopedUser),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildKpis(?User $user): array
    {
        $totalPublic = Problem::query()->where('is_public', true)->count();
        $solvedCount = $user ? $this->userSolvedIds($user)->count() : $totalPublic;
        $totalSubmissions = $this->scopedSubmissions($user)->count();
        $deltaPercent = $this->weeklySubmissionDelta($user);

        return [
            'problems' => $this->buildProblemsKpi($user, $solvedCount, $totalPublic),
            'submissions' => $this->buildSubmissionsKpi($user, $totalSubmissions, $deltaPercent),
            'community' => $this->buildCommunityKpi(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildProblemsKpi(?User $user, int $solvedCount, int $totalPublic): array
    {
        $rate = $totalPublic > 0 ? (int) round(($solvedCount / $totalPublic) * 100) : 0;

        return [
            'title' => $user ? 'Soal Terselesaikan' : 'Bank Soal Publik',
            'value' => $solvedCount,
            'deltaPercent' => null,
            'footerLabel' => $user ? "dari {$totalPublic} soal publik" : 'Arsip soal terbuka',
            'footerChip' => $user ? "{$rate}% selesai" : 'ICPC & IOI',
            'href' => '/problems',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildSubmissionsKpi(?User $user, int $total, ?int $delta): array
    {
        return [
            'title' => $user ? 'Submission Saya' : 'Total Submission',
            'value' => $total,
            'deltaPercent' => $delta,
            'footerLabel' => 'Perbandingan 7 hari',
            'footerChip' => 'Mingguan',
            'href' => '/submissions',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildCommunityKpi(): array
    {
        $verifiedCount = User::query()->where('is_majalengka_verified', true)->count();
        $totalUsers = User::query()->count();
        $useVerified = $verifiedCount > 0;
        $avatars = User::query()
            ->when($useVerified, fn (Builder $q): Builder => $q->where('is_majalengka_verified', true))
            ->latest('id')
            ->limit(3)
            ->pluck('name')
            ->all();

        return [
            'title' => $useVerified ? 'Peserta Majalengka' : 'Peserta Aktif',
            'value' => $useVerified ? $verifiedCount : $totalUsers,
            'footerLabel' => $useVerified ? 'Terverifikasi regional' : 'Pengguna terdaftar',
            'avatars' => $avatars,
            'href' => '/leaderboard',
            'plusHref' => '/contests',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildDifficultyProgress(?User $user): array
    {
        $problems = Problem::query()->where('is_public', true)->get(['id', 'difficulty']);
        $solvedSet = $this->solvedProblemSet($user);
        $tiers = $this->mapDifficultyTiers($problems, $solvedSet);
        $total = $problems->count();
        $solved = $problems->filter(fn (Problem $p): bool => isset($solvedSet[$p->id]))->count();

        return [
            'averagePercent' => $total > 0 ? (int) round(($solved / $total) * 100) : 0,
            'caption' => $user ? 'Progres selesai Anda' : 'Rasio soal terselesaikan',
            'items' => $tiers,
        ];
    }

    /**
     * @param  Collection<int, Problem>  $problems
     * @param  array<int, bool>  $solvedSet
     * @return array<int, array<string, mixed>>
     */
    private function mapDifficultyTiers(Collection $problems, array $solvedSet): array
    {
        $specs = [
            ['key' => 'hard', 'label' => 'Hard', 'tone' => 'magenta'],
            ['key' => 'medium', 'label' => 'Medium', 'tone' => 'cobalt'],
            ['key' => 'easy', 'label' => 'Easy', 'tone' => 'emerald'],
        ];

        return array_map(
            fn (array $spec): array => $this->buildTierStat($spec, $problems, $solvedSet),
            $specs,
        );
    }

    /**
     * @param  array{key: string, label: string, tone: string}  $spec
     * @param  Collection<int, Problem>  $problems
     * @param  array<int, bool>  $solvedSet
     * @return array<string, mixed>
     */
    private function buildTierStat(array $spec, Collection $problems, array $solvedSet): array
    {
        $subset = $problems->where('difficulty', $spec['key']);
        $count = $subset->count();
        $solved = $subset->filter(fn (Problem $p): bool => isset($solvedSet[$p->id]))->count();
        $percent = $count > 0 ? (int) round(($solved / $count) * 100) : 0;

        return [
            'key' => $spec['key'],
            'label' => $spec['label'],
            'tone' => $spec['tone'],
            'count' => $count,
            'solvedCount' => $solved,
            'progressPercent' => $percent,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildVerdictStatus(?User $user): array
    {
        $subs = $this->scopedSubmissions($user)->get(['verdict']);
        $accepted = $subs->where('verdict', Verdict::Accepted)->count();
        $queued = $subs->whereIn('verdict', [Verdict::Pending, Verdict::Judging])->count();
        $rejected = $subs->count() - $accepted - $queued;

        return [
            'total' => $subs->count(),
            'unitLabel' => 'submission',
            'items' => [
                ['key' => 'accepted', 'label' => 'Accepted', 'tone' => 'emerald', 'count' => $accepted],
                ['key' => 'rejected', 'label' => 'Perlu Perbaikan', 'tone' => 'magenta', 'count' => $rejected],
                ['key' => 'queued', 'label' => 'Dalam Antrean', 'tone' => 'cobalt', 'count' => $queued],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildActivityTrend(?User $user): array
    {
        $since = CarbonImmutable::today()->subDays(6)->startOfDay();
        $rows = $this->scopedSubmissions($user)->where('created_at', '>=', $since)->get(['verdict', 'created_at']);
        $series = $this->aggregateDailySeries($rows, $since);
        $total = $rows->count();
        $accepted = $rows->where('verdict', Verdict::Accepted)->count();

        return [
            'series' => $series,
            'totalSubmissions' => $total,
            'acceptedSubmissions' => $accepted,
            'weekDeltaPercent' => $this->weeklySubmissionDelta($user),
        ];
    }

    /**
     * @param  Collection<int, Submission>  $rows
     * @return array<int, array<string, mixed>>
     */
    private function aggregateDailySeries(Collection $rows, CarbonImmutable $start): array
    {
        $grouped = $rows->groupBy(fn (Submission $s): string => $s->created_at?->toDateString() ?? '');
        $series = [];
        for ($i = 0; $i < 7; $i++) {
            $day = $start->addDays($i);
            $dayRows = $grouped->get($day->toDateString(), collect());
            $series[] = $this->formatDayPoint($day, $dayRows);
        }

        return $series;
    }

    /**
     * @param  Collection<int, Submission>  $dayRows
     * @return array<string, mixed>
     */
    private function formatDayPoint(CarbonImmutable $day, Collection $dayRows): array
    {
        $names = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

        return [
            'date' => $day->toDateString(),
            'dayLabel' => $names[$day->dayOfWeek],
            'total' => $dayRows->count(),
            'accepted' => $dayRows->where('verdict', Verdict::Accepted)->count(),
        ];
    }

    private function weeklySubmissionDelta(?User $user): ?int
    {
        $now = CarbonImmutable::now();
        $current = $this->scopedSubmissions($user)->where('created_at', '>=', $now->subDays(7))->count();
        $previous = $this->scopedSubmissions($user)
            ->whereBetween('created_at', [$now->subDays(14), $now->subDays(7)])
            ->count();

        if ($previous === 0) {
            return null;
        }

        return (int) round((($current - $previous) / $previous) * 100);
    }

    /**
     * @return Builder<Submission>
     */
    private function scopedSubmissions(?User $user): Builder
    {
        return Submission::query()->when(
            $user !== null,
            fn (Builder $q): Builder => $q->where('user_id', $user->id),
        );
    }

    /**
     * @return Collection<int, int>
     */
    private function userSolvedIds(User $user): Collection
    {
        return Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')
            ->unique();
    }

    /**
     * @return array<int, bool>
     */
    private function solvedProblemSet(?User $user): array
    {
        $ids = $user
            ? $this->userSolvedIds($user)
            : Submission::query()->where('verdict', Verdict::Accepted)->pluck('problem_id')->unique();

        return array_fill_keys($ids->all(), true);
    }
}

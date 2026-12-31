<?php

namespace App\Services\Submission;

use App\Enums\Verdict;
use App\Models\Submission;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class SubmissionAnalyticsService
{
    /**
     * @param  Builder<Submission>  $query
     * @return array<string, mixed>
     */
    public function buildVerdictStatus(Builder $query): array
    {
        $subs = (clone $query)->get(['verdict']);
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
     * @param  Builder<Submission>  $query
     * @return array<string, mixed>
     */
    public function buildActivityTrend(Builder $query): array
    {
        $since = CarbonImmutable::today()->subDays(6)->startOfDay();
        $rows = (clone $query)->where('created_at', '>=', $since)->get(['verdict', 'created_at']);
        $series = $this->aggregateDays($rows, $since);

        return [
            'series' => $series,
            'totalSubmissions' => $rows->count(),
            'acceptedSubmissions' => $rows->where('verdict', Verdict::Accepted)->count(),
            'weekDeltaPercent' => $this->weeklyDelta($query),
        ];
    }

    /**
     * @param  Builder<Submission>  $query
     * @return array{total: int, avgExecMs: int|null, avgCompileMs: int|null}
     */
    public function buildPerformanceStats(Builder $query): array
    {
        $total = (clone $query)->count();
        $avgExec = (clone $query)->whereNotNull('max_time_ms')->avg('max_time_ms');
        $avgCompile = (clone $query)->whereNotNull('compile_time_ms')->avg('compile_time_ms');

        return [
            'total' => $total,
            'avgExecMs' => $avgExec !== null ? (int) round((float) $avgExec) : null,
            'avgCompileMs' => $avgCompile !== null ? (int) round((float) $avgCompile) : null,
        ];
    }

    /**
     * @param  Collection<int, Submission>  $rows
     * @return array<int, array<string, mixed>>
     */
    private function aggregateDays(Collection $rows, CarbonImmutable $start): array
    {
        $grouped = $rows->groupBy(fn (Submission $s): string => $s->created_at?->toDateString() ?? '');
        $names = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        $series = [];

        for ($i = 0; $i < 7; $i++) {
            $day = $start->addDays($i);
            $dayRows = $grouped->get($day->toDateString(), collect());
            $series[] = [
                'date' => $day->toDateString(),
                'dayLabel' => $names[$day->dayOfWeek],
                'total' => $dayRows->count(),
                'accepted' => $dayRows->where('verdict', Verdict::Accepted)->count(),
            ];
        }

        return $series;
    }

    /**
     * @param  Builder<Submission>  $query
     */
    private function weeklyDelta(Builder $query): ?int
    {
        $now = CarbonImmutable::now();
        $current = (clone $query)->where('created_at', '>=', $now->subDays(7))->count();
        $previous = (clone $query)->whereBetween('created_at', [$now->subDays(14), $now->subDays(7)])->count();

        if ($previous === 0) {
            return null;
        }

        return (int) round((($current - $previous) / $previous) * 100);
    }
}

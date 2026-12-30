<?php

namespace App\Services\Contest;

use App\Enums\ContestType;
use App\Models\Contest;
use App\Models\ContestParticipant;
use App\Models\ContestProblem;
use App\Models\Submission;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class ScoreboardService
{
    /**
     * @return array{is_frozen: bool, problems: array<int, array<string, mixed>>, rows: array<int, array<string, mixed>>}
     */
    public function build(Contest $contest, string $region = 'all', bool $includeFrozen = false): array
    {
        $contest->loadMissing(['problems.problem:id,slug,title', 'participants.user:id,name,username,institution,is_majalengka_verified']);
        $isFrozen = $this->isScoreboardFrozen($contest, $includeFrozen);
        $participants = $this->filterParticipants($contest->participants, $region);
        $strategy = $this->resolveStrategy($contest->type);
        $rows = $this->buildSortedRows($contest, $participants, $strategy, $isFrozen ? $contest->freeze_at : $contest->end_at);

        return ['is_frozen' => $isFrozen, 'problems' => $this->mapProblems($contest->problems), 'rows' => $rows];
    }

    private function isScoreboardFrozen(Contest $contest, bool $includeFrozen): bool
    {
        if ($includeFrozen || $contest->freeze_at === null) {
            return false;
        }

        return now()->greaterThanOrEqualTo($contest->freeze_at) && now()->lessThan($contest->end_at);
    }

    /**
     * @param  Collection<int, ContestParticipant>  $participants
     * @return Collection<int, ContestParticipant>
     */
    private function filterParticipants(Collection $participants, string $region): Collection
    {
        return $participants->filter(function (ContestParticipant $participant) use ($region): bool {
            if (! $participant->user) {
                return false;
            }

            return $region !== 'majalengka' || $participant->user->is_majalengka_verified;
        });
    }

    private function resolveStrategy(ContestType $type): ContestScoringStrategyInterface
    {
        return match ($type) {
            ContestType::Ioi => new IoiContestScoringStrategy,
            ContestType::Icpc => new IcpcContestScoringStrategy,
        };
    }

    /**
     * @param  Collection<int, ContestParticipant>  $participants
     * @return array<int, array<string, mixed>>
     */
    private function buildSortedRows(
        Contest $contest,
        Collection $participants,
        ContestScoringStrategyInterface $strategy,
        ?CarbonInterface $cutoff,
    ): array {
        $grouped = $this->fetchGroupedSubmissions($contest, $participants, $cutoff);
        $problems = $contest->problems->values();
        $rows = $participants->map(
            fn (ContestParticipant $p): array => $strategy->buildRow($contest, $p->user, $problems, ($grouped->get($p->user_id) ?? collect())->groupBy('problem_id')),
        )->all();

        usort($rows, fn (array $a, array $b): int => $strategy->compareRows($a, $b));

        return $this->assignRanks($rows);
    }

    /**
     * @param  Collection<int, ContestParticipant>  $participants
     * @return Collection<int, Collection<int, Submission>>
     */
    private function fetchGroupedSubmissions(Contest $contest, Collection $participants, ?CarbonInterface $cutoff): Collection
    {
        return Submission::query()
            ->where('contest_id', $contest->id)
            ->whereIn('user_id', $participants->pluck('user_id'))
            ->whereIn('problem_id', $contest->problems->pluck('problem_id'))
            ->where('created_at', '>=', $contest->start_at)
            ->where('created_at', '<', $cutoff)
            ->orderBy('created_at')
            ->get()
            ->groupBy('user_id');
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     * @return array<int, array<string, mixed>>
     */
    private function assignRanks(array $rows): array
    {
        return array_values(array_map(function (array $row, int $index): array {
            $row['rank'] = $index + 1;

            return $row;
        }, $rows, array_keys($rows)));
    }

    /**
     * @param  Collection<int, ContestProblem>  $contestProblems
     * @return array<int, array<string, mixed>>
     */
    private function mapProblems(Collection $contestProblems): array
    {
        return $contestProblems->values()->map(fn (ContestProblem $cp): array => [
            'id' => $cp->problem_id,
            'label' => $cp->label,
            'title' => $cp->problem?->title ?? '',
            'slug' => $cp->problem?->slug ?? '',
        ])->all();
    }
}

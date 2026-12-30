<?php

namespace App\Services\Contest;

use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

class IcpcContestScoringStrategy implements ContestScoringStrategyInterface
{
    public function buildRow(Contest $contest, User $user, Collection $contestProblems, Collection $userSubmissions): array
    {
        $totals = ['solved' => 0, 'penalty' => 0, 'cells' => []];
        foreach ($contestProblems as $cp) {
            $cell = $this->evaluateProblem($contest, $userSubmissions->get($cp->problem_id) ?? collect());
            $totals['solved'] += $cell['solved'] ? 1 : 0;
            $totals['penalty'] += $cell['penalty'];
            $totals['cells'][$cp->label] = $cell['data'];
        }

        return $this->formatRow($user, $totals['solved'], $totals['penalty'], $totals['cells']);
    }

    public function compareRows(array $a, array $b): int
    {
        if ($a['solved_count'] !== $b['solved_count']) {
            return $b['solved_count'] <=> $a['solved_count'];
        }
        if ($a['total_penalty'] !== $b['total_penalty']) {
            return $a['total_penalty'] <=> $b['total_penalty'];
        }

        return strcmp((string) $a['username'], (string) $b['username']);
    }

    /**
     * @param  Collection<int, Submission>  $subs
     * @return array{solved: bool, penalty: int, data: array<string, mixed>}
     */
    private function evaluateProblem(Contest $contest, Collection $subs): array
    {
        $wrong = 0;
        foreach ($subs as $sub) {
            if ($this->isIgnoredVerdict($sub->verdict)) {
                continue;
            }
            if ($sub->verdict === Verdict::Accepted) {
                $mins = (int) floor($contest->start_at->diffInMinutes($sub->created_at));

                return $this->solvedCell($wrong, $mins);
            }
            $wrong++;
        }

        return $this->unsolvedCell($wrong);
    }

    private function isIgnoredVerdict(Verdict $verdict): bool
    {
        return in_array($verdict, [Verdict::Pending, Verdict::Judging, Verdict::CompilationError], true);
    }

    /**
     * @return array{solved: bool, penalty: int, data: array<string, mixed>}
     */
    private function solvedCell(int $wrong, int $minutes): array
    {
        return [
            'solved' => true,
            'penalty' => $minutes + ($wrong * 20),
            'data' => ['solved' => true, 'attempts' => $wrong + 1, 'wrong_attempts' => $wrong, 'ac_minutes' => $minutes, 'score' => 100],
        ];
    }

    /**
     * @return array{solved: bool, penalty: int, data: array<string, mixed>}
     */
    private function unsolvedCell(int $wrong): array
    {
        return [
            'solved' => false,
            'penalty' => 0,
            'data' => ['solved' => false, 'attempts' => $wrong, 'wrong_attempts' => $wrong, 'ac_minutes' => null, 'score' => 0],
        ];
    }

    /**
     * @param  array<string, array<string, mixed>>  $cells
     * @return array<string, mixed>
     */
    private function formatRow(User $user, int $solved, int $penalty, array $cells): array
    {
        return [
            'user_id' => $user->id, 'username' => $user->username, 'name' => $user->name,
            'institution' => $user->institution, 'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => $solved, 'total_penalty' => $penalty, 'total_score' => $solved * 100, 'cells' => $cells,
        ];
    }
}

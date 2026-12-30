<?php

namespace App\Services\Contest;

use App\Models\Contest;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

class IoiContestScoringStrategy implements ContestScoringStrategyInterface
{
    public function buildRow(Contest $contest, User $user, Collection $contestProblems, Collection $userSubmissions): array
    {
        $totalScore = 0;
        $cells = [];
        foreach ($contestProblems as $cp) {
            $cell = $this->evaluateProblem($userSubmissions->get($cp->problem_id) ?? collect());
            $totalScore += $cell['score'];
            $cells[$cp->label] = $cell;
        }

        return $this->formatRow($user, $totalScore, $cells);
    }

    public function compareRows(array $a, array $b): int
    {
        if ($a['total_score'] !== $b['total_score']) {
            return $b['total_score'] <=> $a['total_score'];
        }

        return strcmp((string) $a['username'], (string) $b['username']);
    }

    /**
     * @param  Collection<int, Submission>  $subs
     * @return array<string, mixed>
     */
    private function evaluateProblem(Collection $subs): array
    {
        $maxScore = (int) ($subs->max('score') ?? 0);

        return [
            'solved' => $maxScore >= 100,
            'attempts' => $subs->count(),
            'wrong_attempts' => 0,
            'ac_minutes' => null,
            'score' => $maxScore,
        ];
    }

    /**
     * @param  array<string, array<string, mixed>>  $cells
     * @return array<string, mixed>
     */
    private function formatRow(User $user, int $totalScore, array $cells): array
    {
        return [
            'user_id' => $user->id, 'username' => $user->username, 'name' => $user->name,
            'institution' => $user->institution, 'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => 0, 'total_penalty' => 0, 'total_score' => $totalScore, 'cells' => $cells,
        ];
    }
}

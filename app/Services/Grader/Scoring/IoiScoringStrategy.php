<?php

namespace App\Services\Grader\Scoring;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\ProblemSubtask;

class IoiScoringStrategy implements ScoringStrategyInterface
{
    public function calculateScore(Problem $problem, array $verdictsByTestCaseId, array $scoreRatiosByTestCaseId = []): int
    {
        if ($problem->subtasks->isEmpty()) {
            return (new IcpcScoringStrategy)->calculateScore($problem, $verdictsByTestCaseId, $scoreRatiosByTestCaseId);
        }

        return $problem->subtasks->sum(
            fn (ProblemSubtask $subtask): int => $this->scoreSubtask($problem, $subtask, $verdictsByTestCaseId, $scoreRatiosByTestCaseId),
        );
    }

    /**
     * @param  array<int, Verdict>  $verdictsByTestCaseId
     * @param  array<int, float>  $scoreRatiosByTestCaseId
     */
    private function scoreSubtask(Problem $problem, ProblemSubtask $subtask, array $verdictsByTestCaseId, array $scoreRatiosByTestCaseId): int
    {
        $cases = $problem->testCases->where('subtask_id', $subtask->id);

        if ($cases->isEmpty()) {
            return 0;
        }

        $minRatio = 1.0;
        foreach ($cases as $tc) {
            if (($verdictsByTestCaseId[$tc->id] ?? null) !== Verdict::Accepted) {
                return 0;
            }
            $ratio = $scoreRatiosByTestCaseId[$tc->id] ?? 1.0;
            $minRatio = min($minRatio, max(0.0, min(1.0, $ratio)));
        }

        return (int) round($subtask->points * $minRatio);
    }
}

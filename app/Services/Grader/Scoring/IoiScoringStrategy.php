<?php

namespace App\Services\Grader\Scoring;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\ProblemSubtask;
use App\Models\ProblemTestCase;

class IoiScoringStrategy implements ScoringStrategyInterface
{
    public function calculateScore(Problem $problem, array $verdictsByTestCaseId): int
    {
        if ($problem->subtasks->isEmpty()) {
            return (new IcpcScoringStrategy)->calculateScore($problem, $verdictsByTestCaseId);
        }

        return $problem->subtasks->sum(
            fn (ProblemSubtask $subtask): int => $this->scoreSubtask($problem, $subtask, $verdictsByTestCaseId),
        );
    }

    /**
     * @param  array<int, Verdict>  $verdictsByTestCaseId
     */
    private function scoreSubtask(Problem $problem, ProblemSubtask $subtask, array $verdictsByTestCaseId): int
    {
        $cases = $problem->testCases->where('subtask_id', $subtask->id);

        if ($cases->isEmpty()) {
            return 0;
        }

        $passed = $cases->every(
            fn (ProblemTestCase $tc): bool => ($verdictsByTestCaseId[$tc->id] ?? null) === Verdict::Accepted,
        );

        return $passed ? $subtask->points : 0;
    }
}

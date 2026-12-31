<?php

namespace App\Services\Grader\Scoring;

use App\Enums\Verdict;
use App\Models\Problem;

class IcpcScoringStrategy implements ScoringStrategyInterface
{
    public function calculateScore(Problem $problem, array $verdictsByTestCaseId, array $scoreRatiosByTestCaseId = []): int
    {
        foreach ($verdictsByTestCaseId as $verdict) {
            if ($verdict !== Verdict::Accepted) {
                return 0;
            }
        }

        return 100;
    }
}

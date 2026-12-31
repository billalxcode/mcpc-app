<?php

namespace App\Services\Grader\Scoring;

use App\Enums\Verdict;
use App\Models\Problem;

interface ScoringStrategyInterface
{
    /**
     * @param  array<int, Verdict>  $verdictsByTestCaseId
     * @param  array<int, float>  $scoreRatiosByTestCaseId
     */
    public function calculateScore(Problem $problem, array $verdictsByTestCaseId, array $scoreRatiosByTestCaseId = []): int;
}

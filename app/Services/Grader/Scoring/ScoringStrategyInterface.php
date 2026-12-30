<?php

namespace App\Services\Grader\Scoring;

use App\Enums\Verdict;
use App\Models\Problem;

interface ScoringStrategyInterface
{
    /**
     * @param  array<int, Verdict>  $verdictsByTestCaseId
     */
    public function calculateScore(Problem $problem, array $verdictsByTestCaseId): int;
}

<?php

namespace App\Services\Grader\Scoring;

use App\Enums\ScoringType;

class ScoringStrategyResolver
{
    public function resolve(ScoringType $type): ScoringStrategyInterface
    {
        return match ($type) {
            ScoringType::Ioi => new IoiScoringStrategy,
            ScoringType::Icpc => new IcpcScoringStrategy,
        };
    }
}

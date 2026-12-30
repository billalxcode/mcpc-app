<?php

namespace App\Services\Contest;

use App\Models\Contest;
use App\Models\ContestProblem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

interface ContestScoringStrategyInterface
{
    /**
     * @param  Collection<int, ContestProblem>  $contestProblems
     * @param  Collection<int, Collection<int, Submission>>  $userSubmissions
     * @return array<string, mixed>
     */
    public function buildRow(Contest $contest, User $user, Collection $contestProblems, Collection $userSubmissions): array;

    /**
     * @param  array<string, mixed>  $a
     * @param  array<string, mixed>  $b
     */
    public function compareRows(array $a, array $b): int;
}

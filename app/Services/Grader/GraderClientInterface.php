<?php

namespace App\Services\Grader;

use App\Enums\Verdict;

interface GraderClientInterface
{
    /**
     * Compile and evaluate source code against a list of test cases.
     *
     * @param  array<int, array{stdin: string, expected_output: string}>  $testCases
     * @return array{
     *     compiled: bool,
     *     compile_output: string|null,
     *     results: array<int, array{
     *         verdict: Verdict,
     *         time_ms: int|null,
     *         memory_kb: int|null,
     *     }>
     * }
     */
    public function evaluate(
        string $languageCode,
        string $sourceCode,
        int $timeLimitMs,
        int $memoryLimitKb,
        array $testCases,
    ): array;
}

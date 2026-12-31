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
     *     compile_time_ms: int|null,
     *     total_time_ms: int|null,
     *     results: array<int, array{
     *         verdict: Verdict,
     *         time_ms: int|null,
     *         cpu_time_ms: int|null,
     *         wall_time_ms: int|null,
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
        ?string $checkerCode = null,
        bool $stopOnFirstFailure = false,
    ): array;

    /**
     * Compile and execute source code once against custom standard input.
     *
     * @return array{
     *     compiled: bool,
     *     compile_output: string|null,
     *     compile_time_ms: int|null,
     *     verdict: Verdict,
     *     stdout: string,
     *     time_ms: int|null,
     *     memory_kb: int|null,
     * }
     */
    public function runSample(
        string $languageCode,
        string $sourceCode,
        string $stdin,
        int $timeLimitMs,
        int $memoryLimitKb,
    ): array;

    /**
     * Retrieve worker health telemetry when reachable.
     *
     * @return array<string, mixed>|null
     */
    public function health(): ?array;
}

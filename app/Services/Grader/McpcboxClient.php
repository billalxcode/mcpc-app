<?php

namespace App\Services\Grader;

use App\Enums\Verdict;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class McpcboxClient implements GraderClientInterface
{
    public function __construct(
        protected ?string $baseUrl = null,
        protected ?string $secret = null,
    ) {
        $this->baseUrl = rtrim($baseUrl ?? (string) config('grader.mcpcbox.url'), '/');
        $this->secret = $secret ?? config('grader.mcpcbox.secret');
    }

    public function evaluate(
        string $languageCode,
        string $sourceCode,
        int $timeLimitMs,
        int $memoryLimitKb,
        array $testCases,
        ?string $checkerCode = null,
        bool $stopOnFirstFailure = false,
    ): array {
        if ($testCases === []) {
            return $this->emptySuccessResponse();
        }

        $body = $this->encodePayload($languageCode, $sourceCode, $timeLimitMs, $memoryLimitKb, $testCases, $checkerCode, $stopOnFirstFailure);
        $timeout = $this->computeTimeoutSeconds(count($testCases), $timeLimitMs);
        $data = $this->postJson('/v1/evaluate', $body, $timeout);

        return $this->parseResponse($data);
    }

    public function runSample(
        string $languageCode,
        string $sourceCode,
        string $stdin,
        int $timeLimitMs,
        int $memoryLimitKb,
    ): array {
        $body = json_encode([
            'language' => $languageCode, 'source_code' => $sourceCode,
            'stdin' => $stdin, 'time_limit_ms' => $timeLimitMs, 'memory_limit_kb' => $memoryLimitKb,
        ], JSON_THROW_ON_ERROR);

        return $this->parseSampleResponse($this->postJson('/v1/run', $body, 30));
    }

    public function health(): ?array
    {
        $response = Http::acceptJson()->timeout(5)->get("{$this->baseUrl}/v1/health");
        if (! $response->successful()) {
            return null;
        }

        $data = $response->json();

        return is_array($data) ? $data : null;
    }

    /**
     * @param  array<int, array{stdin: string, expected_output: string}>  $testCases
     */
    private function encodePayload(
        string $languageCode,
        string $sourceCode,
        int $timeLimitMs,
        int $memoryLimitKb,
        array $testCases,
        ?string $checkerCode,
        bool $stopOnFirstFailure,
    ): string {
        return json_encode([
            'language' => $languageCode, 'source_code' => $sourceCode,
            'checker_code' => $checkerCode !== null && trim($checkerCode) !== '' ? $checkerCode : null,
            'time_limit_ms' => $timeLimitMs, 'memory_limit_kb' => $memoryLimitKb,
            'stop_on_first_failure' => $stopOnFirstFailure, 'test_cases' => array_values($testCases),
        ], JSON_THROW_ON_ERROR);
    }

    /**
     * @return array<string, mixed>
     */
    private function postJson(string $path, string $body, int $timeoutSeconds): array
    {
        $response = $this->http($body, $timeoutSeconds)->withBody($body, 'application/json')->post("{$this->baseUrl}{$path}");
        if (! $response->successful()) {
            throw new RuntimeException("mcpcbox request failed: HTTP {$response->status()}");
        }

        $data = $response->json();
        if (! is_array($data)) {
            throw new RuntimeException('Invalid JSON response from mcpcbox.');
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function parseResponse(array $data): array
    {
        $compileTimeMs = isset($data['compile_time_ms']) ? (int) $data['compile_time_ms'] : null;
        $totalTimeMs = isset($data['total_time_ms']) ? (int) $data['total_time_ms'] : null;

        if (! (bool) ($data['compiled'] ?? false)) {
            return $this->compileErrorResponse($data, $compileTimeMs, $totalTimeMs);
        }

        $rawResults = is_array($data['results'] ?? null) ? $data['results'] : [];

        return [
            'compiled' => true, 'compile_output' => null, 'compile_time_ms' => $compileTimeMs, 'total_time_ms' => $totalTimeMs,
            'results' => array_map(fn (mixed $row): array => $this->mapResult($row), $rawResults),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{compiled: bool, compile_output: string|null, compile_time_ms: int|null, verdict: Verdict, stdout: string, time_ms: int|null, memory_kb: int|null}
     */
    private function parseSampleResponse(array $data): array
    {
        return [
            'compiled' => (bool) ($data['compiled'] ?? false),
            'compile_output' => isset($data['compile_output']) ? (string) $data['compile_output'] : null,
            'compile_time_ms' => isset($data['compile_time_ms']) ? (int) $data['compile_time_ms'] : null,
            'verdict' => Verdict::tryFrom((string) ($data['verdict'] ?? '')) ?? Verdict::SystemError,
            'stdout' => (string) ($data['stdout'] ?? ''),
            'time_ms' => isset($data['time_ms']) ? (int) $data['time_ms'] : null,
            'memory_kb' => isset($data['memory_kb']) ? (int) $data['memory_kb'] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function emptySuccessResponse(): array
    {
        return ['compiled' => true, 'compile_output' => null, 'compile_time_ms' => 0, 'total_time_ms' => 0, 'results' => []];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function compileErrorResponse(array $data, ?int $compileTimeMs, ?int $totalTimeMs): array
    {
        return [
            'compiled' => false,
            'compile_output' => isset($data['compile_output']) ? (string) $data['compile_output'] : null,
            'compile_time_ms' => $compileTimeMs,
            'total_time_ms' => $totalTimeMs,
            'results' => [],
        ];
    }

    /**
     * @return array{verdict: Verdict, time_ms: int|null, cpu_time_ms: int|null, wall_time_ms: int|null, memory_kb: int|null, score_ratio: float|null}
     */
    protected function mapResult(mixed $row): array
    {
        if (! is_array($row)) {
            return ['verdict' => Verdict::SystemError, 'time_ms' => null, 'cpu_time_ms' => null, 'wall_time_ms' => null, 'memory_kb' => null, 'score_ratio' => null];
        }

        return [
            'verdict' => Verdict::tryFrom((string) ($row['verdict'] ?? '')) ?? Verdict::SystemError,
            'time_ms' => isset($row['time_ms']) ? (int) $row['time_ms'] : null,
            'cpu_time_ms' => isset($row['cpu_time_ms']) ? (int) $row['cpu_time_ms'] : null,
            'wall_time_ms' => isset($row['wall_time_ms']) ? (int) $row['wall_time_ms'] : null,
            'memory_kb' => isset($row['memory_kb']) ? (int) $row['memory_kb'] : null,
            'score_ratio' => isset($row['score_ratio']) ? (float) $row['score_ratio'] : null,
        ];
    }

    private function computeTimeoutSeconds(int $caseCount, int $timeLimitMs): int
    {
        return max(60, (int) ceil(($caseCount * ($timeLimitMs + 500)) / 1000) + 20);
    }

    protected function http(string $rawBody, int $timeoutSeconds = 60): PendingRequest
    {
        $headers = ['X-Request-Id' => Str::uuid()->toString()];

        if (is_string($this->secret) && $this->secret !== '') {
            $timestamp = (string) time();
            $headers['X-Mcpcbox-Timestamp'] = $timestamp;
            $headers['X-Mcpcbox-Signature'] = hash_hmac('sha256', "{$timestamp}.{$rawBody}", $this->secret);
        }

        return Http::acceptJson()->timeout($timeoutSeconds)->withHeaders($headers);
    }
}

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
    ): array {
        if ($testCases === []) {
            return $this->emptySuccessResponse();
        }

        $body = $this->encodePayload($languageCode, $sourceCode, $timeLimitMs, $memoryLimitKb, $testCases, $checkerCode);
        $data = $this->sendEvaluateRequest($body);

        return $this->parseResponse($data);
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
    ): string {
        return json_encode([
            'language' => $languageCode,
            'source_code' => $sourceCode,
            'checker_code' => $checkerCode !== null && trim($checkerCode) !== '' ? $checkerCode : null,
            'time_limit_ms' => $timeLimitMs,
            'memory_limit_kb' => $memoryLimitKb,
            'test_cases' => array_values($testCases),
        ], JSON_THROW_ON_ERROR);
    }

    /**
     * @return array<string, mixed>
     */
    private function sendEvaluateRequest(string $body): array
    {
        $response = $this->http($body)
            ->withBody($body, 'application/json')
            ->post("{$this->baseUrl}/v1/evaluate");

        if (! $response->successful()) {
            throw new RuntimeException("mcpcbox evaluation failed: HTTP {$response->status()}");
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
            'compiled' => true,
            'compile_output' => null,
            'compile_time_ms' => $compileTimeMs,
            'total_time_ms' => $totalTimeMs,
            'results' => array_map(fn (mixed $row): array => $this->mapResult($row), $rawResults),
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
     * @return array{verdict: Verdict, time_ms: int|null, cpu_time_ms: int|null, wall_time_ms: int|null, memory_kb: int|null}
     */
    protected function mapResult(mixed $row): array
    {
        if (! is_array($row)) {
            return ['verdict' => Verdict::SystemError, 'time_ms' => null, 'cpu_time_ms' => null, 'wall_time_ms' => null, 'memory_kb' => null];
        }

        return [
            'verdict' => Verdict::tryFrom((string) ($row['verdict'] ?? '')) ?? Verdict::SystemError,
            'time_ms' => isset($row['time_ms']) ? (int) $row['time_ms'] : null,
            'cpu_time_ms' => isset($row['cpu_time_ms']) ? (int) $row['cpu_time_ms'] : null,
            'wall_time_ms' => isset($row['wall_time_ms']) ? (int) $row['wall_time_ms'] : null,
            'memory_kb' => isset($row['memory_kb']) ? (int) $row['memory_kb'] : null,
        ];
    }

    protected function http(string $rawBody): PendingRequest
    {
        $headers = ['X-Request-Id' => Str::uuid()->toString()];

        if (is_string($this->secret) && $this->secret !== '') {
            $timestamp = (string) time();
            $headers['X-Mcpcbox-Timestamp'] = $timestamp;
            $headers['X-Mcpcbox-Signature'] = hash_hmac('sha256', "{$timestamp}.{$rawBody}", $this->secret);
        }

        return Http::acceptJson()->timeout(60)->withHeaders($headers);
    }
}

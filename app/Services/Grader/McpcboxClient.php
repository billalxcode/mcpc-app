<?php

namespace App\Services\Grader;

use App\Enums\Verdict;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class McpcboxClient implements GraderClientInterface
{
    public function __construct(
        protected ?string $baseUrl = null,
        protected ?string $token = null,
    ) {
        $this->baseUrl = rtrim($baseUrl ?? (string) config('grader.mcpcbox.url'), '/');
        $this->token = $token ?? config('grader.mcpcbox.token');
    }

    public function evaluate(
        string $languageCode,
        string $sourceCode,
        int $timeLimitMs,
        int $memoryLimitKb,
        array $testCases,
    ): array {
        if ($testCases === []) {
            return [
                'compiled' => true,
                'compile_output' => null,
                'results' => [],
            ];
        }

        $response = $this->http()->post("{$this->baseUrl}/evaluate", [
            'language' => $languageCode,
            'source_code' => $sourceCode,
            'time_limit_ms' => $timeLimitMs,
            'memory_limit_kb' => $memoryLimitKb,
            'test_cases' => array_values($testCases),
        ]);

        if (! $response->successful()) {
            throw new RuntimeException("mcpcbox evaluation failed: HTTP {$response->status()}");
        }

        $data = $response->json();

        if (! is_array($data)) {
            throw new RuntimeException('Invalid JSON response from mcpcbox.');
        }

        $compiled = (bool) ($data['compiled'] ?? false);

        if (! $compiled) {
            return [
                'compiled' => false,
                'compile_output' => isset($data['compile_output']) ? (string) $data['compile_output'] : null,
                'results' => [],
            ];
        }

        $results = array_map(function (mixed $row): array {
            if (! is_array($row)) {
                return [
                    'verdict' => Verdict::SystemError,
                    'time_ms' => null,
                    'memory_kb' => null,
                ];
            }

            $verdict = Verdict::tryFrom((string) ($row['verdict'] ?? '')) ?? Verdict::SystemError;

            return [
                'verdict' => $verdict,
                'time_ms' => isset($row['time_ms']) ? (int) $row['time_ms'] : null,
                'memory_kb' => isset($row['memory_kb']) ? (int) $row['memory_kb'] : null,
            ];
        }, is_array($data['results'] ?? null) ? $data['results'] : []);

        return [
            'compiled' => true,
            'compile_output' => null,
            'results' => $results,
        ];
    }

    protected function http(): PendingRequest
    {
        $request = Http::acceptJson()->timeout(60);

        if (is_string($this->token) && $this->token !== '') {
            $request = $request->withHeaders(['X-Mcpcbox-Token' => $this->token]);
        }

        return $request;
    }
}

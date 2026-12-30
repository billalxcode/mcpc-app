<?php

namespace App\Services\Grader;

use App\Enums\Verdict;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class Judge0Client implements GraderClientInterface
{
    public function __construct(
        protected ?string $baseUrl = null,
        protected ?string $apiKey = null,
        protected ?int $pollIntervalMs = null,
        protected ?int $maxPollAttempts = null,
    ) {
        $this->baseUrl = rtrim($baseUrl ?? (string) config('grader.judge0.url'), '/');
        $this->apiKey = $apiKey ?? config('grader.judge0.api_key');
        $this->pollIntervalMs = $pollIntervalMs ?? (int) config('grader.judge0.poll_interval_ms', 500);
        $this->maxPollAttempts = $maxPollAttempts ?? (int) config('grader.judge0.max_poll_attempts', 30);
    }

    public function evaluate(
        string $languageCode,
        string $sourceCode,
        int $timeLimitMs,
        int $memoryLimitKb,
        array $testCases,
    ): array {
        $languageId = (int) config("grader.languages.{$languageCode}.judge0_id", 54);
        $cpuTimeLimit = max(0.1, $timeLimitMs / 1000);

        $batchItems = array_map(fn (array $tc): array => [
            'source_code' => $sourceCode,
            'language_id' => $languageId,
            'stdin' => $tc['stdin'],
            'expected_output' => $tc['expected_output'],
            'cpu_time_limit' => $cpuTimeLimit,
            'memory_limit' => $memoryLimitKb,
        ], $testCases);

        $results = $this->evaluateBatch($batchItems);
        $first = $results[0] ?? null;

        if ($first !== null && $first['verdict'] === Verdict::CompilationError) {
            return [
                'compiled' => false,
                'compile_output' => $first['compile_output'],
                'results' => [],
            ];
        }

        return [
            'compiled' => true,
            'compile_output' => null,
            'results' => array_map(fn (array $r): array => [
                'verdict' => $r['verdict'],
                'time_ms' => $r['time_ms'],
                'memory_kb' => $r['memory_kb'],
            ], $results),
        ];
    }

    /**
     * Submit a batch of test-case executions and poll until all finish.
     *
     * @param  array<int, array{
     *     source_code: string,
     *     language_id: int,
     *     stdin: string,
     *     expected_output: string,
     *     cpu_time_limit: float,
     *     memory_limit: int,
     * }>  $items
     * @return array<int, array{
     *     verdict: Verdict,
     *     time_ms: int|null,
     *     memory_kb: int|null,
     *     compile_output: string|null,
     * }>
     */
    public function evaluateBatch(array $items): array
    {
        if ($items === []) {
            return [];
        }

        $tokens = $this->submitBatch($items);
        $resultsByToken = [];

        for ($attempt = 0; $attempt < $this->maxPollAttempts; $attempt++) {
            $batch = $this->getBatchResults($tokens);
            $allFinished = true;

            foreach ($batch as $row) {
                $token = (string) ($row['token'] ?? '');
                $statusId = (int) ($row['status']['id'] ?? $row['status_id'] ?? 0);

                if ($statusId <= 2) {
                    $allFinished = false;
                }

                if ($token !== '') {
                    $resultsByToken[$token] = $row;
                }
            }

            if ($allFinished && count($resultsByToken) === count($tokens)) {
                break;
            }

            if ($this->pollIntervalMs > 0) {
                usleep($this->pollIntervalMs * 1000);
            }
        }

        return array_map(function (string $token) use ($resultsByToken): array {
            $row = $resultsByToken[$token] ?? null;

            if (! is_array($row)) {
                return [
                    'verdict' => Verdict::SystemError,
                    'time_ms' => null,
                    'memory_kb' => null,
                    'compile_output' => null,
                ];
            }

            $statusId = (int) ($row['status']['id'] ?? $row['status_id'] ?? 13);
            $timeSeconds = isset($row['time']) ? (float) $row['time'] : null;
            $memoryKb = isset($row['memory']) ? (int) $row['memory'] : null;
            $compileOutput = isset($row['compile_output']) && is_string($row['compile_output'])
                ? base64_decode($row['compile_output'], true) ?: $row['compile_output']
                : null;

            return [
                'verdict' => $this->mapStatusIdToVerdict($statusId),
                'time_ms' => $timeSeconds !== null ? (int) round($timeSeconds * 1000) : null,
                'memory_kb' => $memoryKb,
                'compile_output' => $compileOutput,
            ];
        }, $tokens);
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     * @return array<int, string>
     */
    public function submitBatch(array $items): array
    {
        $payload = [
            'submissions' => array_map(fn (array $item): array => [
                'source_code' => base64_encode((string) $item['source_code']),
                'language_id' => (int) $item['language_id'],
                'stdin' => base64_encode((string) $item['stdin']),
                'expected_output' => base64_encode((string) $item['expected_output']),
                'cpu_time_limit' => (float) $item['cpu_time_limit'],
                'memory_limit' => (int) $item['memory_limit'],
            ], $items),
        ];

        $response = $this->http()
            ->post("{$this->baseUrl}/submissions/batch?base64_encoded=true", $payload);

        if (! $response->successful()) {
            throw new RuntimeException("Judge0 batch submission failed: HTTP {$response->status()}");
        }

        $data = $response->json();

        if (! is_array($data)) {
            throw new RuntimeException('Invalid response from Judge0 batch submission.');
        }

        return array_values(array_filter(array_map(
            fn (mixed $entry): string => is_array($entry) ? (string) ($entry['token'] ?? '') : '',
            $data,
        )));
    }

    /**
     * @param  array<int, string>  $tokens
     * @return array<int, array<string, mixed>>
     */
    public function getBatchResults(array $tokens): array
    {
        $response = $this->http()->get("{$this->baseUrl}/submissions/batch", [
            'tokens' => implode(',', $tokens),
            'base64_encoded' => 'true',
            'fields' => 'token,status_id,status,time,memory,compile_output,stderr',
        ]);

        if (! $response->successful()) {
            throw new RuntimeException("Judge0 batch fetch failed: HTTP {$response->status()}");
        }

        $json = $response->json();

        if (! is_array($json) || ! isset($json['submissions']) || ! is_array($json['submissions'])) {
            throw new RuntimeException('Invalid response from Judge0 batch fetch.');
        }

        return $json['submissions'];
    }

    public function mapStatusIdToVerdict(int $statusId): Verdict
    {
        return match ($statusId) {
            1 => Verdict::Pending,
            2 => Verdict::Judging,
            3 => Verdict::Accepted,
            4 => Verdict::WrongAnswer,
            5 => Verdict::TimeLimitExceeded,
            6 => Verdict::CompilationError,
            7, 8, 9, 10, 11, 12 => Verdict::RuntimeError,
            default => Verdict::SystemError,
        };
    }

    protected function http(): PendingRequest
    {
        $request = Http::acceptJson()->timeout(15);

        if (is_string($this->apiKey) && $this->apiKey !== '') {
            $request = $request->withHeaders(['X-Auth-Token' => $this->apiKey]);
        }

        return $request;
    }
}

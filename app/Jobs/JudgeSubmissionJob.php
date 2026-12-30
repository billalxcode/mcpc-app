<?php

namespace App\Jobs;

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Events\SubmissionJudged;
use App\Models\ProblemSubtask;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Services\Grader\Judge0Client;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Throwable;

class JudgeSubmissionJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public Submission $submission) {}

    public function handle(Judge0Client $judge0): void
    {
        $submission = $this->submission->fresh(['problem.subtasks', 'problem.testCases']);

        if (! $submission || ! $submission->problem) {
            return;
        }

        $problem = $submission->problem;
        $testCases = $problem->testCases;

        if ($testCases->isEmpty()) {
            $submission->update([
                'verdict' => Verdict::SystemError,
                'score' => 0,
                'judged_at' => now(),
            ]);
            SubmissionJudged::dispatch($submission);

            return;
        }

        $submission->update(['verdict' => Verdict::Judging]);

        $languageId = (int) config("grader.languages.{$submission->language_code}.judge0_id", 54);
        $cpuTimeLimit = max(0.1, $problem->time_limit_ms / 1000);
        $disk = Storage::disk('local');

        $batchItems = $testCases->map(fn (ProblemTestCase $tc): array => [
            'source_code' => $submission->source_code,
            'language_id' => $languageId,
            'stdin' => $disk->exists($tc->input_path) ? (string) $disk->get($tc->input_path) : '',
            'expected_output' => $disk->exists($tc->output_path) ? (string) $disk->get($tc->output_path) : '',
            'cpu_time_limit' => $cpuTimeLimit,
            'memory_limit' => $problem->memory_limit_kb,
        ])->all();

        $results = $judge0->evaluateBatch($batchItems);

        $submission->results()->delete();

        $firstResult = $results[0] ?? null;

        if ($firstResult !== null && $firstResult['verdict'] === Verdict::CompilationError) {
            $submission->update([
                'verdict' => Verdict::CompilationError,
                'score' => 0,
                'compile_output' => $firstResult['compile_output'],
                'judged_at' => now(),
            ]);
            SubmissionJudged::dispatch($submission);

            return;
        }

        $maxTimeMs = 0;
        $maxMemoryKb = 0;
        $verdictByTestCaseId = [];
        $firstNonAccepted = null;

        foreach ($testCases->values() as $index => $testCase) {
            $result = $results[$index] ?? [
                'verdict' => Verdict::SystemError,
                'time_ms' => null,
                'memory_kb' => null,
                'compile_output' => null,
            ];

            /** @var Verdict $verdict */
            $verdict = $result['verdict'];
            $timeMs = $result['time_ms'];
            $memoryKb = $result['memory_kb'];

            if ($memoryKb !== null && $memoryKb > $problem->memory_limit_kb && $verdict === Verdict::Accepted) {
                $verdict = Verdict::MemoryLimitExceeded;
            }

            if ($timeMs !== null && $timeMs > $maxTimeMs) {
                $maxTimeMs = $timeMs;
            }

            if ($memoryKb !== null && $memoryKb > $maxMemoryKb) {
                $maxMemoryKb = $memoryKb;
            }

            if ($verdict !== Verdict::Accepted && $firstNonAccepted === null) {
                $firstNonAccepted = $verdict;
            }

            $verdictByTestCaseId[$testCase->id] = $verdict;

            $submission->results()->create([
                'test_case_id' => $testCase->id,
                'verdict' => $verdict,
                'time_ms' => $timeMs,
                'memory_kb' => $memoryKb,
            ]);
        }

        if ($problem->scoring_type === ScoringType::Ioi) {
            $score = $this->calculateIoiScore($problem->subtasks, $testCases, $verdictByTestCaseId);
        } else {
            $score = $firstNonAccepted === null ? 100 : 0;
        }

        $finalVerdict = $firstNonAccepted ?? Verdict::Accepted;

        $submission->update([
            'verdict' => $finalVerdict,
            'score' => $score,
            'max_time_ms' => $maxTimeMs,
            'max_memory_kb' => $maxMemoryKb,
            'compile_output' => null,
            'judged_at' => now(),
        ]);

        SubmissionJudged::dispatch($submission);
    }

    public function failed(Throwable $exception): void
    {
        $submission = $this->submission->fresh();

        if ($submission) {
            $submission->update([
                'verdict' => Verdict::SystemError,
                'score' => 0,
                'judged_at' => now(),
            ]);
            SubmissionJudged::dispatch($submission);
        }
    }

    /**
     * @param  Collection<int, ProblemSubtask>  $subtasks
     * @param  Collection<int, ProblemTestCase>  $testCases
     * @param  array<int, Verdict>  $verdictByTestCaseId
     */
    protected function calculateIoiScore($subtasks, $testCases, array $verdictByTestCaseId): int
    {
        if ($subtasks->isEmpty()) {
            $allAccepted = ! in_array(
                false,
                array_map(fn (Verdict $v): bool => $v === Verdict::Accepted, $verdictByTestCaseId),
                true,
            );

            return $allAccepted ? 100 : 0;
        }

        $totalScore = 0;

        foreach ($subtasks as $subtask) {
            $subtaskCases = $testCases->where('subtask_id', $subtask->id);

            if ($subtaskCases->isEmpty()) {
                continue;
            }

            $allPassed = $subtaskCases->every(
                fn (ProblemTestCase $tc): bool => ($verdictByTestCaseId[$tc->id] ?? null) === Verdict::Accepted,
            );

            if ($allPassed) {
                $totalScore += $subtask->points;
            }
        }

        return $totalScore;
    }
}

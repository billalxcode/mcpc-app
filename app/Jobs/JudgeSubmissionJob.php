<?php

namespace App\Jobs;

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Events\SubmissionJudged;
use App\Models\ProblemSubtask;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Services\Grader\GraderClientInterface;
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

    public function handle(GraderClientInterface $grader): void
    {
        $submission = $this->submission->fresh(['problem.subtasks', 'problem.testCases']);

        if (! $submission || ! $submission->problem) {
            return;
        }

        $startedAt = now();
        $queueWaitMs = $submission->created_at
            ? (int) max(0, $submission->created_at->diffInMilliseconds($startedAt))
            : null;

        $problem = $submission->problem;
        $testCases = $problem->testCases;

        if ($testCases->isEmpty()) {
            $submission->update([
                'verdict' => Verdict::SystemError,
                'score' => 0,
                'queue_wait_ms' => $queueWaitMs,
                'judged_at' => now(),
            ]);
            $this->broadcastSafely($submission);

            return;
        }

        $submission->update(['verdict' => Verdict::Judging]);

        $disk = Storage::disk('local');

        $payloadTestCases = $testCases->map(fn (ProblemTestCase $tc): array => [
            'stdin' => $disk->exists($tc->input_path) ? (string) $disk->get($tc->input_path) : '',
            'expected_output' => $disk->exists($tc->output_path) ? (string) $disk->get($tc->output_path) : '',
        ])->all();

        $evaluation = $grader->evaluate(
            $submission->language_code,
            $submission->source_code,
            $problem->time_limit_ms,
            $problem->memory_limit_kb,
            $payloadTestCases,
            $problem->checker_code,
        );

        $submission->results()->delete();

        if (! $evaluation['compiled']) {
            $submission->update([
                'verdict' => Verdict::CompilationError,
                'score' => 0,
                'compile_time_ms' => $evaluation['compile_time_ms'],
                'total_eval_time_ms' => $evaluation['total_time_ms'],
                'queue_wait_ms' => $queueWaitMs,
                'compile_output' => $evaluation['compile_output'],
                'judged_at' => now(),
            ]);
            $this->broadcastSafely($submission);

            return;
        }

        $results = $evaluation['results'];
        $maxTimeMs = 0;
        $maxMemoryKb = 0;
        $verdictByTestCaseId = [];
        $firstNonAccepted = null;

        foreach ($testCases->values() as $index => $testCase) {
            $result = $results[$index] ?? [
                'verdict' => Verdict::SystemError,
                'time_ms' => null,
                'cpu_time_ms' => null,
                'wall_time_ms' => null,
                'memory_kb' => null,
            ];

            /** @var Verdict $verdict */
            $verdict = $result['verdict'];
            $timeMs = $result['time_ms'];
            $cpuTimeMs = $result['cpu_time_ms'] ?? $timeMs;
            $wallTimeMs = $result['wall_time_ms'] ?? $timeMs;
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
                'cpu_time_ms' => $cpuTimeMs,
                'wall_time_ms' => $wallTimeMs,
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
            'compile_time_ms' => $evaluation['compile_time_ms'],
            'total_eval_time_ms' => $evaluation['total_time_ms'],
            'queue_wait_ms' => $queueWaitMs,
            'compile_output' => null,
            'judged_at' => now(),
        ]);

        $this->broadcastSafely($submission);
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
            $this->broadcastSafely($submission);
        }
    }

    protected function broadcastSafely(Submission $submission): void
    {
        try {
            SubmissionJudged::dispatch($submission);
        } catch (Throwable) {
            // Do not fail grading if the WebSocket server is unavailable.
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

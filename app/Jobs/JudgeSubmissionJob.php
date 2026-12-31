<?php

namespace App\Jobs;

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Events\SubmissionJudged;
use App\Models\Problem;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Services\Grader\GraderClientInterface;
use App\Services\Grader\Scoring\ScoringStrategyResolver;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;
use Throwable;

class JudgeSubmissionJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public Submission $submission) {}

    public function handle(GraderClientInterface $grader, ScoringStrategyResolver $scoringResolver): void
    {
        $submission = $this->submission->fresh(['problem.subtasks', 'problem.testCases']);
        if (! $submission || ! $submission->problem) {
            return;
        }

        $queueWaitMs = $this->computeQueueWaitMs($submission);
        if ($submission->problem->testCases->isEmpty()) {
            $this->finalizeError($submission, Verdict::SystemError, $queueWaitMs);

            return;
        }

        $this->executeAndRecord($submission, $grader, $scoringResolver, $queueWaitMs);
    }

    public function failed(Throwable $exception): void
    {
        $submission = $this->submission->fresh();
        if ($submission) {
            $this->finalizeError($submission, Verdict::SystemError, null);
        }
    }

    private function executeAndRecord(
        Submission $submission,
        GraderClientInterface $grader,
        ScoringStrategyResolver $scoringResolver,
        ?int $queueWaitMs,
    ): void {
        $submission->update(['verdict' => Verdict::Judging]);
        $evaluation = $this->evaluateWithGrader($submission, $grader);
        $submission->results()->delete();

        if (! $evaluation['compiled']) {
            $this->finalizeCompileError($submission, $evaluation, $queueWaitMs);

            return;
        }

        $this->persistResults($submission, $evaluation, $scoringResolver, $queueWaitMs);
    }

    /**
     * @return array<string, mixed>
     */
    private function evaluateWithGrader(Submission $submission, GraderClientInterface $grader): array
    {
        $problem = $submission->problem;
        $disk = Storage::disk('local');
        $cases = $problem->testCases->map(fn (ProblemTestCase $tc): array => [
            'stdin' => $disk->exists($tc->input_path) ? (string) $disk->get($tc->input_path) : '',
            'expected_output' => $disk->exists($tc->output_path) ? (string) $disk->get($tc->output_path) : '',
        ])->all();

        $stopEarly = $problem->scoring_type === ScoringType::Icpc;

        return $grader->evaluate($submission->language_code, $submission->source_code, $problem->time_limit_ms, $problem->memory_limit_kb, $cases, $problem->checker_code, $stopEarly);
    }

    /**
     * @param  array<string, mixed>  $evaluation
     */
    private function persistResults(
        Submission $submission,
        array $evaluation,
        ScoringStrategyResolver $scoringResolver,
        ?int $queueWaitMs,
    ): void {
        $summary = $this->recordTestCaseResults($submission, $evaluation['results']);
        $score = $scoringResolver->resolve($submission->problem->scoring_type)
            ->calculateScore($submission->problem, $summary['verdicts'], $summary['score_ratios']);

        $submission->update([
            'verdict' => $summary['first_non_ac'] ?? Verdict::Accepted,
            'score' => $score,
            'max_time_ms' => $summary['max_time_ms'],
            'max_memory_kb' => $summary['max_memory_kb'],
            'compile_time_ms' => $evaluation['compile_time_ms'],
            'total_eval_time_ms' => $evaluation['total_time_ms'],
            'queue_wait_ms' => $queueWaitMs,
            'compile_output' => null,
            'judged_at' => now(),
        ]);
        $this->broadcastSafely($submission);
    }

    /**
     * @param  array<int, array<string, mixed>>  $results
     * @return array{verdicts: array<int, Verdict>, score_ratios: array<int, float>, max_time_ms: int, max_memory_kb: int, first_non_ac: Verdict|null}
     */
    private function recordTestCaseResults(Submission $submission, array $results): array
    {
        $summary = ['verdicts' => [], 'score_ratios' => [], 'max_time_ms' => 0, 'max_memory_kb' => 0, 'first_non_ac' => null];
        foreach ($submission->problem->testCases->values() as $index => $testCase) {
            if (! array_key_exists($index, $results)) {
                break;
            }
            $summary = $this->appendSingleResult($submission, $testCase, $results[$index], $summary);
        }

        return $summary;
    }

    /**
     * @param  array<string, mixed>  $raw
     * @param  array{verdicts: array<int, Verdict>, score_ratios: array<int, float>, max_time_ms: int, max_memory_kb: int, first_non_ac: Verdict|null}  $summary
     * @return array{verdicts: array<int, Verdict>, score_ratios: array<int, float>, max_time_ms: int, max_memory_kb: int, first_non_ac: Verdict|null}
     */
    private function appendSingleResult(Submission $submission, ProblemTestCase $testCase, array $raw, array $summary): array
    {
        $verdict = $this->resolveVerdict($submission->problem, $raw);
        $timeMs = $raw['time_ms'] ?? null;
        $memoryKb = $raw['memory_kb'] ?? null;

        $submission->results()->create([
            'test_case_id' => $testCase->id, 'verdict' => $verdict,
            'time_ms' => $timeMs, 'cpu_time_ms' => $raw['cpu_time_ms'] ?? $timeMs,
            'wall_time_ms' => $raw['wall_time_ms'] ?? $timeMs, 'memory_kb' => $memoryKb,
        ]);

        $summary['verdicts'][$testCase->id] = $verdict;
        if (isset($raw['score_ratio'])) {
            $summary['score_ratios'][$testCase->id] = (float) $raw['score_ratio'];
        }
        $summary['max_time_ms'] = max($summary['max_time_ms'], (int) ($timeMs ?? 0));
        $summary['max_memory_kb'] = max($summary['max_memory_kb'], (int) ($memoryKb ?? 0));
        $summary['first_non_ac'] ??= ($verdict !== Verdict::Accepted ? $verdict : null);

        return $summary;
    }

    /**
     * @param  array<string, mixed>  $raw
     */
    private function resolveVerdict(Problem $problem, array $raw): Verdict
    {
        $verdict = $raw['verdict'] ?? Verdict::SystemError;
        $memoryKb = $raw['memory_kb'] ?? null;

        if ($verdict === Verdict::Accepted && $memoryKb !== null && $memoryKb > $problem->memory_limit_kb) {
            return Verdict::MemoryLimitExceeded;
        }

        return $verdict;
    }

    private function computeQueueWaitMs(Submission $submission): ?int
    {
        if (! $submission->created_at) {
            return null;
        }

        return (int) max(0, $submission->created_at->diffInMilliseconds(now()));
    }

    /**
     * @param  array<string, mixed>  $evaluation
     */
    private function finalizeCompileError(Submission $submission, array $evaluation, ?int $queueWaitMs): void
    {
        $submission->update([
            'verdict' => Verdict::CompilationError, 'score' => 0,
            'compile_time_ms' => $evaluation['compile_time_ms'], 'total_eval_time_ms' => $evaluation['total_time_ms'],
            'queue_wait_ms' => $queueWaitMs, 'compile_output' => $evaluation['compile_output'], 'judged_at' => now(),
        ]);
        $this->broadcastSafely($submission);
    }

    private function finalizeError(Submission $submission, Verdict $verdict, ?int $queueWaitMs): void
    {
        $submission->update(['verdict' => $verdict, 'score' => 0, 'queue_wait_ms' => $queueWaitMs, 'judged_at' => now()]);
        $this->broadcastSafely($submission);
    }

    private function broadcastSafely(Submission $submission): void
    {
        try {
            SubmissionJudged::dispatch($submission);
        } catch (Throwable) {
            // Do not fail grading if the WebSocket server is unavailable.
        }
    }
}

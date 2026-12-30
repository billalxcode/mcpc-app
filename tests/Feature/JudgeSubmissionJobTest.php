<?php

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Events\SubmissionJudged;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Services\Grader\Judge0Client;
use App\Services\Grader\McpcboxClient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('icpc submission is judged as accepted when all test cases pass', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->create(['scoring_type' => ScoringType::Icpc]);

    Storage::disk('local')->put('tc/1.in', "1 2\n");
    Storage::disk('local')->put('tc/1.out', "3\n");
    Storage::disk('local')->put('tc/2.in', "10 20\n");
    Storage::disk('local')->put('tc/2.out', "30\n");

    $problem->testCases()->createMany([
        ['input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1],
        ['input_path' => 'tc/2.in', 'output_path' => 'tc/2.out', 'order' => 2],
    ]);

    $submission = Submission::factory()->create([
        'problem_id' => $problem->id,
    ]);

    Http::fake([
        '*/submissions/batch*' => Http::sequence()
            ->push([['token' => 'tok-1'], ['token' => 'tok-2']], 201)
            ->push([
                'submissions' => [
                    ['token' => 'tok-1', 'status' => ['id' => 3], 'time' => '0.015', 'memory' => 2048],
                    ['token' => 'tok-2', 'status' => ['id' => 3], 'time' => '0.025', 'memory' => 3072],
                ],
            ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new Judge0Client(pollIntervalMs: 0));

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::Accepted)
        ->and($submission->score)->toBe(100)
        ->and($submission->max_time_ms)->toBe(25)
        ->and($submission->max_memory_kb)->toBe(3072)
        ->and($submission->results)->toHaveCount(2);

    Event::assertDispatched(SubmissionJudged::class, fn (SubmissionJudged $event): bool => $event->submission->id === $submission->id);
});

test('ioi submission awards partial score per passed subtask', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->ioi()->create();
    $subtask1 = $problem->subtasks()->create(['name' => 'Subtask 1', 'points' => 30, 'order' => 1]);
    $subtask2 = $problem->subtasks()->create(['name' => 'Subtask 2', 'points' => 70, 'order' => 2]);

    Storage::disk('local')->put('tc/1.in', "1\n");
    Storage::disk('local')->put('tc/1.out', "1\n");
    Storage::disk('local')->put('tc/2.in', "2\n");
    Storage::disk('local')->put('tc/2.out', "2\n");
    Storage::disk('local')->put('tc/3.in', "3\n");
    Storage::disk('local')->put('tc/3.out', "3\n");

    $problem->testCases()->createMany([
        ['subtask_id' => $subtask1->id, 'input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1],
        ['subtask_id' => $subtask2->id, 'input_path' => 'tc/2.in', 'output_path' => 'tc/2.out', 'order' => 2],
        ['subtask_id' => $subtask2->id, 'input_path' => 'tc/3.in', 'output_path' => 'tc/3.out', 'order' => 3],
    ]);

    $submission = Submission::factory()->create(['problem_id' => $problem->id]);

    Http::fake([
        '*/submissions/batch*' => Http::sequence()
            ->push([['token' => 't1'], ['token' => 't2'], ['token' => 't3']], 201)
            ->push([
                'submissions' => [
                    ['token' => 't1', 'status' => ['id' => 3], 'time' => '0.010', 'memory' => 1024],
                    ['token' => 't2', 'status' => ['id' => 3], 'time' => '0.020', 'memory' => 1024],
                    ['token' => 't3', 'status' => ['id' => 5], 'time' => '1.050', 'memory' => 2048],
                ],
            ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new Judge0Client(pollIntervalMs: 0));

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::TimeLimitExceeded)
        ->and($submission->score)->toBe(30);
});

test('compilation error stores decoded compile output and zero score', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->create();
    Storage::disk('local')->put('tc/1.in', "1\n");
    Storage::disk('local')->put('tc/1.out', "1\n");
    $problem->testCases()->create(['input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1]);

    $submission = Submission::factory()->create(['problem_id' => $problem->id]);

    Http::fake([
        '*/submissions/batch*' => Http::sequence()
            ->push([['token' => 't1']], 201)
            ->push([
                'submissions' => [
                    [
                        'token' => 't1',
                        'status' => ['id' => 6],
                        'compile_output' => base64_encode('error: expected ";" before "}" token'),
                    ],
                ],
            ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new Judge0Client(pollIntervalMs: 0));

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::CompilationError)
        ->and($submission->score)->toBe(0)
        ->and($submission->compile_output)->toContain('expected ";"');
});

test('mcpcbox client grades submission in a single evaluate call', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->create(['scoring_type' => ScoringType::Icpc]);
    Storage::disk('local')->put('tc/1.in', "2 3\n");
    Storage::disk('local')->put('tc/1.out', "5\n");
    $problem->testCases()->create(['input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1]);

    $submission = Submission::factory()->create(['problem_id' => $problem->id]);

    Http::fake([
        '*/v1/evaluate' => Http::response([
            'request_id' => 'req-123',
            'compiled' => true,
            'compile_output' => null,
            'results' => [
                ['verdict' => 'accepted', 'time_ms' => 11, 'memory_kb' => 2400],
            ],
        ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new McpcboxClient('http://mcpcbox:2359', 'test-secret'));

    Http::assertSent(fn ($request): bool => $request->hasHeader('X-Mcpcbox-Timestamp')
        && $request->hasHeader('X-Mcpcbox-Signature')
        && $request->hasHeader('X-Request-Id'));

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::Accepted)
        ->and($submission->score)->toBe(100)
        ->and($submission->max_time_ms)->toBe(11)
        ->and($submission->max_memory_kb)->toBe(2400);

    Event::assertDispatched(SubmissionJudged::class);
});

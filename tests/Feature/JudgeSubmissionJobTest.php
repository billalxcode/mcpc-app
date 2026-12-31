<?php

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Events\SubmissionJudged;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Grader\McpcboxClient;
use App\Services\Grader\Scoring\ScoringStrategyResolver;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;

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
        '*/v1/evaluate' => Http::response([
            'request_id' => 'req-1',
            'compiled' => true,
            'compile_output' => null,
            'compile_time_ms' => 145,
            'total_time_ms' => 185,
            'results' => [
                ['verdict' => 'accepted', 'time_ms' => 15, 'cpu_time_ms' => 12, 'wall_time_ms' => 15, 'memory_kb' => 2048],
                ['verdict' => 'accepted', 'time_ms' => 25, 'cpu_time_ms' => 20, 'wall_time_ms' => 25, 'memory_kb' => 3072],
            ],
        ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new McpcboxClient('http://mcpcbox:2359', 'test-secret'), new ScoringStrategyResolver);

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::Accepted)
        ->and($submission->score)->toBe(100)
        ->and($submission->max_time_ms)->toBe(25)
        ->and($submission->max_memory_kb)->toBe(3072)
        ->and($submission->compile_time_ms)->toBe(145)
        ->and($submission->total_eval_time_ms)->toBe(185)
        ->and($submission->queue_wait_ms)->not->toBeNull()
        ->and($submission->results)->toHaveCount(2)
        ->and($submission->results[0]->cpu_time_ms)->toBe(12)
        ->and($submission->results[0]->wall_time_ms)->toBe(15);

    Http::assertSent(fn ($request): bool => $request->hasHeader('X-Mcpcbox-Timestamp')
        && $request->hasHeader('X-Mcpcbox-Signature')
        && $request->hasHeader('X-Request-Id'));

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
        '*/v1/evaluate' => Http::response([
            'request_id' => 'req-2',
            'compiled' => true,
            'compile_output' => null,
            'results' => [
                ['verdict' => 'accepted', 'time_ms' => 10, 'memory_kb' => 1024],
                ['verdict' => 'accepted', 'time_ms' => 20, 'memory_kb' => 1024],
                ['verdict' => 'time_limit_exceeded', 'time_ms' => 1000, 'memory_kb' => 2048],
            ],
        ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new McpcboxClient('http://mcpcbox:2359'), new ScoringStrategyResolver);

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::TimeLimitExceeded)
        ->and($submission->score)->toBe(30);
});

test('compilation error stores compile output and zero score', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->create();
    Storage::disk('local')->put('tc/1.in', "1\n");
    Storage::disk('local')->put('tc/1.out', "1\n");
    $problem->testCases()->create(['input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1]);

    $submission = Submission::factory()->create(['problem_id' => $problem->id]);

    Http::fake([
        '*/v1/evaluate' => Http::response([
            'request_id' => 'req-3',
            'compiled' => false,
            'compile_output' => 'error: expected ";" before "}" token',
            'results' => [],
        ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new McpcboxClient('http://mcpcbox:2359'), new ScoringStrategyResolver);

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::CompilationError)
        ->and($submission->score)->toBe(0)
        ->and($submission->compile_output)->toContain('expected ";"');
});

test('icpc fail fast skips remaining test cases cleanly without spurious errors', function () {
    Storage::fake('local');
    Event::fake([SubmissionJudged::class]);

    $problem = Problem::factory()->create(['scoring_type' => ScoringType::Icpc]);
    Storage::disk('local')->put('tc/1.in', "1\n");
    Storage::disk('local')->put('tc/1.out', "1\n");
    Storage::disk('local')->put('tc/2.in', "2\n");
    Storage::disk('local')->put('tc/2.out', "2\n");
    $problem->testCases()->createMany([
        ['input_path' => 'tc/1.in', 'output_path' => 'tc/1.out', 'order' => 1],
        ['input_path' => 'tc/2.in', 'output_path' => 'tc/2.out', 'order' => 2],
    ]);
    $submission = Submission::factory()->create(['problem_id' => $problem->id]);

    Http::fake([
        '*/v1/evaluate' => Http::response([
            'request_id' => 'req-ff',
            'compiled' => true,
            'compile_output' => null,
            'results' => [
                ['verdict' => 'wrong_answer', 'time_ms' => 8, 'memory_kb' => 1024],
            ],
        ], 200),
    ]);

    (new JudgeSubmissionJob($submission))->handle(new McpcboxClient('http://mcpcbox:2359'), new ScoringStrategyResolver);

    $submission->refresh();
    expect($submission->verdict)->toBe(Verdict::WrongAnswer)
        ->and($submission->score)->toBe(0)
        ->and($submission->results)->toHaveCount(1);
});

test('authenticated user can run sample code via problem run endpoint', function () {
    $user = User::factory()->create();
    $problem = Problem::factory()->create(['is_public' => true]);

    Http::fake([
        '*/v1/run' => Http::response([
            'request_id' => 'run-1',
            'compiled' => true,
            'compile_output' => null,
            'compile_time_ms' => 95,
            'verdict' => 'accepted',
            'stdout' => "42\n",
            'time_ms' => 4,
            'memory_kb' => 2048,
        ], 200),
    ]);

    $this->actingAs($user)
        ->postJson("/problems/{$problem->slug}/run", [
            'language_code' => 'cpp23',
            'source_code' => '#include <iostream>
int main(){std::cout << 42;}',
            'stdin' => "20 22\n",
        ])
        ->assertOk()
        ->assertJson([
            'compiled' => true,
            'verdict' => 'accepted',
            'verdict_label' => 'Accepted',
            'stdout' => "42\n",
        ]);
});

test('problem page exposes all nine hardened grader languages', function () {
    $problem = Problem::factory()->create(['is_public' => true]);

    $this->get("/problems/{$problem->slug}")
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Problems/Show', shouldExist: false)
            ->has('languages', 9)
        );
});

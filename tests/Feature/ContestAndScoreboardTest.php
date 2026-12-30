<?php

use App\Enums\ContestType;
use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Contest\ScoreboardService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

test('contest problems are hidden before start time for participants', function () {
    $participant = User::factory()->create();
    $problem = Problem::factory()->create();

    $contest = Contest::factory()->create([
        'slug' => 'upcoming-mcpc',
        'start_at' => now()->addHour(),
        'end_at' => now()->addHours(4),
    ]);
    $contest->problems()->create(['problem_id' => $problem->id, 'label' => 'A', 'order' => 1]);

    $this->actingAs($participant)
        ->get('/contests/upcoming-mcpc/problems/A')
        ->assertForbidden();
});

test('registered participant can submit during running contest and unregistered cannot', function () {
    Queue::fake();

    $registered = User::factory()->create();
    $unregistered = User::factory()->create();
    $problem = Problem::factory()->create(['slug' => 'soal-a', 'is_public' => true]);

    $contest = Contest::factory()->create([
        'slug' => 'running-mcpc',
        'start_at' => now()->subMinutes(10),
        'end_at' => now()->addHours(2),
    ]);
    $contest->problems()->create(['problem_id' => $problem->id, 'label' => 'A', 'order' => 1]);
    $contest->participants()->create(['user_id' => $registered->id, 'registered_at' => now()]);

    $this->actingAs($unregistered)
        ->post('/problems/soal-a/submit', [
            'language_code' => 'cpp20',
            'source_code' => 'int main(){}',
            'contest_id' => $contest->id,
        ])
        ->assertSessionHasErrors('source_code');

    $this->actingAs($registered)
        ->post('/problems/soal-a/submit', [
            'language_code' => 'cpp20',
            'source_code' => 'int main(){}',
            'contest_id' => $contest->id,
        ])
        ->assertRedirect();

    expect(Submission::where('contest_id', $contest->id)->where('user_id', $registered->id)->count())->toBe(1);
});

test('scoreboard computes icpc ranking with penalty, freeze, and majalengka filter', function () {
    $start = now()->subMinutes(60);
    $freeze = now()->subMinutes(10);
    $end = now()->addMinutes(60);

    $contest = Contest::factory()->create([
        'type' => ContestType::Icpc,
        'start_at' => $start,
        'freeze_at' => $freeze,
        'end_at' => $end,
    ]);

    $problemA = Problem::factory()->create();
    $contest->problems()->create(['problem_id' => $problemA->id, 'label' => 'A', 'order' => 1]);

    $mjlUser = User::factory()->majalengkaVerified()->create(['username' => 'mjl_winner']);
    $guestUser = User::factory()->create(['username' => 'guest_runner']);

    $contest->participants()->createMany([
        ['user_id' => $mjlUser->id, 'registered_at' => $start],
        ['user_id' => $guestUser->id, 'registered_at' => $start],
    ]);

    // mjlUser: 1 WA at +10m, then AC at +20m => penalty = 20 + 20 = 40
    Submission::factory()->create([
        'user_id' => $mjlUser->id,
        'problem_id' => $problemA->id,
        'contest_id' => $contest->id,
        'verdict' => Verdict::WrongAnswer,
        'created_at' => $start->copy()->addMinutes(10),
    ]);
    Submission::factory()->create([
        'user_id' => $mjlUser->id,
        'problem_id' => $problemA->id,
        'contest_id' => $contest->id,
        'verdict' => Verdict::Accepted,
        'score' => 100,
        'created_at' => $start->copy()->addMinutes(20),
    ]);

    // guestUser: AC after freeze (at +55m) => ignored while frozen
    Submission::factory()->create([
        'user_id' => $guestUser->id,
        'problem_id' => $problemA->id,
        'contest_id' => $contest->id,
        'verdict' => Verdict::Accepted,
        'score' => 100,
        'created_at' => $start->copy()->addMinutes(55),
    ]);

    $service = new ScoreboardService;

    $allBoard = $service->build($contest, 'all');
    expect($allBoard['is_frozen'])->toBeTrue()
        ->and($allBoard['rows'])->toHaveCount(2)
        ->and($allBoard['rows'][0]['username'])->toBe('mjl_winner')
        ->and($allBoard['rows'][0]['solved_count'])->toBe(1)
        ->and($allBoard['rows'][0]['total_penalty'])->toBe(40)
        ->and($allBoard['rows'][1]['solved_count'])->toBe(0);

    $mjlBoard = $service->build($contest, 'majalengka');
    expect($mjlBoard['rows'])->toHaveCount(1)
        ->and($mjlBoard['rows'][0]['username'])->toBe('mjl_winner');
});

test('scoreboard computes ioi max subtask score per problem', function () {
    $start = now()->subMinutes(30);
    $contest = Contest::factory()->create([
        'type' => ContestType::Ioi,
        'start_at' => $start,
        'freeze_at' => null,
        'end_at' => now()->addHours(2),
    ]);

    $problemA = Problem::factory()->ioi()->create();
    $contest->problems()->create(['problem_id' => $problemA->id, 'label' => 'A', 'order' => 1]);

    $user = User::factory()->create(['username' => 'ioi_coder']);
    $contest->participants()->create(['user_id' => $user->id, 'registered_at' => $start]);

    Submission::factory()->create([
        'user_id' => $user->id,
        'problem_id' => $problemA->id,
        'contest_id' => $contest->id,
        'verdict' => Verdict::WrongAnswer,
        'score' => 45,
        'created_at' => $start->copy()->addMinutes(5),
    ]);
    Submission::factory()->create([
        'user_id' => $user->id,
        'problem_id' => $problemA->id,
        'contest_id' => $contest->id,
        'verdict' => Verdict::WrongAnswer,
        'score' => 30,
        'created_at' => $start->copy()->addMinutes(10),
    ]);

    $board = (new ScoreboardService)->build($contest, 'all');
    expect($board['rows'][0]['total_score'])->toBe(45);
});

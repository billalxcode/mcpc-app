<?php

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

test('participants cannot rejudge submissions and staff can rejudge single or all', function () {
    Queue::fake();

    $participant = User::factory()->create();
    $setter = User::factory()->setter()->create();
    $problem = Problem::factory()->create();

    $sub1 = Submission::factory()->create([
        'problem_id' => $problem->id,
        'verdict' => Verdict::WrongAnswer,
        'score' => 0,
    ]);
    $sub2 = Submission::factory()->create([
        'problem_id' => $problem->id,
        'verdict' => Verdict::Accepted,
        'score' => 100,
    ]);

    $this->actingAs($participant)
        ->post("/submissions/{$sub1->id}/rejudge")
        ->assertForbidden();

    $this->actingAs($setter)
        ->post("/submissions/{$sub1->id}/rejudge")
        ->assertRedirect();

    expect($sub1->fresh()->verdict)->toBe(Verdict::Pending);

    $this->actingAs($setter)
        ->post("/admin/problems/{$problem->id}/rejudge")
        ->assertRedirect();

    expect($sub2->fresh()->verdict)->toBe(Verdict::Pending)
        ->and($sub2->fresh()->score)->toBe(0);

    Queue::assertPushed(JudgeSubmissionJob::class, 3);
});

test('submission endpoint enforces per-minute rate limit', function () {
    Queue::fake();

    $user = User::factory()->create();
    $problem = Problem::factory()->create(['slug' => 'rate-limit-prob', 'is_public' => true]);

    for ($i = 0; $i < 10; $i++) {
        $this->actingAs($user)
            ->post('/problems/rate-limit-prob/submit', [
                'language_code' => 'cpp20',
                'source_code' => 'int main(){return 0;}',
            ])
            ->assertRedirect();
    }

    $this->actingAs($user)
        ->post('/problems/rate-limit-prob/submit', [
            'language_code' => 'cpp20',
            'source_code' => 'int main(){return 0;}',
        ])
        ->assertTooManyRequests();
});

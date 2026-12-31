<?php

use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('public user profile displays solved problems without exposing source code', function () {
    $user = User::factory()->majalengkaVerified()->create(['username' => 'jagoan_mjl']);
    $problem = Problem::factory()->create(['title' => 'Graf Dasar', 'is_public' => true]);

    Submission::factory()->create([
        'user_id' => $user->id,
        'problem_id' => $problem->id,
        'verdict' => Verdict::Accepted,
        'source_code' => '// PRIVATE_SOURCE_SHOULD_NOT_LEAK',
    ]);

    $this->get('/users/jagoan_mjl')
        ->assertOk()
        ->assertSee('jagoan_mjl')
        ->assertSee('Graf Dasar')
        ->assertDontSee('PRIVATE_SOURCE_SHOULD_NOT_LEAK')
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Users/Show', shouldExist: false)
            ->where('profile.solved_count', 1)
            ->where('verdictStatus.total', 1)
            ->has('activityTrend.series', 7)
        );
});

test('user can start virtual contest after contest ends and submit solutions', function () {
    Queue::fake();

    $user = User::factory()->create();
    $problem = Problem::factory()->create(['slug' => 'virtual-prob', 'is_public' => true]);

    $endedContest = Contest::factory()->create([
        'slug' => 'past-contest',
        'start_at' => now()->subHours(5),
        'end_at' => now()->subHours(2),
        'freeze_at' => null,
    ]);
    $endedContest->problems()->create(['problem_id' => $problem->id, 'label' => 'A', 'order' => 1]);

    $this->actingAs($user)
        ->post('/contests/past-contest/virtual')
        ->assertRedirect();

    $this->actingAs($user)
        ->post('/problems/virtual-prob/submit', [
            'language_code' => 'cpp20',
            'source_code' => 'int main(){return 0;}',
            'contest_id' => $endedContest->id,
        ])
        ->assertRedirect();

    expect(Submission::where('contest_id', $endedContest->id)->where('user_id', $user->id)->count())->toBe(1);
});

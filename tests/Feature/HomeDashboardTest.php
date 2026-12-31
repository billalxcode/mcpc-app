<?php

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('home page displays real database metrics for guests', function () {
    Problem::factory()->count(2)->create(['is_public' => true, 'difficulty' => 'easy']);
    Problem::factory()->create(['is_public' => true, 'difficulty' => 'hard']);
    User::factory()->create(['is_majalengka_verified' => true, 'name' => 'Andi Pratama']);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home', shouldExist: false)
            ->where('dashboard.kpis.problems.value', 3)
            ->where('dashboard.kpis.community.value', 1)
            ->where('dashboard.kpis.community.avatars.0', 'Andi Pratama')
            ->has('dashboard.difficultyProgress.items', 3)
            ->has('dashboard.verdictStatus.items', 3)
            ->has('dashboard.activityTrend.series', 7));
});

test('home page scopes solved problems and verdict metrics to authenticated user', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $easy = Problem::factory()->create(['is_public' => true, 'difficulty' => 'easy']);
    $medium = Problem::factory()->create(['is_public' => true, 'difficulty' => 'medium']);

    Submission::factory()->create([
        'user_id' => $user->id,
        'problem_id' => $easy->id,
        'verdict' => Verdict::Accepted,
    ]);
    Submission::factory()->create([
        'user_id' => $other->id,
        'problem_id' => $medium->id,
        'verdict' => Verdict::Accepted,
    ]);

    $this->actingAs($user)
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home', shouldExist: false)
            ->where('dashboard.kpis.problems.value', 1)
            ->where('dashboard.kpis.submissions.value', 1)
            ->where('dashboard.verdictStatus.total', 1)
            ->where('dashboard.difficultyProgress.averagePercent', 50));
});

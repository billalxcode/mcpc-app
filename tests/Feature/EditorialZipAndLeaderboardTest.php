<?php

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('setter can batch import test cases from zip archive', function () {
    Storage::fake('local');
    $setter = User::factory()->setter()->create();
    $problem = Problem::factory()->create();

    $zipPath = tempnam(sys_get_temp_dir(), 'tc_').'.zip';
    $zip = new ZipArchive;
    $zip->open($zipPath, ZipArchive::CREATE);
    $zip->addFromString('1.in', "1 2\n");
    $zip->addFromString('1.out', "3\n");
    $zip->addFromString('2.in', "4 5\n");
    $zip->addFromString('2.out', "9\n");
    $zip->addFromString('unpaired.in', "orphan\n");
    $zip->close();

    $uploaded = new UploadedFile($zipPath, 'cases.zip', 'application/zip', null, true);

    $this->actingAs($setter)
        ->post("/admin/problems/{$problem->id}/test-cases/zip", [
            'archive' => $uploaded,
        ])
        ->assertRedirect();

    expect($problem->testCases()->count())->toBe(2);
    @unlink($zipPath);
});

test('editorial is only visible to solved participants or staff', function () {
    $unsolvedUser = User::factory()->create();
    $solvedUser = User::factory()->create();
    $setter = User::factory()->setter()->create();

    $problem = Problem::factory()->create([
        'slug' => 'editorial-test',
        'editorial_md' => 'SECRET_EDITORIAL_SOLUTION',
        'is_public' => true,
    ]);

    Submission::factory()->create([
        'user_id' => $solvedUser->id,
        'problem_id' => $problem->id,
        'verdict' => Verdict::Accepted,
        'score' => 100,
    ]);

    $this->actingAs($unsolvedUser)
        ->get('/problems/editorial-test')
        ->assertOk()
        ->assertDontSee('SECRET_EDITORIAL_SOLUTION');

    $this->actingAs($solvedUser)
        ->get('/problems/editorial-test')
        ->assertOk()
        ->assertSee('SECRET_EDITORIAL_SOLUTION');

    $this->actingAs($setter)
        ->get('/problems/editorial-test')
        ->assertOk()
        ->assertSee('SECRET_EDITORIAL_SOLUTION');
});

test('global leaderboard ranks by solved problems and filters majalengka', function () {
    $mjlUser = User::factory()->majalengkaVerified()->create(['username' => 'mjl_top']);
    $guestUser = User::factory()->create(['username' => 'guest_top']);

    $p1 = Problem::factory()->create();
    $p2 = Problem::factory()->create();

    Submission::factory()->create(['user_id' => $mjlUser->id, 'problem_id' => $p1->id, 'verdict' => Verdict::Accepted]);
    Submission::factory()->create(['user_id' => $mjlUser->id, 'problem_id' => $p2->id, 'verdict' => Verdict::Accepted]);
    Submission::factory()->create(['user_id' => $guestUser->id, 'problem_id' => $p1->id, 'verdict' => Verdict::Accepted]);

    $this->get('/leaderboard')
        ->assertOk()
        ->assertSee('mjl_top')
        ->assertSee('guest_top');

    $this->get('/leaderboard?region=majalengka')
        ->assertOk()
        ->assertSee('mjl_top')
        ->assertDontSee('guest_top');
});

test('global leaderboard computes real stats, solve tiers, and language breakdown', function () {
    $mjlUser = User::factory()->majalengkaVerified()->create(['username' => 'mjl_solver', 'name' => 'Raka Majalengka']);
    $guestUser = User::factory()->create(['username' => 'guest_zero', 'name' => 'Budi Umum']);

    $p1 = Problem::factory()->create(['is_public' => true, 'author_id' => $mjlUser->id]);
    $p2 = Problem::factory()->create(['is_public' => true, 'author_id' => $mjlUser->id]);

    Submission::factory()->create(['user_id' => $mjlUser->id, 'problem_id' => $p1->id, 'verdict' => Verdict::Accepted, 'language_code' => 'rust']);
    Submission::factory()->create(['user_id' => $mjlUser->id, 'problem_id' => $p2->id, 'verdict' => Verdict::Accepted, 'language_code' => 'rust']);
    Submission::factory()->create(['user_id' => $guestUser->id, 'problem_id' => $p1->id, 'verdict' => Verdict::WrongAnswer, 'language_code' => 'cpp20']);

    $this->get('/leaderboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Leaderboard/Index', shouldExist: false)
            ->where('stats.publicProblemsCount', 2)
            ->where('stats.regionBreakdown.all', 2)
            ->where('stats.regionBreakdown.majalengka', 1)
            ->where('stats.regionBreakdown.general', 1)
            ->where('stats.kpis.activeSolvers', 1)
            ->where('stats.kpis.totalParticipants', 2)
            ->where('stats.kpis.totalAccepted', 2)
            ->where('stats.kpis.totalSubmissions', 3)
            ->where('stats.kpis.acceptanceRate', 67)
            ->where('stats.solveTiers.0.count', 1)
            ->where('stats.solveTiers.1.count', 1)
            ->where('stats.languageBreakdown.0.code', 'rust')
            ->where('stats.languageBreakdown.0.count', 2)
            ->where('rows.0.preferred_language', 'rust')
            ->where('rows.0.acceptance_rate', 100));

    $this->get('/leaderboard?region=majalengka')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.regionBreakdown.all', 2)
            ->where('stats.kpis.totalParticipants', 1)
            ->where('stats.kpis.acceptanceRate', 100));
});

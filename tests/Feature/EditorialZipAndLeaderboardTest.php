<?php

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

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

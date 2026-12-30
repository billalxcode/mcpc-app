<?php

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('public problems are visible and private problems are hidden from participants', function () {
    Problem::factory()->create(['title' => 'Public Problem', 'slug' => 'public-problem', 'is_public' => true]);
    Problem::factory()->create(['title' => 'Private Draft', 'slug' => 'private-draft', 'is_public' => false]);

    $this->get('/problems')
        ->assertOk()
        ->assertSee('Public Problem')
        ->assertDontSee('Private Draft');

    $this->get('/problems/private-draft')->assertNotFound();
});

test('authenticated user can submit solution and dispatch judge job', function () {
    Queue::fake();
    Storage::fake('local');

    $user = User::factory()->create();
    $problem = Problem::factory()->create(['slug' => 'a-plus-b', 'is_public' => true]);

    Storage::disk('local')->put('samples/1.in', "1 2\n");
    Storage::disk('local')->put('samples/1.out', "3\n");
    $problem->testCases()->create([
        'input_path' => 'samples/1.in',
        'output_path' => 'samples/1.out',
        'is_sample' => true,
        'order' => 1,
    ]);

    $response = $this->actingAs($user)->post('/problems/a-plus-b/submit', [
        'language_code' => 'cpp20',
        'source_code' => "#include <iostream>\nint main(){return 0;}",
    ]);

    $submission = Submission::firstOrFail();
    $response->assertRedirect(route('submissions.show', $submission));

    expect($submission->verdict)->toBe(Verdict::Pending)
        ->and($submission->problem_id)->toBe($problem->id)
        ->and($submission->user_id)->toBe($user->id);

    Queue::assertPushed(JudgeSubmissionJob::class, fn (JudgeSubmissionJob $job): bool => $job->submission->id === $submission->id);
});

test('source code is only visible to submission owner or setter/admin', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $admin = User::factory()->admin()->create();

    $submission = Submission::factory()->create([
        'user_id' => $owner->id,
        'source_code' => '// secret-solution-code',
    ]);

    $this->actingAs($owner)
        ->get("/submissions/{$submission->id}")
        ->assertOk()
        ->assertSee('secret-solution-code');

    $this->actingAs($otherUser)
        ->get("/submissions/{$submission->id}")
        ->assertOk()
        ->assertDontSee('secret-solution-code');

    $this->actingAs($admin)
        ->get("/submissions/{$submission->id}")
        ->assertOk()
        ->assertSee('secret-solution-code');
});

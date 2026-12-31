<?php

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Contest;
use App\Models\Course;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Grader\GraderClientInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

test('api v1 auth register, token, profile, avatar, and logout flow works', function () {
    Storage::fake('public');

    $register = $this->postJson('/api/v1/auth/register', [
        'name' => 'Raka API',
        'username' => 'raka_api',
        'email' => 'raka@api.test',
        'password' => 'secret1234',
        'password_confirmation' => 'secret1234',
        'device_name' => 'pest-client',
    ])->assertCreated()->assertJsonPath('user.username', 'raka_api');

    $token = $register->json('token');
    expect($token)->toBeString()->not->toBeEmpty();

    $this->getJson('/api/v1/me')->assertUnauthorized();

    $this->withToken($token)
        ->getJson('/api/v1/me')
        ->assertOk()
        ->assertJsonPath('user.email', 'raka@api.test');

    $this->withToken($token)
        ->patchJson('/api/v1/profile', ['name' => 'Raka Updated', 'city' => 'Majalengka'])
        ->assertOk()
        ->assertJsonPath('user.name', 'Raka Updated');

    $this->withToken($token)
        ->postJson('/api/v1/profile/avatar', ['avatar' => UploadedFile::fake()->image('me.png', 100, 100)])
        ->assertOk()
        ->assertJsonStructure(['user' => ['avatar_url']]);

    $this->withToken($token)
        ->deleteJson('/api/v1/profile/avatar')
        ->assertOk()
        ->assertJsonPath('user.avatar_url', null);

    $this->withToken($token)
        ->postJson('/api/v1/auth/logout')
        ->assertOk();

    $this->postJson('/api/v1/auth/token', [
        'email' => 'raka@api.test',
        'password' => 'wrong-pass',
    ])->assertUnprocessable();

    $this->postJson('/api/v1/auth/token', [
        'email' => 'raka@api.test',
        'password' => 'secret1234',
    ])->assertOk()->assertJsonStructure(['user' => ['id', 'username'], 'token']);
});

test('api v1 problems, run, submissions, editorial gate, and rejudge permissions work', function () {
    Bus::fake();
    $user = User::factory()->create();
    $other = User::factory()->create();
    $setter = User::factory()->setter()->create();

    $problem = Problem::factory()->create([
        'slug' => 'api-sum',
        'is_public' => true,
        'editorial_md' => 'API_EDITORIAL_SECRET',
    ]);

    $this->getJson('/api/v1/languages')
        ->assertOk()
        ->assertJsonCount(9, 'languages');

    $this->getJson('/api/v1/problems')
        ->assertOk()
        ->assertJsonPath('data.0.slug', 'api-sum');

    $this->getJson('/api/v1/problems/api-sum')
        ->assertOk()
        ->assertJsonPath('problem.editorial_md', null)
        ->assertJsonPath('problem.can_view_editorial', false);

    $mockGrader = Mockery::mock(GraderClientInterface::class);
    $mockGrader->shouldReceive('runSample')->once()->andReturn([
        'compiled' => true, 'compile_output' => null, 'compile_time_ms' => 12,
        'verdict' => Verdict::Accepted, 'stdout' => "42\n", 'time_ms' => 3, 'memory_kb' => 1024,
    ]);
    $this->app->instance(GraderClientInterface::class, $mockGrader);

    Sanctum::actingAs($user);
    $this->postJson('/api/v1/problems/api-sum/run', [
        'language_code' => 'cpp20',
        'source_code' => 'int main() {}',
        'stdin' => '42',
    ])->assertOk()->assertJsonPath('stdout', "42\n");

    $submit = $this->postJson('/api/v1/problems/api-sum/submit', [
        'language_code' => 'rust',
        'source_code' => 'fn main() {}',
    ])->assertCreated()->assertJsonPath('data.language_code', 'rust');

    Bus::assertDispatched(JudgeSubmissionJob::class);

    $subId = $submit->json('data.id');
    Submission::query()->whereKey($subId)->update(['verdict' => Verdict::Accepted, 'score' => 100]);

    $this->getJson('/api/v1/problems/api-sum')
        ->assertOk()
        ->assertJsonPath('problem.editorial_md', 'API_EDITORIAL_SECRET');

    $this->getJson("/api/v1/submissions/{$subId}")
        ->assertOk()
        ->assertJsonPath('submission.can_view_source', true)
        ->assertJsonPath('submission.source_code', 'fn main() {}');

    $this->postJson("/api/v1/submissions/{$subId}/rejudge")->assertForbidden();

    Sanctum::actingAs($other);
    $this->getJson("/api/v1/submissions/{$subId}")
        ->assertOk()
        ->assertJsonPath('submission.can_view_source', false)
        ->assertJsonPath('submission.source_code', null);

    Sanctum::actingAs($setter);
    $this->postJson("/api/v1/submissions/{$subId}/rejudge")->assertOk();
});

test('api v1 contests, courses, and leaderboard endpoints return structured json', function () {
    $mjl = User::factory()->majalengkaVerified()->create(['username' => 'mjl_api']);
    $contest = Contest::factory()->create(['slug' => 'api-contest', 'is_public' => true]);
    $course = Course::factory()->create(['slug' => 'api-course', 'is_published' => true]);

    Sanctum::actingAs($mjl);

    $this->getJson('/api/v1/contests')
        ->assertOk()
        ->assertJsonPath('data.0.slug', 'api-contest');

    $this->postJson("/api/v1/contests/{$contest->slug}/register")->assertOk();

    $this->getJson("/api/v1/contests/{$contest->slug}/scoreboard")
        ->assertOk()
        ->assertJsonPath('contest.slug', 'api-contest');

    $this->getJson('/api/v1/courses')
        ->assertOk()
        ->assertJsonPath('data.0.slug', $course->slug);

    $this->getJson("/api/v1/courses/{$course->slug}")
        ->assertOk()
        ->assertJsonPath('course.slug', $course->slug);

    $this->getJson('/api/v1/leaderboard?region=majalengka')
        ->assertOk()
        ->assertJsonPath('region', 'majalengka')
        ->assertJsonPath('rows.0.username', 'mjl_api');
});

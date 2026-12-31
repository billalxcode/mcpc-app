<?php

use App\Enums\UserRole;
use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('user can register with institution and city as participant', function () {
    $response = $this->post('/register', [
        'name' => 'Budi Santoso',
        'username' => 'budi_mjl',
        'email' => 'budi@example.com',
        'institution' => 'SMAN 1 Majalengka',
        'city' => 'Majalengka',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertRedirect(route('home'));
    $this->assertAuthenticated();

    $user = User::where('email', 'budi@example.com')->firstOrFail();
    expect($user->username)->toBe('budi_mjl')
        ->and($user->role)->toBe(UserRole::Participant)
        ->and($user->institution)->toBe('SMAN 1 Majalengka')
        ->and($user->city)->toBe('Majalengka')
        ->and($user->is_majalengka_verified)->toBeFalse();
});

test('user can login and logout', function () {
    $user = User::factory()->create([
        'email' => 'coder@mcpc.id',
        'password' => 'secret123',
    ]);

    $this->post('/login', [
        'email' => 'coder@mcpc.id',
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->post('/login', [
        'email' => 'coder@mcpc.id',
        'password' => 'secret123',
    ])->assertRedirect(route('home'));

    $this->assertAuthenticatedAs($user);

    $this->post('/logout')->assertRedirect(route('home'));
    $this->assertGuest();
});

test('authenticated user can update their profile', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch('/profile', [
            'name' => 'Nama Baru',
            'institution' => 'Universitas Majalengka',
            'city' => 'Majalengka',
        ])
        ->assertRedirect();

    $user->refresh();

    expect($user->name)->toBe('Nama Baru')
        ->and($user->institution)->toBe('Universitas Majalengka')
        ->and($user->city)->toBe('Majalengka');
});

test('profile edit page includes user submission telemetry and verdict distribution', function () {
    $user = User::factory()->create(['is_majalengka_verified' => true]);
    $problem = Problem::factory()->create();
    Submission::factory()->create([
        'user_id' => $user->id,
        'problem_id' => $problem->id,
        'verdict' => Verdict::Accepted,
        'score' => 100,
    ]);

    $this->actingAs($user)
        ->get('/profile')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Profile/Edit', shouldExist: false)
            ->where('profile.username', $user->username)
            ->where('profile.solved_count', 1)
            ->where('profile.total_submissions', 1)
            ->where('verdictStatus.total', 1)
            ->has('notifications', 1)
            ->where('notifications.0.type', 'submission')
        );
});

test('authenticated user can upload, replace, and remove their avatar', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('first.png', 120, 120)])
        ->assertRedirect();

    $user->refresh();
    $firstPath = $user->avatar_path;
    expect($firstPath)->not->toBeNull()
        ->and($user->avatarUrl())->toBe('/storage/'.$firstPath);
    Storage::disk('public')->assertExists($firstPath);

    $this->actingAs($user)
        ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->image('second.webp', 120, 120)])
        ->assertRedirect();

    $user->refresh();
    expect($user->avatar_path)->not->toBe($firstPath);
    Storage::disk('public')->assertMissing($firstPath);
    Storage::disk('public')->assertExists($user->avatar_path);

    $this->actingAs($user)
        ->delete('/profile/avatar')
        ->assertRedirect();

    $user->refresh();
    expect($user->avatar_path)->toBeNull()
        ->and($user->avatarUrl())->toBeNull();
});

test('avatar upload rejects invalid file types such as svg', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/profile/avatar', ['avatar' => UploadedFile::fake()->create('xss.svg', 10, 'image/svg+xml')])
        ->assertSessionHasErrors('avatar');

    expect($user->fresh()->avatar_path)->toBeNull();
});

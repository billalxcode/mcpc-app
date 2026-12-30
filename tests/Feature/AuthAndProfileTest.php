<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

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

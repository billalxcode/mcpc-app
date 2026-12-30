<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('non admin users cannot access majalengka verification endpoints', function () {
    $participant = User::factory()->create();
    $setter = User::factory()->setter()->create();
    $target = User::factory()->create();

    $this->actingAs($participant)
        ->get('/admin/participants')
        ->assertForbidden();

    $this->actingAs($setter)
        ->patch("/admin/participants/{$target->id}/verify-majalengka")
        ->assertForbidden();
});

test('admin can view participants and toggle majalengka regional verification', function () {
    $admin = User::factory()->admin()->create();
    $participant = User::factory()->create([
        'username' => 'anak_majalengka',
        'city' => 'Majalengka',
        'is_majalengka_verified' => false,
    ]);

    $this->actingAs($admin)
        ->get('/admin/participants?search=anak_majalengka')
        ->assertOk();

    $this->actingAs($admin)
        ->patch("/admin/participants/{$participant->id}/verify-majalengka")
        ->assertRedirect();

    $participant->refresh();
    expect($participant->is_majalengka_verified)->toBeTrue()
        ->and($participant->majalengka_verified_at)->not->toBeNull();

    $this->actingAs($admin)
        ->patch("/admin/participants/{$participant->id}/verify-majalengka")
        ->assertRedirect();

    $participant->refresh();
    expect($participant->is_majalengka_verified)->toBeFalse()
        ->and($participant->majalengka_verified_at)->toBeNull();
});

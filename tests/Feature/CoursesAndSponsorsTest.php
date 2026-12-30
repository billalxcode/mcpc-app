<?php

use App\Models\Course;
use App\Models\Problem;
use App\Models\Sponsor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('published courses are visible and draft courses are hidden', function () {
    Course::factory()->create(['title' => 'Pemrograman Dasar', 'slug' => 'pemrograman-dasar', 'is_published' => true]);
    Course::factory()->create(['title' => 'Draft Course', 'slug' => 'draft-course', 'is_published' => false]);

    $this->get('/courses')
        ->assertOk()
        ->assertSee('Pemrograman Dasar')
        ->assertDontSee('Draft Course');

    $this->get('/courses/draft-course')->assertNotFound();
});

test('setter can create course with chapter, lesson, and problem item', function () {
    $setter = User::factory()->setter()->create();
    $problem = Problem::factory()->create();

    $this->actingAs($setter)
        ->post('/admin/courses', [
            'title' => 'Algoritma Lanjutan',
            'slug' => 'algoritma-lanjutan',
            'description_md' => 'Materi DP dan Graf.',
            'is_published' => true,
        ])
        ->assertRedirect();

    $course = Course::where('slug', 'algoritma-lanjutan')->firstOrFail();

    $this->actingAs($setter)
        ->post("/admin/courses/{$course->id}/chapters", [
            'title' => 'Dynamic Programming',
            'slug' => 'dp',
        ])
        ->assertRedirect();

    $chapter = $course->chapters()->firstOrFail();

    $this->actingAs($setter)
        ->post("/admin/courses/{$course->id}/chapters/{$chapter->id}/items", [
            'title' => 'Pengenalan DP',
            'type' => 'lesson',
            'content_md' => '# Pengenalan DP',
        ])
        ->assertRedirect();

    $this->actingAs($setter)
        ->post("/admin/courses/{$course->id}/chapters/{$chapter->id}/items", [
            'title' => 'Latihan Knapsack',
            'type' => 'problem',
            'problem_id' => $problem->id,
        ])
        ->assertRedirect();

    expect($chapter->items()->count())->toBe(2);
});

test('admin can manage sponsors and active sponsors show on home page', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post('/admin/sponsors', [
            'name' => 'Diskominfo Majalengka',
            'website_url' => 'https://majalengkakab.go.id',
            'tier' => 'platinum',
        ])
        ->assertRedirect();

    $sponsor = Sponsor::where('name', 'Diskominfo Majalengka')->firstOrFail();

    $this->get('/')
        ->assertOk()
        ->assertSee('Diskominfo Majalengka');

    $this->actingAs($admin)
        ->patch("/admin/sponsors/{$sponsor->id}/toggle")
        ->assertRedirect();

    $this->get('/')
        ->assertOk()
        ->assertDontSee('Diskominfo Majalengka');
});

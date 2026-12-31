<?php

use App\Enums\Verdict;
use App\Models\Course;
use App\Models\Problem;
use App\Models\Sponsor;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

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

test('course detail includes lessons and enriched exercise metadata', function () {
    $course = Course::factory()->create(['title' => 'Pemrograman Dasar', 'slug' => 'pemrograman-dasar', 'is_published' => true]);
    $chapter = $course->chapters()->create(['slug' => 'pendahuluan', 'title' => 'Pengenalan', 'order' => 1]);
    $problem = Problem::factory()->create(['slug' => 'a-plus-b', 'title' => 'A + B Problem', 'difficulty' => 'easy', 'is_public' => true]);
    Submission::factory()->create(['problem_id' => $problem->id, 'verdict' => Verdict::Accepted, 'score' => 100]);

    $chapter->items()->create(['title' => 'Struktur C++', 'type' => 'lesson', 'content_md' => "```cpp\nint main() {}\n```", 'order' => 1]);
    $chapter->items()->create(['title' => 'Latihan A+B', 'type' => 'problem', 'problem_id' => $problem->id, 'order' => 2]);

    $this->get('/courses/pemrograman-dasar')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Courses/Show', shouldExist: false)
            ->has('course.chapters', 1)
            ->has('course.chapters.0.items', 2)
            ->where('course.chapters.0.items.1.problem.slug', 'a-plus-b')
            ->where('course.chapters.0.items.1.problem.accepted_count', 1)
            ->where('course.chapters.0.items.1.problem.submissions_count', 1)
        );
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

<?php

use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\ChapterItemPrerequisite;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('user can complete reading, pass quiz with score tracking, and unlock gated next chapter', function () {
    $user = User::factory()->create();
    $course = Course::factory()->create(['slug' => 'lms-course', 'is_published' => true]);

    $ch1 = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-1', 'title' => 'Bab 1', 'order' => 1]);
    $ch2 = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-2', 'title' => 'Bab 2', 'order' => 2, 'require_previous_chapter' => true]);

    $reading = ChapterItem::create(['chapter_id' => $ch1->id, 'title' => 'Materi 1', 'type' => 'reading', 'content_md' => 'Halo', 'order' => 1]);
    $exam = ChapterItem::create([
        'chapter_id' => $ch1->id, 'title' => 'Ujian Bab 1', 'type' => 'examination',
        'passing_score' => 70, 'min_correct' => 1, 'allow_retake' => true, 'max_attempts' => 2, 'order' => 2,
    ]);
    $nextReading = ChapterItem::create(['chapter_id' => $ch2->id, 'title' => 'Materi Bab 2', 'type' => 'reading', 'content_md' => 'Lanjut', 'order' => 1]);

    ChapterItemPrerequisite::create(['chapter_item_id' => $exam->id, 'required_item_id' => $reading->id]);

    $q = AssessmentQuestion::create(['chapter_item_id' => $exam->id, 'question_md' => '1+1?', 'points' => 1, 'order' => 1]);
    $right = $q->options()->create(['label' => '2', 'is_correct' => true, 'order' => 1]);
    $wrong = $q->options()->create(['label' => '3', 'is_correct' => false, 'order' => 2]);

    $this->actingAs($user)
        ->get('/courses/lms-course')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('course.chapters.0.items.1.locked', true)
            ->where('course.chapters.1.locked', true));

    $this->actingAs($user)->post("/courses/lms-course/items/{$nextReading->id}/complete")->assertForbidden();

    $this->actingAs($user)->post("/courses/lms-course/items/{$reading->id}/complete")->assertRedirect();

    $this->actingAs($user)->post("/courses/lms-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $wrong->id],
    ])->assertRedirect();

    $this->actingAs($user)
        ->get('/courses/lms-course')
        ->assertInertia(fn (Assert $page) => $page
            ->where('course.chapters.0.items.1.status', 'failed')
            ->where('course.chapters.0.items.1.latest_attempt.wrong_count', 1)
            ->where('course.chapters.1.locked', true));

    $this->actingAs($user)->post("/courses/lms-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $right->id],
    ])->assertRedirect();

    $this->actingAs($user)
        ->get('/courses/lms-course')
        ->assertInertia(fn (Assert $page) => $page
            ->where('course.chapters.0.items.1.status', 'passed')
            ->where('course.chapters.0.items.1.best_score', 100)
            ->where('course.chapters.0.items.1.can_attempt', false)
            ->where('course.chapters.1.locked', false));

    $this->actingAs($user)->post("/courses/lms-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $right->id],
    ])->assertForbidden();
});

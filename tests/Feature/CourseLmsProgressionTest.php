<?php

use App\Enums\Verdict;
use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\ChapterItemPrerequisite;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\User;
use App\Services\Grader\GraderClientInterface;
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

test('admin can manage chapter gating, quiz questions, and step prerequisites', function () {
    $admin = User::factory()->admin()->create();
    $course = Course::factory()->create(['slug' => 'admin-lms']);
    $ch1 = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-1', 'title' => 'Bab 1', 'order' => 1]);
    $ch2 = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-2', 'title' => 'Bab 2', 'order' => 2]);

    $this->actingAs($admin)
        ->patch("/admin/courses/{$course->id}/chapters/{$ch2->id}", ['require_previous_chapter' => true])
        ->assertRedirect();
    expect($ch2->fresh()->require_previous_chapter)->toBeTrue();

    $this->actingAs($admin)
        ->post("/admin/courses/{$course->id}/chapters/{$ch1->id}/items", [
            'title' => 'Materi Awal', 'type' => 'reading', 'content_md' => 'Intro',
        ])->assertRedirect();

    $this->actingAs($admin)
        ->post("/admin/courses/{$course->id}/chapters/{$ch1->id}/items", [
            'title' => 'Kuis Evaluasi', 'type' => 'quiz', 'passing_score' => 80, 'min_correct' => 1, 'allow_retake' => true,
        ])->assertRedirect();

    $reading = $ch1->items()->where('type', 'reading')->firstOrFail();
    $quiz = $ch1->items()->where('type', 'quiz')->firstOrFail();

    $this->actingAs($admin)
        ->post("/admin/courses/{$course->id}/items/{$quiz->id}/prerequisites", [
            'required_item_id' => $reading->id, 'min_score' => 100,
        ])->assertRedirect();

    $this->actingAs($admin)
        ->post("/admin/courses/{$course->id}/items/{$quiz->id}/questions", [
            'question_md' => 'Berapa sizeof(char)?',
            'points' => 2,
            'options' => [
                ['label' => '1 byte', 'is_correct' => true],
                ['label' => '8 byte', 'is_correct' => false],
            ],
        ])->assertRedirect();

    $this->actingAs($admin)
        ->get("/admin/courses/{$course->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('course.chapters.1.require_previous_chapter', true)
            ->has('course.chapters.0.items.1.prerequisites', 1)
            ->has('course.chapters.0.items.1.questions', 1)
            ->where('course.chapters.0.items.1.questions.0.options.0.is_correct', true));
});

test('timed examination enforces deadline and admin can reset user attempts', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $course = Course::factory()->create(['slug' => 'timed-course', 'is_published' => true]);
    $ch = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-1', 'title' => 'Bab 1', 'order' => 1]);
    $exam = ChapterItem::create([
        'chapter_id' => $ch->id, 'title' => 'Ujian Berwaktu', 'type' => 'examination',
        'passing_score' => 100, 'allow_retake' => false, 'time_limit_minutes' => 10, 'order' => 1,
    ]);
    $q = AssessmentQuestion::create(['chapter_item_id' => $exam->id, 'question_md' => '2+2?', 'points' => 1, 'order' => 1]);
    $right = $q->options()->create(['label' => '4', 'is_correct' => true, 'order' => 1]);
    $wrong = $q->options()->create(['label' => '5', 'is_correct' => false, 'order' => 2]);

    $this->actingAs($user)->post("/courses/timed-course/items/{$exam->id}/start")->assertRedirect();

    $this->travel(11)->minutes();
    $this->actingAs($user)->post("/courses/timed-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $right->id],
    ])->assertStatus(422);

    $this->travelBack();
    $this->actingAs($user)->post("/courses/timed-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $wrong->id],
    ])->assertRedirect();

    $this->actingAs($user)->post("/courses/timed-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $right->id],
    ])->assertForbidden();

    $this->actingAs($admin)
        ->delete("/admin/courses/{$course->id}/items/{$exam->id}/users/{$user->id}/reset")
        ->assertRedirect();

    $this->actingAs($user)->post("/courses/timed-course/items/{$exam->id}/attempt", [
        'answers' => [$q->id => $right->id],
    ])->assertRedirect();

    $this->actingAs($user)
        ->get('/courses/timed-course')
        ->assertInertia(fn (Assert $page) => $page
            ->where('course.chapters.0.items.0.status', 'passed')
            ->where('course.chapters.0.items.0.best_score', 100));
});

test('course certificate is issued upon completing all required items and visible publicly', function () {
    $user = User::factory()->create(['username' => 'lulus_coder', 'name' => 'Lulus Coder']);
    $course = Course::factory()->create(['slug' => 'cert-course', 'title' => 'Kursus Sertifikat', 'is_published' => true]);
    $ch = CourseChapter::create(['course_id' => $course->id, 'slug' => 'bab-1', 'title' => 'Bab 1', 'order' => 1]);
    $reading = ChapterItem::create(['chapter_id' => $ch->id, 'title' => 'Materi', 'type' => 'reading', 'content_md' => 'Ok', 'order' => 1]);
    $quiz = ChapterItem::create(['chapter_id' => $ch->id, 'title' => 'Ujian', 'type' => 'examination', 'passing_score' => 100, 'order' => 2]);
    $q = AssessmentQuestion::create(['chapter_item_id' => $quiz->id, 'question_md' => '1+1?', 'points' => 1, 'order' => 1]);
    $right = $q->options()->create(['label' => '2', 'is_correct' => true, 'order' => 1]);

    $this->actingAs($user)
        ->get('/courses/cert-course')
        ->assertInertia(fn (Assert $page) => $page->where('course.certificate', null));

    $this->actingAs($user)->post("/courses/cert-course/items/{$reading->id}/complete")->assertRedirect();
    $this->actingAs($user)->post("/courses/cert-course/items/{$quiz->id}/attempt", ['answers' => [$q->id => $right->id]])->assertRedirect();

    $response = $this->actingAs($user)->get('/courses/cert-course')->assertOk();
    $code = $response->original->getData()['page']['props']['course']['certificate']['certificate_code'];

    expect($code)->toStartWith('MCPC-');

    $this->get("/certificates/{$code}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Courses/Certificate', shouldExist: false)
            ->where('certificate.recipient.username', 'lulus_coder')
            ->where('certificate.course.title', 'Kursus Sertifikat')
            ->where('certificate.final_score', 100));

    $this->get('/users/lulus_coder')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('certificates', 1)
            ->where('certificates.0.certificate_code', $code));
});

test('course reading playground executes code through sandbox grader', function () {
    $course = Course::factory()->create(['slug' => 'play-course', 'is_published' => true]);

    $mockGrader = Mockery::mock(GraderClientInterface::class);
    $mockGrader->shouldReceive('runSample')->once()->andReturn([
        'compiled' => true, 'compile_output' => null, 'compile_time_ms' => 9,
        'verdict' => Verdict::Accepted, 'stdout' => "5000050000\n", 'time_ms' => 2, 'memory_kb' => 1024,
    ]);
    $this->app->instance(GraderClientInterface::class, $mockGrader);

    $this->postJson('/courses/play-course/run', [
        'language_code' => 'cpp20',
        'source_code' => 'int main() {}',
        'stdin' => '',
    ])->assertOk()
        ->assertJsonPath('compiled', true)
        ->assertJsonPath('stdout', "5000050000\n");
});

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Services\Course\AssessmentGradingService;
use App\Services\Course\CourseProgressionService;
use App\Services\Grader\GraderClientInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function __construct(
        private CourseProgressionService $progression,
        private AssessmentGradingService $grading,
    ) {}

    public function index(): JsonResponse
    {
        $courses = Course::query()
            ->where('is_published', true)
            ->with(['chapters:id,course_id,slug,title', 'chapters.items:id,chapter_id,type,problem_id'])
            ->orderBy('order')
            ->get()
            ->map(fn (Course $c): array => [
                'id' => $c->id, 'slug' => $c->slug, 'title' => $c->title,
                'chapters_count' => $c->chapters->count(),
                'lessons_count' => $c->chapters->flatMap(fn (CourseChapter $ch) => $ch->items)->where('type', 'lesson')->count(),
                'problems_count' => $c->chapters->flatMap(fn (CourseChapter $ch) => $ch->items)->where('type', 'problem')->count(),
            ]);

        return response()->json(['data' => $courses]);
    }

    public function show(Request $request, Course $course): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $course->is_published && ! $user?->isSetterOrAdmin()) {
            abort(404);
        }
        $course->load(['chapters.items.problem:id,slug,title,scoring_type,difficulty', 'chapters.items.prerequisites.requiredItem:id,title']);
        $state = $this->progression->buildCourseState($course, $user);

        return response()->json([
            'course' => [
                'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
                'description_md' => $course->description_md, 'summary' => $state['summary'],
                'certificate' => $state['certificate'],
                'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => [
                    'id' => $ch->id, 'slug' => $ch->slug, 'title' => $ch->title,
                    'locked' => ($state['chapter_locks'][$ch->id] ?? null) !== null,
                    'lock_reason' => $state['chapter_locks'][$ch->id] ?? null,
                    'items' => $ch->items->map(fn (ChapterItem $item): array => [
                        'id' => $item->id, 'type' => $item->normalizedType(), 'title' => $item->title,
                        'problem_slug' => $item->problem?->slug,
                        'status' => ($state['item_locks'][$item->id] ?? null) !== null ? 'locked' : ($state['resolved'][$item->id]['status'] ?? 'not_started'),
                        'best_score' => $state['resolved'][$item->id]['best_score'] ?? 0,
                        'locked' => ($state['item_locks'][$item->id] ?? null) !== null,
                        'lock_reason' => $state['item_locks'][$item->id] ?? null,
                    ]),
                ]),
            ],
        ]);
    }

    public function completeReading(Request $request, Course $course, ChapterItem $item): JsonResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $progress = $this->grading->markReadingCompleted($request->user(), $item);

        return response()->json(['progress' => $progress]);
    }

    public function startAttempt(Request $request, Course $course, ChapterItem $item): JsonResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $progress = $this->grading->startAttempt($request->user(), $item);

        return response()->json(['progress' => $progress]);
    }

    public function submitAttempt(Request $request, Course $course, ChapterItem $item): JsonResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $validated = $request->validate(['answers' => ['required', 'array']]);
        $attempt = $this->grading->submitAttempt($request->user(), $item, $validated['answers']);

        return response()->json(['attempt' => $attempt], 201);
    }

    public function runCode(Request $request, Course $course, GraderClientInterface $grader): JsonResponse
    {
        return app(\App\Http\Controllers\CourseController::class)->runCode($request, $course, $grader);
    }
}

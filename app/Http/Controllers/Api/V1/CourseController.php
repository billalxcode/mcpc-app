<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends Controller
{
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
        if (! $course->is_published && ! $request->user('sanctum')?->isSetterOrAdmin()) {
            abort(404);
        }
        $course->load('chapters.items.problem:id,slug,title,scoring_type,difficulty');

        return response()->json([
            'course' => [
                'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
                'description_md' => $course->description_md,
                'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => [
                    'id' => $ch->id, 'slug' => $ch->slug, 'title' => $ch->title,
                    'items' => $ch->items->map(fn (ChapterItem $item): array => [
                        'id' => $item->id, 'type' => $item->type, 'title' => $item->title,
                        'problem_slug' => $item->problem?->slug,
                    ]),
                ]),
            ],
        ]);
    }
}

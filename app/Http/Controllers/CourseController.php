<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(Request $request): Response
    {
        $solvedIds = $this->solvedProblemIds($request->user());
        $courses = Course::query()
            ->where('is_published', true)
            ->with(['chapters:id,course_id,slug,title', 'chapters.items:id,chapter_id,type,problem_id'])
            ->orderBy('order')
            ->get()
            ->map(fn (Course $c): array => $this->mapCourseSummary($c, $solvedIds));

        return Inertia::render('Courses/Index', [
            'courses' => $courses,
            'stats' => $this->aggregateStats($courses),
        ]);
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $courses
     * @return array<string, int>
     */
    private function aggregateStats($courses): array
    {
        return [
            'totalCourses' => $courses->count(),
            'totalChapters' => $courses->sum('chapters_count'),
            'totalLessons' => $courses->sum('lessons_count'),
            'totalProblems' => $courses->sum('problems_count'),
            'solvedProblems' => $courses->sum('solved_count'),
        ];
    }

    /**
     * @param  array<int, int>  $solvedIds
     * @return array<string, mixed>
     */
    private function mapCourseSummary(Course $course, array $solvedIds): array
    {
        $items = $course->chapters->flatMap(fn (CourseChapter $ch) => $ch->items);
        $problems = $items->where('type', 'problem');

        return [
            'id' => $course->id,
            'slug' => $course->slug,
            'title' => $course->title,
            'description_md' => $course->description_md,
            'chapters_count' => $course->chapters->count(),
            'lessons_count' => $items->where('type', 'lesson')->count(),
            'problems_count' => $problems->count(),
            'solved_count' => $problems->filter(fn (ChapterItem $i): bool => in_array($i->problem_id, $solvedIds, true))->count(),
            'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => [
                'id' => $ch->id,
                'slug' => $ch->slug,
                'title' => $ch->title,
            ])->values(),
        ];
    }

    public function show(Request $request, Course $course): Response
    {
        $user = $request->user();
        if (! $course->is_published && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }
        $course->load('chapters.items.problem:id,slug,title');
        $solvedIds = $this->solvedProblemIds($user);

        return Inertia::render('Courses/Show', ['course' => $this->mapCourseDetail($course, $solvedIds)]);
    }

    /**
     * @return array<int, int>
     */
    private function solvedProblemIds(?User $user): array
    {
        if (! $user) {
            return [];
        }

        return Submission::query()->where('user_id', $user->id)->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')->unique()->all();
    }

    /**
     * @param  array<int, int>  $solvedIds
     * @return array<string, mixed>
     */
    private function mapCourseDetail(Course $course, array $solvedIds): array
    {
        return [
            'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
            'description_md' => $course->description_md ?? '',
            'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => $this->mapChapter($ch, $solvedIds)),
        ];
    }

    /**
     * @param  array<int, int>  $solvedIds
     * @return array<string, mixed>
     */
    private function mapChapter(CourseChapter $chapter, array $solvedIds): array
    {
        return [
            'id' => $chapter->id, 'slug' => $chapter->slug, 'title' => $chapter->title,
            'items' => $chapter->items->map(fn (ChapterItem $item): array => [
                'id' => $item->id, 'title' => $item->title, 'type' => $item->type, 'content_md' => $item->content_md,
                'problem_slug' => $item->problem?->slug, 'problem_title' => $item->problem?->title,
                'solved' => $item->problem_id !== null && in_array($item->problem_id, $solvedIds, true),
            ]),
        ];
    }
}

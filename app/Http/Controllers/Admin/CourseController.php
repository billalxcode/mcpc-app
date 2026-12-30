<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Problem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(): Response
    {
        $courses = Course::query()
            ->withCount('chapters')
            ->orderBy('order')
            ->get()
            ->map(fn (Course $course): array => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title' => $course->title,
                'order' => $course->order,
                'is_published' => $course->is_published,
                'chapters_count' => $course->chapters_count,
            ]);

        return Inertia::render('Admin/Courses/Index', [
            'courses' => $courses,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Courses/Form', [
            'course' => null,
            'problems' => [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCourse($request);

        $course = Course::create($validated);

        return redirect()
            ->route('admin.courses.edit', $course)
            ->with('success', 'Kursus berhasil dibuat. Silakan tambahkan bab dan materi.');
    }

    public function edit(Course $course): Response
    {
        $course->load('chapters.items.problem:id,title');

        $problems = Problem::query()
            ->orderBy('title')
            ->get(['id', 'title', 'slug'])
            ->map(fn (Problem $problem): array => [
                'id' => $problem->id,
                'title' => $problem->title,
                'slug' => $problem->slug,
            ]);

        return Inertia::render('Admin/Courses/Form', [
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title' => $course->title,
                'description_md' => $course->description_md ?? '',
                'order' => $course->order,
                'is_published' => $course->is_published,
                'chapters' => $course->chapters->map(fn (CourseChapter $chapter): array => [
                    'id' => $chapter->id,
                    'slug' => $chapter->slug,
                    'title' => $chapter->title,
                    'order' => $chapter->order,
                    'items' => $chapter->items->map(fn (ChapterItem $item): array => [
                        'id' => $item->id,
                        'title' => $item->title,
                        'type' => $item->type,
                        'problem_title' => $item->problem?->title,
                    ]),
                ]),
            ],
            'problems' => $problems,
        ]);
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $validated = $this->validateCourse($request, $course->id);

        $course->update($validated);

        return back()->with('success', 'Kursus berhasil diperbarui.');
    }

    public function destroy(Course $course): RedirectResponse
    {
        $course->delete();

        return redirect()
            ->route('admin.courses.index')
            ->with('success', 'Kursus berhasil dihapus.');
    }

    public function storeChapter(Request $request, Course $course): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:120',
                'alpha_dash',
                Rule::unique('course_chapters', 'slug')->where('course_id', $course->id),
            ],
        ]);

        $nextOrder = ($course->chapters()->max('order') ?? 0) + 1;

        $course->chapters()->create([
            ...$validated,
            'order' => $nextOrder,
        ]);

        return back()->with('success', 'Bab berhasil ditambahkan.');
    }

    public function destroyChapter(Course $course, CourseChapter $chapter): RedirectResponse
    {
        if ($chapter->course_id !== $course->id) {
            abort(404);
        }

        $chapter->delete();

        return back()->with('success', 'Bab berhasil dihapus.');
    }

    public function storeItem(Request $request, Course $course, CourseChapter $chapter): RedirectResponse
    {
        if ($chapter->course_id !== $course->id) {
            abort(404);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::in(['lesson', 'problem'])],
            'content_md' => ['nullable', 'string'],
            'problem_id' => ['nullable', 'integer', 'exists:problems,id'],
        ]);

        $nextOrder = ($chapter->items()->max('order') ?? 0) + 1;

        $chapter->items()->create([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'content_md' => $validated['type'] === 'lesson' ? ($validated['content_md'] ?? '') : null,
            'problem_id' => $validated['type'] === 'problem' ? ($validated['problem_id'] ?? null) : null,
            'order' => $nextOrder,
        ]);

        return back()->with('success', 'Materi/latihan berhasil ditambahkan.');
    }

    public function destroyItem(Course $course, CourseChapter $chapter, ChapterItem $item): RedirectResponse
    {
        if ($chapter->course_id !== $course->id || $item->chapter_id !== $chapter->id) {
            abort(404);
        }

        $item->delete();

        return back()->with('success', 'Item berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateCourse(Request $request, ?int $courseId = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:120',
                'alpha_dash',
                Rule::unique('courses', 'slug')->ignore($courseId),
            ],
            'description_md' => ['nullable', 'string'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['boolean'],
        ]);

        $validated['order'] = (int) ($validated['order'] ?? 0);
        $validated['is_published'] = (bool) ($validated['is_published'] ?? false);

        return $validated;
    }
}

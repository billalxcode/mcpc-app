<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Problem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(): Response
    {
        $courses = Course::query()->withCount('chapters')->orderBy('order')->get()
            ->map(fn (Course $c): array => ['id' => $c->id, 'slug' => $c->slug, 'title' => $c->title, 'order' => $c->order, 'is_published' => $c->is_published, 'chapters_count' => $c->chapters_count]);

        return Inertia::render('Admin/Courses/Index', ['courses' => $courses]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Courses/Form', ['course' => null, 'problems' => []]);
    }

    public function store(Request $request): RedirectResponse
    {
        $course = Course::create($this->validateCourse($request));

        return redirect()->route('admin.courses.edit', $course)->with('success', 'Kursus berhasil dibuat. Silakan tambahkan bab dan materi.');
    }

    public function edit(Course $course): Response
    {
        $course->load('chapters.items.problem:id,title');

        return Inertia::render('Admin/Courses/Form', [
            'course' => $this->mapEditPayload($course),
            'problems' => $this->problemOptions(),
        ]);
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $course->update($this->validateCourse($request, $course->id));

        return back()->with('success', 'Kursus berhasil diperbarui.');
    }

    public function destroy(Course $course): RedirectResponse
    {
        $course->delete();

        return redirect()->route('admin.courses.index')->with('success', 'Kursus berhasil dihapus.');
    }

    public function storeChapter(Request $request, Course $course): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:120', 'alpha_dash', Rule::unique('course_chapters', 'slug')->where('course_id', $course->id)],
        ]);
        $nextOrder = ($course->chapters()->max('order') ?? 0) + 1;
        $course->chapters()->create([...$validated, 'order' => $nextOrder]);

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
        $validated = $request->validate(['title' => ['required', 'string', 'max:255'], 'type' => ['required', Rule::in(['lesson', 'problem'])], 'content_md' => ['nullable', 'string'], 'problem_id' => ['nullable', 'integer', 'exists:problems,id']]);
        $chapter->items()->create($this->buildItemPayload($chapter, $validated));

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
            'slug' => ['required', 'string', 'max:120', 'alpha_dash', Rule::unique('courses', 'slug')->ignore($courseId)],
            'description_md' => ['nullable', 'string'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['boolean'],
        ]);
        $validated['order'] = (int) ($validated['order'] ?? 0);
        $validated['is_published'] = (bool) ($validated['is_published'] ?? false);

        return $validated;
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function buildItemPayload(CourseChapter $chapter, array $validated): array
    {
        return [
            'title' => $validated['title'],
            'type' => $validated['type'],
            'content_md' => $validated['type'] === 'lesson' ? ($validated['content_md'] ?? '') : null,
            'problem_id' => $validated['type'] === 'problem' ? ($validated['problem_id'] ?? null) : null,
            'order' => ($chapter->items()->max('order') ?? 0) + 1,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapEditPayload(Course $course): array
    {
        return [
            'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
            'description_md' => $course->description_md ?? '', 'order' => $course->order, 'is_published' => $course->is_published,
            'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => [
                'id' => $ch->id, 'slug' => $ch->slug, 'title' => $ch->title, 'order' => $ch->order,
                'items' => $ch->items->map(fn (ChapterItem $i): array => ['id' => $i->id, 'title' => $i->title, 'type' => $i->type, 'problem_title' => $i->problem?->title]),
            ]),
        ];
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function problemOptions(): Collection
    {
        return Problem::query()->orderBy('title')->get(['id', 'title', 'slug'])
            ->map(fn (Problem $p): array => ['id' => $p->id, 'title' => $p->title, 'slug' => $p->slug]);
    }
}

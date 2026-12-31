<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AssessmentQuestion;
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
        $course->load(['chapters.items.problem:id,title', 'chapters.items.questions.options']);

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
            'require_previous_chapter' => ['boolean'],
        ]);
        $nextOrder = ($course->chapters()->max('order') ?? 0) + 1;
        $course->chapters()->create([
            'title' => $validated['title'], 'slug' => $validated['slug'],
            'require_previous_chapter' => (bool) ($validated['require_previous_chapter'] ?? false),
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
        abort_unless($chapter->course_id === $course->id, 404);
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::in(['reading', 'practice_lab', 'quiz', 'examination', 'lesson', 'problem'])],
            'content_md' => ['nullable', 'string'],
            'problem_id' => ['nullable', 'integer', 'exists:problems,id'],
            'passing_score' => ['nullable', 'integer', 'min:0', 'max:100'],
            'min_correct' => ['nullable', 'integer', 'min:0'],
            'allow_retake' => ['boolean'],
            'max_attempts' => ['nullable', 'integer', 'min:1'],
            'time_limit_minutes' => ['nullable', 'integer', 'min:1'],
        ]);
        $chapter->items()->create($this->buildItemPayload($chapter, $validated));

        return back()->with('success', 'Step pembelajaran berhasil ditambahkan.');
    }

    public function storeQuestion(Request $request, Course $course, ChapterItem $item): RedirectResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $validated = $request->validate([
            'question_md' => ['required', 'string'],
            'explanation_md' => ['nullable', 'string'],
            'points' => ['nullable', 'integer', 'min:1'],
            'options' => ['required', 'array', 'min:2'],
            'options.*.label' => ['required', 'string'],
            'options.*.is_correct' => ['boolean'],
        ]);
        $question = $item->questions()->create([
            'question_md' => $validated['question_md'], 'explanation_md' => $validated['explanation_md'] ?? null,
            'points' => (int) ($validated['points'] ?? 1), 'order' => ($item->questions()->max('order') ?? 0) + 1,
        ]);
        foreach ($validated['options'] as $idx => $opt) {
            $question->options()->create(['label' => $opt['label'], 'is_correct' => (bool) ($opt['is_correct'] ?? false), 'order' => $idx + 1]);
        }

        return back()->with('success', 'Pertanyaan berhasil ditambahkan.');
    }

    public function destroyQuestion(Course $course, ChapterItem $item, AssessmentQuestion $question): RedirectResponse
    {
        abort_unless($item->chapter->course_id === $course->id && $question->chapter_item_id === $item->id, 404);
        $question->delete();

        return back()->with('success', 'Pertanyaan dihapus.');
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
        $type = $validated['type'];
        $isReading = in_array($type, ['reading', 'lesson'], true);
        $isLab = in_array($type, ['practice_lab', 'problem'], true);

        return [
            'title' => $validated['title'],
            'type' => $type,
            'content_md' => $isReading || in_array($type, ['quiz', 'examination'], true) ? ($validated['content_md'] ?? '') : null,
            'problem_id' => $isLab ? ($validated['problem_id'] ?? null) : null,
            'passing_score' => $validated['passing_score'] ?? null,
            'min_correct' => $validated['min_correct'] ?? null,
            'allow_retake' => (bool) ($validated['allow_retake'] ?? true),
            'max_attempts' => $validated['max_attempts'] ?? null,
            'time_limit_minutes' => $validated['time_limit_minutes'] ?? null,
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
                'require_previous_chapter' => $ch->require_previous_chapter,
                'items' => $ch->items->map(fn (ChapterItem $i): array => [
                    'id' => $i->id, 'title' => $i->title, 'type' => $i->normalizedType(),
                    'problem_title' => $i->problem?->title, 'passing_score' => $i->passing_score,
                    'min_correct' => $i->min_correct, 'allow_retake' => $i->allow_retake,
                    'max_attempts' => $i->max_attempts, 'questions_count' => $i->questions->count(),
                ]),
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

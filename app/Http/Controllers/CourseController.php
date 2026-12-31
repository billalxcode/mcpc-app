<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentAttemptAnswer;
use App\Models\AssessmentOption;
use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseCertificate;
use App\Models\CourseChapter;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Course\AssessmentGradingService;
use App\Services\Course\CourseProgressionService;
use App\Services\Grader\GraderClientInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class CourseController extends Controller
{
    public function __construct(
        private CourseProgressionService $progression,
        private AssessmentGradingService $grading,
    ) {}

    public function index(Request $request): Response
    {
        $solvedIds = $this->solvedProblemIds($request->user());
        $certificates = $this->userCertificatesMap($request->user());
        $courses = Course::query()
            ->where('is_published', true)
            ->with(['prerequisiteCourse:id,slug,title', 'chapters:id,course_id,slug,title', 'chapters.items:id,chapter_id,type,problem_id'])
            ->orderBy('order')
            ->get()
            ->map(fn (Course $c): array => $this->mapCourseSummary($c, $solvedIds, $certificates));

        return Inertia::render('Courses/Index', [
            'courses' => $courses,
            'stats' => $this->aggregateStats($courses, $certificates->count()),
        ]);
    }

    public function show(Request $request, Course $course): Response
    {
        $user = $request->user();
        if (! $course->is_published && (! $user || ! $user->isSetterOrAdmin())) {
            abort(404);
        }
        $course->load([
            'prerequisiteCourse:id,slug,title',
            'chapters.items.problem:id,slug,title,statement_md,time_limit_ms,memory_limit_kb,scoring_type,difficulty',
            'chapters.items.prerequisites.requiredItem:id,title',
            'chapters.items.questions.options',
        ]);

        return Inertia::render('Courses/Show', [
            'course' => $this->mapCourseDetail($course, $user, $this->problemCounts($course)),
        ]);
    }

    public function completeReading(Request $request, Course $course, ChapterItem $item): RedirectResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $this->grading->markReadingCompleted($request->user(), $item);

        return back()->with('success', 'Materi ditandai selesai.');
    }

    public function startAttempt(Request $request, Course $course, ChapterItem $item): RedirectResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $this->grading->startAttempt($request->user(), $item);

        return back();
    }

    public function submitAttempt(Request $request, Course $course, ChapterItem $item): RedirectResponse
    {
        abort_unless($item->chapter->course_id === $course->id, 404);
        $validated = $request->validate(['answers' => ['required', 'array']]);
        $attempt = $this->grading->submitAttempt($request->user(), $item, $validated['answers']);
        $msg = $attempt->is_passed
            ? "Selamat, Anda lulus dengan skor {$attempt->score} ({$attempt->correct_count}/{$attempt->total_questions} benar)."
            : "Skor Anda {$attempt->score} ({$attempt->correct_count}/{$attempt->total_questions} benar). Belum mencapai syarat lulus.";

        return back()->with($attempt->is_passed ? 'success' : 'error', $msg);
    }

    public function runCode(Request $request, Course $course, GraderClientInterface $grader): JsonResponse
    {
        if (! $course->is_published && ! $request->user()?->isSetterOrAdmin()) {
            abort(404);
        }
        $codes = array_keys(config('grader.languages', []));
        $validated = $request->validate([
            'language_code' => ['required', 'string', Rule::in($codes)],
            'source_code' => ['required', 'string', 'max:262144'],
            'stdin' => ['nullable', 'string', 'max:1048576'],
        ]);

        return $this->executePlayground($grader, $validated);
    }

    public function showCertificate(CourseCertificate $certificate): Response
    {
        $certificate->load([
            'user:id,name,username,institution,city,is_majalengka_verified',
            'course:id,slug,title',
            'course.chapters.items:id,chapter_id,type',
        ]);
        $items = $certificate->course->chapters->flatMap(fn (CourseChapter $ch) => $ch->items);

        return Inertia::render('Courses/Certificate', [
            'certificate' => [
                'certificate_code' => $certificate->certificate_code,
                'final_score' => $certificate->final_score,
                'issued_at' => $certificate->issued_at?->toIso8601String(),
                'recipient' => [
                    'name' => $certificate->user->name,
                    'username' => $certificate->user->username,
                    'institution' => $certificate->user->institution,
                    'city' => $certificate->user->city,
                    'is_majalengka_verified' => $certificate->user->is_majalengka_verified,
                ],
                'course' => [
                    'slug' => $certificate->course->slug,
                    'title' => $certificate->course->title,
                    'chapters_count' => $certificate->course->chapters->count(),
                    'lessons_count' => $items->filter(fn (ChapterItem $i): bool => $i->isReading())->count(),
                ],
            ],
        ]);
    }

    /**
     * @param  array{language_code: string, source_code: string, stdin?: string|null}  $validated
     */
    private function executePlayground(GraderClientInterface $grader, array $validated): JsonResponse
    {
        try {
            $res = $grader->runSample($validated['language_code'], $validated['source_code'], (string) ($validated['stdin'] ?? ''), 2000, 262144);
            $verdict = $res['verdict'] instanceof Verdict ? $res['verdict'] : Verdict::SystemError;

            return response()->json([
                'compiled' => $res['compiled'], 'compile_output' => $res['compile_output'],
                'compile_time_ms' => $res['compile_time_ms'], 'verdict' => $verdict->value,
                'verdict_label' => $verdict->label(), 'stdout' => $res['stdout'],
                'time_ms' => $res['time_ms'], 'memory_kb' => $res['memory_kb'],
            ]);
        } catch (Throwable) {
            return response()->json(['message' => 'Worker sandbox tidak merespons.'], 502);
        }
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $courses
     * @return array<string, int>
     */
    /**
     * @return Collection<int, CourseCertificate>
     */
    private function userCertificatesMap(?User $user): Collection
    {
        if (! $user) {
            return collect();
        }

        return CourseCertificate::query()->where('user_id', $user->id)->get()->keyBy('course_id');
    }

    /**
     * @return array<string, int>
     */
    private function aggregateStats(Collection $courses, int $certificatesCount): array
    {
        return [
            'totalCourses' => $courses->count(), 'totalChapters' => $courses->sum('chapters_count'),
            'totalLessons' => $courses->sum('lessons_count'), 'totalProblems' => $courses->sum('problems_count'),
            'solvedProblems' => $courses->sum('solved_count'),
            'certificatesCount' => $certificatesCount,
        ];
    }

    /**
     * @param  array<int, int>  $solvedIds
     * @param  Collection<int, CourseCertificate>  $certificates
     * @return array<string, mixed>
     */
    private function mapCourseSummary(Course $course, array $solvedIds, Collection $certificates): array
    {
        $items = $course->chapters->flatMap(fn (CourseChapter $ch) => $ch->items);
        $problems = $items->filter(fn (ChapterItem $i): bool => $i->isPracticeLab());
        $cert = $certificates->get($course->id);
        $prereq = $course->prerequisiteCourse;

        return [
            'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
            'description_md' => $course->description_md, 'chapters_count' => $course->chapters->count(),
            'lessons_count' => $items->filter(fn (ChapterItem $i): bool => $i->isReading())->count(),
            'problems_count' => $problems->count(),
            'solved_count' => $problems->filter(fn (ChapterItem $i): bool => in_array($i->problem_id, $solvedIds, true))->count(),
            'prerequisite' => $prereq ? [
                'slug' => $prereq->slug,
                'title' => $prereq->title,
                'completed' => $certificates->has($prereq->id),
            ] : null,
            'certificate' => $cert ? [
                'certificate_code' => $cert->certificate_code,
                'final_score' => $cert->final_score,
                'issued_at' => $cert->issued_at?->toIso8601String(),
            ] : null,
            'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => ['id' => $ch->id, 'slug' => $ch->slug, 'title' => $ch->title])->values(),
        ];
    }

    /**
     * @return Collection<int, Problem>
     */
    private function problemCounts(Course $course): Collection
    {
        $ids = $course->chapters->flatMap(fn (CourseChapter $ch) => $ch->items)->pluck('problem_id')->filter()->unique()->values();
        if ($ids->isEmpty()) {
            return collect();
        }

        return Problem::query()->whereIn('id', $ids)
            ->withCount(['submissions as submissions_count', 'submissions as accepted_count' => fn ($q) => $q->where('verdict', Verdict::Accepted)])
            ->get(['id'])->keyBy('id');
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
     * @param  Collection<int, Problem>  $counts
     * @return array<string, mixed>
     */
    private function mapCourseDetail(Course $course, ?User $user, Collection $counts): array
    {
        $state = $this->progression->buildCourseState($course, $user);
        $prereq = $course->prerequisiteCourse;
        $prereqDone = $prereq && $user
            ? CourseCertificate::query()->where('user_id', $user->id)->where('course_id', $prereq->id)->exists()
            : false;

        return [
            'id' => $course->id, 'slug' => $course->slug, 'title' => $course->title,
            'description_md' => $course->description_md ?? '', 'summary' => $state['summary'],
            'certificate' => $state['certificate'],
            'prerequisite' => $prereq ? ['slug' => $prereq->slug, 'title' => $prereq->title, 'completed' => $prereqDone] : null,
            'chapters' => $course->chapters->map(fn (CourseChapter $ch): array => $this->mapChapter($ch, $user, $counts, $state)),
        ];
    }

    /**
     * @param  Collection<int, Problem>  $counts
     * @param  array<string, mixed>  $state
     * @return array<string, mixed>
     */
    private function mapChapter(CourseChapter $chapter, ?User $user, Collection $counts, array $state): array
    {
        $lockReason = $state['chapter_locks'][$chapter->id] ?? null;

        return [
            'id' => $chapter->id, 'slug' => $chapter->slug, 'title' => $chapter->title,
            'require_previous_chapter' => $chapter->require_previous_chapter,
            'locked' => $lockReason !== null, 'lock_reason' => $lockReason,
            'items' => $chapter->items->map(fn (ChapterItem $item): array => $this->mapItem($item, $user, $counts, $state)),
        ];
    }

    /**
     * @param  Collection<int, Problem>  $counts
     * @param  array<string, mixed>  $state
     * @return array<string, mixed>
     */
    private function mapItem(ChapterItem $item, ?User $user, Collection $counts, array $state): array
    {
        $itemState = $state['resolved'][$item->id] ?? ['status' => 'not_started', 'best_score' => 0, 'last_score' => 0, 'attempts_count' => 0, 'done' => false];
        $lockReason = $state['item_locks'][$item->id] ?? null;
        /** @var AssessmentAttempt|null $latestAttempt */
        $latestAttempt = $state['attempt_map']->get($item->id);
        $canAttempt = $lockReason === null && $user !== null && $item->isAssessment() && $this->grading->canAttempt($user, $item);

        return [
            'id' => $item->id, 'title' => $item->title, 'type' => $item->type, 'normalized_type' => $item->normalizedType(),
            'content_md' => $lockReason === null ? $item->content_md : null,
            'problem_slug' => $item->problem?->slug, 'problem_title' => $item->problem?->title,
            'problem' => $lockReason === null ? $this->mapProblemMeta($item->problem, $counts) : null,
            'solved' => $itemState['done'], 'status' => $lockReason !== null ? 'locked' : $itemState['status'],
            'best_score' => $itemState['best_score'], 'last_score' => $itemState['last_score'],
            'attempts_count' => $itemState['attempts_count'], 'locked' => $lockReason !== null, 'lock_reason' => $lockReason,
            'is_required' => $item->is_required, 'passing_score' => $item->passing_score, 'min_correct' => $item->min_correct,
            'allow_retake' => $item->allow_retake, 'max_attempts' => $item->max_attempts,
            'time_limit_minutes' => $item->time_limit_minutes, 'started_at' => $itemState['started_at'] ?? null,
            'can_attempt' => $canAttempt,
            'questions' => $lockReason === null && $item->isAssessment() ? $this->mapQuestions($item, $latestAttempt) : [],
            'latest_attempt' => $latestAttempt ? $this->mapAttempt($latestAttempt) : null,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function mapQuestions(ChapterItem $item, ?AssessmentAttempt $attempt): array
    {
        $showCorrect = $attempt !== null;

        return $item->questions->map(fn (AssessmentQuestion $q): array => [
            'id' => $q->id, 'question_md' => $q->question_md, 'points' => $q->points,
            'explanation_md' => $showCorrect ? $q->explanation_md : null,
            'options' => $q->options->map(fn (AssessmentOption $o): array => [
                'id' => $o->id, 'label' => $o->label,
                'is_correct' => $showCorrect ? $o->is_correct : null,
            ])->values()->all(),
        ])->values()->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function mapAttempt(AssessmentAttempt $attempt): array
    {
        return [
            'id' => $attempt->id, 'attempt_number' => $attempt->attempt_number, 'score' => $attempt->score,
            'correct_count' => $attempt->correct_count, 'wrong_count' => $attempt->wrong_count,
            'total_questions' => $attempt->total_questions, 'is_passed' => $attempt->is_passed,
            'submitted_at' => $attempt->submitted_at?->toIso8601String(),
            'answers' => $attempt->answers->mapWithKeys(fn (AssessmentAttemptAnswer $a): array => [
                $a->question_id => ['selected_option_id' => $a->selected_option_id, 'is_correct' => $a->is_correct],
            ])->all(),
        ];
    }

    /**
     * @param  Collection<int, Problem>  $counts
     * @return array<string, mixed>|null
     */
    private function mapProblemMeta(?Problem $problem, Collection $counts): ?array
    {
        if (! $problem) {
            return null;
        }
        $stat = $counts->get($problem->id);

        return [
            'slug' => $problem->slug, 'title' => $problem->title, 'statement_md' => $problem->statement_md,
            'time_limit_ms' => $problem->time_limit_ms, 'memory_limit_kb' => $problem->memory_limit_kb,
            'scoring_type' => $problem->scoring_type->value, 'difficulty' => $problem->difficulty,
            'submissions_count' => (int) ($stat?->submissions_count ?? 0),
            'accepted_count' => (int) ($stat?->accepted_count ?? 0),
        ];
    }
}

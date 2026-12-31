<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ScoringType;
use App\Enums\Verdict;
use App\Http\Controllers\Controller;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Problem;
use App\Models\ProblemSubtask;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Services\Grader\GraderClientInterface;
use App\Services\Problem\TestCaseImportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProblemController extends Controller
{
    public function __construct(
        private TestCaseImportService $importer,
        private GraderClientInterface $grader,
    ) {}

    public function index(): Response
    {
        $problems = Problem::query()
            ->with('author:id,username')
            ->withCount(['testCases', 'subtasks'])
            ->latest()
            ->get()
            ->map(fn (Problem $problem): array => $this->mapIndexRow($problem));

        return Inertia::render('Admin/Problems/Index', [
            'problems' => $problems,
            'graderHealth' => $this->grader->health(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Problems/Form', ['problem' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        $problem = Problem::create([...$this->validateProblem($request), 'author_id' => $request->user()->id]);
        if ($problem->scoring_type === ScoringType::Ioi) {
            $problem->subtasks()->create(['name' => 'Subtask 1', 'points' => 100, 'order' => 1]);
        }

        return redirect()->route('admin.problems.edit', $problem)->with('success', 'Soal berhasil dibuat. Silakan tambahkan test case.');
    }

    public function edit(Problem $problem): Response
    {
        $problem->load(['subtasks', 'testCases']);

        return Inertia::render('Admin/Problems/Form', ['problem' => $this->mapEditPayload($problem)]);
    }

    public function update(Request $request, Problem $problem): RedirectResponse
    {
        $problem->update($this->validateProblem($request, $problem->id));

        return back()->with('success', 'Detail soal berhasil diperbarui.');
    }

    public function destroy(Problem $problem): RedirectResponse
    {
        Storage::disk('local')->deleteDirectory("test-cases/{$problem->id}");
        $problem->delete();

        return redirect()->route('admin.problems.index')->with('success', 'Soal berhasil dihapus.');
    }

    public function rejudgeAll(Problem $problem): RedirectResponse
    {
        $count = 0;
        $problem->submissions()->chunkById(100, function ($submissions) use (&$count): void {
            foreach ($submissions as $submission) {
                $this->requeueSubmission($submission);
                $count++;
            }
        });

        return back()->with('success', "{$count} submission dijadwalkan untuk rejudge.");
    }

    public function storeSubtask(Request $request, Problem $problem): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'points' => ['required', 'integer', 'min:1', 'max:1000'],
            'order' => ['nullable', 'integer', 'min:0'],
        ]);
        $nextOrder = ($problem->subtasks()->max('order') ?? 0) + 1;
        $problem->subtasks()->create(['name' => $validated['name'], 'points' => $validated['points'], 'order' => $validated['order'] ?? $nextOrder]);

        return back()->with('success', 'Subtask berhasil ditambahkan.');
    }

    public function destroySubtask(Problem $problem, ProblemSubtask $subtask): RedirectResponse
    {
        if ($subtask->problem_id !== $problem->id) {
            abort(404);
        }
        $subtask->delete();

        return back()->with('success', 'Subtask berhasil dihapus.');
    }

    public function storeTestCase(Request $request, Problem $problem): RedirectResponse
    {
        $validated = $request->validate([
            'input_file' => ['required', 'file', 'max:10240'],
            'output_file' => ['required', 'file', 'max:10240'],
            'subtask_id' => ['nullable', 'integer', Rule::exists('problem_subtasks', 'id')->where('problem_id', $problem->id)],
            'is_sample' => ['boolean'],
        ]);
        $this->importer->storePair($problem, $request->file('input_file'), $request->file('output_file'), $validated['subtask_id'] ?? null, (bool) ($validated['is_sample'] ?? false));

        return back()->with('success', 'Test case berhasil diunggah.');
    }

    public function storeTestCasesZip(Request $request, Problem $problem): RedirectResponse
    {
        $validated = $request->validate([
            'archive' => ['required', 'file', 'mimes:zip', 'max:51200'],
            'subtask_id' => ['nullable', 'integer', Rule::exists('problem_subtasks', 'id')->where('problem_id', $problem->id)],
        ]);
        $imported = $this->importer->importZip($problem, $request->file('archive'), $validated['subtask_id'] ?? null);

        return back()->with('success', "{$imported} pasang test case berhasil diimpor dari ZIP.");
    }

    public function destroyTestCase(Problem $problem, ProblemTestCase $testCase): RedirectResponse
    {
        if ($testCase->problem_id !== $problem->id) {
            abort(404);
        }
        Storage::disk('local')->delete([$testCase->input_path, $testCase->output_path]);
        $testCase->delete();

        return back()->with('success', 'Test case berhasil dihapus.');
    }

    private function requeueSubmission(Submission $submission): void
    {
        $submission->update(['verdict' => Verdict::Pending, 'score' => 0, 'compile_output' => null]);
        JudgeSubmissionJob::dispatch($submission);
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateProblem(Request $request, ?int $problemId = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:120', 'alpha_dash', Rule::unique('problems', 'slug')->ignore($problemId)],
            'statement_md' => ['required', 'string'],
            'editorial_md' => ['nullable', 'string'],
            'checker_code' => ['nullable', 'string'],
            'time_limit_ms' => ['required', 'integer', 'min:100', 'max:10000'],
            'memory_limit_kb' => ['required', 'integer', 'min:16384', 'max:1048576'],
            'scoring_type' => ['required', Rule::enum(ScoringType::class)],
            'difficulty' => ['nullable', Rule::in(['easy', 'medium', 'hard'])],
            'tags_input' => ['nullable', 'string', 'max:255'],
            'is_public' => ['boolean'],
        ]);

        return $this->normalizeProblemPayload($validated);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function normalizeProblemPayload(array $validated): array
    {
        $tags = collect(explode(',', (string) ($validated['tags_input'] ?? '')))
            ->map(fn (string $tag): string => trim($tag))
            ->filter(fn (string $tag): bool => $tag !== '')
            ->values()
            ->all();
        unset($validated['tags_input']);
        $validated['difficulty'] ??= 'easy';
        $validated['tags'] = $tags;
        $validated['is_public'] = (bool) ($validated['is_public'] ?? false);

        return $validated;
    }

    /**
     * @return array<string, mixed>
     */
    private function mapIndexRow(Problem $problem): array
    {
        return [
            'id' => $problem->id, 'slug' => $problem->slug, 'title' => $problem->title,
            'scoring_type' => $problem->scoring_type->value, 'difficulty' => $problem->difficulty,
            'tags' => $problem->tags ?? [], 'time_limit_ms' => $problem->time_limit_ms,
            'memory_limit_kb' => $problem->memory_limit_kb, 'is_public' => $problem->is_public,
            'test_cases_count' => $problem->test_cases_count, 'subtasks_count' => $problem->subtasks_count,
            'author_username' => $problem->author?->username,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapEditPayload(Problem $problem): array
    {
        return [
            'id' => $problem->id, 'slug' => $problem->slug, 'title' => $problem->title,
            'statement_md' => $problem->statement_md, 'editorial_md' => $problem->editorial_md ?? '',
            'checker_code' => $problem->checker_code ?? '', 'time_limit_ms' => $problem->time_limit_ms,
            'memory_limit_kb' => $problem->memory_limit_kb, 'scoring_type' => $problem->scoring_type->value,
            'difficulty' => $problem->difficulty, 'tags_input' => implode(', ', $problem->tags ?? []),
            'is_public' => $problem->is_public,
            'subtasks' => $problem->subtasks->map(fn (ProblemSubtask $s): array => ['id' => $s->id, 'name' => $s->name, 'points' => $s->points, 'order' => $s->order]),
            'test_cases' => $problem->testCases->map(fn (ProblemTestCase $tc): array => ['id' => $tc->id, 'subtask_id' => $tc->subtask_id, 'is_sample' => $tc->is_sample, 'order' => $tc->order]),
        ];
    }
}

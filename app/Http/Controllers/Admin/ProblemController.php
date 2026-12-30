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
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProblemController extends Controller
{
    public function index(): Response
    {
        $problems = Problem::query()
            ->with('author:id,username')
            ->withCount(['testCases', 'subtasks'])
            ->latest()
            ->get()
            ->map(fn (Problem $problem): array => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => $problem->title,
                'scoring_type' => $problem->scoring_type->value,
                'difficulty' => $problem->difficulty,
                'tags' => $problem->tags ?? [],
                'time_limit_ms' => $problem->time_limit_ms,
                'memory_limit_kb' => $problem->memory_limit_kb,
                'is_public' => $problem->is_public,
                'test_cases_count' => $problem->test_cases_count,
                'subtasks_count' => $problem->subtasks_count,
                'author_username' => $problem->author?->username,
            ]);

        return Inertia::render('Admin/Problems/Index', [
            'problems' => $problems,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Problems/Form', [
            'problem' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProblem($request);

        $problem = Problem::create([
            ...$validated,
            'author_id' => $request->user()->id,
        ]);

        if ($problem->scoring_type === ScoringType::Ioi) {
            $problem->subtasks()->create([
                'name' => 'Subtask 1',
                'points' => 100,
                'order' => 1,
            ]);
        }

        return redirect()
            ->route('admin.problems.edit', $problem)
            ->with('success', 'Soal berhasil dibuat. Silakan tambahkan test case.');
    }

    public function edit(Problem $problem): Response
    {
        $problem->load(['subtasks', 'testCases']);

        return Inertia::render('Admin/Problems/Form', [
            'problem' => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => $problem->title,
                'statement_md' => $problem->statement_md,
                'editorial_md' => $problem->editorial_md ?? '',
                'checker_code' => $problem->checker_code ?? '',
                'time_limit_ms' => $problem->time_limit_ms,
                'memory_limit_kb' => $problem->memory_limit_kb,
                'scoring_type' => $problem->scoring_type->value,
                'difficulty' => $problem->difficulty,
                'tags_input' => implode(', ', $problem->tags ?? []),
                'is_public' => $problem->is_public,
                'subtasks' => $problem->subtasks->map(fn (ProblemSubtask $subtask): array => [
                    'id' => $subtask->id,
                    'name' => $subtask->name,
                    'points' => $subtask->points,
                    'order' => $subtask->order,
                ]),
                'test_cases' => $problem->testCases->map(fn (ProblemTestCase $tc): array => [
                    'id' => $tc->id,
                    'subtask_id' => $tc->subtask_id,
                    'is_sample' => $tc->is_sample,
                    'order' => $tc->order,
                ]),
            ],
        ]);
    }

    public function update(Request $request, Problem $problem): RedirectResponse
    {
        $validated = $this->validateProblem($request, $problem->id);

        $problem->update($validated);

        return back()->with('success', 'Detail soal berhasil diperbarui.');
    }

    public function destroy(Problem $problem): RedirectResponse
    {
        Storage::disk('local')->deleteDirectory("test-cases/{$problem->id}");
        $problem->delete();

        return redirect()
            ->route('admin.problems.index')
            ->with('success', 'Soal berhasil dihapus.');
    }

    public function rejudgeAll(Problem $problem): RedirectResponse
    {
        $count = 0;

        $problem->submissions()->chunkById(100, function ($submissions) use (&$count): void {
            foreach ($submissions as $submission) {
                /** @var Submission $submission */
                $submission->update([
                    'verdict' => Verdict::Pending,
                    'score' => 0,
                    'compile_output' => null,
                ]);
                JudgeSubmissionJob::dispatch($submission);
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

        $problem->subtasks()->create([
            'name' => $validated['name'],
            'points' => $validated['points'],
            'order' => $validated['order'] ?? $nextOrder,
        ]);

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
            'subtask_id' => [
                'nullable',
                'integer',
                Rule::exists('problem_subtasks', 'id')->where('problem_id', $problem->id),
            ],
            'is_sample' => ['boolean'],
        ]);

        $nextOrder = ($problem->testCases()->max('order') ?? 0) + 1;
        $directory = "test-cases/{$problem->id}";
        $prefix = Str::uuid()->toString();

        $inputPath = $request->file('input_file')->storeAs($directory, "{$prefix}.in", 'local');
        $outputPath = $request->file('output_file')->storeAs($directory, "{$prefix}.out", 'local');

        $problem->testCases()->create([
            'subtask_id' => $validated['subtask_id'] ?? null,
            'input_path' => $inputPath,
            'output_path' => $outputPath,
            'is_sample' => (bool) ($validated['is_sample'] ?? false),
            'order' => $nextOrder,
        ]);

        return back()->with('success', 'Test case berhasil diunggah.');
    }

    public function storeTestCasesZip(Request $request, Problem $problem): RedirectResponse
    {
        $validated = $request->validate([
            'archive' => ['required', 'file', 'mimes:zip', 'max:51200'],
            'subtask_id' => [
                'nullable',
                'integer',
                Rule::exists('problem_subtasks', 'id')->where('problem_id', $problem->id),
            ],
        ]);

        $zip = new \ZipArchive;
        if ($zip->open($request->file('archive')->getRealPath()) !== true) {
            return back()->withErrors(['archive' => 'Gagal membuka file ZIP.']);
        }

        $pairs = [];
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $name = $zip->getNameIndex($i);
            if (! is_string($name) || str_contains($name, '..') || str_ends_with($name, '/')) {
                continue;
            }

            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if ($ext !== 'in' && $ext !== 'out') {
                continue;
            }

            $base = pathinfo($name, PATHINFO_DIRNAME).'/'.pathinfo($name, PATHINFO_FILENAME);
            $pairs[$base][$ext] = $zip->getFromIndex($i);
        }
        $zip->close();

        ksort($pairs, SORT_NATURAL);

        $nextOrder = ($problem->testCases()->max('order') ?? 0) + 1;
        $directory = "test-cases/{$problem->id}";
        $imported = 0;

        foreach ($pairs as $contents) {
            if (! isset($contents['in'], $contents['out']) || ! is_string($contents['in']) || ! is_string($contents['out'])) {
                continue;
            }

            $prefix = Str::uuid()->toString();
            $inPath = "{$directory}/{$prefix}.in";
            $outPath = "{$directory}/{$prefix}.out";

            Storage::disk('local')->put($inPath, $contents['in']);
            Storage::disk('local')->put($outPath, $contents['out']);

            $problem->testCases()->create([
                'subtask_id' => $validated['subtask_id'] ?? null,
                'input_path' => $inPath,
                'output_path' => $outPath,
                'is_sample' => false,
                'order' => $nextOrder++,
            ]);
            $imported++;
        }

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

    /**
     * @return array<string, mixed>
     */
    protected function validateProblem(Request $request, ?int $problemId = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:120',
                'alpha_dash',
                Rule::unique('problems', 'slug')->ignore($problemId),
            ],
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

        $tags = collect(explode(',', (string) ($validated['tags_input'] ?? '')))
            ->map(fn (string $tag): string => trim($tag))
            ->filter(fn (string $tag): bool => $tag !== '')
            ->values()
            ->all();

        unset($validated['tags_input']);
        $validated['difficulty'] = $validated['difficulty'] ?? 'easy';
        $validated['tags'] = $tags;
        $validated['is_public'] = (bool) ($validated['is_public'] ?? false);

        return $validated;
    }
}

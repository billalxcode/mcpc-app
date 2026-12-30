<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContestType;
use App\Http\Controllers\Controller;
use App\Models\Contest;
use App\Models\ContestProblem;
use App\Models\Problem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContestController extends Controller
{
    public function index(): Response
    {
        $contests = Contest::query()
            ->withCount(['problems', 'participants'])
            ->latest('start_at')
            ->get()
            ->map(fn (Contest $contest): array => [
                'id' => $contest->id,
                'slug' => $contest->slug,
                'title' => $contest->title,
                'type' => $contest->type->value,
                'start_at' => $contest->start_at->toIso8601String(),
                'end_at' => $contest->end_at->toIso8601String(),
                'is_public' => $contest->is_public,
                'problems_count' => $contest->problems_count,
                'participants_count' => $contest->participants_count,
            ]);

        return Inertia::render('Admin/Contests/Index', [
            'contests' => $contests,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Contests/Form', [
            'contest' => null,
            'availableProblems' => [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateContest($request);

        $contest = Contest::create($validated);

        return redirect()
            ->route('admin.contests.edit', $contest)
            ->with('success', 'Kontes berhasil dibuat. Silakan tambahkan soal ke kontes.');
    }

    public function edit(Contest $contest): Response
    {
        $contest->load('problems.problem:id,slug,title,scoring_type');

        $attachedIds = $contest->problems->pluck('problem_id')->all();

        $availableProblems = Problem::query()
            ->whereNotIn('id', $attachedIds)
            ->orderBy('title')
            ->get(['id', 'slug', 'title', 'scoring_type'])
            ->map(fn (Problem $problem): array => [
                'id' => $problem->id,
                'slug' => $problem->slug,
                'title' => $problem->title,
                'scoring_type' => $problem->scoring_type->value,
            ]);

        return Inertia::render('Admin/Contests/Form', [
            'contest' => [
                'id' => $contest->id,
                'slug' => $contest->slug,
                'title' => $contest->title,
                'description_md' => $contest->description_md ?? '',
                'type' => $contest->type->value,
                'start_at' => $contest->start_at->format('Y-m-d\TH:i'),
                'end_at' => $contest->end_at->format('Y-m-d\TH:i'),
                'freeze_at' => $contest->freeze_at?->format('Y-m-d\TH:i') ?? '',
                'is_public' => $contest->is_public,
                'problems' => $contest->problems->map(fn (ContestProblem $cp): array => [
                    'id' => $cp->id,
                    'problem_id' => $cp->problem_id,
                    'label' => $cp->label,
                    'order' => $cp->order,
                    'title' => $cp->problem?->title ?? '',
                    'slug' => $cp->problem?->slug ?? '',
                ]),
            ],
            'availableProblems' => $availableProblems,
        ]);
    }

    public function update(Request $request, Contest $contest): RedirectResponse
    {
        $validated = $this->validateContest($request, $contest->id);

        $contest->update($validated);

        return back()->with('success', 'Pengaturan kontes berhasil diperbarui.');
    }

    public function destroy(Contest $contest): RedirectResponse
    {
        $contest->delete();

        return redirect()
            ->route('admin.contests.index')
            ->with('success', 'Kontes berhasil dihapus.');
    }

    public function attachProblem(Request $request, Contest $contest): RedirectResponse
    {
        $validated = $request->validate([
            'problem_id' => [
                'required',
                'integer',
                'exists:problems,id',
                Rule::unique('contest_problems', 'problem_id')->where('contest_id', $contest->id),
            ],
            'label' => ['required', 'string', 'max:10'],
        ]);

        $nextOrder = ($contest->problems()->max('order') ?? 0) + 1;

        $contest->problems()->create([
            'problem_id' => $validated['problem_id'],
            'label' => strtoupper($validated['label']),
            'order' => $nextOrder,
        ]);

        return back()->with('success', 'Soal berhasil ditambahkan ke kontes.');
    }

    public function detachProblem(Contest $contest, ContestProblem $contestProblem): RedirectResponse
    {
        if ($contestProblem->contest_id !== $contest->id) {
            abort(404);
        }

        $contestProblem->delete();

        return back()->with('success', 'Soal dilepas dari kontes.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateContest(Request $request, ?int $contestId = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:120',
                'alpha_dash',
                Rule::unique('contests', 'slug')->ignore($contestId),
            ],
            'description_md' => ['nullable', 'string'],
            'type' => ['required', Rule::enum(ContestType::class)],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'freeze_at' => ['nullable', 'date', 'after:start_at', 'before:end_at'],
            'is_public' => ['boolean'],
        ]);

        $validated['is_public'] = (bool) ($validated['is_public'] ?? false);
        $validated['freeze_at'] = ($validated['freeze_at'] ?? '') !== '' ? $validated['freeze_at'] : null;

        return $validated;
    }
}

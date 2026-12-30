import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import SubtaskManagerCard, {
    type SubtaskItem,
} from '@/Components/admin/problems/SubtaskManagerCard';
import TestCaseManagerCard, {
    type TestCaseItem,
} from '@/Components/admin/problems/TestCaseManagerCard';
import FormField from '@/Components/ui/FormField';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { Difficulty, ScoringType } from '@/types/problem';

interface ProblemAdminDetail {
    id: number;
    slug: string;
    title: string;
    statement_md: string;
    editorial_md: string;
    checker_code: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: ScoringType;
    difficulty: Difficulty;
    tags_input: string;
    is_public: boolean;
    subtasks: SubtaskItem[];
    test_cases: TestCaseItem[];
}

interface ProblemFormValues {
    title: string;
    slug: string;
    statement_md: string;
    editorial_md: string;
    checker_code: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: ScoringType;
    difficulty: Difficulty;
    tags_input: string;
    is_public: boolean;
}

function buildInitialValues(problem: ProblemAdminDetail | null): ProblemFormValues {
    return {
        title: problem?.title ?? '',
        slug: problem?.slug ?? '',
        statement_md: problem?.statement_md ?? '',
        editorial_md: problem?.editorial_md ?? '',
        checker_code: problem?.checker_code ?? '',
        time_limit_ms: problem?.time_limit_ms ?? 1000,
        memory_limit_kb: problem?.memory_limit_kb ?? 262144,
        scoring_type: problem?.scoring_type ?? 'icpc',
        difficulty: problem?.difficulty ?? 'easy',
        tags_input: problem?.tags_input ?? '',
        is_public: problem?.is_public ?? false,
    };
}

function triggerRejudge(problemId: number): void {
    if (!window.confirm('Rejudge seluruh submission untuk soal ini?')) {
        return;
    }
    router.post(`/admin/problems/${problemId}/rejudge`);
}

export default function Form({ problem }: { problem: ProblemAdminDetail | null }) {
    const isEditing = problem !== null;
    const form = useForm<ProblemFormValues>(buildInitialValues(problem));

    const submitProblem = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            form.patch(`/admin/problems/${problem.id}`);
            return;
        }
        form.post('/admin/problems');
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${problem.title}` : 'Buat Soal'} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <PageHeader
                    title={
                        isEditing ? `Edit Soal: ${problem.title}` : 'Buat Soal Baru'
                    }
                    actions={
                        <Link
                            href="/admin/problems"
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            &larr; Kembali ke Daftar Soal
                        </Link>
                    }
                />

                <form
                    onSubmit={submitProblem}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Judul Soal" error={form.errors.title}>
                            <input
                                type="text"
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                                required
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </FormField>

                        <FormField label="Slug URL" error={form.errors.slug}>
                            <input
                                type="text"
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                required
                                placeholder="contoh-soal-1"
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                            />
                        </FormField>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <FormField label="Tipe Penilaian">
                            <select
                                value={form.data.scoring_type}
                                onChange={(e) =>
                                    form.setData(
                                        'scoring_type',
                                        e.target.value as ScoringType,
                                    )
                                }
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="icpc">ICPC (All or Nothing)</option>
                                <option value="ioi">IOI (Subtask Partial)</option>
                            </select>
                        </FormField>

                        <FormField label="Time Limit (ms)">
                            <input
                                type="number"
                                value={form.data.time_limit_ms}
                                onChange={(e) =>
                                    form.setData('time_limit_ms', Number(e.target.value))
                                }
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </FormField>

                        <FormField label="Memory Limit (KB)">
                            <input
                                type="number"
                                value={form.data.memory_limit_kb}
                                onChange={(e) =>
                                    form.setData('memory_limit_kb', Number(e.target.value))
                                }
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </FormField>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Tingkat Kesulitan">
                            <select
                                value={form.data.difficulty}
                                onChange={(e) =>
                                    form.setData(
                                        'difficulty',
                                        e.target.value as Difficulty,
                                    )
                                }
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </FormField>

                        <FormField label="Tags (pisahkan dengan koma)">
                            <input
                                type="text"
                                value={form.data.tags_input}
                                onChange={(e) => form.setData('tags_input', e.target.value)}
                                placeholder="dasar, dp, graf"
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </FormField>
                    </div>

                    <FormField
                        label="Deskripsi Soal (Markdown + LaTeX)"
                        error={form.errors.statement_md}
                    >
                        <textarea
                            rows={10}
                            value={form.data.statement_md}
                            onChange={(e) => form.setData('statement_md', e.target.value)}
                            required
                            className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </FormField>

                    <FormField label="Editorial / Pembahasan (Opsional, Markdown + LaTeX)">
                        <textarea
                            rows={6}
                            value={form.data.editorial_md}
                            onChange={(e) => form.setData('editorial_md', e.target.value)}
                            placeholder="Pembahasan algoritma & kompleksitas..."
                            className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </FormField>

                    <FormField label="Custom Checker C++ (Opsional — argv[1]=in, argv[2]=expected, argv[3]=actual)">
                        <textarea
                            rows={5}
                            value={form.data.checker_code}
                            onChange={(e) => form.setData('checker_code', e.target.value)}
                            placeholder="Kosongkan untuk perbandingan teks standar. Exit 0 = AC, non-zero = WA."
                            className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                        />
                    </FormField>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.is_public}
                            onChange={(e) => form.setData('is_public', e.target.checked)}
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan soal di Arsip Soal (Problem Archive)
                    </label>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {isEditing ? 'Simpan Perubahan' : 'Buat Soal'}
                        </button>
                        {isEditing && (
                            <button
                                type="button"
                                onClick={() => triggerRejudge(problem.id)}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Rejudge Semua Submission
                            </button>
                        )}
                    </div>
                </form>

                {isEditing && problem.scoring_type === 'ioi' && (
                    <SubtaskManagerCard
                        problemId={problem.id}
                        subtasks={problem.subtasks}
                    />
                )}

                {isEditing && (
                    <TestCaseManagerCard
                        problemId={problem.id}
                        scoringType={problem.scoring_type}
                        subtasks={problem.subtasks}
                        testCases={problem.test_cases}
                    />
                )}
            </div>
        </AppLayout>
    );
}

import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface Subtask {
    id: number;
    name: string;
    points: number;
    order: number;
}

interface TestCase {
    id: number;
    subtask_id: number | null;
    is_sample: boolean;
    order: number;
}

interface ProblemDetail {
    id: number;
    slug: string;
    title: string;
    statement_md: string;
    editorial_md: string;
    checker_code: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: 'icpc' | 'ioi';
    difficulty: 'easy' | 'medium' | 'hard';
    tags_input: string;
    is_public: boolean;
    subtasks: Subtask[];
    test_cases: TestCase[];
}

export default function Form({ problem }: { problem: ProblemDetail | null }) {
    const isEditing = problem !== null;

    const problemForm = useForm({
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
    });

    const subtaskForm = useForm({
        name: '',
        points: 20,
    });

    const testCaseForm = useForm<{
        input_file: File | null;
        output_file: File | null;
        subtask_id: string;
        is_sample: boolean;
    }>({
        input_file: null,
        output_file: null,
        subtask_id: '',
        is_sample: false,
    });

    const zipForm = useForm<{
        archive: File | null;
        subtask_id: string;
    }>({
        archive: null,
        subtask_id: '',
    });

    const submitProblem = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            problemForm.patch(`/admin/problems/${problem.id}`);
        } else {
            problemForm.post('/admin/problems');
        }
    };

    const submitSubtask = (e: FormEvent) => {
        e.preventDefault();
        if (!problem) return;
        subtaskForm.post(`/admin/problems/${problem.id}/subtasks`, {
            preserveScroll: true,
            onSuccess: () => subtaskForm.reset(),
        });
    };

    const submitTestCase = (e: FormEvent) => {
        e.preventDefault();
        if (!problem) return;
        testCaseForm.post(`/admin/problems/${problem.id}/test-cases`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => testCaseForm.reset(),
        });
    };

    const submitZip = (e: FormEvent) => {
        e.preventDefault();
        if (!problem) return;
        zipForm.post(`/admin/problems/${problem.id}/test-cases/zip`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => zipForm.reset(),
        });
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${problem.title}` : 'Buat Soal'} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-slate-900">
                        {isEditing ? `Edit Soal: ${problem.title}` : 'Buat Soal Baru'}
                    </h1>
                    <Link
                        href="/admin/problems"
                        className="text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        &larr; Kembali ke Daftar Soal
                    </Link>
                </div>

                <form
                    onSubmit={submitProblem}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Judul Soal
                            </label>
                            <input
                                type="text"
                                value={problemForm.data.title}
                                onChange={(e) =>
                                    problemForm.setData('title', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            {problemForm.errors.title && (
                                <p className="mt-1 text-xs text-red-600">
                                    {problemForm.errors.title}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Slug URL
                            </label>
                            <input
                                type="text"
                                value={problemForm.data.slug}
                                onChange={(e) =>
                                    problemForm.setData('slug', e.target.value)
                                }
                                required
                                placeholder="contoh-soal-1"
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                            />
                            {problemForm.errors.slug && (
                                <p className="mt-1 text-xs text-red-600">
                                    {problemForm.errors.slug}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tipe Penilaian
                            </label>
                            <select
                                value={problemForm.data.scoring_type}
                                onChange={(e) =>
                                    problemForm.setData(
                                        'scoring_type',
                                        e.target.value as 'icpc' | 'ioi',
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="icpc">ICPC (All or Nothing)</option>
                                <option value="ioi">IOI (Subtask Partial)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Time Limit (ms)
                            </label>
                            <input
                                type="number"
                                value={problemForm.data.time_limit_ms}
                                onChange={(e) =>
                                    problemForm.setData(
                                        'time_limit_ms',
                                        Number(e.target.value),
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Memory Limit (KB)
                            </label>
                            <input
                                type="number"
                                value={problemForm.data.memory_limit_kb}
                                onChange={(e) =>
                                    problemForm.setData(
                                        'memory_limit_kb',
                                        Number(e.target.value),
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tingkat Kesulitan
                            </label>
                            <select
                                value={problemForm.data.difficulty}
                                onChange={(e) =>
                                    problemForm.setData(
                                        'difficulty',
                                        e.target.value as
                                            | 'easy'
                                            | 'medium'
                                            | 'hard',
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tags (pisahkan dengan koma)
                            </label>
                            <input
                                type="text"
                                value={problemForm.data.tags_input}
                                onChange={(e) =>
                                    problemForm.setData(
                                        'tags_input',
                                        e.target.value,
                                    )
                                }
                                placeholder="dasar, dp, graf"
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Deskripsi Soal (Markdown + LaTeX)
                        </label>
                        <textarea
                            rows={10}
                            value={problemForm.data.statement_md}
                            onChange={(e) =>
                                problemForm.setData('statement_md', e.target.value)
                            }
                            required
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Editorial / Pembahasan (Opsional, Markdown + LaTeX)
                        </label>
                        <textarea
                            rows={6}
                            value={problemForm.data.editorial_md}
                            onChange={(e) =>
                                problemForm.setData('editorial_md', e.target.value)
                            }
                            placeholder="Pembahasan algoritma & kompleksitas..."
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Custom Checker C++ (Opsional — argv[1]=in, argv[2]=expected, argv[3]=actual)
                        </label>
                        <textarea
                            rows={5}
                            value={problemForm.data.checker_code}
                            onChange={(e) =>
                                problemForm.setData('checker_code', e.target.value)
                            }
                            placeholder="Kosongkan untuk perbandingan teks standar. Exit 0 = AC, non-zero = WA."
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={problemForm.data.is_public}
                            onChange={(e) =>
                                problemForm.setData('is_public', e.target.checked)
                            }
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan soal di Arsip Soal (Problem Archive)
                    </label>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={problemForm.processing}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {isEditing ? 'Simpan Perubahan' : 'Buat Soal'}
                        </button>
                        {isEditing && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            'Rejudge seluruh submission untuk soal ini?',
                                        )
                                    ) {
                                        router.post(
                                            `/admin/problems/${problem.id}/rejudge`,
                                        );
                                    }
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Rejudge Semua Submission
                            </button>
                        )}
                    </div>
                </form>

                {isEditing && problem.scoring_type === 'ioi' && (
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Subtasks (Mode IOI)
                        </h2>
                        <div className="divide-y divide-slate-100 text-sm">
                            {problem.subtasks.map((st) => (
                                <div
                                    key={st.id}
                                    className="flex items-center justify-between py-2"
                                >
                                    <span>
                                        <strong>{st.name}</strong> &mdash;{' '}
                                        {st.points} poin
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/problems/${problem.id}/subtasks/${st.id}`,
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="text-xs text-red-600 hover:underline"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={submitSubtask}
                            className="flex flex-wrap gap-2 pt-2"
                        >
                            <input
                                type="text"
                                placeholder="Nama Subtask (mis. Subtask 2)"
                                value={subtaskForm.data.name}
                                onChange={(e) =>
                                    subtaskForm.setData('name', e.target.value)
                                }
                                required
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                            />
                            <input
                                type="number"
                                placeholder="Poin"
                                value={subtaskForm.data.points}
                                onChange={(e) =>
                                    subtaskForm.setData(
                                        'points',
                                        Number(e.target.value),
                                    )
                                }
                                required
                                className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                            />
                            <button
                                type="submit"
                                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                            >
                                Tambah Subtask
                            </button>
                        </form>
                    </div>
                )}

                {isEditing && (
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Test Cases ({problem.test_cases.length})
                        </h2>

                        <div className="divide-y divide-slate-100 text-sm">
                            {problem.test_cases.map((tc, index) => (
                                <div
                                    key={tc.id}
                                    className="flex items-center justify-between py-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-xs text-slate-500">
                                            #{index + 1}
                                        </span>
                                        {tc.is_sample && (
                                            <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                                Sample
                                            </span>
                                        )}
                                        {tc.subtask_id && (
                                            <span className="text-xs text-slate-500">
                                                Subtask ID: {tc.subtask_id}
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/problems/${problem.id}/test-cases/${tc.id}`,
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="text-xs text-red-600 hover:underline"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={submitTestCase}
                            className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2"
                        >
                            <div>
                                <label className="block text-xs font-medium text-slate-600">
                                    File Input (.in)
                                </label>
                                <input
                                    type="file"
                                    onChange={(e) =>
                                        testCaseForm.setData(
                                            'input_file',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    required
                                    className="mt-1 block w-full text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600">
                                    File Output (.out)
                                </label>
                                <input
                                    type="file"
                                    onChange={(e) =>
                                        testCaseForm.setData(
                                            'output_file',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    required
                                    className="mt-1 block w-full text-xs"
                                />
                            </div>

                            {problem.scoring_type === 'ioi' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600">
                                        Subtask
                                    </label>
                                    <select
                                        value={testCaseForm.data.subtask_id}
                                        onChange={(e) =>
                                            testCaseForm.setData(
                                                'subtask_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                                    >
                                        <option value="">Tanpa Subtask</option>
                                        {problem.subtasks.map((st) => (
                                            <option key={st.id} value={st.id}>
                                                {st.name} ({st.points} pts)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={testCaseForm.data.is_sample}
                                    onChange={(e) =>
                                        testCaseForm.setData(
                                            'is_sample',
                                            e.target.checked,
                                        )
                                    }
                                    className="rounded border-slate-300 text-blue-600"
                                />
                                Tandai sebagai Sample Test Case
                            </label>

                            <div className="sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={testCaseForm.processing}
                                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                                >
                                    Unggah Test Case
                                </button>
                            </div>
                        </form>

                        <form
                            onSubmit={submitZip}
                            className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 items-end"
                        >
                            <div>
                                <label className="block text-xs font-medium text-slate-600">
                                    Batch Upload ZIP (berisi pasangan .in &amp; .out)
                                </label>
                                <input
                                    type="file"
                                    accept=".zip"
                                    onChange={(e) =>
                                        zipForm.setData(
                                            'archive',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    required
                                    className="mt-1 block w-full text-xs"
                                />
                            </div>
                            {problem.scoring_type === 'ioi' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600">
                                        Subtask
                                    </label>
                                    <select
                                        value={zipForm.data.subtask_id}
                                        onChange={(e) =>
                                            zipForm.setData(
                                                'subtask_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                                    >
                                        <option value="">Tanpa Subtask</option>
                                        {problem.subtasks.map((st) => (
                                            <option key={st.id} value={st.id}>
                                                {st.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <button
                                    type="submit"
                                    disabled={zipForm.processing}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                                >
                                    Impor ZIP
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

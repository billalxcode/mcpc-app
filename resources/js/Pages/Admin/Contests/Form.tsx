import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface AttachedProblem {
    id: number;
    problem_id: number;
    label: string;
    order: number;
    title: string;
    slug: string;
}

interface AvailableProblem {
    id: number;
    slug: string;
    title: string;
    scoring_type: string;
}

interface ContestDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    type: 'icpc' | 'ioi';
    start_at: string;
    end_at: string;
    freeze_at: string;
    is_public: boolean;
    problems: AttachedProblem[];
}

export default function Form({
    contest,
    availableProblems,
}: {
    contest: ContestDetail | null;
    availableProblems: AvailableProblem[];
}) {
    const isEditing = contest !== null;

    const contestForm = useForm({
        title: contest?.title ?? '',
        slug: contest?.slug ?? '',
        description_md: contest?.description_md ?? '',
        type: contest?.type ?? 'icpc',
        start_at: contest?.start_at ?? '',
        end_at: contest?.end_at ?? '',
        freeze_at: contest?.freeze_at ?? '',
        is_public: contest?.is_public ?? false,
    });

    const attachForm = useForm({
        problem_id: availableProblems[0]?.id ? String(availableProblems[0].id) : '',
        label: 'A',
    });

    const submitContest = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            contestForm.patch(`/admin/contests/${contest.id}`);
        } else {
            contestForm.post('/admin/contests');
        }
    };

    const submitAttach = (e: FormEvent) => {
        e.preventDefault();
        if (!contest) return;
        attachForm.post(`/admin/contests/${contest.id}/problems`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${contest.title}` : 'Buat Kontes'} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-slate-900">
                        {isEditing
                            ? `Edit Kontes: ${contest.title}`
                            : 'Buat Kontes Baru'}
                    </h1>
                    <Link
                        href="/admin/contests"
                        className="text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        &larr; Kembali
                    </Link>
                </div>

                <form
                    onSubmit={submitContest}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Judul Kontes
                            </label>
                            <input
                                type="text"
                                value={contestForm.data.title}
                                onChange={(e) =>
                                    contestForm.setData('title', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Slug
                            </label>
                            <input
                                type="text"
                                value={contestForm.data.slug}
                                onChange={(e) =>
                                    contestForm.setData('slug', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Format
                            </label>
                            <select
                                value={contestForm.data.type}
                                onChange={(e) =>
                                    contestForm.setData(
                                        'type',
                                        e.target.value as 'icpc' | 'ioi',
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="icpc">ICPC</option>
                                <option value="ioi">IOI</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Mulai
                            </label>
                            <input
                                type="datetime-local"
                                value={contestForm.data.start_at}
                                onChange={(e) =>
                                    contestForm.setData(
                                        'start_at',
                                        e.target.value,
                                    )
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Selesai
                            </label>
                            <input
                                type="datetime-local"
                                value={contestForm.data.end_at}
                                onChange={(e) =>
                                    contestForm.setData(
                                        'end_at',
                                        e.target.value,
                                    )
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Freeze (Opsional)
                            </label>
                            <input
                                type="datetime-local"
                                value={contestForm.data.freeze_at}
                                onChange={(e) =>
                                    contestForm.setData(
                                        'freeze_at',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Deskripsi / Peraturan (Markdown)
                        </label>
                        <textarea
                            rows={5}
                            value={contestForm.data.description_md}
                            onChange={(e) =>
                                contestForm.setData(
                                    'description_md',
                                    e.target.value,
                                )
                            }
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={contestForm.data.is_public}
                            onChange={(e) =>
                                contestForm.setData(
                                    'is_public',
                                    e.target.checked,
                                )
                            }
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan kontes
                    </label>

                    <button
                        type="submit"
                        disabled={contestForm.processing}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        {isEditing ? 'Simpan Kontes' : 'Buat Kontes'}
                    </button>
                </form>

                {isEditing && (
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Daftar Soal Kontes ({contest.problems.length})
                        </h2>

                        <div className="divide-y divide-slate-100 text-sm">
                            {contest.problems.map((cp) => (
                                <div
                                    key={cp.id}
                                    className="flex items-center justify-between py-2"
                                >
                                    <div>
                                        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded bg-slate-100 font-mono text-xs font-bold">
                                            {cp.label}
                                        </span>
                                        <span className="font-medium text-slate-900">
                                            {cp.title}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/contests/${contest.id}/problems/${cp.id}`,
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="text-xs text-red-600 hover:underline"
                                    >
                                        Lepas
                                    </button>
                                </div>
                            ))}
                        </div>

                        {availableProblems.length > 0 && (
                            <form
                                onSubmit={submitAttach}
                                className="flex flex-wrap gap-2 border-t border-slate-100 pt-4"
                            >
                                <input
                                    type="text"
                                    value={attachForm.data.label}
                                    onChange={(e) =>
                                        attachForm.setData(
                                            'label',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Label (A)"
                                    required
                                    className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm uppercase"
                                />
                                <select
                                    value={attachForm.data.problem_id}
                                    onChange={(e) =>
                                        attachForm.setData(
                                            'problem_id',
                                            e.target.value,
                                        )
                                    }
                                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    {availableProblems.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.title} ({p.scoring_type.toUpperCase()})
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                                >
                                    Tambahkan Soal
                                </button>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

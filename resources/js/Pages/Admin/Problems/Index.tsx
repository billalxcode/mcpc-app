import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface ProblemRow {
    id: number;
    slug: string;
    title: string;
    scoring_type: 'icpc' | 'ioi';
    time_limit_ms: number;
    memory_limit_kb: number;
    is_public: boolean;
    test_cases_count: number;
    subtasks_count: number;
    author_username: string | null;
}

export default function Index({ problems }: { problems: ProblemRow[] }) {
    const deleteProblem = (id: number, title: string) => {
        if (window.confirm(`Hapus soal "${title}" beserta seluruh test case?`)) {
            router.delete(`/admin/problems/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Kelola Soal" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Bank Soal (Problem Setter)
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola soal, batasan waktu/memori, subtask IOI, dan
                            test case.
                        </p>
                    </div>

                    <Link
                        href="/admin/problems/create"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        + Buat Soal
                    </Link>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Judul</th>
                                <th className="px-4 py-3">Mode</th>
                                <th className="px-4 py-3">Limit</th>
                                <th className="px-4 py-3">Test Case</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {problems.map((problem) => (
                                <tr key={problem.id}>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-900">
                                            {problem.title}
                                        </div>
                                        <div className="font-mono text-xs text-slate-500">
                                            /{problem.slug}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 uppercase font-mono text-xs">
                                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                                            {problem.scoring_type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {problem.time_limit_ms} ms /{' '}
                                        {Math.round(
                                            problem.memory_limit_kb / 1024,
                                        )}{' '}
                                        MB
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {problem.test_cases_count} TC
                                        {problem.scoring_type === 'ioi' &&
                                            ` (${problem.subtasks_count} Subtask)`}
                                    </td>
                                    <td className="px-4 py-3">
                                        {problem.is_public ? (
                                            <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Publik
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                                Draft
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <Link
                                            href={`/admin/problems/${problem.id}/edit`}
                                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                deleteProblem(
                                                    problem.id,
                                                    problem.title,
                                                )
                                            }
                                            className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {problems.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Belum ada soal. Klik &ldquo;Buat
                                        Soal&rdquo; untuk memulai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

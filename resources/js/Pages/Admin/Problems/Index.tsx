import { Head, Link, router } from '@inertiajs/react';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ScoringType } from '@/types/problem';
import { formatMb } from '@/utils/format';

interface ProblemRow {
    id: number;
    slug: string;
    title: string;
    scoring_type: ScoringType;
    time_limit_ms: number;
    memory_limit_kb: number;
    is_public: boolean;
    test_cases_count: number;
    subtasks_count: number;
    author_username: string | null;
}

function deleteProblem(id: number, title: string): void {
    if (!window.confirm(`Hapus soal "${title}" beserta seluruh test case?`)) {
        return;
    }
    router.delete(`/admin/problems/${id}`);
}

function ProblemStatusBadge({ isPublic }: { isPublic: boolean }) {
    const style = isPublic
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-amber-100 text-amber-700';

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
        >
            {isPublic ? 'Publik' : 'Draft'}
        </span>
    );
}

function ProblemRowItem({ problem }: { problem: ProblemRow }) {
    return (
        <tr>
            <td className="px-4 py-3">
                <div className="font-medium text-slate-900">
                    {problem.title}
                </div>
                <div className="font-mono text-xs text-slate-500">
                    /{problem.slug}
                </div>
            </td>
            <td className="px-4 py-3 font-mono text-xs uppercase">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                    {problem.scoring_type}
                </span>
            </td>
            <td className="px-4 py-3 text-xs text-slate-600">
                {problem.time_limit_ms} ms / {formatMb(problem.memory_limit_kb)}
            </td>
            <td className="px-4 py-3 text-slate-600">
                {problem.test_cases_count} TC
                {problem.scoring_type === 'ioi' &&
                    ` (${problem.subtasks_count} Subtask)`}
            </td>
            <td className="px-4 py-3">
                <ProblemStatusBadge isPublic={problem.is_public} />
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
                    onClick={() => deleteProblem(problem.id, problem.title)}
                    className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                    Hapus
                </button>
            </td>
        </tr>
    );
}

export default function Index({ problems }: { problems: ProblemRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Soal" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <PageHeader
                    title="Bank Soal (Problem Setter)"
                    subtitle="Kelola soal, batasan waktu/memori, subtask IOI, dan test case."
                    actions={
                        <Link
                            href="/admin/problems/create"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Buat Soal
                        </Link>
                    }
                />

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
                                <ProblemRowItem
                                    key={problem.id}
                                    problem={problem}
                                />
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

import { Head, Link, router } from '@inertiajs/react';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ScoringType } from '@/types/problem';
import { formatDateTime } from '@/utils/format';

interface ContestRow {
    id: number;
    slug: string;
    title: string;
    type: ScoringType;
    start_at: string;
    end_at: string;
    is_public: boolean;
    problems_count: number;
    participants_count: number;
}

function deleteContest(id: number, title: string): void {
    if (!window.confirm(`Hapus kontes "${title}"?`)) {
        return;
    }
    router.delete(`/admin/contests/${id}`);
}

function ContestRowItem({ contest }: { contest: ContestRow }) {
    const statusStyle = contest.is_public
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-amber-100 text-amber-700';

    return (
        <tr>
            <td className="px-4 py-3">
                <div className="font-medium text-slate-900">
                    {contest.title}
                </div>
                <div className="font-mono text-xs text-slate-500">
                    /{contest.slug}
                </div>
            </td>
            <td className="px-4 py-3 font-mono text-xs uppercase">
                {contest.type}
            </td>
            <td className="px-4 py-3 text-xs text-slate-600">
                {formatDateTime(contest.start_at)}
            </td>
            <td className="px-4 py-3 text-xs text-slate-600">
                {contest.problems_count} soal &bull;{' '}
                {contest.participants_count} peserta
            </td>
            <td className="px-4 py-3">
                <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle}`}
                >
                    {contest.is_public ? 'Publik' : 'Draft'}
                </span>
            </td>
            <td className="px-4 py-3 text-right space-x-2">
                <Link
                    href={`/admin/contests/${contest.id}/edit`}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                    Edit
                </Link>
                <button
                    type="button"
                    onClick={() => deleteContest(contest.id, contest.title)}
                    className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                    Hapus
                </button>
            </td>
        </tr>
    );
}

export default function Index({ contests }: { contests: ContestRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Kontes" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <PageHeader
                    title="Kelola Kontes"
                    subtitle="Atur jadwal kontes, mode ICPC/IOI, freeze scoreboard, dan daftar soal."
                    actions={
                        <Link
                            href="/admin/contests/create"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Buat Kontes
                        </Link>
                    }
                />

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Kontes</th>
                                <th className="px-4 py-3">Mode</th>
                                <th className="px-4 py-3">Jadwal</th>
                                <th className="px-4 py-3">Soal / Peserta</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contests.map((contest) => (
                                <ContestRowItem
                                    key={contest.id}
                                    contest={contest}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

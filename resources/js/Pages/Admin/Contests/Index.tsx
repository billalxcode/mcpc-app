import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface ContestRow {
    id: number;
    slug: string;
    title: string;
    type: 'icpc' | 'ioi';
    start_at: string;
    end_at: string;
    is_public: boolean;
    problems_count: number;
    participants_count: number;
}

export default function Index({ contests }: { contests: ContestRow[] }) {
    const deleteContest = (id: number, title: string) => {
        if (window.confirm(`Hapus kontes "${title}"?`)) {
            router.delete(`/admin/contests/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Kelola Kontes" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Kelola Kontes
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Atur jadwal kontes, mode ICPC/IOI, freeze scoreboard,
                            dan daftar soal.
                        </p>
                    </div>
                    <Link
                        href="/admin/contests/create"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        + Buat Kontes
                    </Link>
                </div>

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
                                <tr key={contest.id}>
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
                                        {new Date(
                                            contest.start_at,
                                        ).toLocaleString('id-ID')}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {contest.problems_count} soal &bull;{' '}
                                        {contest.participants_count} peserta
                                    </td>
                                    <td className="px-4 py-3">
                                        {contest.is_public ? (
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Publik
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                                Draft
                                            </span>
                                        )}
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
                                            onClick={() =>
                                                deleteContest(
                                                    contest.id,
                                                    contest.title,
                                                )
                                            }
                                            className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

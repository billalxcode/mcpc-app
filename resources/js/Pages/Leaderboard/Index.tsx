import { Head, Link, router } from '@inertiajs/react';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import PageHeader from '@/Components/ui/PageHeader';
import RegionToggle from '@/Components/ui/RegionToggle';
import AppLayout from '@/Layouts/AppLayout';
import type { RegionFilter } from '@/types/contest';

interface LeaderboardRow {
    rank: number;
    user_id: number;
    username: string;
    name: string;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    accepted_submissions: number;
}

export default function Index({ region, rows }: { region: RegionFilter; rows: LeaderboardRow[] }) {
    const switchRegion = (next: RegionFilter) => {
        router.get('/leaderboard', { region: next }, { preserveState: true, replace: true });
    };

    return (
        <AppLayout>
            <Head title="Leaderboard" />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
                <PageHeader title="Leaderboard Global & Regional" subtitle="Peringkat berdasarkan jumlah soal unik yang berhasil diselesaikan (Accepted)." actions={<RegionToggle region={region} onChange={switchRegion} />} />
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="w-16 px-4 py-3 text-center">#</th>
                                <th className="px-4 py-3">Peserta</th>
                                <th className="px-4 py-3">Institusi / Kota</th>
                                <th className="px-4 py-3 text-right">Soal Solved</th>
                                <th className="px-4 py-3 text-right">Total AC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.map((row) => (
                                <tr key={row.user_id}>
                                    <td className="px-4 py-3 text-center font-mono font-bold text-slate-700">{row.rank}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            <Link href={`/users/${row.username}`} className="font-semibold text-slate-900 hover:text-blue-600 hover:underline">{row.username}</Link>
                                            <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                                        </div>
                                        <div className="text-xs text-slate-500">{row.name}</div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">{row.institution ?? '-'} {row.city ? `(${row.city})` : ''}</td>
                                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">{row.solved_count}</td>
                                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">{row.accepted_submissions}</td>
                                </tr>
                            ))}
                            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Belum ada data peserta.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

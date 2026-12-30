import { Head, Link, router } from '@inertiajs/react';
import Avatar from '@/Components/atoms/Avatar';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import PageHeader from '@/Components/molecules/PageHeader';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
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
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Leaderboard Kompetisi" subtitle="Peringkat berdasarkan jumlah soal unik yang berhasil diselesaikan." actions={<RegionToggle region={region} onChange={switchRegion} />} />
                <SurfaceCard padding="none" className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                            <tr>
                                <th className="w-16 px-5 py-3.5 text-center">#</th>
                                <th className="px-5 py-3.5">Peserta</th>
                                <th className="px-5 py-3.5">Institusi, Kota</th>
                                <th className="px-5 py-3.5 text-right">Soal Solved</th>
                                <th className="px-5 py-3.5 text-right">Total AC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {rows.map((row) => (
                                <tr key={row.user_id} className="hover:bg-[#F6F7F9]">
                                    <td className="px-5 py-3.5 text-center font-mono font-semibold text-[#141416] tabular-kpi">{row.rank}</td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <Avatar name={row.name} size="sm" />
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <Link href={`/users/${row.username}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">{row.username}</Link>
                                                    <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                                                </div>
                                                <div className="text-xs text-[#767A82]">{row.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-xs text-[#4C4C4C]">{row.institution ?? '-'}{row.city ? `, ${row.city}` : ''}</td>
                                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0A7A22] tabular-kpi">{row.solved_count}</td>
                                    <td className="px-5 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi">{row.accepted_submissions}</td>
                                </tr>
                            ))}
                            {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#767A82]">Belum ada data peserta.</td></tr>}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

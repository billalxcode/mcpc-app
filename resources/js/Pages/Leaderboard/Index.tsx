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

function RankBadge({ rank }: { rank: number }) {
    if (rank === 1) {
        return <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#141416] font-mono text-xs font-semibold text-white tabular-kpi">1</span>;
    }
    if (rank === 2 || rank === 3) {
        return <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EEEFF1] font-mono text-xs font-semibold text-[#141416] tabular-kpi">{rank}</span>;
    }
    return <span className="font-mono text-xs font-medium text-[#767A82] tabular-kpi">{rank}</span>;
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
                    <table className="w-full table-fixed divide-y divide-[#EAECEF] text-left text-sm sm:table-auto">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                            <tr>
                                <th className="w-11 px-3 py-3.5 text-center sm:w-14 sm:px-4">#</th>
                                <th className="px-3 py-3.5 sm:px-4">Peserta</th>
                                <th className="hidden px-4 py-3.5 md:table-cell">Institusi, Kota</th>
                                <th className="w-20 px-3 py-3.5 text-right sm:w-24 sm:px-4">Solved</th>
                                <th className="hidden w-20 px-4 py-3.5 text-right sm:table-cell">AC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {rows.map((row) => (
                                <tr key={row.user_id} className="hover:bg-[#F6F7F9]">
                                    <td className="px-3 py-3.5 text-center sm:px-4"><RankBadge rank={row.rank} /></td>
                                    <td className="px-3 py-3.5 sm:px-4">
                                        <div className="flex items-center gap-3">
                                            <div className="hidden sm:block">
                                                <Avatar name={row.name} size="sm" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Link href={`/users/${row.username}`} className="truncate font-medium text-[#141416] hover:text-[#1A76FF]">{row.username}</Link>
                                                    <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                                                </div>
                                                <div className="truncate text-xs text-[#767A82]">{row.name}</div>
                                                {(row.institution || row.city) && (
                                                    <div className="mt-0.5 truncate text-[11px] text-[#767A82] md:hidden">
                                                        {row.institution ?? '-'}{row.city ? `, ${row.city}` : ''}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden px-4 py-3.5 text-xs text-[#4C4C4C] md:table-cell">{row.institution ?? '-'}{row.city ? `, ${row.city}` : ''}</td>
                                    <td className={`px-3 py-3.5 text-right font-mono font-semibold tabular-kpi sm:px-4 ${row.solved_count > 0 ? 'text-[#0A7A22]' : 'text-[#767A82]'}`}>
                                        {row.solved_count}
                                    </td>
                                    <td className="hidden px-4 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi sm:table-cell">{row.accepted_submissions}</td>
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

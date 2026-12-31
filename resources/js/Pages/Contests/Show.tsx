import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import ClarificationsSection from '@/Components/contests/ClarificationsSection';
import ContestHeaderCard from '@/Components/contests/ContestHeaderCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import VerdictStatusCard from '@/Components/organisms/dashboard/VerdictStatusCard';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { ClarificationRow, ContestDetail, ContestProblemRow } from '@/types/contest';
import type { VerdictStatusData } from '@/types/dashboard';
import { formatMb } from '@/utils/format';

type ContestTab = 'problems' | 'clarifications';

export default function Show({
    contest,
    problems,
    clarifications,
    analytics,
}: {
    contest: ContestDetail;
    problems: ContestProblemRow[];
    clarifications: ClarificationRow[];
    analytics: {
        participantsCount: number;
        verdictStatus: VerdictStatusData;
    };
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const [tab, setTab] = useState<ContestTab>('problems');
    const isStaff = auth.user?.role === 'admin' || auth.user?.role === 'setter';
    const tabOptions: readonly SegmentOption<ContestTab>[] = [
        { value: 'problems', label: `Daftar Soal (${problems.length})`, ariaLabel: 'Lihat daftar soal kontes' },
        { value: 'clarifications', label: `Klarifikasi (${clarifications.length})`, ariaLabel: 'Lihat klarifikasi kontes' },
    ];

    return (
        <AppLayout>
            <Head title={contest.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href="/contests" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4C4C4C] shadow-xs transition hover:text-[#141416]">
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        <span>Kontes</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Pill tone="chip" className="tabular-kpi">{analytics.participantsCount} Peserta</Pill>
                        <Pill tone="chip" className="tabular-kpi">{problems.length} Soal</Pill>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <ContestHeaderCard contest={contest} isAuthenticated={auth.user !== null} />
                    </div>
                    <div className="lg:col-span-5">
                        <VerdictStatusCard title="Statistik Kontes" data={analytics.verdictStatus} />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <SegmentedSwitcher value={tab} options={tabOptions} onChange={setTab} />
                </div>

                {tab === 'problems' ? (
                    contest.can_see_problems ? (
                        <SurfaceCard padding="none" className="overflow-hidden">
                            <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                                <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                                    <tr>
                                        <th className="w-16 px-5 py-3.5">Kode</th>
                                        <th className="px-3 py-3.5">Soal</th>
                                        <th className="hidden px-5 py-3.5 text-right sm:table-cell">Limit</th>
                                        <th className="w-24 px-5 py-3.5 text-right">Solved</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EAECEF]">
                                    {problems.map((p) => (
                                        <tr key={p.id} className="hover:bg-[#F6F7F9]">
                                            <td className="px-5 py-3.5 font-mono font-semibold text-[#141416]">{p.label}</td>
                                            <td className="px-3 py-3.5">
                                                <Link href={`/contests/${contest.slug}/problems/${p.label}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                                                    {p.title}
                                                </Link>
                                            </td>
                                            <td className="hidden px-5 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi sm:table-cell whitespace-nowrap">
                                                {p.time_limit_ms} ms, {formatMb(p.memory_limit_kb)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#0A7A22] tabular-kpi">
                                                {p.solved_count ?? 0} AC
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </SurfaceCard>
                    ) : (
                        <SurfaceCard className="text-center text-sm text-[#767A82]">
                            Soal terbuka otomatis saat kontes dimulai.
                        </SurfaceCard>
                    )
                ) : (
                    <ClarificationsSection contestSlug={contest.slug} problems={problems} clarifications={clarifications} isAuthenticated={auth.user !== null} isStaff={isStaff} />
                )}
            </div>
        </AppLayout>
    );
}

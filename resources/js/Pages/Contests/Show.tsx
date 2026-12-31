import { Head, Link, usePage } from '@inertiajs/react';
import Icon from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import ClarificationsSection from '@/Components/contests/ClarificationsSection';
import ContestHeaderCard from '@/Components/contests/ContestHeaderCard';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { ClarificationRow, ContestDetail, ContestProblemRow } from '@/types/contest';
import { formatMb } from '@/utils/format';

export default function Show({
    contest,
    problems,
    clarifications,
}: {
    contest: ContestDetail;
    problems: ContestProblemRow[];
    clarifications: ClarificationRow[];
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const isStaff = auth.user?.role === 'admin' || auth.user?.role === 'setter';

    return (
        <AppLayout>
            <Head title={contest.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <div>
                    <Link href="/contests" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4C4C4C] shadow-xs transition hover:text-[#141416]">
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        <span>Daftar Kontes</span>
                    </Link>
                </div>
                <ContestHeaderCard contest={contest} isAuthenticated={auth.user !== null} />
                {contest.can_see_problems ? (
                    <SurfaceCard padding="none" className="overflow-hidden">
                        <div className="border-b border-[#EAECEF] bg-[#F6F7F9] px-5 py-3.5">
                            <h2 className="text-sm font-medium text-[#141416]">Daftar Soal Kontes</h2>
                        </div>
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <tbody className="divide-y divide-[#EAECEF]">
                                {problems.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#F6F7F9]">
                                        <td className="w-12 px-5 py-3.5 font-mono font-semibold text-[#141416]">{p.label}</td>
                                        <td className="px-3 py-3.5">
                                            <Link href={`/contests/${contest.slug}/problems/${p.label}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                                                {p.title}
                                            </Link>
                                            <div className="mt-0.5 font-mono text-[11px] text-[#767A82] sm:hidden">
                                                {p.time_limit_ms} ms, {formatMb(p.memory_limit_kb)}
                                            </div>
                                        </td>
                                        <td className="hidden px-5 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi sm:table-cell whitespace-nowrap">
                                            {p.time_limit_ms} ms, {formatMb(p.memory_limit_kb)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </SurfaceCard>
                ) : (
                    <SurfaceCard className="text-center text-sm text-[#767A82]">
                        Soal kontes akan terbuka otomatis saat kontes dimulai.
                    </SurfaceCard>
                )}
                <ClarificationsSection contestSlug={contest.slug} problems={problems} clarifications={clarifications} isAuthenticated={auth.user !== null} isStaff={isStaff} />
            </div>
        </AppLayout>
    );
}

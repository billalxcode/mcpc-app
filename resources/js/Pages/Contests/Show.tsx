import { Head, Link, usePage } from '@inertiajs/react';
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
            <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
                <ContestHeaderCard contest={contest} isAuthenticated={auth.user !== null} />
                {contest.can_see_problems ? (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
                            <h2 className="text-sm font-bold text-slate-900">Daftar Soal Kontes</h2>
                        </div>
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <tbody className="divide-y divide-slate-100">
                                {problems.map((p) => (
                                    <tr key={p.id}>
                                        <td className="w-16 px-6 py-3 font-mono font-bold text-slate-700">{p.label}</td>
                                        <td className="px-4 py-3"><Link href={`/contests/${contest.slug}/problems/${p.label}`} className="font-semibold text-blue-700 hover:underline">{p.title}</Link></td>
                                        <td className="px-6 py-3 text-right font-mono text-xs text-slate-500">{p.time_limit_ms} ms / {formatMb(p.memory_limit_kb)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">Soal kontes akan terbuka otomatis saat kontes dimulai.</div>
                )}
                <ClarificationsSection contestSlug={contest.slug} problems={problems} clarifications={clarifications} isAuthenticated={auth.user !== null} isStaff={isStaff} />
            </div>
        </AppLayout>
    );
}

import { Head, Link, usePage } from '@inertiajs/react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import CodeSubmitPanel from '@/Components/problems/CodeSubmitPanel';
import RecentSubmissionsCard from '@/Components/problems/RecentSubmissionsCard';
import SampleCasesCard from '@/Components/problems/SampleCasesCard';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { LanguageOption, ProblemDetail } from '@/types/problem';
import type { SubmissionSummary } from '@/types/submission';
import { formatMb } from '@/utils/format';

export default function Show({
    problem,
    languages,
    recentSubmissions,
    contestContext,
}: {
    problem: ProblemDetail;
    languages: LanguageOption[];
    recentSubmissions: SubmissionSummary[];
    contestContext?: { id: number; slug: string; title: string };
}) {
    const { auth } = usePage<SharedPageProps>().props;

    return (
        <AppLayout>
            <Head title={problem.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                {contestContext && (
                    <div className="flex items-center justify-between rounded-2xl border border-[#C7DDFF] bg-[#EAF2FF] px-5 py-3 text-sm text-[#125AD6]">
                        <span>Kontes aktif: <strong>{contestContext.title}</strong></span>
                        <Link href={`/contests/${contestContext.slug}`} className="font-semibold hover:underline">Kembali ke Kontes</Link>
                    </div>
                )}
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <SurfaceCard>
                            <div className="border-b border-[#EAECEF] pb-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{problem.title}</h1>
                                    <Pill tone="cobalt" className="font-mono uppercase">{problem.scoring_type}</Pill>
                                </div>
                                <div className="mt-2.5 flex flex-wrap gap-3 font-mono text-xs text-[#767A82] tabular-kpi">
                                    <span>Time Limit: {problem.time_limit_ms} ms</span>
                                    <span>Memory Limit: {formatMb(problem.memory_limit_kb)}</span>
                                </div>
                            </div>
                            <div className="mt-5"><MarkdownRenderer content={problem.statement_md} /></div>
                        </SurfaceCard>
                        <SampleCasesCard samples={problem.samples} />
                        {problem.can_view_editorial && problem.editorial_md && (
                            <SurfaceCard className="space-y-3 border border-[#BFE8C7]">
                                <h2 className="text-[17px] font-medium text-[#0A7A22]">Pembahasan Soal</h2>
                                <MarkdownRenderer content={problem.editorial_md} />
                            </SurfaceCard>
                        )}
                    </div>
                    <div className="space-y-6 lg:col-span-5">
                        <CodeSubmitPanel problemSlug={problem.slug} languages={languages} contestId={contestContext?.id ?? null} isAuthenticated={auth.user !== null} />
                        <RecentSubmissionsCard submissions={recentSubmissions} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

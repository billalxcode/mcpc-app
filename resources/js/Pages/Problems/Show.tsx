import { Head, Link, usePage } from '@inertiajs/react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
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
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                {contestContext && (
                    <div className="mb-4 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
                        <span>Kontes: <strong>{contestContext.title}</strong></span>
                        <Link href={`/contests/${contestContext.slug}`} className="font-semibold hover:underline">&larr; Kembali ke Kontes</Link>
                    </div>
                )}
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <div className="rounded-xl border border-slate-200 bg-white p-6">
                            <div className="border-b border-slate-100 pb-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h1 className="text-2xl font-bold text-slate-900">{problem.title}</h1>
                                    <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold uppercase text-slate-700">{problem.scoring_type}</span>
                                </div>
                                <div className="mt-2 flex gap-4 font-mono text-xs text-slate-500">
                                    <span>Time Limit: {problem.time_limit_ms} ms</span>
                                    <span>Memory Limit: {formatMb(problem.memory_limit_kb)}</span>
                                </div>
                            </div>
                            <div className="mt-5"><MarkdownRenderer content={problem.statement_md} /></div>
                        </div>
                        <SampleCasesCard samples={problem.samples} />
                        {problem.can_view_editorial && problem.editorial_md && (
                            <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-6">
                                <h2 className="text-base font-bold text-emerald-900">Editorial / Pembahasan</h2>
                                <MarkdownRenderer content={problem.editorial_md} />
                            </div>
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

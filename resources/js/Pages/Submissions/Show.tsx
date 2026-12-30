import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import SubmissionMetricsGrid from '@/Components/submissions/SubmissionMetricsGrid';
import TestCaseResultsTable from '@/Components/submissions/TestCaseResultsTable';
import VerdictBadge from '@/Components/VerdictBadge';
import { useEchoReload } from '@/hooks/useEchoReload';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { SubmissionDetail } from '@/types/submission';

export default function Show({ submission }: { submission: SubmissionDetail }) {
    const { auth } = usePage<SharedPageProps>().props;
    const isStaff = auth.user?.role === 'admin' || auth.user?.role === 'setter';
    const isPending = submission.verdict === 'pending' || submission.verdict === 'judging';
    const reloadKeys = useMemo(() => ['submission'], []);

    useEchoReload({ channel: `submissions.${submission.id}`, event: 'SubmissionJudged', only: reloadKeys, isPrivate: true, enabled: isPending });

    return (
        <AppLayout>
            <Head title={`Submission #${submission.id}`} />
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="font-mono text-xl font-bold text-slate-900">Submission #{submission.id}</h1>
                                <VerdictBadge verdict={submission.verdict} label={submission.verdict_label} />
                            </div>
                            <p className="mt-1 text-sm text-slate-600">
                                Soal: <Link href={`/problems/${submission.problem_slug}`} className="font-semibold text-blue-600 hover:underline">{submission.problem_title}</Link> &bull; Oleh <strong>{submission.username}</strong> &bull; Bahasa <span className="font-mono">{submission.language_code}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            {isStaff && (
                                <button type="button" onClick={() => router.post(`/submissions/${submission.id}/rejudge`)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    Rejudge
                                </button>
                            )}
                            <div className="text-right font-mono">
                                <div className="text-xs text-slate-400">Skor</div>
                                <div className="text-2xl font-bold text-slate-900">{submission.score}</div>
                            </div>
                        </div>
                    </div>
                    <SubmissionMetricsGrid submission={submission} />
                </div>

                {submission.compile_output && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
                        <h2 className="text-sm font-bold text-yellow-900">Output Kompilasi</h2>
                        <pre className="mt-2 overflow-x-auto font-mono text-xs text-yellow-900">{submission.compile_output}</pre>
                    </div>
                )}

                <TestCaseResultsTable results={submission.results} scoringType={submission.scoring_type} />

                {submission.can_view_source && submission.source_code && (
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-sm font-bold text-slate-900">Kode Sumber</h2>
                        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100">{submission.source_code}</pre>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

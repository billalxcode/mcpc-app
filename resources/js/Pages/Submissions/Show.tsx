import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import Button from '@/Components/atoms/Button';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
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
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
                <SurfaceCard className="space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="font-mono text-2xl font-medium text-[#141416]">Submission #{submission.id}</h1>
                                <VerdictBadge verdict={submission.verdict} label={submission.verdict_label} />
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#767A82]">
                                <span>Soal: <Link href={`/problems/${submission.problem_slug}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">{submission.problem_title}</Link></span>
                                <Pill tone="neutral">Pengirim: {submission.username}</Pill>
                                <Pill tone="chip" className="font-mono">{submission.language_code}</Pill>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {isStaff && (
                                <Button variant="outline" size="sm" onClick={() => router.post(`/submissions/${submission.id}/rejudge`)}>
                                    Rejudge
                                </Button>
                            )}
                            <div className="text-right">
                                <div className="text-xs text-[#767A82]">Skor</div>
                                <div className="text-3xl font-medium text-[#141416] tabular-kpi">{submission.score}</div>
                            </div>
                        </div>
                    </div>
                    <SubmissionMetricsGrid submission={submission} />
                </SurfaceCard>

                {submission.compile_output && (
                    <SurfaceCard className="border border-[#FDE68A] bg-[#FFFBEB]">
                        <h2 className="text-sm font-semibold text-[#92400E]">Output Kompilasi</h2>
                        <pre className="mt-2 overflow-x-auto font-mono text-xs text-[#78350F]">{submission.compile_output}</pre>
                    </SurfaceCard>
                )}

                <TestCaseResultsTable results={submission.results} scoringType={submission.scoring_type} />

                {submission.can_view_source && submission.source_code && (
                    <SurfaceCard>
                        <h2 className="text-sm font-medium text-[#141416]">Kode Sumber</h2>
                        <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#1E1D22] p-4 font-mono text-xs text-[#F4F5F7]">{submission.source_code}</pre>
                    </SurfaceCard>
                )}
            </div>
        </AppLayout>
    );
}

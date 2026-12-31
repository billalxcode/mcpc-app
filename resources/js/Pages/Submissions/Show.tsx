import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SyntaxCodeBlock from '@/Components/atoms/SyntaxCodeBlock';
import SubmissionMetricsGrid from '@/Components/submissions/SubmissionMetricsGrid';
import TestCaseResultsTable from '@/Components/submissions/TestCaseResultsTable';
import VerdictBadge from '@/Components/VerdictBadge';
import { useEchoReload } from '@/hooks/useEchoReload';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { SubmissionDetail } from '@/types/submission';
import { formatDateTime } from '@/utils/format';

export default function Show({ submission }: { submission: SubmissionDetail }) {
    const { auth } = usePage<SharedPageProps>().props;
    const isStaff = auth.user?.role === 'admin' || auth.user?.role === 'setter';
    const isPending = submission.verdict === 'pending' || submission.verdict === 'judging';
    const reloadKeys = useMemo(() => ['submission'], []);
    const scoreTone = submission.score >= 100 ? 'text-[#0A7A22]' : 'text-[#141416]';

    useEchoReload({ channel: `submissions.${submission.id}`, event: 'SubmissionJudged', only: reloadKeys, isPrivate: true, enabled: isPending });

    return (
        <AppLayout>
            <Head title={`Submission #${submission.id}`} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <div>
                    <Link href="/submissions" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4C4C4C] shadow-xs transition hover:text-[#141416]">
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        <span>Semua Submissions</span>
                    </Link>
                </div>

                <SurfaceCard className="space-y-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="font-mono text-2xl font-medium text-[#141416]">Submission #{submission.id}</h1>
                                <VerdictBadge verdict={submission.verdict} label={submission.verdict_label} />
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#767A82]">
                                <span>
                                    Soal: <Link href={`/problems/${submission.problem_slug}`} className="font-medium text-[#1A76FF] hover:underline">{submission.problem_title}</Link>
                                </span>
                                <span>
                                    Pengirim: <Link href={`/users/${submission.username}`} className="font-medium text-[#141416] hover:text-[#1A76FF] hover:underline">{submission.username}</Link>
                                </span>
                                <Pill tone="chip" className="font-mono">{submission.language_code}</Pill>
                                {submission.created_at && <span className="tabular-kpi">{formatDateTime(submission.created_at)}</span>}
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {isStaff && (
                                <Button variant="outline" size="sm" onClick={() => router.post(`/submissions/${submission.id}/rejudge`)}>
                                    Rejudge
                                </Button>
                            )}
                            <div className="text-left sm:text-right">
                                <div className="text-xs text-[#767A82]">Skor Akhir</div>
                                <div className={`text-3xl font-medium tabular-kpi ${scoreTone}`}>{submission.score}</div>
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
                        <SyntaxCodeBlock code={submission.source_code} language={submission.language_code} />
                    </SurfaceCard>
                )}
            </div>
        </AppLayout>
    );
}

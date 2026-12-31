import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import CodeSubmitPanel from '@/Components/problems/CodeSubmitPanel';
import RecentSubmissionsCard from '@/Components/problems/RecentSubmissionsCard';
import SampleCasesCard from '@/Components/problems/SampleCasesCard';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { LanguageOption, ProblemDetail } from '@/types/problem';
import type { SubmissionSummary } from '@/types/submission';
import { formatMb } from '@/utils/format';

type LeftTab = 'statement' | 'editorial' | 'history';

function buildTabOptions(hasEditorial: boolean, historyCount: number): SegmentOption<LeftTab>[] {
    const tabs: SegmentOption<LeftTab>[] = [{ value: 'statement', label: 'Soal', ariaLabel: 'Tampilkan deskripsi soal' }];
    if (hasEditorial) {
        tabs.push({ value: 'editorial', label: 'Pembahasan', ariaLabel: 'Tampilkan pembahasan soal' });
    }
    if (historyCount > 0) {
        tabs.push({ value: 'history', label: `Riwayat (${historyCount})`, ariaLabel: 'Tampilkan riwayat submission' });
    }
    return tabs;
}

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
    const [tab, setTab] = useState<LeftTab>('statement');
    const [expanded, setExpanded] = useState(false);
    const hasEditorial = Boolean(problem.can_view_editorial && problem.editorial_md);
    const tabs = buildTabOptions(hasEditorial, recentSubmissions.length);

    return (
        <AppLayout>
            <Head title={problem.title} />
            <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-8">
                {contestContext && (
                    <div className="flex items-center justify-between rounded-2xl border border-[#C7DDFF] bg-[#EAF2FF] px-5 py-2.5 text-sm text-[#125AD6]">
                        <span>Kontes aktif: <strong>{contestContext.title}</strong></span>
                        <Link href={`/contests/${contestContext.slug}`} className="inline-flex items-center gap-1 font-semibold hover:underline">
                            <Icon name="arrow-left" className="h-3.5 w-3.5" />
                            <span>Kembali ke Kontes</span>
                        </Link>
                    </div>
                )}

                <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
                    {!expanded && (
                        <div className="space-y-4 lg:col-span-5 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:pr-1">
                            <SurfaceCard>
                                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAECEF] pb-4">
                                    <div>
                                        <Link href="/problems" className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-[#767A82] hover:text-[#141416]">
                                            <Icon name="arrow-left" className="h-3 w-3" />
                                            <span>Arsip Soal</span>
                                        </Link>
                                        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{problem.title}</h1>
                                        <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs text-[#767A82] tabular-kpi">
                                            <Pill tone="chip">Time: {problem.time_limit_ms} ms</Pill>
                                            <Pill tone="chip">Mem: {formatMb(problem.memory_limit_kb)}</Pill>
                                            <Pill tone="cobalt" className="uppercase">{problem.scoring_type}</Pill>
                                        </div>
                                    </div>
                                    {tabs.length > 1 && <SegmentedSwitcher value={tab} options={tabs} onChange={setTab} />}
                                </div>

                                {tab === 'statement' && (
                                    <div className="mt-5"><MarkdownRenderer content={problem.statement_md} /></div>
                                )}
                                {tab === 'editorial' && problem.editorial_md && (
                                    <div className="mt-5"><MarkdownRenderer content={problem.editorial_md} /></div>
                                )}
                                {tab === 'history' && (
                                    <div className="mt-4"><RecentSubmissionsCard submissions={recentSubmissions} /></div>
                                )}
                            </SurfaceCard>

                            {tab === 'statement' && <SampleCasesCard samples={problem.samples} />}
                        </div>
                    )}

                    <div className={expanded ? 'lg:col-span-12' : 'lg:col-span-7'}>
                        <CodeSubmitPanel
                            problemSlug={problem.slug}
                            languages={languages}
                            contestId={contestContext?.id ?? null}
                            isAuthenticated={auth.user !== null}
                            expanded={expanded}
                            defaultSampleInput={problem.samples[0]?.input ?? ''}
                            onToggleExpand={() => setExpanded((v) => !v)}
                        />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

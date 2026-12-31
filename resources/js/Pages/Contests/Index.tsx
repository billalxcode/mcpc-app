import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import GlowIconBadge, { type BadgeTone } from '@/Components/atoms/GlowIconBadge';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ContestArchiveSummary, ContestStatus, ContestSummary } from '@/types/contest';
import { formatDateTime, formatDurationRange } from '@/utils/format';

type StatusFilter = 'all' | ContestStatus;

const STATUS_MAP: Record<ContestStatus, { label: string; tone: PillTone; badge: BadgeTone }> = {
    running: { label: 'Berlangsung', tone: 'emerald', badge: 'emerald' },
    upcoming: { label: 'Akan Datang', tone: 'cobalt', badge: 'cobalt' },
    ended: { label: 'Selesai', tone: 'neutral', badge: 'magenta' },
};

function StatusFilterCard({
    label,
    count,
    tone,
    active,
    onClick,
}: {
    label: string;
    count: number;
    tone: BadgeTone;
    active: boolean;
    onClick: () => void;
}) {
    const ring = active ? 'ring-2 ring-[#141416]' : '';

    return (
        <button type="button" onClick={onClick} className="w-full text-left">
            <SurfaceCard interactive className={`flex items-center justify-between ${ring}`}>
                <div className="flex items-center gap-3.5">
                    <GlowIconBadge icon="trophy" tone={tone} />
                    <div>
                        <div className="text-xs font-medium text-[#767A82]">{label}</div>
                        <div className="mt-1 text-2xl font-medium text-[#141416] tabular-kpi">{count}</div>
                    </div>
                </div>
                <Pill tone={active ? 'nav-active' : 'chip'}>{active ? 'Aktif' : 'Filter'}</Pill>
            </SurfaceCard>
        </button>
    );
}

function ContestCard({ contest }: { contest: ContestSummary }) {
    const badge = STATUS_MAP[contest.status];
    const avatars = contest.participant_avatars ?? [];

    return (
        <SurfaceCard interactive className="flex flex-col justify-between gap-5">
            <div>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <GlowIconBadge icon="trophy" tone={badge.badge} />
                        <Pill tone={badge.tone}>{badge.label}</Pill>
                    </div>
                    <span className="font-mono text-xs font-semibold uppercase text-[#767A82]">{contest.type}</span>
                </div>
                <h2 className="mt-4 text-lg font-medium text-[#141416]">
                    <Link href={`/contests/${contest.slug}`} className="hover:text-[#1A76FF]">{contest.title}</Link>
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[#F6F7F9] p-3.5 text-xs">
                    <div>
                        <div className="text-[#767A82]">Mulai</div>
                        <div className="mt-0.5 font-medium text-[#141416] tabular-kpi">{formatDateTime(contest.start_at)}</div>
                    </div>
                    <div>
                        <div className="text-[#767A82]">Durasi dan Soal</div>
                        <div className="mt-0.5 font-medium text-[#141416] tabular-kpi">
                            {formatDurationRange(contest.start_at, contest.end_at)}, {contest.problems_count ?? 0} soal
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    {avatars.length > 0 && (
                        <div className="flex -space-x-1.5">
                            {avatars.map((name) => <Avatar key={name} name={name} size="sm" />)}
                        </div>
                    )}
                    <span className="text-xs text-[#767A82] tabular-kpi">{contest.participants_count} peserta</span>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="obsidian" size="sm" href={`/contests/${contest.slug}`}>Buka</Button>
                    {contest.status !== 'upcoming' && (
                        <Button variant="outline" size="sm" href={`/contests/${contest.slug}/scoreboard`}>Scoreboard</Button>
                    )}
                </div>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ contests, summary }: { contests: ContestSummary[]; summary: ContestArchiveSummary }) {
    const [filter, setFilter] = useState<StatusFilter>('all');
    const toggle = (status: ContestStatus) => setFilter((cur) => (cur === status ? 'all' : status));
    const filtered = filter === 'all' ? contests : contests.filter((c) => c.status === filter);

    return (
        <AppLayout>
            <Head title="Kontes" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kontes" />

                <section aria-label="Filter status kontes" className="grid gap-4 sm:grid-cols-3">
                    <StatusFilterCard label="Berlangsung" count={summary.running} tone="emerald" active={filter === 'running'} onClick={() => toggle('running')} />
                    <StatusFilterCard label="Akan Datang" count={summary.upcoming} tone="cobalt" active={filter === 'upcoming'} onClick={() => toggle('upcoming')} />
                    <StatusFilterCard label="Selesai" count={summary.ended} tone="magenta" active={filter === 'ended'} onClick={() => toggle('ended')} />
                </section>

                {filtered.length === 0 ? (
                    <EmptyStateCard icon="trophy" title="Belum ada kontes di kategori ini" reason="Pilih filter status lain untuk melihat daftar kontes." />
                ) : (
                    <div className={`grid gap-6 ${filtered.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
                        {filtered.map((contest) => <ContestCard key={contest.id} contest={contest} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

import { Head, Link } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ContestSummary } from '@/types/contest';
import { formatDateTime, formatDurationRange } from '@/utils/format';

const STATUS_MAP: Record<string, { label: string; tone: PillTone }> = {
    running: { label: 'Berlangsung', tone: 'emerald' },
    upcoming: { label: 'Akan Datang', tone: 'cobalt' },
    ended: { label: 'Selesai', tone: 'neutral' },
};

function ContestCard({ contest }: { contest: ContestSummary }) {
    const badge = STATUS_MAP[contest.status] ?? STATUS_MAP.ended;
    const tone = contest.status === 'running' ? 'emerald' : contest.status === 'upcoming' ? 'cobalt' : 'magenta';

    return (
        <SurfaceCard interactive className="flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <GlowIconBadge icon="trophy" tone={tone} />
                        <Pill tone={badge.tone}>{badge.label}</Pill>
                    </div>
                    <span className="font-mono text-xs font-semibold uppercase text-[#767A82]">{contest.type}</span>
                </div>
                <h2 className="mt-4 text-lg font-medium text-[#141416]">
                    <Link href={`/contests/${contest.slug}`} className="hover:text-[#1A76FF]">{contest.title}</Link>
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[#F6F7F9] p-3.5 text-xs">
                    <div>
                        <div className="text-[#767A82]">Jadwal Mulai</div>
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
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#767A82] tabular-kpi">{contest.participants_count} peserta terdaftar</span>
                <div className="flex items-center gap-2">
                    <Button variant="obsidian" size="sm" href={`/contests/${contest.slug}`}>Buka Kontes</Button>
                    {contest.status !== 'upcoming' && (
                        <Button variant="outline" size="sm" href={`/contests/${contest.slug}/scoreboard`}>Scoreboard</Button>
                    )}
                </div>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ contests }: { contests: ContestSummary[] }) {
    const gridCols = contests.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3';

    return (
        <AppLayout>
            <Head title="Daftar Kontes" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kontes MCPC" subtitle="Kompetisi pemrograman berkala dengan dukungan format ICPC dan IOI." />
                {contests.length === 0 ? (
                    <EmptyStateCard icon="trophy" title="Belum ada kontes tersedia" reason="Jadwal kompetisi berikutnya sedang dipersiapkan oleh panitia MCPC." actionLabel="Latihan Soal Archive" actionHref="/problems" />
                ) : (
                    <div className={`grid gap-6 ${gridCols}`}>
                        {contests.map((contest) => <ContestCard key={contest.id} contest={contest} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

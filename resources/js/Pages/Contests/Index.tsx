import { Head } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ContestSummary } from '@/types/contest';
import { formatDateTime } from '@/utils/format';

const STATUS_MAP: Record<string, { label: string; tone: PillTone }> = {
    running: { label: 'Berlangsung', tone: 'emerald' },
    upcoming: { label: 'Akan Datang', tone: 'cobalt' },
    ended: { label: 'Selesai', tone: 'neutral' },
};

function ContestCard({ contest }: { contest: ContestSummary }) {
    const badge = STATUS_MAP[contest.status] ?? STATUS_MAP.ended;

    return (
        <SurfaceCard interactive className="flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <GlowIconBadge icon="trophy" tone={contest.status === 'running' ? 'emerald' : contest.status === 'upcoming' ? 'cobalt' : 'magenta'} />
                        <Pill tone={badge.tone}>{badge.label}</Pill>
                    </div>
                    <Pill tone="chip" className="font-mono uppercase">{contest.type}</Pill>
                </div>
                <h2 className="mt-4 text-lg font-medium text-[#141416]">{contest.title}</h2>
                <div className="mt-2 space-y-1 text-xs text-[#767A82]">
                    <p>Mulai: {formatDateTime(contest.start_at)}</p>
                    <p>Jumlah peserta: <span className="font-medium text-[#141416] tabular-kpi">{contest.participants_count}</span></p>
                </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Button variant="obsidian" size="sm" href={`/contests/${contest.slug}`}>Buka Kontes</Button>
                <Button variant="outline" size="sm" href={`/contests/${contest.slug}/scoreboard`}>Scoreboard</Button>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ contests }: { contests: ContestSummary[] }) {
    return (
        <AppLayout>
            <Head title="Daftar Kontes" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kontes MCPC" subtitle="Kompetisi pemrograman berkala dengan dukungan format ICPC dan IOI/OSN." />
                {contests.length === 0 ? (
                    <EmptyStateCard icon="trophy" title="Belum ada kontes tersedia" reason="Jadwal kompetisi berikutnya sedang dipersiapkan oleh panitia MCPC." actionLabel="Latihan Soal Archive" actionHref="/problems" />
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {contests.map((contest) => <ContestCard key={contest.id} contest={contest} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

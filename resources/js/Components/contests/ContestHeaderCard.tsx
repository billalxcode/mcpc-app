import { router } from '@inertiajs/react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Button from '@/Components/atoms/Button';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import { useCountdown } from '@/hooks/useCountdown';
import type { ContestDetail } from '@/types/contest';
import { formatDateTime, formatDurationRange } from '@/utils/format';

const STATUS_LABELS: Record<string, { label: string; tone: PillTone }> = {
    running: { label: 'Berlangsung', tone: 'emerald' },
    upcoming: { label: 'Akan Datang', tone: 'cobalt' },
    ended: { label: 'Selesai', tone: 'neutral' },
};

function ContestActionButtons({
    contest,
    isAuthenticated,
}: {
    contest: ContestDetail;
    isAuthenticated: boolean;
}) {
    const canVirtual = isAuthenticated && contest.status === 'ended' && !contest.virtual_ends_at;
    const canRegister = isAuthenticated && contest.status !== 'ended' && !contest.is_registered;

    return (
        <div className="flex flex-wrap items-center gap-2.5">
            {contest.status !== 'upcoming' && (
                <Button variant="outline" size="sm" href={`/contests/${contest.slug}/scoreboard`}>
                    {contest.status === 'running' ? 'Live Scoreboard' : 'Lihat Scoreboard'}
                </Button>
            )}
            {canVirtual && (
                <Button variant="obsidian" size="sm" onClick={() => router.post(`/contests/${contest.slug}/virtual`)}>
                    Mulai Virtual Contest
                </Button>
            )}
            {contest.virtual_ends_at && (
                <Pill tone="cobalt">Virtual s.d. {new Date(contest.virtual_ends_at).toLocaleTimeString('id-ID')}</Pill>
            )}
            {canRegister && (
                <Button variant="obsidian" size="sm" onClick={() => router.post(`/contests/${contest.slug}/register`)}>
                    Daftar Kontes
                </Button>
            )}
            {contest.is_registered && !contest.virtual_ends_at && <Pill tone="emerald">Terdaftar</Pill>}
        </div>
    );
}

export default function ContestHeaderCard({
    contest,
    isAuthenticated,
}: {
    contest: ContestDetail;
    isAuthenticated: boolean;
}) {
    const countdown = useCountdown(contest.start_at, contest.end_at);
    const status = STATUS_LABELS[contest.status] ?? STATUS_LABELS.ended;
    const countdownStyle = contest.status === 'ended'
        ? 'bg-[#F2F2F2] text-[#4C4C4C]'
        : 'bg-[#141416] text-white';

    return (
        <SurfaceCard className="flex h-full flex-col justify-between">
            <div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Pill tone={status.tone}>{status.label}</Pill>
                            <span className="font-mono text-xs font-semibold uppercase text-[#767A82]">{contest.type}</span>
                        </div>
                        <h1 className="mt-3 text-[28px] font-normal tracking-[-0.025em] text-[#141416]">{contest.title}</h1>
                        <p className="mt-1.5 text-xs text-[#767A82]">
                            {formatDateTime(contest.start_at)} sampai {formatDateTime(contest.end_at)}
                        </p>
                        <p className={`mt-3 inline-flex rounded-full px-3.5 py-1 font-mono text-xs font-medium ${countdownStyle}`}>
                            {countdown}
                        </p>
                    </div>
                    <ContestActionButtons contest={contest} isAuthenticated={isAuthenticated} />
                </div>
                {contest.description_md && (
                    <div className="mt-5 border-t border-[#EAECEF] pt-5">
                        <MarkdownRenderer content={contest.description_md} />
                    </div>
                )}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAECEF] pt-4 text-xs text-[#767A82]">
                <span className="tabular-kpi">Durasi {formatDurationRange(contest.start_at, contest.end_at)}</span>
                <Pill tone="chip" className="font-mono uppercase">{contest.type}</Pill>
            </div>
        </SurfaceCard>
    );
}

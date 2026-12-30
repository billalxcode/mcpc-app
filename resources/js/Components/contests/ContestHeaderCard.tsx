import { router } from '@inertiajs/react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Button from '@/Components/atoms/Button';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import { useCountdown } from '@/hooks/useCountdown';
import type { ContestDetail } from '@/types/contest';
import { formatDateTime } from '@/utils/format';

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
            <Button variant="outline" size="sm" href={`/contests/${contest.slug}/scoreboard`}>Live Scoreboard</Button>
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

    return (
        <SurfaceCard>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Pill tone="chip" className="font-mono uppercase">{contest.type}</Pill>
                        <Pill tone={contest.status === 'running' ? 'emerald' : contest.status === 'upcoming' ? 'cobalt' : 'neutral'} className="uppercase">
                            {contest.status}
                        </Pill>
                    </div>
                    <h1 className="mt-3 text-[28px] font-normal tracking-[-0.025em] text-[#141416]">{contest.title}</h1>
                    <p className="mt-1 text-xs text-[#767A82]">
                        Mulai {formatDateTime(contest.start_at)} sampai {formatDateTime(contest.end_at)}
                    </p>
                    <p className="btn-obsidian mt-3 inline-flex rounded-full px-3.5 py-1 font-mono text-xs font-medium">{countdown}</p>
                </div>
                <ContestActionButtons contest={contest} isAuthenticated={isAuthenticated} />
            </div>
            {contest.description_md && (
                <div className="mt-5 border-t border-[#EAECEF] pt-5">
                    <MarkdownRenderer content={contest.description_md} />
                </div>
            )}
        </SurfaceCard>
    );
}

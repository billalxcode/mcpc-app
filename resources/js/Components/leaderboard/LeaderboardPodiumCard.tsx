import { Link } from '@inertiajs/react';
import Avatar from '@/Components/atoms/Avatar';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { LeaderboardRow } from '@/types/leaderboard';

interface PodiumStyle {
    barClass: string;
    badgeClass: string;
    minHeightPx: number;
    maxHeightPx: number;
}

const PODIUM_STYLES: Record<number, PodiumStyle> = {
    1: {
        barClass: 'bg-[#0FAA28] text-white',
        badgeClass: 'bg-[#141416] text-white',
        minHeightPx: 92,
        maxHeightPx: 148,
    },
    2: {
        barClass: 'bg-[#1A76FF] text-white',
        badgeClass: 'bg-[#E9F2FF] text-[#125AD6]',
        minHeightPx: 72,
        maxHeightPx: 118,
    },
    3: {
        barClass: 'bg-[#FF368B] text-white',
        badgeClass: 'bg-[#FFEAF2] text-[#DC1F72]',
        minHeightPx: 58,
        maxHeightPx: 96,
    },
};

function orderPodiumRows(rows: readonly LeaderboardRow[]): LeaderboardRow[] {
    const top = rows.filter((r) => r.solved_count > 0).slice(0, 3);
    if (top.length < 2) {
        return top;
    }
    if (top.length === 2) {
        return [top[1], top[0]];
    }
    return [top[1], top[0], top[2]];
}

function computePillarHeight(row: LeaderboardRow, maxSolved: number): number {
    const style = PODIUM_STYLES[row.rank] ?? PODIUM_STYLES[3];
    const ratio = maxSolved > 0 ? row.solved_count / maxSolved : 0;

    return Math.round(style.minHeightPx + (style.maxHeightPx - style.minHeightPx) * ratio);
}

function PodiumColumn({ row, maxSolved }: { row: LeaderboardRow; maxSolved: number }) {
    const style = PODIUM_STYLES[row.rank] ?? PODIUM_STYLES[3];
    const heightPx = computePillarHeight(row, maxSolved);

    return (
        <div className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2.5">
            <Link
                href={`/users/${row.username}`}
                className="group flex w-full flex-col items-center gap-1.5 text-center"
            >
                <Avatar name={row.name} src={row.avatar_url} size={row.rank === 1 ? 'md' : 'sm'} />
                <div className="flex max-w-full items-center justify-center gap-1">
                    <span className="truncate text-xs font-semibold text-[#141416] group-hover:text-[#1A76FF]">
                        {row.username}
                    </span>
                    <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                </div>
                <span className="truncate max-w-full text-[11px] text-[#5E626A]">{row.name}</span>
            </Link>

            <div
                className={`flex w-full flex-col items-center justify-between rounded-t-2xl px-2 py-3 transition-all ${style.barClass}`}
                style={{ height: `${heightPx}px` }}
            >
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-kpi ${style.badgeClass}`}>
                    {row.rank}
                </span>
                <div className="text-center">
                    <div className="font-mono text-base font-semibold leading-none tabular-kpi">{row.solved_count}</div>
                    <div className="mt-1 text-[10px] font-medium opacity-90 tabular-kpi">{row.accepted_submissions} AC</div>
                </div>
            </div>
        </div>
    );
}

export default function LeaderboardPodiumCard({ rows }: { rows: readonly LeaderboardRow[] }) {
    const ordered = orderPodiumRows(rows);
    const maxSolved = Math.max(...ordered.map((r) => r.solved_count), 1);

    return (
        <SurfaceCard className="flex min-h-[416px] flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-[17px] font-medium text-[#141416]">Tiga Besar Peringkat</h2>
                    <p className="mt-0.5 text-xs text-[#5E626A]">Pimpinan soal unik terselesaikan</p>
                </div>
                <Pill tone="chip">Top 3</Pill>
            </div>

            {ordered.length === 0 ? (
                <div className="mt-6 flex flex-1 items-center justify-center rounded-2xl bg-[#F6F7F9] px-4 text-center text-xs text-[#5E626A]">
                    Belum ada peserta dengan submission Accepted.
                </div>
            ) : (
                <div className="mt-6 flex items-end justify-center gap-3 pt-2">
                    {ordered.map((row) => (
                        <PodiumColumn key={row.user_id} row={row} maxSolved={maxSolved} />
                    ))}
                </div>
            )}
        </SurfaceCard>
    );
}

import { Link } from '@inertiajs/react';
import Avatar from '@/Components/atoms/Avatar';
import { FormInput } from '@/Components/atoms/FormControls';
import HatchedTrack from '@/Components/atoms/HatchedTrack';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { LeaderboardRow, SolveTierKey } from '@/types/leaderboard';
import { formatLanguageLabel } from '@/utils/codeHighlight';

type ActivityScope = 'all' | 'active';

const SCOPE_OPTIONS: readonly SegmentOption<ActivityScope>[] = [
    { value: 'all', label: 'Semua', ariaLabel: 'Tampilkan semua peserta' },
    { value: 'active', label: 'Pernah AC', ariaLabel: 'Hanya peserta dengan minimal 1 soal selesai' },
];

function RankBadge({ rank }: { rank: number }) {
    if (rank === 1) {
        return <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#141416] font-mono text-xs font-semibold text-white tabular-kpi">1</span>;
    }
    if (rank === 2 || rank === 3) {
        return <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EEEFF1] font-mono text-xs font-semibold text-[#141416] tabular-kpi">{rank}</span>;
    }
    return <span className="font-mono text-xs font-medium text-[#5E626A] tabular-kpi">{rank}</span>;
}

function solvePercent(solved: number, totalPublic: number): number {
    if (totalPublic <= 0) {
        return 0;
    }
    return Math.min(100, Math.round((solved / totalPublic) * 100));
}

function LeaderboardTableRow({ row, publicProblemsCount }: { row: LeaderboardRow; publicProblemsCount: number }) {
    const pct = solvePercent(row.solved_count, publicProblemsCount);
    const tone = row.rank === 1 ? 'emerald' : row.rank <= 3 ? 'cobalt' : 'magenta';

    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-3 py-3.5 text-center sm:px-4"><RankBadge rank={row.rank} /></td>
            <td className="px-3 py-3.5 sm:px-4">
                <div className="flex items-center gap-3">
                    <div className="hidden sm:block">
                        <Avatar name={row.name} src={row.avatar_url} size="sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <Link href={`/users/${row.username}`} className="truncate font-medium text-[#141416] hover:text-[#1A76FF]">{row.username}</Link>
                            <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                            {row.preferred_language && <Pill tone="neutral">{formatLanguageLabel(row.preferred_language)}</Pill>}
                        </div>
                        <div className="truncate text-xs text-[#5E626A]">{row.name}</div>
                        {(row.institution || row.city) && (
                            <div className="mt-0.5 truncate text-[11px] text-[#5E626A] md:hidden">
                                {row.institution ?? '-'}{row.city ? `, ${row.city}` : ''}
                            </div>
                        )}
                    </div>
                </div>
            </td>
            <td className="hidden px-4 py-3.5 text-xs text-[#4C4C4C] md:table-cell">
                {row.institution ?? '-'}{row.city ? `, ${row.city}` : ''}
            </td>
            <td className="px-3 py-3.5 sm:px-4">
                <div className="ml-auto flex max-w-[140px] flex-col gap-1.5">
                    <div className="flex items-baseline justify-end gap-1 font-mono tabular-kpi">
                        <span className={`font-semibold ${row.solved_count > 0 ? 'text-[#0A7A22]' : 'text-[#5E626A]'}`}>{row.solved_count}</span>
                        {publicProblemsCount > 0 && <span className="text-[11px] text-[#5E626A]">/{publicProblemsCount}</span>}
                    </div>
                    {publicProblemsCount > 0 && <HatchedTrack percent={pct} tone={tone} />}
                </div>
            </td>
            <td className="hidden px-4 py-3.5 text-right font-mono text-xs tabular-kpi sm:table-cell">
                <div className="font-medium text-[#141416]">{row.accepted_submissions} AC</div>
                <div className="mt-0.5 text-[11px] text-[#5E626A]">{row.acceptance_rate}% rasio</div>
            </td>
        </tr>
    );
}

function ActiveFilterTags({
    tierFilter,
    languageFilter,
    onClearAll,
}: {
    tierFilter: SolveTierKey | '';
    languageFilter: string;
    onClearAll: () => void;
}) {
    if (!tierFilter && !languageFilter) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {tierFilter && <Pill tone="cobalt">Tier: {tierFilter}</Pill>}
            {languageFilter && <Pill tone="emerald">Bahasa: {formatLanguageLabel(languageFilter)}</Pill>}
            <button
                type="button"
                onClick={onClearAll}
                className="min-h-[36px] rounded-full bg-[#F2F2F2] px-3 text-xs font-medium text-[#141416] hover:bg-[#E5E7EB]"
            >
                Hapus Filter
            </button>
        </div>
    );
}

export default function LeaderboardTableSection({
    rows,
    publicProblemsCount,
    search,
    activityScope,
    tierFilter,
    languageFilter,
    onSearchChange,
    onScopeChange,
    onClearAll,
}: {
    rows: readonly LeaderboardRow[];
    publicProblemsCount: number;
    search: string;
    activityScope: ActivityScope;
    tierFilter: SolveTierKey | '';
    languageFilter: string;
    onSearchChange: (val: string) => void;
    onScopeChange: (val: ActivityScope) => void;
    onClearAll: () => void;
}) {
    const hasFilters = Boolean(search.trim() || activityScope !== 'all' || tierFilter || languageFilter);

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-wrap items-center gap-2.5">
                    <div className="relative w-full max-w-sm">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E626A]">
                            <Icon name="search" className="h-4 w-4" />
                        </span>
                        <FormInput
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Cari nama, username, institusi, atau kota..."
                            aria-label="Cari peserta leaderboard"
                            className="h-[44px] !rounded-full pl-9 pr-4"
                        />
                    </div>
                    <ActiveFilterTags tierFilter={tierFilter} languageFilter={languageFilter} onClearAll={onClearAll} />
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-xs text-[#5E626A] tabular-kpi">{rows.length} peserta</span>
                    <SegmentedSwitcher value={activityScope} options={SCOPE_OPTIONS} onChange={onScopeChange} />
                </div>
            </div>

            <SurfaceCard padding="none" className="overflow-x-auto">
                <table className="w-full table-fixed divide-y divide-[#EAECEF] text-left text-sm sm:table-auto">
                    <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#5E626A]">
                        <tr>
                            <th className="w-11 px-3 py-3.5 text-center sm:w-14 sm:px-4">#</th>
                            <th className="px-3 py-3.5 sm:px-4">Peserta</th>
                            <th className="hidden px-4 py-3.5 md:table-cell">Institusi, Kota</th>
                            <th className="w-28 px-3 py-3.5 text-right sm:w-40 sm:px-4">Progres Soal</th>
                            <th className="hidden w-28 px-4 py-3.5 text-right sm:table-cell">AC, Rasio</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECEF]">
                        {rows.map((row) => (
                            <LeaderboardTableRow key={row.user_id} row={row} publicProblemsCount={publicProblemsCount} />
                        ))}
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#5E626A]">
                                    <p>{hasFilters ? 'Tidak ada peserta sesuai filter saat ini.' : 'Belum ada data peserta.'}</p>
                                    {hasFilters && (
                                        <button
                                            type="button"
                                            onClick={onClearAll}
                                            className="mt-3 min-h-[44px] rounded-full bg-[#141416] px-4 text-xs font-medium text-white hover:bg-[#333335]"
                                        >
                                            Reset Pencarian & Filter
                                        </button>
                                    )}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </SurfaceCard>
        </div>
    );
}

import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import type { LanguageStatItem } from '@/types/leaderboard';

function calcPercent(count: number, total: number): number {
    return total > 0 ? Math.round((count / total) * 100) : 0;
}

function LanguageFilterRow({
    item,
    percent,
    active,
    onSelect,
}: {
    item: LanguageStatItem;
    percent: number;
    active: boolean;
    onSelect: (code: string) => void;
}) {
    const ring = active ? 'bg-[#F6F7F9] ring-1 ring-[#141416] -mx-2 px-2 py-1.5 rounded-xl' : 'hover:opacity-85';

    return (
        <button
            type="button"
            onClick={() => onSelect(item.code)}
            className={`block w-full text-left transition ${ring}`}
        >
            <StatusProgressRow
                label={item.label}
                valueText={`${item.count} AC (${percent}%)`}
                percent={percent}
                tone={item.tone}
            />
        </button>
    );
}

export default function CohortLanguageCard({
    items,
    totalAccepted,
    activeLanguage,
    onSelectLanguage,
}: {
    items: readonly LanguageStatItem[];
    totalAccepted: number;
    activeLanguage: string;
    onSelectLanguage: (code: string) => void;
}) {
    return (
        <SurfaceCard className="flex h-full flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-[17px] font-medium text-[#141416]">Bahasa Solusi Terpopuler</h2>
                    <p className="mt-0.5 text-xs text-[#5E626A]">Klik bahasa untuk menyaring solver</p>
                </div>
                <Pill tone="chip">{totalAccepted} AC</Pill>
            </div>

            {items.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl bg-[#F6F7F9] px-4 py-10 text-center text-xs text-[#5E626A]">
                    Belum ada submission Accepted untuk dihitung.
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <LanguageFilterRow
                            key={item.code}
                            item={item}
                            percent={calcPercent(item.count, totalAccepted)}
                            active={activeLanguage === item.code}
                            onSelect={onSelectLanguage}
                        />
                    ))}
                </div>
            )}
        </SurfaceCard>
    );
}

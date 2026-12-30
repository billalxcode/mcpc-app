import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import type { IconName } from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import OverlappingProgressCard from '@/Components/molecules/OverlappingProgressCard';
import type { DifficultyProgressData, DifficultyTierStat } from '@/types/dashboard';

const TIER_ICONS: Record<DifficultyTierStat['key'], IconName> = {
    hard: 'code',
    medium: 'layers',
    easy: 'check-circle',
};

function BreakdownRow({ item }: { item: DifficultyTierStat }) {
    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2">
                <GlowIconBadge icon={TIER_ICONS[item.key]} tone={item.tone} size="sm" />
                <span className="text-xs text-[#4C4C4C]">{item.label}</span>
            </div>
            <div className="text-[22px] font-medium leading-tight text-[#141416] tabular-kpi">
                {item.progressPercent}%
            </div>
        </div>
    );
}

export default function DifficultyProgressCard({ data }: { data: DifficultyProgressData }) {
    const maxCount = Math.max(...data.items.map((item) => item.count), 1);

    return (
        <SurfaceCard className="flex min-h-[416px] flex-col justify-between">
            <div className="grid grid-cols-2 items-start gap-4">
                <div>
                    <h2 className="text-[17px] font-medium text-[#141416]">Progres Soal</h2>
                    <div className="mt-4 text-[40px] font-medium leading-none text-[#141416] tabular-kpi">
                        {data.averagePercent}%
                    </div>
                    <p className="mt-2 text-xs text-[#767A82]">{data.caption}</p>
                </div>
                <div className="space-y-3">
                    {data.items.map((item) => (
                        <BreakdownRow key={item.key} item={item} />
                    ))}
                </div>
            </div>

            {data.items.every((item) => item.count === 0) ? (
                <div className="mt-6 flex h-[160px] items-center justify-center rounded-2xl bg-[#F6F7F9] px-4 text-center text-xs text-[#767A82]">
                    Belum ada soal publik tersedia di bank soal.
                </div>
            ) : (
                <div className="mt-6 flex items-end pt-2">
                    {data.items.map((item, idx) => (
                        <OverlappingProgressCard
                            key={item.key}
                            count={item.count}
                            progressPercent={item.progressPercent}
                            heightRatio={item.count / maxCount}
                            tone={item.tone}
                            label={item.label}
                            overlap={idx > 0}
                        />
                    ))}
                </div>
            )}
        </SurfaceCard>
    );
}

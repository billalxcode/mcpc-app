import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import type { SolveTierBucket, SolveTierKey } from '@/types/leaderboard';

function TierTooltip({
    active,
    payload,
}: {
    active?: boolean;
    payload?: readonly { payload: SolveTierBucket }[];
}) {
    if (!active || !payload || payload.length === 0) {
        return null;
    }
    const item = payload[0].payload;

    return (
        <div className="rounded-xl border border-[#EAECEF] bg-white px-3 py-2 text-xs shadow-[0_6px_18px_-4px_rgba(20,20,22,0.12)]">
            <div className="font-medium text-[#141416]">{item.label}</div>
            <div className="mt-0.5 text-[#5E626A] tabular-kpi">{item.count} peserta</div>
        </div>
    );
}

function TierFilterChip({
    bucket,
    active,
    onSelect,
}: {
    bucket: SolveTierBucket;
    active: boolean;
    onSelect: (key: SolveTierKey) => void;
}) {
    const style = active
        ? 'border-[#141416] bg-[#141416] text-white'
        : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#4C4C4C] hover:bg-[#EAECEF]';

    return (
        <button
            type="button"
            onClick={() => onSelect(bucket.key)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${style}`}
        >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: active ? '#FFFFFF' : bucket.hex }} />
            <span>{bucket.label}</span>
            <span className="font-mono tabular-kpi">({bucket.count})</span>
        </button>
    );
}

export default function SolveTierChartCard({
    tiers,
    activeTier,
    onSelectTier,
}: {
    tiers: readonly SolveTierBucket[];
    activeTier: SolveTierKey | '';
    onSelectTier: (key: SolveTierKey) => void;
}) {
    const total = tiers.reduce((sum, item) => sum + item.count, 0);

    return (
        <SurfaceCard className="flex h-full flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 className="text-[17px] font-medium text-[#141416]">Distribusi Capaian Peserta</h2>
                    <p className="mt-0.5 text-xs text-[#5E626A]">Klik kelompok untuk menyaring tabel peringkat</p>
                </div>
                {activeTier !== '' && (
                    <button
                        type="button"
                        onClick={() => onSelectTier(activeTier)}
                        className="rounded-full bg-[#F2F2F2] px-3 py-1 text-xs font-medium text-[#141416] hover:bg-[#E5E7EB]"
                    >
                        Reset
                    </button>
                )}
            </div>

            {total === 0 ? (
                <div className="flex h-[180px] items-center justify-center rounded-2xl bg-[#F6F7F9] text-xs text-[#5E626A]">
                    Belum ada peserta terdaftar.
                </div>
            ) : (
                <div className="h-[180px] w-full rounded-2xl bg-[#F6F7F9] px-2 pt-3 pb-1">
                    <ResponsiveContainer width="100%" height={164}>
                        <BarChart data={[...tiers]} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 4" />
                            <XAxis dataKey="label" tick={{ fill: '#5E626A', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis allowDecimals={false} tick={{ fill: '#5E626A', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<TierTooltip />} cursor={{ fill: 'rgba(20, 20, 22, 0.04)' }} />
                            <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={52} isAnimationActive={false}>
                                {tiers.map((entry) => (
                                    <Cell
                                        key={entry.key}
                                        fill={entry.hex}
                                        fillOpacity={activeTier === '' || activeTier === entry.key ? 1 : 0.35}
                                        className="cursor-pointer"
                                        onClick={() => onSelectTier(entry.key)}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="flex flex-wrap gap-2">
                {tiers.map((bucket) => (
                    <TierFilterChip key={bucket.key} bucket={bucket} active={activeTier === bucket.key} onSelect={onSelectTier} />
                ))}
            </div>
        </SurfaceCard>
    );
}

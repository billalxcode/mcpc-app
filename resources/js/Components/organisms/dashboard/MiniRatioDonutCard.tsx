import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import type { AccentTriad } from '@/Components/atoms/HatchedTrack';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';

export interface DonutSliceItem {
    key: string;
    label: string;
    count: number;
    tone: AccentTriad;
    hex: string;
}

export default function MiniRatioDonutCard({
    title,
    centerValue,
    centerLabel,
    slices,
    onSelectSlice,
    activeKey,
    size = 'compact',
}: {
    title: string;
    centerValue: string | number;
    centerLabel: string;
    slices: readonly DonutSliceItem[];
    onSelectSlice?: (key: string) => void;
    activeKey?: string;
    size?: 'compact' | 'tall';
}) {
    const total = slices.reduce((sum, s) => sum + s.count, 0);
    const chartData = total > 0 ? slices.filter((s) => s.count > 0) : [{ key: 'empty', label: 'Kosong', count: 1, tone: 'cobalt' as AccentTriad, hex: '#EEEFF1' }];
    const chartHeight = size === 'tall' ? 188 : 156;
    const innerR = size === 'tall' ? 58 : 48;
    const outerR = size === 'tall' ? 76 : 64;
    const minHeightClass = size === 'tall' ? 'min-h-[416px]' : '';

    return (
        <SurfaceCard className={`flex h-full ${minHeightClass} flex-col justify-between`}>
            <h2 className="text-[17px] font-medium text-[#141416]">{title}</h2>
            <div className="relative my-2 flex items-center justify-center" style={{ height: `${chartHeight}px` }}>
                <ResponsiveContainer width="100%" height={chartHeight}>
                    <PieChart>
                        <Pie
                            data={[...chartData]}
                            dataKey="count"
                            innerRadius={innerR}
                            outerRadius={outerR}
                            paddingAngle={total > 0 ? 7 : 0}
                            cornerRadius={total > 0 ? 9 : 0}
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                            isAnimationActive={false}
                            onClick={(_, idx) => {
                                const hit = chartData[idx];
                                if (hit && hit.key !== 'empty' && onSelectSlice) {
                                    onSelectSlice(hit.key);
                                }
                            }}
                        >
                            {chartData.map((entry) => (
                                <Cell key={entry.key} fill={entry.hex} className={onSelectSlice ? 'cursor-pointer' : ''} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-medium leading-none text-[#141416] tabular-kpi">{centerValue}</span>
                    <span className="mt-1 text-[11px] text-[#767A82]">{centerLabel}</span>
                </div>
            </div>

            <div className="space-y-2.5">
                {slices.map((slice) => {
                    const pct = total > 0 ? Math.round((slice.count / total) * 100) : 0;
                    const activeRing = activeKey && activeKey === slice.key ? 'ring-1 ring-[#141416] bg-[#F6F7F9] px-2 py-1 -mx-2 rounded-xl' : '';
                    return onSelectSlice ? (
                        <button key={slice.key} type="button" onClick={() => onSelectSlice(slice.key)} className={`block w-full text-left transition hover:opacity-85 ${activeRing}`}>
                            <StatusProgressRow label={slice.label} valueText={`${slice.count}`} percent={pct} tone={slice.tone} />
                        </button>
                    ) : (
                        <StatusProgressRow key={slice.key} label={slice.label} valueText={`${slice.count}`} percent={pct} tone={slice.tone} />
                    );
                })}
            </div>
        </SurfaceCard>
    );
}

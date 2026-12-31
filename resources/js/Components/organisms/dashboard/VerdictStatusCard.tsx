import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import Icon from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import type { VerdictSegmentStat, VerdictStatusData } from '@/types/dashboard';

type DisplayMode = 'count' | 'percent';

const SEGMENT_HEX: Record<VerdictSegmentStat['tone'], string> = {
    emerald: '#0FAA28',
    magenta: '#FF368B',
    cobalt: '#1A76FF',
};

const MODE_OPTIONS: readonly SegmentOption<DisplayMode>[] = [
    { value: 'count', label: <Icon name="sigma" className="h-3.5 w-3.5" />, ariaLabel: 'Tampilkan jumlah angka', tooltip: 'Jumlah' },
    { value: 'percent', label: <Icon name="percent" className="h-3.5 w-3.5" />, ariaLabel: 'Tampilkan persentase', tooltip: 'Persentase' },
];

function calcPercent(part: number, total: number): number {
    return total > 0 ? Math.round((part / total) * 100) : 0;
}

function buildChartData(data: VerdictStatusData): { name: string; value: number; color: string; key: string }[] {
    if (data.total === 0) {
        return [{ name: 'Kosong', value: 1, color: '#EEEFF1', key: 'empty' }];
    }
    return data.items
        .filter((item) => item.count > 0)
        .map((item) => ({ name: item.label, value: item.count, color: SEGMENT_HEX[item.tone], key: item.key }));
}

function CalloutBadge({ item, total }: { item: VerdictSegmentStat; total: number }) {
    if (total === 0) {
        return null;
    }

    return (
        <div className="pointer-events-none absolute left-2 top-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#141416] shadow-[0_6px_18px_-4px_rgba(20,20,22,0.12)]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SEGMENT_HEX[item.tone] }} />
            <span className="tabular-kpi">
                {item.count} ({calcPercent(item.count, total)}%)
            </span>
        </div>
    );
}

function pickDefaultFocus(items: readonly VerdictSegmentStat[]): VerdictSegmentStat['key'] {
    const sorted = [...items].sort((a, b) => b.count - a.count);
    return sorted[0]?.key ?? 'accepted';
}

export default function VerdictStatusCard({
    data,
    title = 'Status Submission',
    onSelectKey,
}: {
    data: VerdictStatusData;
    title?: string;
    onSelectKey?: (key: VerdictSegmentStat['key']) => void;
}) {
    const [mode, setMode] = useState<DisplayMode>('count');
    const [focusKey, setFocusKey] = useState<VerdictSegmentStat['key']>(() => pickDefaultFocus(data.items));
    const activeItem = data.items.find((i) => i.key === focusKey) ?? data.items[0];
    const chartData = buildChartData(data);

    return (
        <SurfaceCard className="flex min-h-[416px] flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-[17px] font-medium text-[#141416]">{title}</h2>
                <SegmentedSwitcher value={mode} options={MODE_OPTIONS} onChange={setMode} />
            </div>

            <div className="relative my-2 flex h-[188px] items-center justify-center">
                <CalloutBadge item={activeItem} total={data.total} />
                <ResponsiveContainer width="100%" height={188}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="value"
                            innerRadius={58}
                            outerRadius={76}
                            paddingAngle={data.total > 0 ? 7 : 0}
                            cornerRadius={data.total > 0 ? 10 : 0}
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                            isAnimationActive={false}
                            onMouseEnter={(_, idx) => {
                                const hit = chartData[idx];
                                if (hit && hit.key !== 'empty') {
                                    setFocusKey(hit.key as VerdictSegmentStat['key']);
                                }
                            }}
                        >
                            {chartData.map((entry) => (
                                <Cell key={entry.key} fill={entry.color} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[32px] font-medium leading-none text-[#141416] tabular-kpi">{data.total}</span>
                    <span className="mt-1 text-xs text-[#767A82]">{data.unitLabel}</span>
                </div>
            </div>

            <div className="space-y-3">
                {data.items.map((item) => {
                    const pct = calcPercent(item.count, data.total);
                    const valueText = mode === 'percent' ? `${pct}%` : `${item.count}/${data.total}`;
                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                                setFocusKey(item.key);
                                onSelectKey?.(item.key);
                            }}
                            className="block w-full rounded-xl text-left transition hover:opacity-85"
                        >
                            <StatusProgressRow label={item.label} valueText={valueText} percent={pct} tone={item.tone} />
                        </button>
                    );
                })}
            </div>
        </SurfaceCard>
    );
}

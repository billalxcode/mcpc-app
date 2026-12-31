import { useState } from 'react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceDot,
    ReferenceLine,
    ResponsiveContainer,
    XAxis,
} from 'recharts';
import Icon from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import TrendDelta from '@/Components/atoms/TrendDelta';
import type { ActivityDayPoint, ActivityTrendData } from '@/types/dashboard';

type RangeWindow = 5 | 7;

function LegendPills({ selected }: { selected: ActivityDayPoint }) {
    return (
        <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
            <span className="btn-obsidian inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium">
                <span className="h-2 w-2 rounded-full bg-[#4890FF]" />
                <span className="tabular-kpi">{selected.total} total</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#141416] shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#FF368B]" />
                <span className="tabular-kpi">{selected.accepted} accepted</span>
            </span>
        </div>
    );
}

function DayAxisRow({
    days,
    selectedDate,
    onSelect,
}: {
    days: readonly ActivityDayPoint[];
    selectedDate: string;
    onSelect: (date: string) => void;
}) {
    return (
        <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
            {days.map((day) => {
                const active = day.date === selectedDate;
                const style = active
                    ? 'border border-[#141416] bg-white font-medium text-[#141416]'
                    : 'text-[#767A82] hover:text-[#141416]';

                return (
                    <button
                        key={day.date}
                        type="button"
                        onClick={() => onSelect(day.date)}
                        className={`rounded-full py-0.5 text-[11px] transition ${style}`}
                    >
                        {day.dayLabel}
                    </button>
                );
            })}
        </div>
    );
}

function ChartBody({
    days,
    selected,
    onSelectDate,
}: {
    days: readonly ActivityDayPoint[];
    selected: ActivityDayPoint;
    onSelectDate: (date: string) => void;
}) {
    return (
        <div className="mt-4 flex flex-1 flex-col justify-between rounded-2xl border border-[#EFEFF2] bg-[#F6F7F9] p-3.5">
            <LegendPills selected={selected} />
            <div className="h-[132px] w-full">
                <ResponsiveContainer width="100%" height={132}>
                    <LineChart data={[...days]} margin={{ top: 10, right: 12, left: 12, bottom: 4 }}>
                        <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 4" />
                        <XAxis dataKey="date" hide />
                        <ReferenceLine x={selected.date} stroke="#D1D5DB" strokeWidth={1.25} />
                        <Line type="monotone" dataKey="total" stroke="#1A76FF" strokeWidth={2.25} dot={false} activeDot={false} isAnimationActive={false} />
                        <Line type="monotone" dataKey="accepted" stroke="#FF368B" strokeWidth={2.25} dot={false} activeDot={false} isAnimationActive={false} />
                        <ReferenceDot x={selected.date} y={selected.total} r={4.5} fill="#1A76FF" stroke="#FFFFFF" strokeWidth={2.5} />
                        <ReferenceDot x={selected.date} y={selected.accepted} r={4.5} fill="#FF368B" stroke="#FFFFFF" strokeWidth={2.5} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <DayAxisRow days={days} selectedDate={selected.date} onSelect={onSelectDate} />
        </div>
    );
}

function pickDefaultDate(days: readonly ActivityDayPoint[]): string {
    const peak = [...days].reverse().reduce<ActivityDayPoint | null>(
        (best, d) => (!best || d.total > best.total ? d : best),
        null,
    );
    return peak && peak.total > 0 ? peak.date : (days[Math.floor(days.length / 2)]?.date ?? '');
}

export default function ActivityTrendCard({ data }: { data: ActivityTrendData }) {
    const [windowSize, setWindowSize] = useState<RangeWindow>(5);
    const visibleDays = data.series.slice(-windowSize);
    const [selectedDate, setSelectedDate] = useState<string>(() => pickDefaultDate(visibleDays));
    const selected = visibleDays.find((d) => d.date === selectedDate) ?? visibleDays[visibleDays.length - 1];

    return (
        <SurfaceCard className="flex min-h-[416px] flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-[17px] font-medium text-[#141416]">Tren Aktivitas</h2>
                <button
                    type="button"
                    onClick={() => setWindowSize((w) => (w === 5 ? 7 : 5))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#141416] hover:bg-[#F6F7F9]"
                >
                    <Icon name="calendar" className="h-3.5 w-3.5 text-[#4C4C4C]" />
                    <span>{windowSize} Hari</span>
                    <Icon name="chevron-down" className="h-3.5 w-3.5 text-[#767A82]" />
                </button>
            </div>

            {selected ? (
                <ChartBody days={visibleDays} selected={selected} onSelectDate={setSelectedDate} />
            ) : (
                <div className="mt-4 flex flex-1 items-center justify-center rounded-2xl bg-[#F6F7F9] text-xs text-[#767A82]">
                    Belum ada aktivitas harian.
                </div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-[#767A82]">Total 7 hari</p>
                    <div className="mt-1 flex items-start gap-1.5">
                        <span className="text-[22px] font-medium leading-none text-[#141416] tabular-kpi">{data.totalSubmissions}</span>
                        <TrendDelta value={data.weekDeltaPercent} />
                    </div>
                </div>
                <div>
                    <p className="text-xs text-[#767A82]">Solusi Accepted</p>
                    <div className="mt-1 flex items-start gap-1.5">
                        <span className="text-[22px] font-medium leading-none text-[#141416] tabular-kpi">{data.acceptedSubmissions}</span>
                    </div>
                </div>
            </div>
        </SurfaceCard>
    );
}

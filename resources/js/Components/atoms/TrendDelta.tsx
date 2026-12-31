export default function TrendDelta({
    value,
    suffix = '%',
}: {
    value: number | null;
    suffix?: string;
}) {
    if (value === null || value === 0) {
        return null;
    }

    const isPositive = value > 0;
    const arrow = isPositive ? '↑' : '↓';
    const tone = isPositive ? 'text-[#0A7A22]' : 'text-[#C82333]';

    return (
        <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-kpi ${tone}`}>
            <span>{arrow}</span>
            <span>{Math.abs(value)}{suffix}</span>
        </span>
    );
}

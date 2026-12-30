import HatchedTrack, { type AccentTriad } from '@/Components/atoms/HatchedTrack';

export default function StatusProgressRow({
    label,
    valueText,
    percent,
    tone,
}: {
    label: string;
    valueText: string;
    percent: number;
    tone: AccentTriad;
}) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
                <span className="text-[#767A82]">{label}</span>
                <span className="font-medium text-[#141416] tabular-kpi">{valueText}</span>
            </div>
            <HatchedTrack percent={percent} tone={tone} />
        </div>
    );
}

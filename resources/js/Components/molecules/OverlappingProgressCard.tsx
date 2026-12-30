import type { AccentTriad } from '@/Components/atoms/HatchedTrack';

const CARD_GRADIENTS: Record<AccentTriad, string> = {
    magenta: 'linear-gradient(155deg, #FF70B0 0%, #FF368B 55%, #DC1F72 100%)',
    cobalt: 'linear-gradient(155deg, #4B94FF 0%, #1A76FF 55%, #125AD6 100%)',
    emerald: 'linear-gradient(155deg, #52C462 0%, #0FAA28 55%, #0A8A1F 100%)',
};

export default function OverlappingProgressCard({
    count,
    progressPercent,
    heightRatio,
    tone,
    label,
    overlap = false,
}: {
    count: number;
    progressPercent: number;
    heightRatio: number;
    tone: AccentTriad;
    label: string;
    overlap?: boolean;
}) {
    const heightPx = Math.round(114 + Math.max(0, Math.min(1, heightRatio)) * 84);
    const hatchHeight = Math.max(16, Math.min(76, progressPercent));
    const marginClass = overlap ? '-ml-4' : '';

    return (
        <div
            aria-label={`${label}: ${count} item, ${progressPercent}% terselesaikan`}
            className={`relative flex-1 rounded-2xl ring-2 ring-white transition-transform duration-200 hover:-translate-y-1 ${marginClass}`}
            style={{ height: `${heightPx}px`, background: CARD_GRADIENTS[tone] }}
        >
            <span className="absolute left-2.5 top-2.5 inline-flex rounded-full border border-white/25 bg-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white tabular-kpi">
                {count}
            </span>
            <div
                className="hatch-overlay-white absolute inset-x-1.5 bottom-1.5 rounded-xl transition-[height] duration-300"
                style={{ height: `${hatchHeight}%` }}
            />
        </div>
    );
}

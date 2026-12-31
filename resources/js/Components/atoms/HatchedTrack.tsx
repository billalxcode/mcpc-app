export type AccentTriad = 'emerald' | 'cobalt' | 'magenta';

const HATCH_CLASSES: Record<AccentTriad, string> = {
    emerald: 'hatch-fill-emerald',
    cobalt: 'hatch-fill-cobalt',
    magenta: 'hatch-fill-magenta',
};

export default function HatchedTrack({
    percent,
    tone,
}: {
    percent: number;
    tone: AccentTriad;
}) {
    const clamped = Math.max(0, Math.min(100, percent));

    return (
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2F3F5]">
            <div
                className={`h-full rounded-full transition-[width] duration-300 ${HATCH_CLASSES[tone]}`}
                style={{ width: `${clamped}%` }}
            />
        </div>
    );
}

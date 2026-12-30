export default function MajalengkaBadge({
    verified,
    compact = false,
}: {
    verified: boolean;
    compact?: boolean;
}) {
    if (!verified) {
        return null;
    }

    if (compact) {
        return (
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                MJL
            </span>
        );
    }

    return (
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Majalengka Regional
        </span>
    );
}

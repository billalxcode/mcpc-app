import Pill from '@/Components/atoms/Pill';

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
        return <Pill tone="emerald" className="!px-2 !py-0.5 !text-[10px]">MJL</Pill>;
    }

    return <Pill tone="emerald">Majalengka Regional</Pill>;
}

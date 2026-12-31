import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import GlowIconBadge, { type BadgeTone } from '@/Components/atoms/GlowIconBadge';
import Icon, { type IconName } from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import TrendDelta from '@/Components/atoms/TrendDelta';

export interface BentoKpiCardProps {
    title: string;
    value: string | number;
    icon: IconName;
    tone: BadgeTone;
    href: string;
    actionLabel: string;
    tooltip?: string;
    deltaPercent?: number | null;
    footerLabel: string;
    footerIcon?: IconName;
    footerChip?: string;
    avatars?: readonly string[];
    plusHref?: string;
    plusLabel?: string;
    plusTooltip?: string;
}

function CardFooterRight({
    footerChip,
    avatars,
    plusHref,
    plusLabel,
    plusTooltip,
}: Pick<BentoKpiCardProps, 'footerChip' | 'avatars' | 'plusHref' | 'plusLabel' | 'plusTooltip'>) {
    if (avatars && avatars.length > 0) {
        return (
            <div className="flex items-center -space-x-1.5">
                {plusHref && (
                    <Button variant="circle" size="icon" href={plusHref} ariaLabel={plusLabel ?? 'Lihat detail'} tooltip={plusTooltip ?? 'Lihat'} wrapperClassName="z-10 mr-1.5" className="!h-8 !w-8">
                        <Icon name="plus" className="h-3.5 w-3.5" />
                    </Button>
                )}
                {avatars.slice(0, 3).map((name) => (
                    <Avatar key={name} name={name} size="sm" />
                ))}
            </div>
        );
    }

    return footerChip ? <Pill tone="chip">{footerChip}</Pill> : null;
}

export default function BentoKpiCard({
    title,
    value,
    icon,
    tone,
    href,
    actionLabel,
    tooltip = 'Buka',
    deltaPercent = null,
    footerLabel,
    footerIcon,
    footerChip,
    avatars,
    plusHref,
    plusLabel,
    plusTooltip,
}: BentoKpiCardProps) {
    return (
        <SurfaceCard interactive className="flex h-full min-h-[198px] flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                    <GlowIconBadge icon={icon} tone={tone} />
                    <span className="max-w-[120px] text-[13px] font-medium leading-[1.25] text-[#141416]">{title}</span>
                </div>
                <Button variant="circle" size="icon" href={href} ariaLabel={actionLabel} tooltip={tooltip} tooltipAlign="end" wrapperClassName="shrink-0" className="!h-9 !w-9">
                    <Icon name="arrow-up-right" className="h-4 w-4" />
                </Button>
            </div>
            <div className="my-5 flex items-start gap-1.5">
                <span className="text-[32px] font-medium leading-none text-[#141416] tabular-kpi">{value}</span>
                <TrendDelta value={deltaPercent} />
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1.5 text-xs text-[#767A82]">
                    {footerIcon && <Icon name={footerIcon} className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate">{footerLabel}</span>
                </div>
                <CardFooterRight footerChip={footerChip} avatars={avatars} plusHref={plusHref} plusLabel={plusLabel} plusTooltip={plusTooltip} />
            </div>
        </SurfaceCard>
    );
}

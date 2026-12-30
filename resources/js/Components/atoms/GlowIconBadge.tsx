import Icon, { type IconName } from '@/Components/atoms/Icon';

export type BadgeTone = 'emerald' | 'cobalt' | 'magenta' | 'obsidian';

const TONE_CLASS: Record<BadgeTone, string> = {
    emerald: 'icon-badge-emerald',
    cobalt: 'icon-badge-cobalt',
    magenta: 'icon-badge-magenta',
    obsidian: 'icon-badge-obsidian',
};

export default function GlowIconBadge({
    icon,
    tone,
    size = 'md',
}: {
    icon: IconName;
    tone: BadgeTone;
    size?: 'sm' | 'md';
}) {
    const dim = size === 'sm' ? 'h-7 w-7' : 'h-11 w-11';
    const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]';

    return (
        <span className={`icon-badge-ring shrink-0 ${dim} ${TONE_CLASS[tone]}`}>
            <Icon name={icon} className={iconSize} />
        </span>
    );
}

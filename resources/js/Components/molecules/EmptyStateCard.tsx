import Button from '@/Components/atoms/Button';
import Icon, { type IconName } from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';

export default function EmptyStateCard({
    icon = 'folder-problem',
    title,
    reason,
    actionLabel,
    actionHref,
}: {
    icon?: IconName;
    title: string;
    reason: string;
    actionLabel?: string;
    actionHref?: string;
}) {
    return (
        <SurfaceCard className="flex flex-col items-center justify-center py-12 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EEEFF1] text-[#4C4C4C]">
                <Icon name={icon} className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-medium text-[#141416]">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm text-[#767A82]">{reason}</p>
            {actionLabel && actionHref && (
                <div className="mt-5">
                    <Button variant="obsidian" href={actionHref}>{actionLabel}</Button>
                </div>
            )}
        </SurfaceCard>
    );
}

import type { PropsWithChildren } from 'react';

export type TooltipSide = 'top' | 'bottom';
export type TooltipAlign = 'center' | 'start' | 'end';

const SIDE_CLASSES: Record<TooltipSide, string> = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
};

const ALIGN_CLASSES: Record<TooltipAlign, string> = {
    center: 'left-1/2 -translate-x-1/2',
    start: 'left-0',
    end: 'right-0',
};

interface TooltipProps extends PropsWithChildren {
    label: string;
    side?: TooltipSide;
    align?: TooltipAlign;
    className?: string;
}

export default function Tooltip({
    label,
    side = 'top',
    align = 'center',
    className = '',
    children,
}: TooltipProps) {
    return (
        <span className={`group/tip relative inline-flex ${className}`}>
            {children}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute z-50 hidden whitespace-nowrap rounded-lg bg-[#141416] px-2 py-1 text-[11px] font-medium text-white shadow-sm opacity-0 transition duration-150 group-hover/tip:block group-hover/tip:opacity-100 group-focus-within/tip:block group-focus-within/tip:opacity-100 ${SIDE_CLASSES[side]} ${ALIGN_CLASSES[align]}`}
            >
                {label}
            </span>
        </span>
    );
}

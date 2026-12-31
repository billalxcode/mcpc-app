import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Tooltip, { type TooltipAlign, type TooltipSide } from '@/Components/atoms/Tooltip';

export type ButtonVariant = 'obsidian' | 'ghost' | 'outline' | 'circle' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    obsidian: 'btn-obsidian hover:opacity-95 active:scale-[0.99] rounded-full',
    ghost: 'bg-[#F2F2F2] text-[#4C4C4C] hover:bg-[#E7E8EC] hover:text-[#141416] rounded-full',
    outline: 'border border-[#E5E7EB] bg-white text-[#141416] hover:bg-[#F6F7F9] rounded-full',
    circle: 'bg-[#EEEFF1] text-[#374151] hover:bg-[#E2E4E9] hover:text-[#141416] rounded-full',
    danger: 'bg-[#FEE2E2] text-[#C82333] hover:bg-[#FECACA] rounded-full',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'px-3.5 py-1.5 text-xs font-medium min-h-[36px]',
    md: 'px-5 py-2.5 text-[13px] font-medium min-h-[42px]',
    icon: 'h-10 w-10 p-0',
};

interface ButtonProps extends PropsWithChildren {
    variant?: ButtonVariant;
    size?: ButtonSize;
    href?: string;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    ariaLabel?: string;
    tooltip?: string;
    tooltipSide?: TooltipSide;
    tooltipAlign?: TooltipAlign;
    wrapperClassName?: string;
    className?: string;
    onClick?: () => void;
}

export default function Button({
    variant = 'obsidian',
    size = 'md',
    href,
    type = 'button',
    disabled = false,
    ariaLabel,
    tooltip,
    tooltipSide = 'top',
    tooltipAlign = 'center',
    wrapperClassName = '',
    className = '',
    onClick,
    children,
}: ButtonProps) {
    const classes = `inline-flex items-center justify-center gap-2 transition duration-150 disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

    const element = href ? (
        <Link href={href} aria-label={ariaLabel} className={classes}>{children}</Link>
    ) : (
        <button type={type} disabled={disabled} aria-label={ariaLabel} onClick={onClick} className={classes}>
            {children}
        </button>
    );

    if (!tooltip) {
        return element;
    }

    return (
        <Tooltip label={tooltip} side={tooltipSide} align={tooltipAlign} className={wrapperClassName}>
            {element}
        </Tooltip>
    );
}

import type { PropsWithChildren } from 'react';

export type PillTone = 'nav-active' | 'nav-idle' | 'chip' | 'emerald' | 'cobalt' | 'magenta' | 'neutral';

const TONE_CLASSES: Record<PillTone, string> = {
    'nav-active': 'btn-obsidian text-white font-medium',
    'nav-idle': 'bg-[#F2F2F2] text-[#4C4C4C] hover:bg-[#E7E8EC] hover:text-[#141416] font-medium',
    chip: 'border border-[#E5E7EB] bg-white text-[#4C4C4C] font-medium',
    emerald: 'bg-[#E9F8ED] text-[#0A7A22] font-semibold',
    cobalt: 'bg-[#EAF2FF] text-[#125AD6] font-semibold',
    magenta: 'bg-[#FFEAF3] text-[#C21862] font-semibold',
    neutral: 'bg-[#F2F2F2] text-[#4C4C4C] font-medium',
};

interface PillProps extends PropsWithChildren {
    tone?: PillTone;
    className?: string;
}

export default function Pill({
    tone = 'neutral',
    className = '',
    children,
}: PillProps) {
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${TONE_CLASSES[tone]} ${className}`}>
            {children}
        </span>
    );
}

import type { ReactNode } from 'react';
import Tooltip from '@/Components/atoms/Tooltip';

export interface SegmentOption<T extends string> {
    value: T;
    label: ReactNode;
    ariaLabel: string;
    tooltip?: string;
}

export default function SegmentedSwitcher<T extends string>({
    value,
    options,
    onChange,
}: {
    value: T;
    options: readonly SegmentOption<T>[];
    onChange: (next: T) => void;
}) {
    return (
        <div role="tablist" className="inline-flex items-center rounded-full border border-[#E5E7EB] bg-white p-0.5">
            {options.map((option) => {
                const active = option.value === value;
                const style = active
                    ? 'bg-[#141416] text-white shadow-xs'
                    : 'text-[#767A82] hover:text-[#141416]';

                const tabButton = (
                    <button
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={option.ariaLabel}
                        onClick={() => onChange(option.value)}
                        className={`inline-flex min-h-[28px] min-w-[32px] items-center justify-center rounded-full px-2.5 text-xs font-medium transition ${style}`}
                    >
                        {option.label}
                    </button>
                );

                return option.tooltip ? (
                    <Tooltip key={option.value} label={option.tooltip} align="end">
                        {tabButton}
                    </Tooltip>
                ) : (
                    <span key={option.value} className="inline-flex">{tabButton}</span>
                );
            })}
        </div>
    );
}

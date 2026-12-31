import {
    Children,
    isValidElement,
    useState,
    type InputHTMLAttributes,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';
import Icon from '@/Components/atoms/Icon';
import Tooltip from '@/Components/atoms/Tooltip';

const CONTROL_BASE =
    'rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#141416] placeholder:text-[#9CA3AF] transition focus:border-[#141416] focus:outline-none';

function withWidth(className: string): string {
    const hasWidth = /(?:^|\s)!?w-/.test(className);
    return hasWidth ? `${CONTROL_BASE} ${className}` : `${CONTROL_BASE} w-full ${className}`;
}

function findSelectedLabel(
    children: ReactNode,
    value: SelectHTMLAttributes<HTMLSelectElement>['value'],
): ReactNode {
    const items = Children.toArray(children).filter(
        isValidElement<{ value?: string | number; children?: ReactNode }>,
    );
    const hit = items.find((opt) => String(opt.props.value ?? '') === String(value ?? ''));
    return hit?.props.children ?? items[0]?.props.children ?? '';
}

export function FormInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return <input {...props} className={`block ${withWidth(className)}`} />;
}

export function FormPasswordInput({ className = '', ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative w-full">
            <input {...props} type={visible ? 'text' : 'password'} className={`block ${withWidth(className)} pr-10`} />
            <Tooltip label={visible ? 'Sembunyikan' : 'Tampilkan'} align="end" className="!absolute right-2.5 top-1/2 -translate-y-1/2">
                <button
                    type="button"
                    aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    onClick={() => setVisible((v) => !v)}
                    className="rounded-full p-1.5 text-[#767A82] hover:bg-[#F2F2F2] hover:text-[#141416]"
                >
                    <Icon name={visible ? 'eye-off' : 'eye'} className="h-4 w-4" />
                </button>
            </Tooltip>
        </div>
    );
}

export function FormSelect({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
    const label = findSelectedLabel(children, props.value);
    const hasWidth = /(?:^|\s)!?w-/.test(className);
    const wrapperClass = hasWidth ? 'relative inline-block' : className.includes('flex-1') ? 'relative flex-1' : 'relative w-full';

    return (
        <div className={wrapperClass}>
            <div className={`flex items-center justify-between gap-2 pr-3 focus-within:border-[#141416] ${withWidth(className)}`}>
                <span className="truncate">{label}</span>
                <Icon name="chevron-down" className="h-3.5 w-3.5 shrink-0 text-[#767A82]" />
            </div>
            <select {...props} className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed">
                {children}
            </select>
        </div>
    );
}

export function FormTextarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea {...props} className={`block ${withWidth(className)}`} />;
}

export function FormCheckbox({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="inline-flex items-center gap-2.5 text-sm text-[#4C4C4C]">
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 rounded border-[#E5E7EB] text-[#141416] accent-[#141416]"
            />
            <span>{label}</span>
        </label>
    );
}

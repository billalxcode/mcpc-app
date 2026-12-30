import type { PropsWithChildren } from 'react';

interface FormFieldProps extends PropsWithChildren {
    label: string;
    htmlFor?: string;
    hint?: string;
    error?: string;
}

export default function FormField({
    label,
    htmlFor,
    hint,
    error,
    children,
}: FormFieldProps) {
    return (
        <div>
            <label htmlFor={htmlFor} className="block text-xs font-medium text-[#4C4C4C]">
                {label}
            </label>
            <div className="mt-1.5">{children}</div>
            {hint && !error && <p className="mt-1 text-xs text-[#767A82]">{hint}</p>}
            {error && <p className="mt-1 text-xs font-medium text-[#C82333]">{error}</p>}
        </div>
    );
}

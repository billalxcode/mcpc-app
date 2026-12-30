import type { PropsWithChildren } from 'react';

interface FormFieldProps extends PropsWithChildren {
    label: string;
    htmlFor?: string;
    error?: string;
}

export default function FormField({
    label,
    htmlFor,
    error,
    children,
}: FormFieldProps) {
    return (
        <div>
            <label
                htmlFor={htmlFor}
                className="block text-sm font-medium text-slate-700"
            >
                {label}
            </label>
            <div className="mt-1">{children}</div>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}

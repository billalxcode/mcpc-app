import type { PropsWithChildren, ReactNode } from 'react';
import PageHeader from '@/Components/molecules/PageHeader';

interface FormPageTemplateProps extends PropsWithChildren {
    title: string;
    subtitle?: string;
    headerAction?: ReactNode;
    maxWidth?: 'md' | '4xl' | '6xl';
}

const WIDTH_CLASSES = {
    md: 'max-w-7xl',
    '4xl': 'max-w-7xl',
    '6xl': 'max-w-7xl',
};

export default function FormPageTemplate({
    title,
    subtitle,
    headerAction,
    maxWidth = '4xl',
    children,
}: FormPageTemplateProps) {
    return (
        <div className={`mx-auto space-y-6 px-4 py-8 sm:px-8 ${WIDTH_CLASSES[maxWidth]}`}>
            <PageHeader title={title} subtitle={subtitle} actions={headerAction} />
            {children}
        </div>
    );
}

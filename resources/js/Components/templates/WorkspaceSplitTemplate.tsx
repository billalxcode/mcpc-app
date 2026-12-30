import type { ReactNode } from 'react';
import PageHeader from '@/Components/molecules/PageHeader';

interface WorkspaceSplitTemplateProps {
    title: string;
    subtitle?: string;
    headerAction?: ReactNode;
    primary: ReactNode;
    secondary: ReactNode;
}

export default function WorkspaceSplitTemplate({
    title,
    subtitle,
    headerAction,
    primary,
    secondary,
}: WorkspaceSplitTemplateProps) {
    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
            <PageHeader title={title} subtitle={subtitle} actions={headerAction} />
            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                <div className="space-y-6 lg:col-span-6">{primary}</div>
                <div className="space-y-6 lg:col-span-6">{secondary}</div>
            </div>
        </div>
    );
}

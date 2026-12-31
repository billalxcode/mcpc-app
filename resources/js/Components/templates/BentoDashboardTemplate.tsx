import type { ReactNode } from 'react';
import PageHeader from '@/Components/molecules/PageHeader';

interface BentoDashboardTemplateProps {
    title: string;
    subtitle?: string;
    headerAction?: ReactNode;
    kpiCards: ReactNode;
    analyticsCards: ReactNode;
    extraSection?: ReactNode;
}

export default function BentoDashboardTemplate({
    title,
    subtitle,
    headerAction,
    kpiCards,
    analyticsCards,
    extraSection,
}: BentoDashboardTemplateProps) {
    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
            <PageHeader title={title} subtitle={subtitle} actions={headerAction} />
            <section aria-label="Ringkasan metrik utama" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {kpiCards}
            </section>
            <section aria-label="Analitik dan grafik" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {analyticsCards}
            </section>
            {extraSection}
        </div>
    );
}

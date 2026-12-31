import { Head } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import BentoKpiCard from '@/Components/molecules/BentoKpiCard';
import ActivityTrendCard from '@/Components/organisms/dashboard/ActivityTrendCard';
import DifficultyProgressCard from '@/Components/organisms/dashboard/DifficultyProgressCard';
import SponsorsBentoSection from '@/Components/organisms/dashboard/SponsorsBentoSection';
import VerdictStatusCard from '@/Components/organisms/dashboard/VerdictStatusCard';
import BentoDashboardTemplate from '@/Components/templates/BentoDashboardTemplate';
import AppLayout from '@/Layouts/AppLayout';
import type { SponsorItem } from '@/types/course';
import type { DashboardData } from '@/types/dashboard';

export default function Home({
    dashboard,
    sponsors = [],
}: {
    dashboard: DashboardData;
    sponsors?: SponsorItem[];
}) {
    const { kpis, difficultyProgress, verdictStatus, activityTrend } = dashboard;

    return (
        <AppLayout>
            <Head title="Beranda" />
            <BentoDashboardTemplate
                title="Ringkasan Kompetisi MCPC"
                headerAction={
                    <Button variant="obsidian" href="/problems">
                        <Icon name="plus" className="h-3.5 w-3.5" />
                        <span>Latihan Soal</span>
                    </Button>
                }
                kpiCards={
                    <>
                        <BentoKpiCard
                            title={kpis.problems.title}
                            value={kpis.problems.value}
                            deltaPercent={kpis.problems.deltaPercent}
                            icon="folder-problem"
                            tone="emerald"
                            href={kpis.problems.href}
                            actionLabel="Buka arsip soal"
                            tooltip="Arsip soal"
                            footerIcon="infinity"
                            footerLabel={kpis.problems.footerLabel}
                            footerChip={kpis.problems.footerChip}
                        />
                        <BentoKpiCard
                            title={kpis.submissions.title}
                            value={kpis.submissions.value}
                            deltaPercent={kpis.submissions.deltaPercent}
                            icon="clipboard-task"
                            tone="cobalt"
                            href={kpis.submissions.href}
                            actionLabel="Buka riwayat submission"
                            tooltip="Riwayat"
                            footerIcon="infinity"
                            footerLabel={kpis.submissions.footerLabel}
                            footerChip={kpis.submissions.footerChip}
                        />
                        <BentoKpiCard
                            title={kpis.community.title}
                            value={kpis.community.value}
                            icon="users-group"
                            tone="magenta"
                            href={kpis.community.href}
                            actionLabel="Buka leaderboard"
                            tooltip="Leaderboard"
                            footerLabel={kpis.community.footerLabel}
                            avatars={kpis.community.avatars}
                            plusHref={kpis.community.plusHref}
                            plusLabel="Lihat daftar kontes"
                            plusTooltip="Kontes"
                        />
                    </>
                }
                analyticsCards={
                    <>
                        <DifficultyProgressCard data={difficultyProgress} />
                        <VerdictStatusCard data={verdictStatus} />
                        <ActivityTrendCard data={activityTrend} />
                    </>
                }
                extraSection={<SponsorsBentoSection sponsors={sponsors} />}
            />
        </AppLayout>
    );
}

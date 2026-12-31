import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import CohortLanguageCard from '@/Components/leaderboard/CohortLanguageCard';
import LeaderboardPodiumCard from '@/Components/leaderboard/LeaderboardPodiumCard';
import LeaderboardTableSection from '@/Components/leaderboard/LeaderboardTableSection';
import SolveTierChartCard from '@/Components/leaderboard/SolveTierChartCard';
import BentoKpiCard from '@/Components/molecules/BentoKpiCard';
import PageHeader from '@/Components/molecules/PageHeader';
import MiniRatioDonutCard, { type DonutSliceItem } from '@/Components/organisms/dashboard/MiniRatioDonutCard';
import RegionToggle from '@/Components/ui/RegionToggle';
import AppLayout from '@/Layouts/AppLayout';
import type { RegionFilter } from '@/types/contest';
import type { LeaderboardRow, LeaderboardStats, SolveTierKey } from '@/types/leaderboard';

function matchesSolveTier(solved: number, tier: SolveTierKey | ''): boolean {
    if (!tier) {
        return true;
    }
    if (tier === 'zero') {
        return solved === 0;
    }
    if (tier === 'starter') {
        return solved >= 1 && solved <= 2;
    }
    if (tier === 'mid') {
        return solved >= 3 && solved <= 5;
    }
    return solved >= 6;
}

function matchesSearch(row: LeaderboardRow, query: string): boolean {
    if (!query) {
        return true;
    }
    const text = [row.username, row.name, row.institution ?? '', row.city ?? ''].join(' ').toLowerCase();

    return text.includes(query);
}

function filterLeaderboardRows(
    rows: readonly LeaderboardRow[],
    query: string,
    activeOnly: boolean,
    tier: SolveTierKey | '',
    language: string,
): LeaderboardRow[] {
    const cleanQuery = query.trim().toLowerCase();

    return rows.filter((row) => {
        if (activeOnly && row.solved_count === 0) {
            return false;
        }
        if (!matchesSolveTier(row.solved_count, tier)) {
            return false;
        }
        if (language && !row.accepted_languages.includes(language)) {
            return false;
        }
        return matchesSearch(row, cleanQuery);
    });
}

function buildRegionSlices(stats: LeaderboardStats): DonutSliceItem[] {
    return [
        { key: 'majalengka', label: 'Majalengka', count: stats.regionBreakdown.majalengka, tone: 'emerald', hex: '#0FAA28' },
        { key: 'all', label: 'Peserta Umum', count: stats.regionBreakdown.general, tone: 'cobalt', hex: '#1A76FF' },
    ];
}

export default function Index({ region, rows, stats }: { region: RegionFilter; rows: LeaderboardRow[]; stats: LeaderboardStats }) {
    const [search, setSearch] = useState('');
    const [activityScope, setActivityScope] = useState<'all' | 'active'>('all');
    const [tierFilter, setTierFilter] = useState<SolveTierKey | ''>('');
    const [languageFilter, setLanguageFilter] = useState('');

    const switchRegion = (next: RegionFilter) => {
        router.get('/leaderboard', { region: next }, { preserveState: true, replace: true });
    };

    const toggleTier = (key: SolveTierKey) => setTierFilter((cur) => (cur === key ? '' : key));
    const toggleLanguage = (code: string) => setLanguageFilter((cur) => (cur === code ? '' : code));
    const resetAllFilters = () => {
        setSearch('');
        setActivityScope('all');
        setTierFilter('');
        setLanguageFilter('');
    };

    const filteredRows = filterLeaderboardRows(rows, search, activityScope === 'active', tierFilter, languageFilter);
    const regionSlices = buildRegionSlices(stats);

    return (
        <AppLayout>
            <Head title="Leaderboard" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Leaderboard Kompetisi"
                    subtitle="Peringkat berdasarkan jumlah soal unik yang berhasil diselesaikan."
                    actions={<RegionToggle region={region} onChange={switchRegion} />}
                />

                <section aria-label="Podium dan komposisi leaderboard" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <LeaderboardPodiumCard rows={rows} />
                    <MiniRatioDonutCard
                        title="Komposisi Wilayah"
                        centerValue={rows.length}
                        centerLabel={region === 'majalengka' ? 'Majalengka' : 'peserta'}
                        slices={regionSlices}
                        activeKey={region === 'majalengka' ? 'majalengka' : undefined}
                        onSelectSlice={(key) => switchRegion(key === 'majalengka' && region !== 'majalengka' ? 'majalengka' : 'all')}
                        size="tall"
                    />
                    <div className="grid gap-5 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:grid-cols-1 lg:grid-rows-2">
                        <BentoKpiCard
                            title="Peserta Aktif Solving"
                            value={stats.kpis.activeSolvers}
                            icon="users-group"
                            tone="cobalt"
                            href="/submissions"
                            actionLabel="Lihat semua submission"
                            tooltip="Submission"
                            footerLabel={`${stats.kpis.activePercent}% dari ${stats.kpis.totalParticipants} peserta`}
                            avatars={stats.kpis.topNames}
                            plusHref="/problems"
                            plusLabel="Kerjakan soal"
                            plusTooltip="Arsip soal"
                        />
                        <BentoKpiCard
                            title="Rasio Accepted"
                            value={`${stats.kpis.acceptanceRate}%`}
                            icon="check-circle"
                            tone="emerald"
                            href="/submissions?verdict=accepted"
                            actionLabel="Lihat submission Accepted"
                            tooltip="Accepted"
                            footerIcon="trophy"
                            footerLabel={`${stats.kpis.totalAccepted} dari ${stats.kpis.totalSubmissions} submit`}
                            footerChip={`${stats.kpis.averageSolved} avg solved`}
                        />
                    </div>
                </section>

                <section aria-label="Statistik capaian dan bahasa" className="grid gap-6 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-7">
                        <SolveTierChartCard tiers={stats.solveTiers} activeTier={tierFilter} onSelectTier={toggleTier} />
                    </div>
                    <div className="min-w-0 lg:col-span-5">
                        <CohortLanguageCard
                            items={stats.languageBreakdown}
                            totalAccepted={stats.kpis.totalAccepted}
                            activeLanguage={languageFilter}
                            onSelectLanguage={toggleLanguage}
                        />
                    </div>
                </section>

                <LeaderboardTableSection
                    rows={filteredRows}
                    publicProblemsCount={stats.publicProblemsCount}
                    search={search}
                    activityScope={activityScope}
                    tierFilter={tierFilter}
                    languageFilter={languageFilter}
                    onSearchChange={setSearch}
                    onScopeChange={setActivityScope}
                    onClearAll={resetAllFilters}
                />
            </div>
        </AppLayout>
    );
}

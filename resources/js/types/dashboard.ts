import type { AccentTriad } from '@/Components/atoms/HatchedTrack';

export interface KpiMetric {
    title: string;
    value: number;
    deltaPercent: number | null;
    footerLabel: string;
    footerChip: string;
    href: string;
}

export interface CommunityKpi {
    title: string;
    value: number;
    footerLabel: string;
    avatars: string[];
    href: string;
    plusHref: string;
}

export interface DifficultyTierStat {
    key: 'hard' | 'medium' | 'easy';
    label: string;
    tone: AccentTriad;
    count: number;
    solvedCount: number;
    progressPercent: number;
}

export interface DifficultyProgressData {
    averagePercent: number;
    caption: string;
    items: DifficultyTierStat[];
}

export interface VerdictSegmentStat {
    key: 'accepted' | 'rejected' | 'queued';
    label: string;
    tone: AccentTriad;
    count: number;
}

export interface VerdictStatusData {
    total: number;
    unitLabel: string;
    items: VerdictSegmentStat[];
}

export interface ActivityDayPoint {
    date: string;
    dayLabel: string;
    total: number;
    accepted: number;
}

export interface ActivityTrendData {
    series: ActivityDayPoint[];
    totalSubmissions: number;
    acceptedSubmissions: number;
    weekDeltaPercent: number | null;
}

export interface DashboardData {
    kpis: {
        problems: KpiMetric;
        submissions: KpiMetric;
        community: CommunityKpi;
    };
    difficultyProgress: DifficultyProgressData;
    verdictStatus: VerdictStatusData;
    activityTrend: ActivityTrendData;
}

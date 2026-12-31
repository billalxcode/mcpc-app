import type { AccentTriad } from '@/Components/atoms/HatchedTrack';

export type SolveTierKey = 'zero' | 'starter' | 'mid' | 'high';

export interface LeaderboardRow {
    rank: number;
    user_id: number;
    username: string;
    name: string;
    institution: string | null;
    city: string | null;
    avatar_url?: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    accepted_submissions: number;
    total_submissions: number;
    acceptance_rate: number;
    preferred_language: string | null;
    accepted_languages: string[];
}

export interface LeaderboardRegionBreakdown {
    all: number;
    majalengka: number;
    general: number;
}

export interface LeaderboardKpis {
    activeSolvers: number;
    totalParticipants: number;
    activePercent: number;
    topNames: string[];
    totalAccepted: number;
    totalSubmissions: number;
    acceptanceRate: number;
    averageSolved: number;
}

export interface SolveTierBucket {
    key: SolveTierKey;
    label: string;
    count: number;
    hex: string;
}

export interface LanguageStatItem {
    code: string;
    label: string;
    count: number;
    tone: AccentTriad;
}

export interface LeaderboardStats {
    publicProblemsCount: number;
    regionBreakdown: LeaderboardRegionBreakdown;
    kpis: LeaderboardKpis;
    solveTiers: SolveTierBucket[];
    languageBreakdown: LanguageStatItem[];
}

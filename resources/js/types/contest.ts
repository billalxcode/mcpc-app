import type { ScoringType } from './problem';

export type ContestStatus = 'upcoming' | 'running' | 'ended';
export type RegionFilter = 'all' | 'majalengka';

export interface ContestSummary {
    id: number;
    slug: string;
    title: string;
    type: ScoringType;
    status: ContestStatus;
    start_at: string;
    end_at: string;
    participants_count: number;
    problems_count?: number;
    participant_avatars?: string[];
}

export interface ContestArchiveSummary {
    running: number;
    upcoming: number;
    ended: number;
    totalParticipants: number;
}

export interface ContestDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    type: ScoringType;
    status: ContestStatus;
    start_at: string;
    end_at: string;
    freeze_at: string | null;
    is_registered: boolean;
    can_see_problems: boolean;
    virtual_ends_at?: string | null;
}

export interface ContestProblemRow {
    id: number;
    label: string;
    title: string;
    slug: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    solved_count?: number;
}

export interface ClarificationRow {
    id: number;
    problem_title: string | null;
    username: string;
    question: string;
    answer: string | null;
    is_public: boolean;
    created_at: string | null;
}

export interface ScoreboardProblem {
    id: number;
    label: string;
    title: string;
    slug: string;
}

export interface ScoreboardCell {
    solved: boolean;
    attempts: number;
    wrong_attempts: number;
    ac_minutes: number | null;
    score: number;
}

export interface ScoreboardRow {
    rank: number;
    user_id: number;
    username: string;
    name: string;
    institution: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    total_penalty: number;
    total_score: number;
    cells: Record<string, ScoreboardCell>;
}

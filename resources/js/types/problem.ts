import type { DifficultyProgressData } from './dashboard';

export type ScoringType = 'icpc' | 'ioi';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ProblemArchiveSummary {
    totalCount: number;
    solvedCount: number;
    icpcCount: number;
    ioiCount: number;
    difficultyProgress: DifficultyProgressData;
}

export interface SampleCase {
    id: number;
    input: string;
    output: string;
}

export interface LanguageOption {
    code: string;
    name: string;
}

export interface ProblemSummary {
    id: number;
    slug: string;
    title: string;
    scoring_type: ScoringType;
    difficulty: Difficulty;
    tags: string[];
    time_limit_ms: number;
    memory_limit_kb: number;
    solved: boolean;
    submissions_count?: number;
    accepted_count?: number;
}

export interface ProblemDetail {
    id: number;
    slug: string;
    title: string;
    statement_md: string;
    editorial_md?: string | null;
    can_view_editorial?: boolean;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: ScoringType;
    samples: SampleCase[];
}

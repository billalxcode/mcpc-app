import type { ActivityTrendData, VerdictStatusData } from './dashboard';
import type { ScoringType } from './problem';

export interface SubmissionArchiveAnalytics {
    verdictStatus: VerdictStatusData;
    activityTrend: ActivityTrendData;
    performance: {
        total: number;
        avgExecMs: number | null;
        avgCompileMs: number | null;
    };
}

export interface SubmissionSummary {
    id: number;
    language_code?: string;
    verdict: string;
    verdict_label: string;
    score: number;
    max_time_ms?: number | null;
    max_memory_kb?: number | null;
    created_at: string | null;
}

export interface SubmissionRow extends SubmissionSummary {
    user_name?: string;
    user_avatar_url?: string | null;
    username: string;
    is_majalengka_verified: boolean;
    problem_slug: string;
    problem_title: string;
    contest_slug?: string | null;
    contest_title?: string | null;
    language_code: string;
    max_time_ms: number | null;
    max_memory_kb: number | null;
    compile_time_ms?: number | null;
    total_eval_time_ms?: number | null;
}

export interface TestCaseResult {
    id: number;
    order: number;
    subtask_name: string | null;
    verdict: string;
    verdict_label: string;
    time_ms: number | null;
    cpu_time_ms: number | null;
    wall_time_ms: number | null;
    memory_kb: number | null;
}

export interface SubmissionDetail extends SubmissionRow {
    user_id: number;
    scoring_type: ScoringType;
    compile_time_ms: number | null;
    total_eval_time_ms: number | null;
    queue_wait_ms: number | null;
    compile_output: string | null;
    source_code: string | null;
    can_view_source: boolean;
    judged_at: string | null;
    results: TestCaseResult[];
}

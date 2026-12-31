export type ChapterItemType = 'reading' | 'practice_lab' | 'quiz' | 'examination' | 'lesson' | 'problem';
export type NormalizedStepType = 'reading' | 'practice_lab' | 'quiz' | 'examination';

export interface CourseChapterChip {
    id: number;
    slug: string;
    title: string;
}

export interface CoursePrerequisiteInfo {
    slug: string;
    title: string;
    completed: boolean;
}

export interface CourseSummary {
    id: number;
    slug: string;
    title: string;
    description_md: string | null;
    chapters_count: number;
    lessons_count?: number;
    problems_count?: number;
    solved_count?: number;
    prerequisite?: CoursePrerequisiteInfo | null;
    certificate?: CourseCertificateInfo | null;
    chapters?: CourseChapterChip[];
}

export interface CourseArchiveStats {
    totalCourses: number;
    totalChapters: number;
    totalLessons: number;
    totalProblems: number;
    solvedProblems: number;
    certificatesCount?: number;
}

export interface CourseProblemMeta {
    slug: string;
    title: string;
    statement_md: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: 'icpc' | 'ioi';
    difficulty: 'easy' | 'medium' | 'hard';
    submissions_count: number;
    accepted_count: number;
}

export interface AssessmentOptionRow {
    id: number;
    label: string;
    is_correct: boolean | null;
}

export interface AssessmentQuestionRow {
    id: number;
    question_md: string;
    points: number;
    explanation_md: string | null;
    options: AssessmentOptionRow[];
}

export interface AssessmentAttemptAnswerRow {
    selected_option_id: number | null;
    is_correct: boolean;
}

export interface AssessmentAttemptRow {
    id: number;
    attempt_number: number;
    score: number;
    correct_count: number;
    wrong_count: number;
    total_questions: number;
    is_passed: boolean;
    submitted_at: string | null;
    answers: Record<number, AssessmentAttemptAnswerRow>;
}

export interface ChapterItemRow {
    id: number;
    title: string;
    type: ChapterItemType;
    normalized_type?: NormalizedStepType;
    content_md: string | null;
    problem_slug: string | null;
    problem_title: string | null;
    problem?: CourseProblemMeta | null;
    solved: boolean;
    status?: 'locked' | 'not_started' | 'in_progress' | 'completed' | 'passed' | 'failed';
    best_score?: number;
    last_score?: number;
    attempts_count?: number;
    locked?: boolean;
    lock_reason?: string | null;
    is_required?: boolean;
    passing_score?: number | null;
    min_correct?: number | null;
    allow_retake?: boolean;
    max_attempts?: number | null;
    time_limit_minutes?: number | null;
    started_at?: string | null;
    can_attempt?: boolean;
    questions?: AssessmentQuestionRow[];
    latest_attempt?: AssessmentAttemptRow | null;
}

export interface ChapterRow {
    id: number;
    slug: string;
    title: string;
    require_previous_chapter?: boolean;
    locked?: boolean;
    lock_reason?: string | null;
    items: ChapterItemRow[];
}

export interface CourseDetailSummary {
    total_items: number;
    completed_items: number;
    progress_percent: number;
    average_score: number;
}

export interface CourseCertificateInfo {
    certificate_code: string;
    final_score: number;
    issued_at: string | null;
}

export interface CourseDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    summary?: CourseDetailSummary;
    prerequisite?: CoursePrerequisiteInfo | null;
    certificate?: CourseCertificateInfo | null;
    chapters: ChapterRow[];
}

export interface SponsorItem {
    id: number;
    name: string;
    logo_url: string | null;
    website_url: string | null;
    tier: string;
}

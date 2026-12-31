export interface CourseChapterChip {
    id: number;
    slug: string;
    title: string;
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
    chapters?: CourseChapterChip[];
}

export interface CourseArchiveStats {
    totalCourses: number;
    totalChapters: number;
    totalLessons: number;
    totalProblems: number;
    solvedProblems: number;
}

export interface ChapterItemRow {
    id: number;
    title: string;
    type: 'lesson' | 'problem';
    content_md: string | null;
    problem_slug: string | null;
    problem_title: string | null;
    solved: boolean;
}

export interface ChapterRow {
    id: number;
    slug: string;
    title: string;
    items: ChapterItemRow[];
}

export interface CourseDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    chapters: ChapterRow[];
}

export interface SponsorItem {
    id: number;
    name: string;
    logo_url: string | null;
    website_url: string | null;
    tier: string;
}

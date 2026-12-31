import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SharedPageProps } from '@/types';
import type { ChapterItemRow, ChapterRow, CourseDetail, NormalizedStepType } from '@/types/course';

export type SyllabusFilter = 'all' | NormalizedStepType;

export interface CourseStep {
    item: ChapterItemRow;
    chapterId: number;
    chapterTitle: string;
    chapterNumber: number;
    stepNumber: number;
}

export interface ChapterProgress {
    id: number;
    title: string;
    order: number;
    totalCount: number;
    completedCount: number;
    locked: boolean;
    lockReason: string | null;
    firstIncompleteStepId: number | null;
    firstStepId: number | null;
}

export interface CourseLearningStats {
    completedCount: number;
    totalCount: number;
    lessonsDone: number;
    lessonsTotal: number;
    problemsDone: number;
    problemsTotal: number;
    testsDone: number;
    testsTotal: number;
    averageScore: number;
    percent: number;
}

export function normalizeStepType(item: ChapterItemRow): NormalizedStepType {
    if (item.normalized_type) {
        return item.normalized_type;
    }
    if (item.type === 'problem') {
        return 'practice_lab';
    }
    return item.type === 'lesson' ? 'reading' : item.type;
}

function flattenSteps(chapters: ChapterRow[]): CourseStep[] {
    let stepNumber = 0;
    return chapters.flatMap((chapter, chapterIdx) =>
        chapter.items.map((item) => {
            stepNumber += 1;
            return { item, chapterId: chapter.id, chapterTitle: chapter.title, chapterNumber: chapterIdx + 1, stepNumber };
        }),
    );
}

function readStoredIds(storageKey: string): number[] {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const raw = window.localStorage.getItem(storageKey);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((v): v is number => typeof v === 'number') : [];
    } catch {
        return [];
    }
}

function writeStoredIds(storageKey: string, ids: number[]): void {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        window.localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
        // Ignore storage quota errors safely.
    }
}

function resolveInitialStepId(steps: CourseStep[]): number | null {
    if (typeof window !== 'undefined') {
        const queryId = Number(new URLSearchParams(window.location.search).get('item'));
        if (steps.some((step) => step.item.id === queryId)) {
            return queryId;
        }
    }
    return steps[0]?.item.id ?? null;
}

function syncItemQuery(itemId: number): void {
    if (typeof window === 'undefined') {
        return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('item', String(itemId));
    window.history.replaceState({}, '', url.toString());
}

export function formatStepTitle(title: string): string {
    return title.trim().replace(/^\d+\.\s+/, '');
}

export function stripLeadingMarkdownHeading(markdown: string): string {
    return markdown.replace(/^\s*#{1,3}\s+[^\n]+\n+/, '');
}

export function isItemDone(item: ChapterItemRow, readLessonSet: ReadonlySet<number>): boolean {
    if (item.solved) {
        return true;
    }
    return normalizeStepType(item) === 'reading' && readLessonSet.has(item.id);
}

function computeStats(steps: CourseStep[], readSet: ReadonlySet<number>, course: CourseDetail): CourseLearningStats {
    const readings = steps.filter((s) => normalizeStepType(s.item) === 'reading');
    const labs = steps.filter((s) => normalizeStepType(s.item) === 'practice_lab');
    const tests = steps.filter((s) => ['quiz', 'examination'].includes(normalizeStepType(s.item)));
    const lessonsDone = readings.filter((s) => isItemDone(s.item, readSet)).length;
    const problemsDone = labs.filter((s) => s.item.solved).length;
    const testsDone = tests.filter((s) => isItemDone(s.item, readSet)).length;
    const totalCount = steps.length;
    const completedCount = steps.filter((s) => isItemDone(s.item, readSet)).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
        completedCount,
        totalCount,
        lessonsDone,
        lessonsTotal: readings.length,
        problemsDone,
        problemsTotal: labs.length,
        testsDone,
        testsTotal: tests.length,
        averageScore: course.summary?.average_score ?? 0,
        percent,
    };
}

function computeChapterProgress(chapters: ChapterRow[], readSet: ReadonlySet<number>): ChapterProgress[] {
    return chapters.map((ch, idx) => {
        const completedCount = ch.items.filter((i) => isItemDone(i, readSet)).length;
        const firstIncomplete = ch.items.find((i) => !isItemDone(i, readSet));
        return {
            id: ch.id,
            title: ch.title,
            order: idx + 1,
            totalCount: ch.items.length,
            completedCount,
            locked: Boolean(ch.locked),
            lockReason: ch.lock_reason ?? null,
            firstIncompleteStepId: firstIncomplete?.id ?? null,
            firstStepId: ch.items[0]?.id ?? null,
        };
    });
}

export function useCourseLearningState(course: CourseDetail) {
    const { auth } = usePage<SharedPageProps>().props;
    const storageKey = `mcpc:course:${course.slug}:read-lessons`;
    const steps = useMemo(() => flattenSteps(course.chapters), [course.chapters]);
    const [activeId, setActiveId] = useState<number | null>(() => resolveInitialStepId(steps));
    const [readIds, setReadIds] = useState<number[]>(() => readStoredIds(storageKey));
    const [filter, setFilter] = useState<SyllabusFilter>('all');

    useEffect(() => {
        setActiveId((cur) => (cur && steps.some((s) => s.item.id === cur) ? cur : (steps[0]?.item.id ?? null)));
    }, [steps]);

    const readSet = useMemo(() => new Set(readIds), [readIds]);
    const stats = useMemo(() => computeStats(steps, readSet, course), [steps, readSet, course]);
    const chapterProgress = useMemo(() => computeChapterProgress(course.chapters, readSet), [course.chapters, readSet]);

    const activeIndex = steps.findIndex((s) => s.item.id === activeId);
    const activeStep = (activeIndex >= 0 ? steps[activeIndex] : steps[0]) ?? null;

    const selectStep = useCallback((itemId: number) => {
        setActiveId(itemId);
        syncItemQuery(itemId);
    }, []);

    const toggleLessonRead = useCallback((itemId: number) => {
        if (auth.user) {
            router.post(`/courses/${course.slug}/items/${itemId}/complete`, {}, { preserveScroll: true });
            return;
        }
        setReadIds((prev) => {
            const next = prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId];
            writeStoredIds(storageKey, next);
            return next;
        });
    }, [auth.user, course.slug, storageKey]);

    return {
        steps,
        activeStep,
        prevStep: activeIndex > 0 ? steps[activeIndex - 1] : null,
        nextStep: activeIndex >= 0 && activeIndex < steps.length - 1 ? steps[activeIndex + 1] : null,
        readSet,
        filter,
        setFilter,
        selectStep,
        toggleLessonRead,
        stats,
        chapterProgress,
    };
}

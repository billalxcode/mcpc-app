import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChapterItemRow, ChapterRow, CourseDetail } from '@/types/course';

export type SyllabusFilter = 'all' | 'lesson' | 'problem';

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
    percent: number;
}

function flattenSteps(chapters: ChapterRow[]): CourseStep[] {
    let stepNumber = 0;
    return chapters.flatMap((chapter, chapterIdx) =>
        chapter.items.map((item) => {
            stepNumber += 1;
            return {
                item,
                chapterId: chapter.id,
                chapterTitle: chapter.title,
                chapterNumber: chapterIdx + 1,
                stepNumber,
            };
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

export function isItemDone(item: ChapterItemRow, readLessonSet: ReadonlySet<number>): boolean {
    return item.type === 'problem' ? item.solved : readLessonSet.has(item.id);
}

function computeStats(steps: CourseStep[], readSet: ReadonlySet<number>): CourseLearningStats {
    const lessons = steps.filter((s) => s.item.type === 'lesson');
    const problems = steps.filter((s) => s.item.type === 'problem');
    const lessonsDone = lessons.filter((s) => readSet.has(s.item.id)).length;
    const problemsDone = problems.filter((s) => s.item.solved).length;
    const totalCount = steps.length;
    const completedCount = lessonsDone + problemsDone;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
        completedCount,
        totalCount,
        lessonsDone,
        lessonsTotal: lessons.length,
        problemsDone,
        problemsTotal: problems.length,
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
            firstIncompleteStepId: firstIncomplete?.id ?? ch.items[0]?.id ?? null,
            firstStepId: ch.items[0]?.id ?? null,
        };
    });
}

export function useCourseLearningState(course: CourseDetail) {
    const storageKey = `mcpc_course_read_${course.slug}`;
    const steps = useMemo(() => flattenSteps(course.chapters), [course.chapters]);
    const [activeStepId, setActiveStepId] = useState<number | null>(() => resolveInitialStepId(steps));
    const [readIds, setReadIds] = useState<number[]>(() => readStoredIds(storageKey));
    const [filter, setFilter] = useState<SyllabusFilter>('all');

    const readSet = useMemo(() => new Set(readIds), [readIds]);
    const activeIndex = steps.findIndex((s) => s.item.id === activeStepId);
    const activeStep = activeIndex >= 0 ? steps[activeIndex] : (steps[0] ?? null);
    const prevStep = activeIndex > 0 ? steps[activeIndex - 1] : null;
    const nextStep = activeIndex >= 0 && activeIndex < steps.length - 1 ? steps[activeIndex + 1] : null;

    useEffect(() => {
        writeStoredIds(storageKey, readIds);
    }, [storageKey, readIds]);

    const selectStep = useCallback((itemId: number) => {
        setActiveStepId(itemId);
        syncItemQuery(itemId);
    }, []);

    const toggleLessonRead = useCallback((itemId: number) => {
        setReadIds((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]));
    }, []);

    const stats = useMemo(() => computeStats(steps, readSet), [steps, readSet]);
    const chapterProgress = useMemo(() => computeChapterProgress(course.chapters, readSet), [course.chapters, readSet]);

    return {
        steps,
        activeStep,
        prevStep,
        nextStep,
        readSet,
        filter,
        setFilter,
        selectStep,
        toggleLessonRead,
        stats,
        chapterProgress,
    };
}

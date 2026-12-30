import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import AppLayout from '@/Layouts/AppLayout';
import type { ChapterItemRow, ChapterRow, CourseDetail } from '@/types/course';

function computeCourseStats(chapters: ChapterRow[]): { solved: number; total: number; percent: number } {
    const probs = chapters.flatMap((c) => c.items).filter((i) => i.type === 'problem');
    const solved = probs.filter((i) => i.solved).length;
    const percent = probs.length > 0 ? Math.round((solved / probs.length) * 100) : 100;
    return { solved, total: probs.length, percent };
}

function ChapterSidebarCard({
    chapter,
    index,
    activeId,
    onSelectLesson,
}: {
    chapter: ChapterRow;
    index: number;
    activeId: number | null;
    onSelectLesson: (item: ChapterItemRow) => void;
}) {
    return (
        <SurfaceCard padding="none" className="overflow-hidden">
            <div className="border-b border-[#EAECEF] bg-[#F6F7F9] px-4 py-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#767A82]">Bab {index + 1}</span>
                <div className="mt-0.5 text-sm font-medium text-[#141416]">{chapter.title}</div>
            </div>
            <div className="divide-y divide-[#EAECEF] text-[13px]">
                {chapter.items.map((item) =>
                    item.type === 'lesson' ? (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelectLesson(item)}
                            className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition ${activeId === item.id ? 'bg-[#141416] font-medium text-white' : 'text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]'}`}
                        >
                            <span className="truncate">{item.title}</span>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${activeId === item.id ? 'bg-white/18 text-white' : 'bg-[#F2F2F2] text-[#767A82]'}`}>Materi</span>
                        </button>
                    ) : (
                        <Link key={item.id} href={`/problems/${item.problem_slug}`} className="flex items-center justify-between gap-2 px-4 py-3 text-[#4C4C4C] transition hover:bg-[#F6F7F9] hover:text-[#141416]">
                            <span className="truncate">{item.title || item.problem_title}</span>
                            {item.solved ? <Pill tone="emerald" className="shrink-0 !px-2 !py-0.5 !text-[10px]">AC</Pill> : <Pill tone="cobalt" className="shrink-0 !px-2 !py-0.5 !text-[10px]">Latihan</Pill>}
                        </Link>
                    ),
                )}
            </div>
        </SurfaceCard>
    );
}

function LessonReaderCard({
    lesson,
    prevLesson,
    nextLesson,
    onSelect,
}: {
    lesson: ChapterItemRow;
    prevLesson: ChapterItemRow | null;
    nextLesson: ChapterItemRow | null;
    onSelect: (item: ChapterItemRow) => void;
}) {
    return (
        <SurfaceCard className="sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECEF] pb-4">
                <div>
                    <Pill tone="neutral" className="mb-2">Materi Bacaan</Pill>
                    <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{lesson.title}</h2>
                </div>
            </div>
            <div className="mt-6">
                <MarkdownRenderer content={lesson.content_md ?? ''} />
            </div>
            {(prevLesson || nextLesson) && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECEF] pt-5">
                    {prevLesson ? (
                        <Button variant="outline" size="sm" onClick={() => onSelect(prevLesson)}>
                            <Icon name="arrow-left" className="h-3.5 w-3.5" />
                            <span>{prevLesson.title}</span>
                        </Button>
                    ) : <span />}
                    {nextLesson && (
                        <Button variant="obsidian" size="sm" onClick={() => onSelect(nextLesson)}>
                            <span>Lanjut: {nextLesson.title}</span>
                            <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>
            )}
        </SurfaceCard>
    );
}

export default function Show({ course }: { course: CourseDetail }) {
    const lessons = course.chapters.flatMap((c) => c.items).filter((i) => i.type === 'lesson');
    const [activeLesson, setActiveLesson] = useState<ChapterItemRow | null>(lessons[0] ?? null);
    const activeIdx = activeLesson ? lessons.findIndex((l) => l.id === activeLesson.id) : -1;
    const stats = computeCourseStats(course.chapters);

    return (
        <AppLayout>
            <Head title={course.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <SurfaceCard className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div className="space-y-2">
                        <Link href="/courses" className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F2] px-3 py-1 text-xs font-medium text-[#4C4C4C] transition hover:bg-[#E7E8EC] hover:text-[#141416]">
                            <Icon name="arrow-left" className="h-3.5 w-3.5" />
                            <span>Semua Kursus</span>
                        </Link>
                        <h1 className="text-[28px] font-normal tracking-[-0.025em] text-[#141416] sm:text-[32px]">{course.title}</h1>
                        {course.description_md && <p className="max-w-2xl text-sm text-[#767A82]">{course.description_md}</p>}
                    </div>
                    {stats.total > 0 && (
                        <div className="w-full max-w-xs shrink-0 rounded-2xl bg-[#F6F7F9] p-4">
                            <StatusProgressRow label="Latihan diselesaikan" valueText={`${stats.solved}/${stats.total} soal`} percent={stats.percent} tone="emerald" />
                        </div>
                    )}
                </SurfaceCard>

                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-[90px]">
                        {course.chapters.map((ch, idx) => (
                            <ChapterSidebarCard key={ch.id} chapter={ch} index={idx} activeId={activeLesson?.id ?? null} onSelectLesson={setActiveLesson} />
                        ))}
                    </aside>
                    <div className="lg:col-span-8">
                        {activeLesson ? (
                            <LessonReaderCard
                                lesson={activeLesson}
                                prevLesson={activeIdx > 0 ? lessons[activeIdx - 1] : null}
                                nextLesson={activeIdx >= 0 && activeIdx < lessons.length - 1 ? lessons[activeIdx + 1] : null}
                                onSelect={setActiveLesson}
                            />
                        ) : (
                            <EmptyStateCard icon="book" title="Pilih materi pembelajaran" reason="Klik salah satu materi atau soal latihan di sidebar kiri untuk mulai belajar." />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

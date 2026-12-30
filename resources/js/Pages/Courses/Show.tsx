import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import AppLayout from '@/Layouts/AppLayout';
import type { ChapterItemRow, ChapterRow, CourseDetail } from '@/types/course';

function chapterProblemPercent(chapter: ChapterRow): number {
    const probs = chapter.items.filter((i) => i.type === 'problem');
    if (probs.length === 0) {
        return 100;
    }
    const solved = probs.filter((i) => i.solved).length;
    return Math.round((solved / probs.length) * 100);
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
    const probItems = chapter.items.filter((i) => i.type === 'problem');
    const solvedCount = probItems.filter((i) => i.solved).length;

    return (
        <SurfaceCard padding="none" className="overflow-hidden">
            <div className="border-b border-[#EAECEF] bg-[#F6F7F9] px-5 py-3.5">
                <div className="text-sm font-medium text-[#141416]">Bab {index + 1}: {chapter.title}</div>
                {probItems.length > 0 && (
                    <div className="mt-2">
                        <StatusProgressRow label="Progres latihan" valueText={`${solvedCount}/${probItems.length}`} percent={chapterProblemPercent(chapter)} tone="emerald" />
                    </div>
                )}
            </div>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {chapter.items.map((item) =>
                    item.type === 'lesson' ? (
                        <button key={item.id} type="button" onClick={() => onSelectLesson(item)} className={`flex w-full items-center justify-between px-5 py-3 text-left transition hover:bg-[#F6F7F9] ${activeId === item.id ? 'bg-[#F2F2F2] font-medium text-[#141416]' : 'text-[#4C4C4C]'}`}>
                            <span>{item.title}</span>
                            <Pill tone="neutral">Materi</Pill>
                        </button>
                    ) : (
                        <Link key={item.id} href={`/problems/${item.problem_slug}`} className="flex items-center justify-between px-5 py-3 text-[#4C4C4C] transition hover:bg-[#F6F7F9]">
                            <span>{item.title || item.problem_title}</span>
                            {item.solved ? <Pill tone="emerald">AC</Pill> : <Pill tone="cobalt">Latihan</Pill>}
                        </Link>
                    ),
                )}
            </div>
        </SurfaceCard>
    );
}

export default function Show({ course }: { course: CourseDetail }) {
    const firstLesson = course.chapters.flatMap((c) => c.items).find((i) => i.type === 'lesson') ?? null;
    const [activeLesson, setActiveLesson] = useState<ChapterItemRow | null>(firstLesson);

    return (
        <AppLayout>
            <Head title={course.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <div>
                    <Link href="/courses" className="text-xs font-medium text-[#767A82] hover:text-[#141416]">Kembali ke semua kursus</Link>
                    <h1 className="mt-2 text-[28px] font-normal tracking-[-0.025em] text-[#141416] sm:text-[32px]">{course.title}</h1>
                    {course.description_md && <p className="mt-1.5 text-sm text-[#767A82]">{course.description_md}</p>}
                </div>
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                        {course.chapters.map((ch, idx) => (
                            <ChapterSidebarCard key={ch.id} chapter={ch} index={idx} activeId={activeLesson?.id ?? null} onSelectLesson={setActiveLesson} />
                        ))}
                    </div>
                    <div className="lg:col-span-7">
                        {activeLesson ? (
                            <SurfaceCard>
                                <h2 className="border-b border-[#EAECEF] pb-3.5 text-lg font-medium text-[#141416]">{activeLesson.title}</h2>
                                <div className="mt-4"><MarkdownRenderer content={activeLesson.content_md ?? ''} /></div>
                            </SurfaceCard>
                        ) : (
                            <EmptyStateCard icon="book" title="Pilih materi pembelajaran" reason="Klik salah satu materi atau soal latihan di panel sebelah kiri untuk mulai membaca." />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

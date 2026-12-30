import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import AppLayout from '@/Layouts/AppLayout';
import type { ChapterItemRow, ChapterRow, CourseDetail } from '@/types/course';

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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900">
                Bab {index + 1}: {chapter.title}
            </div>
            <div className="divide-y divide-slate-100 text-sm">
                {chapter.items.map((item) =>
                    item.type === 'lesson' ? (
                        <button key={item.id} type="button" onClick={() => onSelectLesson(item)} className={`flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-slate-50 ${activeId === item.id ? 'bg-blue-50/70 font-semibold text-blue-700' : 'text-slate-700'}`}>
                            <span>{item.title}</span>
                            <span className="text-xs text-slate-400">Materi</span>
                        </button>
                    ) : (
                        <Link key={item.id} href={`/problems/${item.problem_slug}`} className="flex items-center justify-between px-4 py-2.5 text-slate-700 hover:bg-slate-50">
                            <span>{item.title || item.problem_title}</span>
                            {item.solved ? <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">AC</span> : <span className="text-xs text-blue-600">Latihan &rarr;</span>}
                        </Link>
                    ),
                )}
            </div>
        </div>
    );
}

export default function Show({ course }: { course: CourseDetail }) {
    const firstLesson = course.chapters.flatMap((c) => c.items).find((i) => i.type === 'lesson') ?? null;
    const [activeLesson, setActiveLesson] = useState<ChapterItemRow | null>(firstLesson);

    return (
        <AppLayout>
            <Head title={course.title} />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
                <div>
                    <Link href="/courses" className="text-xs font-medium text-blue-600 hover:underline">&larr; Semua Kursus</Link>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900">{course.title}</h1>
                    {course.description_md && <p className="mt-2 text-sm text-slate-600">{course.description_md}</p>}
                </div>
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                        {course.chapters.map((ch, idx) => (
                            <ChapterSidebarCard key={ch.id} chapter={ch} index={idx} activeId={activeLesson?.id ?? null} onSelectLesson={setActiveLesson} />
                        ))}
                    </div>
                    <div className="lg:col-span-7">
                        {activeLesson ? (
                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <h2 className="border-b border-slate-100 pb-3 text-lg font-bold text-slate-900">{activeLesson.title}</h2>
                                <div className="mt-4"><MarkdownRenderer content={activeLesson.content_md ?? ''} /></div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Pilih materi atau soal latihan di sebelah kiri.</div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

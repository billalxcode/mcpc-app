import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export interface AdminChapterItem {
    id: number;
    title: string;
    type: 'lesson' | 'problem';
    problem_title: string | null;
}

export interface AdminChapter {
    id: number;
    slug: string;
    title: string;
    items: AdminChapterItem[];
}

export interface ProblemOption {
    id: number;
    title: string;
    slug: string;
}

export default function ChapterCard({
    courseId,
    chapter,
    problems,
}: {
    courseId: number;
    chapter: AdminChapter;
    problems: ProblemOption[];
}) {
    const form = useForm({ title: '', type: 'lesson' as 'lesson' | 'problem', content_md: '', problem_id: problems[0]?.id ? String(problems[0].id) : '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/courses/${courseId}/chapters/${chapter.id}/items`, { preserveScroll: true, onSuccess: () => form.reset('title', 'content_md') });
    };

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-bold text-slate-900">{chapter.title}</h2>
                <button type="button" onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapter.id}`, { preserveScroll: true })} className="text-xs text-red-600 hover:underline">Hapus Bab</button>
            </div>
            <div className="divide-y divide-slate-100 text-sm">
                {chapter.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2">
                        <span><span className="mr-2 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs uppercase text-slate-600">{item.type}</span>{item.title}</span>
                        <button type="button" onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapter.id}/items/${item.id}`, { preserveScroll: true })} className="text-xs text-red-600 hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <form onSubmit={submit} className="space-y-3 border-t border-slate-100 pt-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <input type="text" placeholder="Judul materi/latihan" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-2" />
                    <select value={form.data.type} onChange={(e) => form.setData('type', e.target.value as 'lesson' | 'problem')} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                        <option value="lesson">Materi (Markdown)</option>
                        <option value="problem">Soal Latihan</option>
                    </select>
                </div>
                {form.data.type === 'lesson' ? (
                    <textarea rows={4} placeholder="Isi materi Markdown + LaTeX..." value={form.data.content_md} onChange={(e) => form.setData('content_md', e.target.value)} className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs" />
                ) : (
                    <select value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)} className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                        {problems.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                )}
                <button type="submit" className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white">+ Tambah ke Bab</button>
            </form>
        </div>
    );
}

import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect, FormTextarea } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';

export interface AdminChapterItem {
    id: number;
    title: string;
    type: 'reading' | 'practice_lab' | 'quiz' | 'examination' | 'lesson' | 'problem';
    problem_title: string | null;
    passing_score?: number | null;
    questions_count?: number;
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
    const form = useForm({
        title: '',
        type: 'reading' as 'reading' | 'practice_lab' | 'quiz' | 'examination',
        content_md: '',
        problem_id: problems[0]?.id ? String(problems[0].id) : '',
        passing_score: '',
        min_correct: '',
        allow_retake: true,
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/courses/${courseId}/chapters/${chapter.id}/items`, { preserveScroll: true, onSuccess: () => form.reset('title', 'content_md') });
    };

    return (
        <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAECEF] pb-3.5">
                <h2 className="text-[17px] font-medium text-[#141416]">{chapter.title}</h2>
                <button type="button" onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapter.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Hapus Bab</button>
            </div>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {chapter.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2.5">
                        <div className="flex items-center gap-2.5">
                            <Pill tone={item.type === 'lesson' ? 'neutral' : 'cobalt'} className="font-mono uppercase">{item.type}</Pill>
                            <span className="text-[#141416]">{item.title}</span>
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapter.id}/items/${item.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <form onSubmit={submit} className="space-y-3 border-t border-[#EAECEF] pt-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <FormInput type="text" placeholder="Judul materi atau latihan" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required className="sm:col-span-2" />
                    <FormSelect value={form.data.type} onChange={(e) => form.setData('type', e.target.value as 'reading' | 'practice_lab' | 'quiz' | 'examination')}>
                        <option value="reading">Reading (Materi)</option>
                        <option value="practice_lab">Practice Lab (Latihan)</option>
                        <option value="quiz">Quiz</option>
                        <option value="examination">Examination (Ujian)</option>
                    </FormSelect>
                </div>
                {form.data.type === 'practice_lab' ? (
                    <FormSelect value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)}>
                        {problems.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </FormSelect>
                ) : (
                    <FormTextarea rows={4} placeholder="Isi materi / instruksi Markdown + LaTeX..." value={form.data.content_md} onChange={(e) => form.setData('content_md', e.target.value)} className="font-mono text-xs" />
                )}
                <Button type="submit" variant="obsidian" size="sm">+ Tambah ke Bab</Button>
            </form>
        </SurfaceCard>
    );
}

import { router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import ItemAttemptsResetPanel, { type AdminAttemptSummaryRow } from '@/Components/admin/courses/ItemAttemptsResetPanel';
import ItemPrerequisitePanel, { type AdminPrerequisite, type CourseStepOption } from '@/Components/admin/courses/ItemPrerequisitePanel';
import ItemQuestionBuilder, { type AdminQuestion } from '@/Components/admin/courses/ItemQuestionBuilder';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput, FormSelect } from '@/Components/atoms/FormControls';
import MarkdownPreviewEditor from '@/Components/molecules/MarkdownPreviewEditor';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';

type StepType = 'reading' | 'practice_lab' | 'quiz' | 'examination';

export interface AdminChapterItem {
    id: number;
    title: string;
    type: StepType;
    problem_title: string | null;
    passing_score?: number | null;
    min_correct?: number | null;
    allow_retake?: boolean;
    max_attempts?: number | null;
    time_limit_minutes?: number | null;
    questions_count?: number;
    prerequisites?: AdminPrerequisite[];
    questions?: AdminQuestion[];
    attempts_summary?: AdminAttemptSummaryRow[];
}

export interface AdminChapter {
    id: number;
    slug: string;
    title: string;
    require_previous_chapter?: boolean;
    items: AdminChapterItem[];
}

export interface ProblemOption {
    id: number;
    title: string;
    slug: string;
}

const TYPE_TONES: Record<StepType, PillTone> = {
    reading: 'neutral',
    practice_lab: 'cobalt',
    quiz: 'emerald',
    examination: 'magenta',
};

function ChapterItemEditorRow({
    courseId,
    chapterId,
    item,
    allSteps,
}: {
    courseId: number;
    chapterId: number;
    item: AdminChapterItem;
    allSteps: readonly CourseStepOption[];
}) {
    const [expanded, setExpanded] = useState(false);
    const isAssessment = item.type === 'quiz' || item.type === 'examination';

    return (
        <div className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={TYPE_TONES[item.type] ?? 'neutral'} className="font-mono uppercase">{item.type}</Pill>
                    <span className="font-medium text-[#141416]">{item.title}</span>
                    {item.passing_score != null && <Pill tone="chip">Min. Skor {item.passing_score}</Pill>}
                    {item.min_correct != null && <Pill tone="chip">Min. {item.min_correct} Benar</Pill>}
                    {isAssessment && <Pill tone="chip">{item.questions_count ?? item.questions?.length ?? 0} soal</Pill>}
                </div>
                <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setExpanded((v) => !v)} className="text-xs font-medium text-[#1A76FF] hover:underline">
                        {expanded ? 'Tutup Detail' : isAssessment ? 'Kelola Soal & Prasyarat' : 'Atur Prasyarat'}
                    </button>
                    <button
                        type="button"
                        onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapterId}/items/${item.id}`, { preserveScroll: true })}
                        className="text-xs font-medium text-[#C82333] hover:underline"
                    >
                        Hapus
                    </button>
                </div>
            </div>
            {expanded && (
                <div className="mt-3 space-y-4 rounded-2xl bg-[#F6F7F9] p-4">
                    <ItemPrerequisitePanel
                        courseId={courseId}
                        itemId={item.id}
                        prerequisites={item.prerequisites ?? []}
                        availableSteps={allSteps}
                    />
                    {isAssessment && (
                        <>
                            <ItemQuestionBuilder courseId={courseId} itemId={item.id} questions={item.questions ?? []} />
                            <ItemAttemptsResetPanel courseId={courseId} itemId={item.id} attempts={item.attempts_summary ?? []} />
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default function ChapterCard({
    courseId,
    chapter,
    problems,
    allSteps,
}: {
    courseId: number;
    chapter: AdminChapter;
    problems: ProblemOption[];
    allSteps: readonly CourseStepOption[];
}) {
    const form = useForm({
        title: '',
        type: 'reading' as StepType,
        content_md: '',
        problem_id: problems[0]?.id ? String(problems[0].id) : '',
        passing_score: '',
        min_correct: '',
        max_attempts: '',
        time_limit_minutes: '',
        allow_retake: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/courses/${courseId}/chapters/${chapter.id}/items`, {
            preserveScroll: true,
            onSuccess: () => form.reset('title', 'content_md', 'passing_score', 'min_correct', 'max_attempts', 'time_limit_minutes'),
        });
    };

    const toggleChapterGate = (checked: boolean) => {
        router.patch(`/admin/courses/${courseId}/chapters/${chapter.id}`, { require_previous_chapter: checked }, { preserveScroll: true });
    };

    return (
        <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECEF] pb-3.5">
                <h2 className="text-[17px] font-medium text-[#141416]">{chapter.title}</h2>
                <div className="flex flex-wrap items-center gap-4">
                    <FormCheckbox label="Wajib lulus bab sebelumnya" checked={Boolean(chapter.require_previous_chapter)} onChange={toggleChapterGate} />
                    <button type="button" onClick={() => router.delete(`/admin/courses/${courseId}/chapters/${chapter.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Hapus Bab</button>
                </div>
            </div>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {chapter.items.map((item) => (
                    <ChapterItemEditorRow key={item.id} courseId={courseId} chapterId={chapter.id} item={item} allSteps={allSteps} />
                ))}
            </div>
            <form onSubmit={submit} className="space-y-3 border-t border-[#EAECEF] pt-4">
                <div className="grid gap-3 sm:grid-cols-3">
                    <FormInput type="text" placeholder="Judul step pembelajaran" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required className="sm:col-span-2" />
                    <FormSelect value={form.data.type} onChange={(e) => form.setData('type', e.target.value as StepType)}>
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
                    <MarkdownPreviewEditor
                        rows={5}
                        placeholder="Isi materi / instruksi Markdown, LaTeX, Tabel, atau ```mermaid ..."
                        value={form.data.content_md}
                        onChange={(val) => form.setData('content_md', val)}
                    />
                )}
                {form.data.type !== 'reading' && (
                    <div className="grid gap-3 sm:grid-cols-5">
                        <FormInput type="number" min={0} max={100} placeholder="Min. Skor (0-100)" value={form.data.passing_score} onChange={(e) => form.setData('passing_score', e.target.value)} className="text-xs" />
                        {(form.data.type === 'quiz' || form.data.type === 'examination') && (
                            <>
                                <FormInput type="number" min={0} placeholder="Min. Benar" value={form.data.min_correct} onChange={(e) => form.setData('min_correct', e.target.value)} className="text-xs" />
                                <FormInput type="number" min={1} placeholder="Maks. Ulangi" value={form.data.max_attempts} onChange={(e) => form.setData('max_attempts', e.target.value)} className="text-xs" />
                                <FormInput type="number" min={1} placeholder="Durasi (menit)" value={form.data.time_limit_minutes} onChange={(e) => form.setData('time_limit_minutes', e.target.value)} className="text-xs" />
                                <div className="flex items-center">
                                    <FormCheckbox label="Boleh mengulang" checked={form.data.allow_retake} onChange={(v) => form.setData('allow_retake', v)} />
                                </div>
                            </>
                        )}
                    </div>
                )}
                <Button type="submit" variant="obsidian" size="sm">+ Tambah ke Bab</Button>
            </form>
        </SurfaceCard>
    );
}

import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormTextarea } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';

export interface AdminQuestionOption {
    id: number;
    label: string;
    is_correct: boolean;
}

export interface AdminQuestion {
    id: number;
    question_md: string;
    explanation_md: string | null;
    points: number;
    options: AdminQuestionOption[];
}

interface DraftOption {
    [key: string]: string | boolean;
    label: string;
    is_correct: boolean;
}

function QuestionRow({
    courseId,
    itemId,
    index,
    question,
}: {
    courseId: number;
    itemId: number;
    index: number;
    question: AdminQuestion;
}) {
    return (
        <div className="space-y-2 rounded-xl border border-[#EAECEF] bg-white p-3.5 text-xs">
            <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-[#141416]">
                    <span className="mr-2 font-mono text-[#5E626A]">#{index + 1}</span>
                    <span>{question.question_md}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Pill tone="chip">{question.points} poin</Pill>
                    <button
                        type="button"
                        onClick={() => router.delete(`/admin/courses/${courseId}/items/${itemId}/questions/${question.id}`, { preserveScroll: true })}
                        className="font-medium text-[#C82333] hover:underline"
                    >
                        Hapus
                    </button>
                </div>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
                {question.options.map((opt) => (
                    <div
                        key={opt.id}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${opt.is_correct ? 'border-[#BFE8C7] bg-[#E9F8ED] text-[#0A7A22]' : 'border-[#EAECEF] bg-[#F6F7F9] text-[#4C4C4C]'}`}
                    >
                        {opt.is_correct && <Icon name="check-circle" className="h-3.5 w-3.5 shrink-0" />}
                        <span className="truncate">{opt.label}</span>
                    </div>
                ))}
            </div>
            {question.explanation_md && (
                <div className="text-[11px] text-[#5E626A]">Pembahasan: {question.explanation_md}</div>
            )}
        </div>
    );
}

export default function ItemQuestionBuilder({
    courseId,
    itemId,
    questions,
}: {
    courseId: number;
    itemId: number;
    questions: readonly AdminQuestion[];
}) {
    const [questionMd, setQuestionMd] = useState('');
    const [explanationMd, setExplanationMd] = useState('');
    const [points, setPoints] = useState('1');
    const [options, setOptions] = useState<DraftOption[]>([
        { label: '', is_correct: true },
        { label: '', is_correct: false },
    ]);
    const [busy, setBusy] = useState(false);

    const setCorrectIndex = (idx: number) => {
        setOptions((prev) => prev.map((opt, i) => ({ ...opt, is_correct: i === idx })));
    };

    const updateLabel = (idx: number, label: string) => {
        setOptions((prev) => prev.map((opt, i) => (i === idx ? { ...opt, label } : opt)));
    };

    const submitQuestion = (e: FormEvent) => {
        e.preventDefault();
        setBusy(true);
        router.post(
            `/admin/courses/${courseId}/items/${itemId}/questions`,
            {
                question_md: questionMd,
                explanation_md: explanationMd || null,
                points: Number(points) || 1,
                options,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setQuestionMd('');
                    setExplanationMd('');
                    setPoints('1');
                    setOptions([{ label: '', is_correct: true }, { label: '', is_correct: false }]);
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <div className="space-y-3">
            <div className="text-xs font-semibold text-[#141416]">Bank Pertanyaan ({questions.length})</div>
            {questions.map((q, idx) => (
                <QuestionRow key={q.id} courseId={courseId} itemId={itemId} index={idx} question={q} />
            ))}
            <form onSubmit={submitQuestion} className="space-y-2.5 rounded-xl border border-[#EAECEF] bg-white p-3.5">
                <FormTextarea
                    rows={2}
                    placeholder="Tulis pertanyaan (mendukung Markdown & LaTeX)..."
                    value={questionMd}
                    onChange={(e) => setQuestionMd(e.target.value)}
                    required
                    className="text-xs"
                />
                <div className="space-y-1.5">
                    {options.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                            <input
                                type="radio"
                                name={`correct-opt-${itemId}`}
                                checked={opt.is_correct}
                                onChange={() => setCorrectIndex(idx)}
                                aria-label={`Tandai opsi ${idx + 1} benar`}
                                className="h-4 w-4 accent-[#0FAA28]"
                            />
                            <FormInput
                                type="text"
                                placeholder={`Opsi ${idx + 1}`}
                                value={opt.label}
                                onChange={(e) => updateLabel(idx, e.target.value)}
                                required
                                className="h-9 text-xs"
                            />
                            {options.length > 2 && (
                                <button
                                    type="button"
                                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                                    className="text-xs font-medium text-[#C82333] hover:underline"
                                >
                                    Hapus
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                <div className="grid gap-2 sm:grid-cols-4">
                    <FormInput
                        type="text"
                        placeholder="Pembahasan (opsional)"
                        value={explanationMd}
                        onChange={(e) => setExplanationMd(e.target.value)}
                        className="h-9 text-xs sm:col-span-3"
                    />
                    <FormInput
                        type="number"
                        min={1}
                        placeholder="Poin"
                        value={points}
                        onChange={(e) => setPoints(e.target.value)}
                        className="h-9 text-xs"
                    />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setOptions((prev) => [...prev, { label: '', is_correct: false }])}
                    >
                        + Tambah Opsi
                    </Button>
                    <Button type="submit" variant="obsidian" size="sm" disabled={busy}>
                        {busy ? 'Menyimpan...' : '+ Tambah Pertanyaan'}
                    </Button>
                </div>
            </form>
        </div>
    );
}

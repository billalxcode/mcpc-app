import { router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import type { SharedPageProps } from '@/types';
import type { AssessmentAttemptRow, AssessmentQuestionRow, ChapterItemRow } from '@/types/course';

function formatCountdown(seconds: number): string {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calcRemainingSeconds(startedAt: string, limitMinutes: number): number {
    const endMs = new Date(startedAt).getTime() + limitMinutes * 60_000;
    return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
}

function RequirementPills({ item }: { item: ChapterItemRow }) {
    const typeLabel = item.normalized_type === 'examination' ? 'Ujian' : 'Kuis';

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Pill tone={item.normalized_type === 'examination' ? 'magenta' : 'cobalt'}>{typeLabel}</Pill>
            {item.passing_score != null && <Pill tone="chip">Min. Skor {item.passing_score}</Pill>}
            {item.min_correct != null && <Pill tone="chip">Min. {item.min_correct} Benar</Pill>}
            {item.time_limit_minutes != null && <Pill tone="chip">{item.time_limit_minutes} Menit</Pill>}
            <Pill tone="chip">
                {item.allow_retake === false ? '1x Kesempatan' : item.max_attempts ? `Maks. ${item.max_attempts}x` : 'Boleh Mengulang'}
            </Pill>
        </div>
    );
}

function ExamCountdownBar({
    startedAt,
    limitMinutes,
    onExpire,
}: {
    startedAt: string;
    limitMinutes: number;
    onExpire: () => void;
}) {
    const [remaining, setRemaining] = useState(() => calcRemainingSeconds(startedAt, limitMinutes));
    const expiredRef = useRef(false);

    useEffect(() => {
        expiredRef.current = false;
        const tick = () => {
            const left = calcRemainingSeconds(startedAt, limitMinutes);
            setRemaining(left);
            if (left <= 0 && !expiredRef.current) {
                expiredRef.current = true;
                onExpire();
            }
        };
        tick();
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, [startedAt, limitMinutes, onExpire]);

    const urgent = remaining <= 60;

    return (
        <div className={`mt-4 flex items-center justify-between rounded-2xl border px-4 py-3 text-xs font-medium ${urgent ? 'border-[#F5C2C7] bg-[#FEE2E2] text-[#C82333]' : 'border-[#EAECEF] bg-[#F6F7F9] text-[#141416]'}`}>
            <span>Sisa Waktu Pengerjaan</span>
            <span className="font-mono text-sm font-semibold tabular-kpi">{formatCountdown(remaining)}</span>
        </div>
    );
}

function AttemptResultBanner({
    attempt,
    canAttempt,
    onRetake,
}: {
    attempt: AssessmentAttemptRow;
    canAttempt: boolean;
    onRetake: () => void;
}) {
    const boxTone = attempt.is_passed
        ? 'border-[#BFE8C7] bg-[#E9F8ED] text-[#0A7A22]'
        : 'border-[#F5C2C7] bg-[#FEE2E2] text-[#C82333]';

    return (
        <div className={`mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${boxTone}`}>
            <div className="space-y-1">
                <div className="text-sm font-semibold">
                    {attempt.is_passed ? 'Lulus Evaluasi' : 'Belum Memenuhi Syarat Lulus'} (Percobaan #{attempt.attempt_number})
                </div>
                <div className="font-mono text-xs tabular-kpi">
                    Skor: {attempt.score}/100, Benar: {attempt.correct_count}, Salah: {attempt.wrong_count} dari {attempt.total_questions} soal
                </div>
            </div>
            {canAttempt && (
                <Button variant="outline" size="sm" onClick={onRetake}>
                    Ulangi
                </Button>
            )}
        </div>
    );
}

function QuestionCard({
    index,
    question,
    selectedId,
    reviewMode,
    attemptAnswer,
    onSelect,
}: {
    index: number;
    question: AssessmentQuestionRow;
    selectedId: number | null;
    reviewMode: boolean;
    attemptAnswer?: { selected_option_id: number | null; is_correct: boolean };
    onSelect: (optionId: number) => void;
}) {
    return (
        <div className="space-y-3 rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-[#5E626A]">Pertanyaan {index + 1}</span>
                <Pill tone="chip">{question.points} poin</Pill>
            </div>
            <MarkdownRenderer content={question.question_md} />
            <div className="space-y-2 pt-1">
                {question.options.map((opt) => {
                    const picked = reviewMode ? attemptAnswer?.selected_option_id === opt.id : selectedId === opt.id;
                    const optTone = reviewMode && opt.is_correct
                        ? 'border-[#0FAA28] bg-[#E9F8ED] text-[#0A7A22]'
                        : reviewMode && picked && !opt.is_correct
                            ? 'border-[#DC1F72] bg-[#FEE2E2] text-[#C82333]'
                            : picked
                                ? 'border-[#141416] bg-white text-[#141416]'
                                : 'border-[#EAECEF] bg-white text-[#4C4C4C] hover:border-[#D1D5DB]';

                    return (
                        <label key={opt.id} className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${optTone}`}>
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                checked={picked}
                                disabled={reviewMode}
                                onChange={() => onSelect(opt.id)}
                                className="h-4 w-4 accent-[#141416]"
                            />
                            <span className="flex-1">{opt.label}</span>
                            {reviewMode && opt.is_correct && <Icon name="check-circle" className="h-4 w-4 shrink-0 text-[#0A7A22]" />}
                        </label>
                    );
                })}
            </div>
            {reviewMode && question.explanation_md && (
                <div className="rounded-xl border border-[#EAECEF] bg-white p-3 text-xs text-[#4C4C4C]">
                    <div className="mb-1 font-semibold text-[#141416]">Pembahasan</div>
                    <MarkdownRenderer content={question.explanation_md} />
                </div>
            )}
        </div>
    );
}

export default function AssessmentWorkspace({
    courseSlug,
    item,
    chapterNumber,
    chapterTitle,
}: {
    courseSlug: string;
    item: ChapterItemRow;
    chapterNumber: number;
    chapterTitle: string;
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const questions = item.questions ?? [];
    const latest = item.latest_attempt ?? null;
    const [retaking, setRetaking] = useState(false);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitting, setSubmitting] = useState(false);

    const reviewMode = latest !== null && !retaking;
    const needsTimerStart = Boolean(item.time_limit_minutes) && !reviewMode && !item.started_at;

    const submitAnswers = () => {
        if (submitting) {
            return;
        }
        setSubmitting(true);
        router.post(`/courses/${courseSlug}/items/${item.id}/attempt`, { answers }, {
            preserveScroll: true,
            onSuccess: () => setRetaking(false),
            onFinish: () => setSubmitting(false),
        });
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        submitAnswers();
    };

    const handleStart = () => {
        router.post(`/courses/${courseSlug}/items/${item.id}/start`, {}, { preserveScroll: true });
    };

    return (
        <div className="min-w-0">
            <div className="space-y-3 border-b border-[#EAECEF] pb-5">
                <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="chip">Bab {chapterNumber}: {chapterTitle}</Pill>
                    <RequirementPills item={item} />
                </div>
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{item.title}</h2>
                {item.content_md && <MarkdownRenderer content={item.content_md} />}
            </div>

            {!auth.user && (
                <div className="mt-5 rounded-2xl bg-[#F6F7F9] p-5 text-sm text-[#4C4C4C]">
                    <p>Masuk terlebih dahulu untuk mengerjakan {item.normalized_type === 'examination' ? 'ujian' : 'kuis'} dan mencatat skor Anda.</p>
                    <div className="mt-3"><Button variant="obsidian" size="sm" href="/login">Masuk Akun</Button></div>
                </div>
            )}

            {auth.user && latest && (
                <AttemptResultBanner
                    attempt={latest}
                    canAttempt={Boolean(item.can_attempt)}
                    onRetake={() => {
                        setAnswers({});
                        setRetaking(true);
                    }}
                />
            )}

            {auth.user && !reviewMode && item.time_limit_minutes && item.started_at && (
                <ExamCountdownBar startedAt={item.started_at} limitMinutes={item.time_limit_minutes} onExpire={submitAnswers} />
            )}

            {auth.user && questions.length === 0 ? (
                <div className="mt-5 rounded-2xl bg-[#F6F7F9] p-6 text-center text-xs text-[#5E626A]">
                    Belum ada soal pada evaluasi ini.
                </div>
            ) : auth.user && needsTimerStart ? (
                <div className="mt-6 rounded-2xl bg-[#F6F7F9] p-6 text-center">
                    <p className="text-sm text-[#4C4C4C]">Evaluasi ini memiliki batas waktu {item.time_limit_minutes} menit setelah dimulai.</p>
                    <div className="mt-4">
                        <Button variant="obsidian" onClick={handleStart}>
                            Mulai Ujian ({item.time_limit_minutes} Menit)
                        </Button>
                    </div>
                </div>
            ) : auth.user ? (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {questions.map((q, idx) => (
                        <QuestionCard
                            key={q.id}
                            index={idx}
                            question={q}
                            selectedId={answers[q.id] ?? null}
                            reviewMode={reviewMode}
                            attemptAnswer={latest?.answers?.[q.id]}
                            onSelect={(optId) => setAnswers((prev) => ({ ...prev, [q.id]: optId }))}
                        />
                    ))}
                    {!reviewMode && (
                        <div className="flex items-center justify-between pt-2">
                            <span className="text-xs text-[#5E626A] tabular-kpi">
                                {Object.keys(answers).length}/{questions.length} terjawab
                            </span>
                            <Button type="submit" variant="obsidian" disabled={submitting}>
                                {submitting ? 'Menilai...' : 'Kirim Jawaban'}
                            </Button>
                        </div>
                    )}
                </form>
            ) : null}
        </div>
    );
}

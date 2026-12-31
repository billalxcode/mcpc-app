import MarkdownRenderer from '@/Components/MarkdownRenderer';
import AssessmentWorkspace from '@/Components/courses/AssessmentWorkspace';
import ReadingPlaygroundPanel from '@/Components/courses/ReadingPlaygroundPanel';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import HatchedTrack from '@/Components/atoms/HatchedTrack';
import Icon from '@/Components/atoms/Icon';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import { formatStepTitle, normalizeStepType, stripLeadingMarkdownHeading, type CourseStep } from '@/hooks/useCourseLearningState';
import type { CourseProblemMeta } from '@/types/course';
import { formatMb } from '@/utils/format';

const DIFFICULTY_TONES: Record<CourseProblemMeta['difficulty'], PillTone> = {
    easy: 'emerald',
    medium: 'cobalt',
    hard: 'magenta',
};

function analyzeLessonContent(markdown: string): { minutes: number; codeBlocks: number; hasMath: boolean } {
    const words = markdown.trim().split(/\s+/).filter(Boolean).length;
    const codeBlocks = (markdown.match(/```/g)?.length ?? 0) >> 1;
    return { minutes: Math.max(1, Math.ceil(words / 160)), codeBlocks, hasMath: markdown.includes('$') };
}

function StepNavigationFooter({
    prevStep,
    nextStep,
    onSelectStep,
}: {
    prevStep: CourseStep | null;
    nextStep: CourseStep | null;
    onSelectStep: (itemId: number) => void;
}) {
    return (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECEF] pt-5">
            {prevStep ? (
                <Button variant="outline" size="sm" onClick={() => onSelectStep(prevStep.item.id)} className="max-w-full">
                    <Icon name="arrow-left" className="h-3.5 w-3.5 shrink-0" />
                    <span className="max-w-[190px] truncate sm:max-w-[220px]">{formatStepTitle(prevStep.item.title || prevStep.item.problem_title || '')}</span>
                </Button>
            ) : <span />}
            {nextStep && (
                <Button variant="obsidian" size="sm" onClick={() => onSelectStep(nextStep.item.id)} className="max-w-full">
                    <span className="max-w-[200px] truncate sm:max-w-[240px]">Berikutnya: {formatStepTitle(nextStep.item.title || nextStep.item.problem_title || '')}</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5 shrink-0" />
                </Button>
            )}
        </div>
    );
}

function LockedStepNotice({ step, firstIncompleteId, onSelectStep }: { step: CourseStep; firstIncompleteId: number | null; onSelectStep: (id: number) => void }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F6F7F9] px-6 py-12 text-center">
            <GlowIconBadge icon="eye-off" tone="magenta" />
            <h2 className="mt-4 text-lg font-medium text-[#141416]">{step.item.title} Terkunci</h2>
            <p className="mt-2 max-w-md text-sm text-[#5E626A]">{step.item.lock_reason ?? 'Selesaikan step prasyarat terlebih dahulu untuk membuka bagian ini.'}</p>
            {firstIncompleteId && firstIncompleteId !== step.item.id && (
                <div className="mt-5">
                    <Button variant="obsidian" size="sm" onClick={() => onSelectStep(firstIncompleteId)}>
                        Buka Step Prasyarat
                    </Button>
                </div>
            )}
        </div>
    );
}

function ExerciseSpecStrip({ problem }: { problem: CourseProblemMeta }) {
    const acRate = problem.submissions_count > 0 ? Math.round((problem.accepted_count / problem.submissions_count) * 100) : 0;

    return (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="text-[11px] font-medium text-[#5E626A]">Kesulitan &amp; Mode</div>
                <div className="mt-2 flex items-center gap-2">
                    <Pill tone={DIFFICULTY_TONES[problem.difficulty]} className="capitalize">{problem.difficulty}</Pill>
                    <span className="font-mono text-xs font-semibold uppercase text-[#4C4C4C]">{problem.scoring_type}</span>
                </div>
            </div>
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="text-[11px] font-medium text-[#5E626A]">Batas Eksekusi</div>
                <div className="mt-2 font-mono text-sm font-semibold text-[#141416] tabular-kpi">
                    {problem.time_limit_ms} ms, {formatMb(problem.memory_limit_kb)}
                </div>
            </div>
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#5E626A]">
                    <span>Rasio Accepted</span>
                    <span className="font-mono text-[#141416] tabular-kpi">{problem.accepted_count}/{problem.submissions_count}</span>
                </div>
                <div className="mt-2.5"><HatchedTrack percent={acRate} tone="emerald" /></div>
            </div>
        </div>
    );
}

function LessonView({ courseSlug, step, isRead, onToggleRead }: { courseSlug: string; step: CourseStep; isRead: boolean; onToggleRead: () => void }) {
    const content = step.item.content_md ?? '';
    const bodyContent = stripLeadingMarkdownHeading(content);
    const metrics = analyzeLessonContent(bodyContent);

    return (
        <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
                <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <Pill tone="chip">{metrics.minutes} mnt baca</Pill>
                        {metrics.codeBlocks > 0 && <Pill tone="chip">{metrics.codeBlocks} contoh kode</Pill>}
                        {metrics.hasMath && <Pill tone="chip">Notasi Matematika</Pill>}
                    </div>
                    <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{formatStepTitle(step.item.title)}</h2>
                </div>
                <Button variant={isRead ? 'outline' : 'obsidian'} size="sm" onClick={onToggleRead} className="shrink-0">
                    <Icon name="check-circle" className={`h-3.5 w-3.5 ${isRead ? 'text-[#0A7A22]' : ''}`} />
                    <span>{isRead ? 'Selesai Dibaca' : 'Tandai Selesai'}</span>
                </Button>
            </div>
            <div className="mt-6"><MarkdownRenderer content={bodyContent} /></div>
            <ReadingPlaygroundPanel courseSlug={courseSlug} markdown={bodyContent} />
        </div>
    );
}

function ExerciseView({ step }: { step: CourseStep }) {
    const problem = step.item.problem;

    return (
        <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
                <div className="flex min-w-0 items-start gap-3.5">
                    <GlowIconBadge icon="code" tone={step.item.solved ? 'emerald' : 'cobalt'} />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <Pill tone="chip">Practice Lab</Pill>
                            <Pill tone={step.item.solved ? 'emerald' : 'neutral'}>{step.item.solved ? 'Solved' : 'Belum Selesai'}</Pill>
                            {step.item.passing_score != null && <Pill tone="chip">Min. Skor {step.item.passing_score}</Pill>}
                        </div>
                        <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[#141416]">{formatStepTitle(step.item.title || step.item.problem_title || '')}</h2>
                    </div>
                </div>
                {step.item.problem_slug && (
                    <Button variant="obsidian" size="sm" href={`/problems/${step.item.problem_slug}`} className="shrink-0">
                        <span>Buka Editor &amp; Submit</span>
                        <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </Button>
                )}
            </div>
            {problem && <ExerciseSpecStrip problem={problem} />}
            {problem?.statement_md ? (
                <div className="mt-6"><MarkdownRenderer content={problem.statement_md} /></div>
            ) : (
                <p className="mt-6 text-sm text-[#5E626A]">Buka halaman soal untuk melihat deskripsi lengkap dan mengirimkan solusi kode.</p>
            )}
        </div>
    );
}

export default function CourseWorkspacePane({
    courseSlug,
    step,
    prevStep,
    nextStep,
    firstIncompleteId,
    isRead,
    onToggleRead,
    onSelectStep,
}: {
    courseSlug: string;
    step: CourseStep;
    prevStep: CourseStep | null;
    nextStep: CourseStep | null;
    firstIncompleteId: number | null;
    isRead: boolean;
    onToggleRead: () => void;
    onSelectStep: (itemId: number) => void;
}) {
    const kind = normalizeStepType(step.item);
    const done = Boolean(step.item.solved) || isRead;

    return (
        <SurfaceCard className="min-w-0 lg:col-span-8 sm:p-8">
            {step.item.locked ? (
                <LockedStepNotice step={step} firstIncompleteId={firstIncompleteId} onSelectStep={onSelectStep} />
            ) : kind === 'reading' ? (
                <LessonView courseSlug={courseSlug} step={step} isRead={done} onToggleRead={onToggleRead} />
            ) : kind === 'quiz' || kind === 'examination' ? (
                <AssessmentWorkspace courseSlug={courseSlug} item={step.item} chapterNumber={step.chapterNumber} chapterTitle={step.chapterTitle} />
            ) : (
                <ExerciseView step={step} />
            )}
            <StepNavigationFooter prevStep={prevStep} nextStep={nextStep} onSelectStep={onSelectStep} />
        </SurfaceCard>
    );
}

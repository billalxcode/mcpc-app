import MarkdownRenderer from '@/Components/MarkdownRenderer';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import HatchedTrack from '@/Components/atoms/HatchedTrack';
import Icon from '@/Components/atoms/Icon';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import type { CourseStep } from '@/hooks/useCourseLearningState';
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
    const hasMath = markdown.includes('$');
    return { minutes: Math.max(1, Math.ceil(words / 160)), codeBlocks, hasMath };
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
                    <span className="max-w-[190px] truncate sm:max-w-[220px]">{prevStep.item.title || prevStep.item.problem_title}</span>
                </Button>
            ) : <span />}
            {nextStep && (
                <Button variant="obsidian" size="sm" onClick={() => onSelectStep(nextStep.item.id)} className="max-w-full">
                    <span className="max-w-[200px] truncate sm:max-w-[240px]">Berikutnya: {nextStep.item.title || nextStep.item.problem_title}</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5 shrink-0" />
                </Button>
            )}
        </div>
    );
}

function ExerciseSpecStrip({ problem }: { problem: CourseProblemMeta }) {
    const acRate = problem.submissions_count > 0
        ? Math.round((problem.accepted_count / problem.submissions_count) * 100)
        : 0;

    return (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="text-[11px] font-medium text-[#767A82]">Kesulitan &amp; Mode</div>
                <div className="mt-2 flex items-center gap-2">
                    <Pill tone={DIFFICULTY_TONES[problem.difficulty]} className="capitalize">{problem.difficulty}</Pill>
                    <span className="font-mono text-xs font-semibold uppercase text-[#4C4C4C]">{problem.scoring_type}</span>
                </div>
            </div>
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="text-[11px] font-medium text-[#767A82]">Batas Eksekusi</div>
                <div className="mt-2 font-mono text-sm font-semibold text-[#141416] tabular-kpi">
                    {problem.time_limit_ms} ms, {formatMb(problem.memory_limit_kb)}
                </div>
            </div>
            <div className="rounded-2xl bg-[#F6F7F9] p-3.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#767A82]">
                    <span>Rasio Accepted</span>
                    <span className="font-mono text-[#141416] tabular-kpi">{problem.accepted_count}/{problem.submissions_count}</span>
                </div>
                <div className="mt-2.5">
                    <HatchedTrack percent={acRate} tone="emerald" />
                </div>
            </div>
        </div>
    );
}

function LessonView({
    step,
    isRead,
    onToggleRead,
}: {
    step: CourseStep;
    isRead: boolean;
    onToggleRead: () => void;
}) {
    const content = step.item.content_md ?? '';
    const metrics = analyzeLessonContent(content);

    return (
        <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
                <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <Pill tone="cobalt">Bab {step.chapterNumber}: {step.chapterTitle}</Pill>
                        <Pill tone="chip">{metrics.minutes} mnt baca</Pill>
                        {metrics.codeBlocks > 0 && <Pill tone="chip">{metrics.codeBlocks} contoh kode</Pill>}
                        {metrics.hasMath && <Pill tone="chip">Notasi Matematika</Pill>}
                    </div>
                    <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{step.item.title}</h2>
                </div>
                <Button variant={isRead ? 'outline' : 'obsidian'} size="sm" onClick={onToggleRead} className="shrink-0">
                    <Icon name="check-circle" className={`h-3.5 w-3.5 ${isRead ? 'text-[#0A7A22]' : ''}`} />
                    <span>{isRead ? 'Selesai Dibaca' : 'Tandai Selesai'}</span>
                </Button>
            </div>
            <div className="mt-6">
                <MarkdownRenderer content={content} />
            </div>
        </div>
    );
}

function ExerciseView({ step }: { step: CourseStep }) {
    const problem = step.item.problem;
    const slug = step.item.problem_slug ?? problem?.slug ?? '';
    const title = step.item.title || problem?.title || step.item.problem_title || 'Latihan Pemrograman';

    return (
        <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
                <div className="flex min-w-0 items-start gap-3.5">
                    <GlowIconBadge icon="code" tone={step.item.solved ? 'emerald' : 'cobalt'} />
                    <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Pill tone="cobalt">Bab {step.chapterNumber}: {step.chapterTitle}</Pill>
                            <Pill tone={step.item.solved ? 'emerald' : 'neutral'}>
                                {step.item.solved ? 'Solved (AC)' : 'Latihan Pemrograman'}
                            </Pill>
                        </div>
                        <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">{title}</h2>
                    </div>
                </div>
                <Button variant="obsidian" size="sm" href={`/problems/${slug}`} className="shrink-0">
                    <span>Buka Editor &amp; Submit</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                </Button>
            </div>

            {problem && <ExerciseSpecStrip problem={problem} />}

            {problem?.statement_md && (
                <div className="mt-6 rounded-2xl border border-[#EAECEF] bg-[#FFFFFF] p-5">
                    <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#767A82]">Pratinjau Soal</div>
                    <MarkdownRenderer content={problem.statement_md} />
                </div>
            )}
        </div>
    );
}

export default function CourseWorkspacePane({
    step,
    prevStep,
    nextStep,
    isRead,
    onToggleRead,
    onSelectStep,
}: {
    step: CourseStep;
    prevStep: CourseStep | null;
    nextStep: CourseStep | null;
    isRead: boolean;
    onToggleRead: () => void;
    onSelectStep: (itemId: number) => void;
}) {
    return (
        <SurfaceCard className="min-w-0 lg:col-span-8 sm:p-7">
            {step.item.type === 'lesson' ? (
                <LessonView step={step} isRead={isRead} onToggleRead={onToggleRead} />
            ) : (
                <ExerciseView step={step} />
            )}
            <StepNavigationFooter prevStep={prevStep} nextStep={nextStep} onSelectStep={onSelectStep} />
        </SurfaceCard>
    );
}

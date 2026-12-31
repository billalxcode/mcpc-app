import Button from '@/Components/atoms/Button';
import Icon, { type IconName } from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import { isItemDone, normalizeStepType, type CourseLearningStats, type CourseStep, type SyllabusFilter } from '@/hooks/useCourseLearningState';
import type { NormalizedStepType } from '@/types/course';

const FILTER_OPTIONS: readonly SegmentOption<SyllabusFilter>[] = [
    { value: 'all', label: 'Semua', ariaLabel: 'Semua item' },
    { value: 'reading', label: 'Materi', ariaLabel: 'Hanya materi bacaan' },
    { value: 'practice_lab', label: 'Lab', ariaLabel: 'Hanya latihan kode' },
    { value: 'quiz', label: 'Kuis', ariaLabel: 'Hanya kuis' },
    { value: 'examination', label: 'Ujian', ariaLabel: 'Hanya ujian' },
];

const TYPE_META: Record<NormalizedStepType, { label: string; icon: IconName }> = {
    reading: { label: 'Reading', icon: 'book' },
    practice_lab: { label: 'Lab', icon: 'code' },
    quiz: { label: 'Quiz', icon: 'clipboard-task' },
    examination: { label: 'Ujian', icon: 'trophy' },
};

function StepBadge({ stepNumber, active, done, locked }: { stepNumber: number; active: boolean; done: boolean; locked: boolean }) {
    if (locked && !active) {
        return (
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEEFF1] text-[#5E626A] font-mono text-[10px]">
                <Icon name="eye-off" className="h-3 w-3" />
            </span>
        );
    }
    if (done && !active) {
        return (
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#0A7A22]">
                <Icon name="check-circle" className="h-3.5 w-3.5" />
            </span>
        );
    }
    return (
        <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-kpi ${active ? 'bg-white/20 text-white' : 'bg-[#F2F2F2] text-[#4C4C4C]'}`}>
            {String(stepNumber).padStart(2, '0')}
        </span>
    );
}

function StepTimelineRow({
    step,
    active,
    done,
    onSelect,
}: {
    step: CourseStep;
    active: boolean;
    done: boolean;
    onSelect: () => void;
}) {
    const kind = normalizeStepType(step.item);
    const meta = TYPE_META[kind];
    const locked = Boolean(step.item.locked);
    const failed = step.item.status === 'failed';
    const rowStyle = active
        ? 'bg-[#141416] text-white'
        : locked
            ? 'text-[#767A82] hover:bg-[#F6F7F9]'
            : 'text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]';

    return (
        <button type="button" onClick={onSelect} className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${rowStyle}`}>
            <div className="flex min-w-0 items-center gap-2.5">
                <StepBadge stepNumber={step.stepNumber} active={active} done={done} locked={locked} />
                <div className="min-w-0">
                    <div className={`truncate text-[13px] font-medium ${active ? 'text-white' : locked ? 'text-[#5E626A]' : 'text-[#141416]'}`}>
                        {step.item.title || step.item.problem_title}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[11px] ${active ? 'text-white/75' : 'text-[#5E626A]'}`}>
                        <Icon name={meta.icon} className="h-3 w-3" />
                        <span>{locked ? `${meta.label} (Terkunci)` : meta.label}</span>
                    </div>
                </div>
            </div>
            {!active && !locked && (step.item.best_score ?? 0) > 0 && kind !== 'reading' && (
                <Pill tone={done ? 'emerald' : failed ? 'magenta' : 'chip'} className="shrink-0 !px-2 !py-0.5 !text-[10px] tabular-kpi">
                    {step.item.best_score}
                </Pill>
            )}
        </button>
    );
}

export default function CourseCurriculumSidebar({
    steps,
    activeStepId,
    activeStepNumber,
    readSet,
    filter,
    stats,
    onFilterChange,
    onSelectStep,
}: {
    steps: CourseStep[];
    activeStepId: number | null;
    activeStepNumber: number;
    readSet: ReadonlySet<number>;
    filter: SyllabusFilter;
    stats: CourseLearningStats;
    onFilterChange: (filter: SyllabusFilter) => void;
    onSelectStep: (itemId: number) => void;
}) {
    const visibleSteps = filter === 'all' ? steps : steps.filter((s) => normalizeStepType(s.item) === filter);
    const chapterNumbers = Array.from(new Set(visibleSteps.map((s) => s.chapterNumber)));
    const lessonPct = stats.lessonsTotal > 0 ? Math.round((stats.lessonsDone / stats.lessonsTotal) * 100) : 0;
    const problemPct = stats.problemsTotal > 0 ? Math.round((stats.problemsDone / stats.problemsTotal) * 100) : 0;

    return (
        <aside className="min-w-0 space-y-5 lg:col-span-4 lg:sticky lg:top-[88px]">
            <SurfaceCard className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[16px] font-medium text-[#141416]">Alur Belajar</h2>
                    <Pill tone="chip" className="font-mono tabular-kpi">{activeStepNumber}/{steps.length}</Pill>
                </div>

                <SegmentedSwitcher value={filter} options={FILTER_OPTIONS} onChange={onFilterChange} />

                <div className="space-y-4 pt-1">
                    {chapterNumbers.map((chapterNum) => {
                        const chapterSteps = visibleSteps.filter((s) => s.chapterNumber === chapterNum);
                        const chapterTitle = chapterSteps[0]?.chapterTitle ?? '';

                        return (
                            <div key={chapterNum} className="space-y-1.5">
                                <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#5E626A]">
                                    Bab {chapterNum}: {chapterTitle}
                                </div>
                                <div className="space-y-1">
                                    {chapterSteps.map((step) => (
                                        <StepTimelineRow
                                            key={step.item.id}
                                            step={step}
                                            active={step.item.id === activeStepId}
                                            done={isItemDone(step.item, readSet)}
                                            onSelect={() => onSelectStep(step.item.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                    {visibleSteps.length === 0 && (
                        <div className="rounded-2xl bg-[#F6F7F9] px-4 py-6 text-center text-xs text-[#5E626A]">
                            Tidak ada item sesuai filter.
                        </div>
                    )}
                </div>
            </SurfaceCard>

            <SurfaceCard className="space-y-3.5">
                <div className="flex items-center justify-between">
                    <span className="text-[15px] font-medium text-[#141416]">Ringkasan Belajar</span>
                    <Pill tone="chip">{stats.percent}%</Pill>
                </div>
                <StatusProgressRow label="Materi dibaca" valueText={`${stats.lessonsDone}/${stats.lessonsTotal}`} percent={lessonPct} tone="cobalt" />
                <StatusProgressRow label="Latihan diselesaikan" valueText={`${stats.problemsDone}/${stats.problemsTotal}`} percent={problemPct} tone="emerald" />
                <Button variant="outline" size="sm" href="/submissions" className="w-full justify-center">
                    <span>Riwayat Submission Saya</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                </Button>
            </SurfaceCard>
        </aside>
    );
}

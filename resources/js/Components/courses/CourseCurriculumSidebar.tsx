import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import { isItemDone, type CourseLearningStats, type CourseStep, type SyllabusFilter } from '@/hooks/useCourseLearningState';

const DIFFICULTY_TONES: Record<'easy' | 'medium' | 'hard', 'emerald' | 'cobalt' | 'magenta'> = {
    easy: 'emerald',
    medium: 'cobalt',
    hard: 'magenta',
};

const FILTER_OPTIONS: readonly SegmentOption<SyllabusFilter>[] = [
    { value: 'all', label: 'Semua', ariaLabel: 'Semua item pembelajaran' },
    { value: 'lesson', label: 'Materi', ariaLabel: 'Hanya materi bacaan' },
    { value: 'problem', label: 'Latihan', ariaLabel: 'Hanya soal latihan' },
];

function StepBadge({ stepNumber, active, done }: { stepNumber: number; active: boolean; done: boolean }) {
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
    const typeLabel = step.item.type === 'lesson' ? 'Materi' : (step.item.solved ? 'AC' : 'Latihan');
    const rowStyle = active
        ? 'bg-[#141416] text-white'
        : 'text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]';

    return (
        <button
            type="button"
            onClick={onSelect}
            className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${rowStyle}`}
        >
            <div className="flex min-w-0 items-center gap-2.5">
                <StepBadge stepNumber={step.stepNumber} active={active} done={done} />
                <div className="min-w-0">
                    <div className={`truncate text-[13px] font-medium ${active ? 'text-white' : 'text-[#141416]'}`}>
                        {step.item.title || step.item.problem_title}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[11px] ${active ? 'text-white/75' : 'text-[#767A82]'}`}>
                        <Icon name={step.item.type === 'lesson' ? 'book' : 'code'} className="h-3 w-3" />
                        <span>{typeLabel}</span>
                    </div>
                </div>
            </div>
            {step.item.type === 'problem' && step.item.problem?.difficulty && !active && (
                <Pill tone={step.item.solved ? 'emerald' : DIFFICULTY_TONES[step.item.problem.difficulty]} className="shrink-0 !px-2 !py-0.5 !text-[10px] capitalize">
                    {step.item.solved ? 'AC' : step.item.problem.difficulty}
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
    const visibleSteps = filter === 'all' ? steps : steps.filter((s) => s.item.type === filter);
    const chapterNumbers = Array.from(new Set(visibleSteps.map((s) => s.chapterNumber)));
    const lessonPct = stats.lessonsTotal > 0 ? Math.round((stats.lessonsDone / stats.lessonsTotal) * 100) : 0;
    const problemPct = stats.problemsTotal > 0 ? Math.round((stats.problemsDone / stats.problemsTotal) * 100) : 0;

    return (
        <aside className="min-w-0 space-y-5 lg:col-span-4 lg:sticky lg:top-[88px]">
            <SurfaceCard className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[16px] font-medium text-[#141416]">Alur Belajar</h2>
                    <Pill tone="chip" className="font-mono tabular-kpi">
                        {activeStepNumber}/{steps.length}
                    </Pill>
                </div>

                <SegmentedSwitcher value={filter} options={FILTER_OPTIONS} onChange={onFilterChange} />

                <div className="space-y-4 pt-1">
                    {chapterNumbers.map((chapterNum) => {
                        const chapterSteps = visibleSteps.filter((s) => s.chapterNumber === chapterNum);
                        const chapterTitle = chapterSteps[0]?.chapterTitle ?? '';

                        return (
                            <div key={chapterNum} className="space-y-1.5">
                                <div className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[#767A82]">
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
                </div>
            </SurfaceCard>

            <SurfaceCard className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-medium text-[#141416]">Rincian Progres</h3>
                    <Button variant="circle" size="icon" href="/problems" ariaLabel="Buka arsip soal" tooltip="Arsip soal" tooltipAlign="end" className="!h-8 !w-8">
                        <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </Button>
                </div>
                <div className="space-y-3">
                    <StatusProgressRow label="Materi Dibaca" valueText={`${stats.lessonsDone}/${stats.lessonsTotal}`} percent={lessonPct} tone="cobalt" />
                    <StatusProgressRow label="Latihan AC" valueText={`${stats.problemsDone}/${stats.problemsTotal}`} percent={problemPct} tone="emerald" />
                </div>
            </SurfaceCard>
        </aside>
    );
}

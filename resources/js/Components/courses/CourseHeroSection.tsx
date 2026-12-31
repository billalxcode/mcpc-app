import { Link } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import HatchedTrack from '@/Components/atoms/HatchedTrack';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import MiniRatioDonutCard, { type DonutSliceItem } from '@/Components/organisms/dashboard/MiniRatioDonutCard';
import type { ChapterProgress, CourseLearningStats } from '@/hooks/useCourseLearningState';
import type { CourseDetail } from '@/types/course';

function ChapterNodeButton({
    chapter,
    isActive,
    onSelect,
}: {
    chapter: ChapterProgress;
    isActive: boolean;
    onSelect: () => void;
}) {
    const pct = chapter.totalCount > 0 ? Math.round((chapter.completedCount / chapter.totalCount) * 100) : 0;
    const tone = pct === 100 ? 'emerald' : 'cobalt';

    return (
        <button
            type="button"
            onClick={onSelect}
            className={`min-w-0 rounded-2xl p-3.5 text-left transition ${isActive ? 'bg-[#F6F7F9] ring-1 ring-[#141416]' : 'bg-[#F6F7F9] hover:bg-[#EEEFF1]'} ${chapter.locked ? 'opacity-75' : ''}`}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5E626A]">
                    {chapter.locked && <Icon name="eye-off" className="h-3 w-3" />}
                    <span>Bab {chapter.order}</span>
                </span>
                <span className="font-mono text-[11px] font-medium text-[#141416] tabular-kpi">
                    {chapter.locked ? 'Terkunci' : `${chapter.completedCount}/${chapter.totalCount}`}
                </span>
            </div>
            <div className="mt-1 truncate text-[13px] font-medium text-[#141416]">
                {chapter.title}
            </div>
            <div className="mt-2.5">
                <HatchedTrack percent={pct} tone={tone} />
            </div>
        </button>
    );
}

function calcPercent(done: number, total: number): number {
    return total > 0 ? Math.round((done / total) * 100) : 0;
}

function CourseRightStatsColumn({
    stats,
    chapterProgress,
    donutSlices,
}: {
    stats: CourseLearningStats;
    chapterProgress: ChapterProgress[];
    donutSlices: readonly DonutSliceItem[];
}) {
    const completedChapters = chapterProgress.filter((ch) => ch.totalCount > 0 && ch.completedCount === ch.totalCount).length;
    const unlockedChapters = chapterProgress.filter((ch) => !ch.locked).length;

    return (
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-4">
            <MiniRatioDonutCard
                title="Progres Belajar"
                centerValue={`${stats.percent}%`}
                centerLabel={`${stats.completedCount}/${stats.totalCount} selesai`}
                slices={donutSlices}
            />

            <div className="grid grid-cols-2 gap-4">
                <SurfaceCard className="flex flex-col justify-between gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#767A82]">Rata-rata Skor</span>
                        <Icon name="trophy" className="h-4 w-4 text-[#0A7A22]" />
                    </div>
                    <div className="text-2xl font-medium tracking-[-0.02em] text-[#141416] tabular-kpi">
                        {stats.averageScore}%
                    </div>
                    <span className="text-[11px] text-[#767A82]">Nilai kuis &amp; ujian</span>
                </SurfaceCard>

                <SurfaceCard className="flex flex-col justify-between gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#767A82]">Bab Selesai</span>
                        <Icon name="layers" className="h-4 w-4 text-[#1A76FF]" />
                    </div>
                    <div className="text-2xl font-medium tracking-[-0.02em] text-[#141416] tabular-kpi">
                        {completedChapters}/{chapterProgress.length}
                    </div>
                    <span className="text-[11px] text-[#767A82]">{unlockedChapters} bab terbuka</span>
                </SurfaceCard>
            </div>

            <SurfaceCard className="flex flex-col gap-3.5 p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-medium text-[#141416]">Rincian Kategori</h2>
                    <span className="text-xs font-medium text-[#767A82] tabular-kpi">
                        {stats.completedCount}/{stats.totalCount} item
                    </span>
                </div>
                <StatusProgressRow
                    label="Materi"
                    valueText={`${stats.lessonsDone}/${stats.lessonsTotal}`}
                    percent={calcPercent(stats.lessonsDone, stats.lessonsTotal)}
                    tone="cobalt"
                />
                <StatusProgressRow
                    label="Practice Lab"
                    valueText={`${stats.problemsDone}/${stats.problemsTotal}`}
                    percent={calcPercent(stats.problemsDone, stats.problemsTotal)}
                    tone="emerald"
                />
                <StatusProgressRow
                    label="Quiz & Ujian"
                    valueText={`${stats.testsDone}/${stats.testsTotal}`}
                    percent={calcPercent(stats.testsDone, stats.testsTotal)}
                    tone="magenta"
                />
            </SurfaceCard>
        </div>
    );
}

export default function CourseHeroSection({
    course,
    stats,
    chapterProgress,
    activeChapterId,
    nextActionId,
    onSelectStep,
}: {
    course: CourseDetail;
    stats: CourseLearningStats;
    chapterProgress: ChapterProgress[];
    activeChapterId: number | null;
    nextActionId: number | null;
    onSelectStep: (itemId: number) => void;
}) {
    const remaining = Math.max(0, stats.totalCount - stats.completedCount);
    const donutSlices: DonutSliceItem[] = [
        { key: 'done', label: 'Selesai', count: stats.completedCount, tone: 'emerald', hex: '#0FAA28' },
        { key: 'left', label: 'Tersisa', count: remaining, tone: 'cobalt', hex: '#1A76FF' },
    ];
    const ctaLabel = stats.completedCount > 0 && stats.completedCount < stats.totalCount ? 'Lanjutkan Belajar' : 'Mulai Belajar';

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href="/courses" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#4C4C4C] shadow-xs transition hover:text-[#141416]">
                    <Icon name="arrow-left" className="h-3.5 w-3.5" />
                    <span>Kurikulum</span>
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="chip" className="tabular-kpi">{chapterProgress.length} Bab</Pill>
                    <Pill tone="chip" className="tabular-kpi">{stats.lessonsTotal} Materi</Pill>
                    {course.prerequisite && (
                        course.prerequisite.completed ? (
                            <Pill tone="emerald">Prasyarat Terpenuhi</Pill>
                        ) : (
                            <Link href={`/courses/${course.prerequisite.slug}`}>
                                <Pill tone="cobalt" className="hover:opacity-90">
                                    Prasyarat: {course.prerequisite.title}
                                </Pill>
                            </Link>
                        )
                    )}
                    <Pill tone="chip" className="tabular-kpi">{stats.problemsTotal} Latihan</Pill>
                    {course.certificate && <Pill tone="emerald">Lulus Kursus</Pill>}
                </div>
            </div>

            <section aria-label="Ringkasan kursus" className="grid gap-6 lg:grid-cols-12">
                <SurfaceCard className="flex h-full min-w-0 flex-col justify-between gap-5 lg:col-span-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-4">
                            <GlowIconBadge icon="book" tone="cobalt" />
                            <div className="min-w-0">
                                <h1 className="text-[26px] font-normal tracking-[-0.025em] text-[#141416] sm:text-[30px]">
                                    {course.title}
                                </h1>
                                {course.description_md && (
                                    <p className="mt-1.5 max-w-xl text-sm text-[#767A82]">{course.description_md}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {course.certificate && (
                                <Button variant="outline" size="sm" href={`/certificates/${course.certificate.certificate_code}`}>
                                    <Icon name="trophy" className="h-3.5 w-3.5 text-[#0A7A22]" />
                                    <span>Lihat Sertifikat</span>
                                </Button>
                            )}
                            {nextActionId !== null && (
                                <Button variant="obsidian" size="sm" onClick={() => onSelectStep(nextActionId)}>
                                    <span>{ctaLabel}</span>
                                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </div>
                    </div>

                    {chapterProgress.length > 0 && (
                        <div className="space-y-2.5 border-t border-[#EAECEF] pt-4">
                            <div className="text-xs font-medium text-[#767A82]">Peta Bab Pembelajaran</div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {chapterProgress.map((ch) => (
                                    <ChapterNodeButton
                                        key={ch.id}
                                        chapter={ch}
                                        isActive={activeChapterId === ch.id}
                                        onSelect={() => {
                                            const target = ch.firstIncompleteStepId ?? ch.firstStepId;
                                            if (target !== null) {
                                                onSelectStep(target);
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </SurfaceCard>

                <CourseRightStatsColumn
                    stats={stats}
                    chapterProgress={chapterProgress}
                    donutSlices={donutSlices}
                />
            </section>
        </div>
    );
}

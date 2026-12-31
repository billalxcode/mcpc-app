import { Head, Link } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import BentoKpiCard from '@/Components/molecules/BentoKpiCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import AppLayout from '@/Layouts/AppLayout';
import type { CourseArchiveStats, CourseSummary } from '@/types/course';

const MAX_VISIBLE_CHAPTER_PILLS = 3;

function ChapterPreviewPills({ course }: { course: CourseSummary }) {
    const chapters = course.chapters ?? [];
    if (chapters.length === 0) {
        return null;
    }
    const visible = chapters.slice(0, MAX_VISIBLE_CHAPTER_PILLS);
    const hiddenCount = chapters.length - visible.length;

    return (
        <div className="flex flex-wrap gap-1.5">
            {visible.map((ch, idx) => (
                <Link key={ch.id} href={`/courses/${course.slug}`} className="max-w-full">
                    <Pill tone="neutral" className="max-w-[230px] hover:bg-[#E7E8EC]">
                        <span className="truncate">Bab {idx + 1}: {ch.title}</span>
                    </Pill>
                </Link>
            ))}
            {hiddenCount > 0 && (
                <Link href={`/courses/${course.slug}`}>
                    <Pill tone="chip" className="hover:bg-[#E7E8EC]">+{hiddenCount} bab lainnya</Pill>
                </Link>
            )}
        </div>
    );
}

function CourseBentoCard({ course }: { course: CourseSummary }) {
    const problems = course.problems_count ?? 0;
    const solved = course.solved_count ?? 0;
    const percent = problems > 0 ? Math.round((solved / problems) * 100) : 0;

    return (
        <SurfaceCard interactive className="flex flex-col justify-between gap-5">
            <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                        <GlowIconBadge icon="book" tone="cobalt" />
                        <div>
                            <h2 className="text-lg font-medium text-[#141416]">
                                <Link href={`/courses/${course.slug}`} className="hover:text-[#1A76FF]">{course.title}</Link>
                            </h2>
                            <div className="mt-1 flex items-center gap-2 text-xs text-[#767A82] tabular-kpi">
                                <span>{course.chapters_count} Bab</span>
                                <span>{course.lessons_count ?? 0} Materi</span>
                                <span>{problems} Latihan</span>
                            </div>
                        </div>
                    </div>
                    <Button variant="circle" size="icon" href={`/courses/${course.slug}`} ariaLabel={`Buka ${course.title}`} tooltip="Buka kursus" tooltipAlign="end" wrapperClassName="shrink-0" className="!h-9 !w-9">
                        <Icon name="arrow-up-right" className="h-4 w-4" />
                    </Button>
                </div>

                <ChapterPreviewPills course={course} />
            </div>

            <div className="space-y-4">
                {problems > 0 && (
                    <StatusProgressRow label="Progres latihan" valueText={`${solved}/${problems} soal`} percent={percent} tone="emerald" />
                )}
                <Button variant="obsidian" size="sm" href={`/courses/${course.slug}`}>
                    <span>Mulai Belajar</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                </Button>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ courses, stats }: { courses: CourseSummary[]; stats: CourseArchiveStats }) {
    const solvePct = stats.totalProblems > 0 ? Math.round((stats.solvedProblems / stats.totalProblems) * 100) : 0;
    const remaining = Math.max(0, stats.totalProblems - stats.solvedProblems);
    const firstHref = courses[0] ? `/courses/${courses[0].slug}` : '/courses';

    return (
        <AppLayout>
            <Head title="Kurikulum" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kurikulum" />

                <section aria-label="Ringkasan kurikulum" className="grid gap-6 md:grid-cols-3">
                    <BentoKpiCard
                        title="Total Materi"
                        value={stats.totalLessons}
                        icon="book"
                        tone="cobalt"
                        href={firstHref}
                        actionLabel="Buka modul pertama"
                        tooltip="Materi"
                        footerIcon="layers"
                        footerLabel={`${stats.totalChapters} bab aktif`}
                        footerChip={`${stats.totalCourses} Kursus`}
                    />
                    <BentoKpiCard
                        title="Latihan Soal"
                        value={stats.solvedProblems}
                        icon="check-circle"
                        tone="emerald"
                        href="/problems"
                        actionLabel="Buka arsip soal"
                        tooltip="Arsip soal"
                        footerIcon="infinity"
                        footerLabel={`dari ${stats.totalProblems} latihan`}
                        footerChip={`${solvePct}%`}
                    />
                    <BentoKpiCard
                        title="Progres Kurikulum"
                        value={`${solvePct}%`}
                        icon="trophy"
                        tone="magenta"
                        href={firstHref}
                        actionLabel="Lanjutkan belajar"
                        tooltip="Progres"
                        footerIcon="check-circle"
                        footerLabel={`${stats.solvedProblems} dari ${stats.totalProblems} selesai`}
                        footerChip={`${remaining} tersisa`}
                    />
                </section>

                {courses.length === 0 ? (
                    <EmptyStateCard icon="book" title="Belum ada kursus" reason="Modul pembelajaran sedang disiapkan." actionLabel="Buka Soal" actionHref="/problems" />
                ) : (
                    <div className={`grid gap-6 ${courses.length === 1 ? 'md:grid-cols-1' : courses.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
                        {courses.map((course) => <CourseBentoCard key={course.id} course={course} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

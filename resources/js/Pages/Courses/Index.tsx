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

function CourseStatusBadges({ course }: { course: CourseSummary }) {
    if (!course.certificate && !course.prerequisite) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {course.certificate && (
                <Pill tone="emerald" className="tabular-kpi">
                    Lulus ({course.certificate.final_score}/100)
                </Pill>
            )}
            {course.prerequisite && (
                course.prerequisite.completed ? (
                    <Pill tone="emerald">Prasyarat Terpenuhi</Pill>
                ) : (
                    <Link href={`/courses/${course.prerequisite.slug}`} className="max-w-full">
                        <Pill tone="neutral" className="max-w-[260px] hover:bg-[#E7E8EC]">
                            <span className="truncate">Prasyarat: {course.prerequisite.title}</span>
                        </Pill>
                    </Link>
                )
            )}
        </div>
    );
}

function CourseTrackStrip({ courses }: { courses: CourseSummary[] }) {
    if (courses.length === 0) {
        return null;
    }

    return (
        <SurfaceCard className="space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-medium text-[#141416]">Jalur Pembelajaran (Track)</h2>
                <span className="text-xs text-[#767A82]">{courses.length} kursus berurutan</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {courses.map((course, idx) => {
                    const locked = Boolean(course.prerequisite && !course.prerequisite.completed);
                    const done = Boolean(course.certificate);
                    return (
                        <Link
                            key={course.id}
                            href={`/courses/${course.slug}`}
                            className={`flex min-w-0 items-center gap-3 rounded-2xl bg-[#F6F7F9] p-3.5 transition hover:bg-[#EEEFF1] ${locked ? 'opacity-85' : ''}`}
                        >
                            <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${done ? 'bg-[#DCFCE7] text-[#0A7A22]' : locked ? 'bg-[#E5E7EB] text-[#5E626A]' : 'bg-[#141416] text-white'}`}>
                                {done ? <Icon name="trophy" className="h-3.5 w-3.5" /> : String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                                <div className="truncate text-[13px] font-medium text-[#141416]">{course.title}</div>
                                <div className="text-[11px] text-[#5E626A]">
                                    {done ? 'Sertifikat diraih' : locked ? 'Perlu prasyarat' : `${course.chapters_count} Bab terbuka`}
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </SurfaceCard>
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

                <CourseStatusBadges course={course} />
                <ChapterPreviewPills course={course} />
            </div>

            <div className="space-y-4">
                {problems > 0 && (
                    <StatusProgressRow label="Progres latihan" valueText={`${solved}/${problems} soal`} percent={percent} tone="emerald" />
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="obsidian" size="sm" href={`/courses/${course.slug}`}>
                        <span>{course.certificate ? 'Buka Materi' : 'Mulai Belajar'}</span>
                        <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </Button>
                    {course.certificate && (
                        <Button variant="outline" size="sm" href={`/certificates/${course.certificate.certificate_code}`}>
                            <Icon name="trophy" className="h-3.5 w-3.5 text-[#0A7A22]" />
                            <span>Sertifikat</span>
                        </Button>
                    )}
                </div>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ courses, stats }: { courses: CourseSummary[]; stats: CourseArchiveStats }) {
    const solvePct = stats.totalProblems > 0 ? Math.round((stats.solvedProblems / stats.totalProblems) * 100) : 0;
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
                        footerChip={`${stats.certificatesCount ?? 0} sertifikat`}
                    />
                </section>

                <CourseTrackStrip courses={courses} />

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

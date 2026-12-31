import { Head, Link } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import AppLayout from '@/Layouts/AppLayout';
import type { CourseSummary } from '@/types/course';

function CourseBentoCard({ course }: { course: CourseSummary }) {
    const problems = course.problems_count ?? 0;
    const solved = course.solved_count ?? 0;
    const percent = problems > 0 ? Math.round((solved / problems) * 100) : 0;

    return (
        <SurfaceCard interactive className="flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <GlowIconBadge icon="book" tone="cobalt" />
                        <div>
                            <h2 className="text-lg font-medium text-[#141416]">
                                <Link href={`/courses/${course.slug}`} className="hover:text-[#1A76FF]">{course.title}</Link>
                            </h2>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#767A82] tabular-kpi">
                                <Pill tone="chip">{course.chapters_count} Bab</Pill>
                                <span>{course.lessons_count ?? 0} materi</span>
                                <span>{problems} latihan</span>
                            </div>
                        </div>
                    </div>
                </div>
                {course.description_md && (
                    <p className="mt-4 text-sm leading-relaxed text-[#4C4C4C]">{course.description_md}</p>
                )}
            </div>

            <div className="mt-5 space-y-4">
                {problems > 0 && (
                    <StatusProgressRow label="Progres latihan" valueText={`${solved}/${problems} soal`} percent={percent} tone="emerald" />
                )}
                <div className="flex items-center justify-between pt-1">
                    <Button variant="obsidian" size="sm" href={`/courses/${course.slug}`}>
                        <span>Mulai Belajar</span>
                        <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>
        </SurfaceCard>
    );
}

export default function Index({ courses }: { courses: CourseSummary[] }) {
    const gridCols = courses.length === 1 ? 'max-w-2xl' : courses.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3';

    return (
        <AppLayout>
            <Head title="Kurikulum Belajar" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kurikulum Belajar" subtitle="Jalur belajar pemrograman kompetitif berjenjang dari dasar hingga lanjutan." />
                {courses.length === 0 ? (
                    <EmptyStateCard icon="book" title="Belum ada kursus dipublikasikan" reason="Tim pengajar MCPC sedang menyiapkan modul pembelajaran baru." actionLabel="Jelajahi Soal" actionHref="/problems" />
                ) : (
                    <div className={`grid gap-6 ${gridCols}`}>
                        {courses.map((course) => <CourseBentoCard key={course.id} course={course} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

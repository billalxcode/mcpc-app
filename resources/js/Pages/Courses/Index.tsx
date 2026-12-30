import { Head, Link } from '@inertiajs/react';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { CourseSummary } from '@/types/course';

function CourseBentoCard({ course }: { course: CourseSummary }) {
    return (
        <SurfaceCard interactive className="flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                    <GlowIconBadge icon="book" tone="cobalt" />
                    <div>
                        <h2 className="text-[17px] font-medium text-[#141416]">{course.title}</h2>
                        <Pill tone="chip" className="mt-1.5">{course.chapters_count} Bab</Pill>
                    </div>
                </div>
                <Link
                    href={`/courses/${course.slug}`}
                    aria-label={`Buka kursus ${course.title}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEEFF1] text-[#374151] transition hover:bg-[#E2E4E9] hover:text-[#141416]"
                >
                    <Icon name="arrow-up-right" className="h-4 w-4" />
                </Link>
            </div>
            {course.description_md && (
                <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#767A82]">{course.description_md}</p>
            )}
        </SurfaceCard>
    );
}

export default function Index({ courses }: { courses: CourseSummary[] }) {
    return (
        <AppLayout>
            <Head title="Kurikulum Belajar" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Kurikulum Belajar" subtitle="Jalur belajar pemrograman kompetitif berjenjang dari dasar hingga lanjutan." />
                {courses.length === 0 ? (
                    <EmptyStateCard icon="book" title="Belum ada kursus dipublikasikan" reason="Tim pengajar MCPC sedang menyiapkan modul pembelajaran baru." actionLabel="Jelajahi Soal" actionHref="/problems" />
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {courses.map((course) => <CourseBentoCard key={course.id} course={course} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

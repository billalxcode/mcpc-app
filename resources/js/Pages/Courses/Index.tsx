import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface CourseItem {
    id: number;
    slug: string;
    title: string;
    description_md: string | null;
    chapters_count: number;
}

export default function Index({ courses }: { courses: CourseItem[] }) {
    return (
        <AppLayout>
            <Head title="Kurikulum Belajar" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Kurikulum Belajar (Courses)
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Jalur belajar pemrograman kompetitif berjenjang ala TLX
                        TOKI.
                    </p>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                    {courses.map((course) => (
                        <Link
                            key={course.id}
                            href={`/courses/${course.slug}`}
                            className="block rounded-xl border border-slate-200 bg-white p-6 transition hover:border-blue-300"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-slate-900">
                                    {course.title}
                                </h2>
                                <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                    {course.chapters_count} Bab
                                </span>
                            </div>
                            {course.description_md && (
                                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                                    {course.description_md}
                                </p>
                            )}
                        </Link>
                    ))}
                    {courses.length === 0 && (
                        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                            Belum ada kursus yang dipublikasikan.
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

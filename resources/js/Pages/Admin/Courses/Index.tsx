import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface CourseRow {
    id: number;
    slug: string;
    title: string;
    order: number;
    is_published: boolean;
    chapters_count: number;
}

export default function Index({ courses }: { courses: CourseRow[] }) {
    const deleteCourse = (id: number, title: string) => {
        if (window.confirm(`Hapus kursus "${title}"?`)) {
            router.delete(`/admin/courses/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Kelola Kursus" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Kelola Kursus (Kurikulum)
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Susun modul belajar berjenjang dan tautkan ke soal
                            latihan.
                        </p>
                    </div>
                    <Link
                        href="/admin/courses/create"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        + Buat Kursus
                    </Link>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Kursus</th>
                                <th className="px-4 py-3">Bab</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {courses.map((course) => (
                                <tr key={course.id}>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-900">
                                            {course.title}
                                        </div>
                                        <div className="font-mono text-xs text-slate-500">
                                            /{course.slug}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {course.chapters_count} bab
                                    </td>
                                    <td className="px-4 py-3">
                                        {course.is_published ? (
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Published
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                                Draft
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <Link
                                            href={`/admin/courses/${course.id}/edit`}
                                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                deleteCourse(
                                                    course.id,
                                                    course.title,
                                                )
                                            }
                                            className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

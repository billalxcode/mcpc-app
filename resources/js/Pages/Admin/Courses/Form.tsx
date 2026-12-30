import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ChapterCard, {
    type AdminChapter,
    type ProblemOption,
} from '@/Components/admin/courses/ChapterCard';
import FormField from '@/Components/ui/FormField';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

interface CourseAdminDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    order: number;
    is_published: boolean;
    chapters: AdminChapter[];
}

interface CourseFormValues {
    title: string;
    slug: string;
    description_md: string;
    order: number;
    is_published: boolean;
}

function buildInitialValues(course: CourseAdminDetail | null): CourseFormValues {
    return {
        title: course?.title ?? '',
        slug: course?.slug ?? '',
        description_md: course?.description_md ?? '',
        order: course?.order ?? 0,
        is_published: course?.is_published ?? false,
    };
}

function AddChapterForm({ courseId }: { courseId: number }) {
    const form = useForm({ title: '', slug: '' });

    const submitChapter = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/courses/${courseId}/chapters`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form
            onSubmit={submitChapter}
            className="rounded-xl border border-slate-200 bg-white p-6 flex flex-wrap gap-3 items-end"
        >
            <div className="flex-1 min-w-[200px]">
                <FormField label="Judul Bab Baru" error={form.errors.title}>
                    <input
                        type="text"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        required
                        className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                </FormField>
            </div>
            <div className="w-44">
                <FormField label="Slug Bab" error={form.errors.slug}>
                    <input
                        type="text"
                        value={form.data.slug}
                        onChange={(e) => form.setData('slug', e.target.value)}
                        required
                        className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
                    />
                </FormField>
            </div>
            <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white"
            >
                + Tambah Bab
            </button>
        </form>
    );
}

export default function Form({
    course,
    problems,
}: {
    course: CourseAdminDetail | null;
    problems: ProblemOption[];
}) {
    const isEditing = course !== null;
    const form = useForm<CourseFormValues>(buildInitialValues(course));

    const submitCourse = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            form.patch(`/admin/courses/${course.id}`);
            return;
        }
        form.post('/admin/courses');
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${course.title}` : 'Buat Kursus'} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <PageHeader
                    title={
                        isEditing
                            ? `Edit Kursus: ${course.title}`
                            : 'Buat Kursus Baru'
                    }
                    actions={
                        <Link
                            href="/admin/courses"
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            &larr; Kembali
                        </Link>
                    }
                />

                <form
                    onSubmit={submitCourse}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Judul Kursus" error={form.errors.title}>
                            <input
                                type="text"
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                                required
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </FormField>

                        <FormField label="Slug" error={form.errors.slug}>
                            <input
                                type="text"
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                required
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                            />
                        </FormField>
                    </div>

                    <FormField label="Deskripsi Singkat">
                        <textarea
                            rows={3}
                            value={form.data.description_md}
                            onChange={(e) => form.setData('description_md', e.target.value)}
                            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </FormField>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.is_published}
                            onChange={(e) => form.setData('is_published', e.target.checked)}
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan kursus
                    </label>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        {isEditing ? 'Simpan Perubahan' : 'Buat Kursus'}
                    </button>
                </form>

                {isEditing && (
                    <div className="space-y-6">
                        <AddChapterForm courseId={course.id} />

                        {course.chapters.map((chapter) => (
                            <ChapterCard
                                key={chapter.id}
                                courseId={course.id}
                                chapter={chapter}
                                problems={problems}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

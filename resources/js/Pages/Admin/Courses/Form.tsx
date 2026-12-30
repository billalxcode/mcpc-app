import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface ChapterItem {
    id: number;
    title: string;
    type: 'lesson' | 'problem';
    problem_title: string | null;
}

interface Chapter {
    id: number;
    slug: string;
    title: string;
    items: ChapterItem[];
}

interface CourseDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    order: number;
    is_published: boolean;
    chapters: Chapter[];
}

interface ProblemOption {
    id: number;
    title: string;
    slug: string;
}

export default function Form({
    course,
    problems,
}: {
    course: CourseDetail | null;
    problems: ProblemOption[];
}) {
    const isEditing = course !== null;

    const courseForm = useForm({
        title: course?.title ?? '',
        slug: course?.slug ?? '',
        description_md: course?.description_md ?? '',
        order: course?.order ?? 0,
        is_published: course?.is_published ?? false,
    });

    const chapterForm = useForm({
        title: '',
        slug: '',
    });

    const submitCourse = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            courseForm.patch(`/admin/courses/${course.id}`);
        } else {
            courseForm.post('/admin/courses');
        }
    };

    const submitChapter = (e: FormEvent) => {
        e.preventDefault();
        if (!course) return;
        chapterForm.post(`/admin/courses/${course.id}/chapters`, {
            preserveScroll: true,
            onSuccess: () => chapterForm.reset(),
        });
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${course.title}` : 'Buat Kursus'} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-slate-900">
                        {isEditing
                            ? `Edit Kursus: ${course.title}`
                            : 'Buat Kursus Baru'}
                    </h1>
                    <Link
                        href="/admin/courses"
                        className="text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        &larr; Kembali
                    </Link>
                </div>

                <form
                    onSubmit={submitCourse}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Judul Kursus
                            </label>
                            <input
                                type="text"
                                value={courseForm.data.title}
                                onChange={(e) =>
                                    courseForm.setData('title', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Slug
                            </label>
                            <input
                                type="text"
                                value={courseForm.data.slug}
                                onChange={(e) =>
                                    courseForm.setData('slug', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Deskripsi Singkat
                        </label>
                        <textarea
                            rows={3}
                            value={courseForm.data.description_md}
                            onChange={(e) =>
                                courseForm.setData(
                                    'description_md',
                                    e.target.value,
                                )
                            }
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={courseForm.data.is_published}
                            onChange={(e) =>
                                courseForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan kursus
                    </label>

                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        {isEditing ? 'Simpan Perubahan' : 'Buat Kursus'}
                    </button>
                </form>

                {isEditing && (
                    <div className="space-y-6">
                        <form
                            onSubmit={submitChapter}
                            className="rounded-xl border border-slate-200 bg-white p-6 flex flex-wrap gap-3 items-end"
                        >
                            <div className="flex-1 min-w-[200px]">
                                <label className="block text-xs font-medium text-slate-600">
                                    Judul Bab Baru
                                </label>
                                <input
                                    type="text"
                                    value={chapterForm.data.title}
                                    onChange={(e) =>
                                        chapterForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div className="w-44">
                                <label className="block text-xs font-medium text-slate-600">
                                    Slug Bab
                                </label>
                                <input
                                    type="text"
                                    value={chapterForm.data.slug}
                                    onChange={(e) =>
                                        chapterForm.setData(
                                            'slug',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white"
                            >
                                + Tambah Bab
                            </button>
                        </form>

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

function ChapterCard({
    courseId,
    chapter,
    problems,
}: {
    courseId: number;
    chapter: Chapter;
    problems: ProblemOption[];
}) {
    const itemForm = useForm({
        title: '',
        type: 'lesson' as 'lesson' | 'problem',
        content_md: '',
        problem_id: problems[0]?.id ? String(problems[0].id) : '',
    });

    const addItem = (e: FormEvent) => {
        e.preventDefault();
        itemForm.post(
            `/admin/courses/${courseId}/chapters/${chapter.id}/items`,
            {
                preserveScroll: true,
                onSuccess: () => itemForm.reset('title', 'content_md'),
            },
        );
    };

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-bold text-slate-900">{chapter.title}</h2>
                <button
                    type="button"
                    onClick={() =>
                        router.delete(
                            `/admin/courses/${courseId}/chapters/${chapter.id}`,
                            { preserveScroll: true },
                        )
                    }
                    className="text-xs text-red-600 hover:underline"
                >
                    Hapus Bab
                </button>
            </div>

            <div className="divide-y divide-slate-100 text-sm">
                {chapter.items.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between py-2"
                    >
                        <span>
                            <span className="mr-2 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs uppercase text-slate-600">
                                {item.type}
                            </span>
                            {item.title}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                router.delete(
                                    `/admin/courses/${courseId}/chapters/${chapter.id}/items/${item.id}`,
                                    { preserveScroll: true },
                                )
                            }
                            className="text-xs text-red-600 hover:underline"
                        >
                            Hapus
                        </button>
                    </div>
                ))}
            </div>

            <form
                onSubmit={addItem}
                className="space-y-3 border-t border-slate-100 pt-4"
            >
                <div className="grid gap-3 sm:grid-cols-3">
                    <input
                        type="text"
                        placeholder="Judul materi/latihan"
                        value={itemForm.data.title}
                        onChange={(e) =>
                            itemForm.setData('title', e.target.value)
                        }
                        required
                        className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                    <select
                        value={itemForm.data.type}
                        onChange={(e) =>
                            itemForm.setData(
                                'type',
                                e.target.value as 'lesson' | 'problem',
                            )
                        }
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    >
                        <option value="lesson">Materi (Markdown)</option>
                        <option value="problem">Soal Latihan</option>
                    </select>
                </div>

                {itemForm.data.type === 'lesson' ? (
                    <textarea
                        rows={4}
                        placeholder="Isi materi Markdown + LaTeX..."
                        value={itemForm.data.content_md}
                        onChange={(e) =>
                            itemForm.setData('content_md', e.target.value)
                        }
                        className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                    />
                ) : (
                    <select
                        value={itemForm.data.problem_id}
                        onChange={(e) =>
                            itemForm.setData('problem_id', e.target.value)
                        }
                        className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    >
                        {problems.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.title}
                            </option>
                        ))}
                    </select>
                )}

                <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                    + Tambah ke Bab
                </button>
            </form>
        </div>
    );
}

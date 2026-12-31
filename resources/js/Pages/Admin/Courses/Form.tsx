import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ChapterCard, { type AdminChapter, type ProblemOption } from '@/Components/admin/courses/ChapterCard';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import MarkdownPreviewEditor from '@/Components/molecules/MarkdownPreviewEditor';
import PageHeader from '@/Components/molecules/PageHeader';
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
        form.post(`/admin/courses/${courseId}/chapters`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <SurfaceCard>
            <form onSubmit={submitChapter} className="flex flex-wrap items-end gap-3">
                <div className="min-w-[200px] flex-1"><FormField label="Judul Bab Baru" error={form.errors.title}><FormInput type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></FormField></div>
                <div className="w-44"><FormField label="Slug Bab" error={form.errors.slug}><FormInput type="text" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} required className="font-mono" /></FormField></div>
                <Button type="submit" variant="obsidian" size="sm" disabled={form.processing}>+ Tambah Bab</Button>
            </form>
        </SurfaceCard>
    );
}

export default function Form({ course, problems }: { course: CourseAdminDetail | null; problems: ProblemOption[] }) {
    const isEditing = course !== null;
    const form = useForm<CourseFormValues>(buildInitialValues(course));

    const allSteps = (course?.chapters ?? []).flatMap((ch) =>
        ch.items.map((item) => ({ id: item.id, title: item.title, chapterTitle: ch.title })),
    );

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
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title={isEditing ? `Edit Kursus: ${course.title}` : 'Buat Kursus Baru'}
                    actions={<Link href="/admin/courses" className="text-xs font-medium text-[#767A82] hover:text-[#141416]">Kembali ke Daftar Kursus</Link>}
                />
                <SurfaceCard>
                    <form onSubmit={submitCourse} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Judul Kursus" error={form.errors.title}><FormInput type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></FormField>
                            <FormField label="Slug" error={form.errors.slug}><FormInput type="text" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} required className="font-mono" /></FormField>
                        </div>
                        <FormField label="Deskripsi Kursus (Markdown + Mermaid)">
                            <MarkdownPreviewEditor rows={4} value={form.data.description_md} onChange={(val) => form.setData('description_md', val)} />
                        </FormField>
                        <FormCheckbox label="Publikasikan kursus" checked={form.data.is_published} onChange={(v) => form.setData('is_published', v)} />
                        <div className="pt-2"><Button type="submit" variant="obsidian" disabled={form.processing}>{isEditing ? 'Simpan Perubahan' : 'Buat Kursus'}</Button></div>
                    </form>
                </SurfaceCard>
                {isEditing && (
                    <div className="space-y-6">
                        <AddChapterForm courseId={course.id} />
                        {course.chapters.map((chapter) => <ChapterCard key={chapter.id} courseId={course.id} chapter={chapter} problems={problems} allSteps={allSteps} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

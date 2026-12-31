import { Head, router } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

interface CourseRow {
    id: number;
    slug: string;
    title: string;
    order: number;
    is_published: boolean;
    chapters_count: number;
}

function deleteCourse(id: number, title: string): void {
    if (!window.confirm(`Hapus kursus "${title}"?`)) {
        return;
    }
    router.delete(`/admin/courses/${id}`);
}

function CourseRowItem({ course }: { course: CourseRow }) {
    return (
        <tr className="hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <div className="font-medium text-[#141416]">{course.title}</div>
                <div className="font-mono text-xs text-[#767A82]">/{course.slug}</div>
            </td>
            <td className="px-5 py-3.5 text-[#4C4C4C] tabular-kpi">{course.chapters_count} bab</td>
            <td className="px-5 py-3.5"><Pill tone={course.is_published ? 'emerald' : 'neutral'}>{course.is_published ? 'Published' : 'Draft'}</Pill></td>
            <td className="px-5 py-3.5 text-right space-x-2">
                <Button variant="outline" size="sm" href={`/admin/courses/${course.id}/edit`}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => deleteCourse(course.id, course.title)}>Hapus</Button>
            </td>
        </tr>
    );
}

export default function Index({ courses }: { courses: CourseRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Kursus" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Kelola Kursus (Kurikulum)"
                    subtitle="Susun modul belajar berjenjang dan tautkan ke soal latihan."
                    actions={
                        <Button variant="obsidian" href="/admin/courses/create">
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            <span>Buat Kursus</span>
                        </Button>
                    }
                />
                <SurfaceCard padding="none" className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                            <tr>
                                <th className="px-5 py-3.5">Kursus</th>
                                <th className="px-5 py-3.5">Bab</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {courses.map((course) => <CourseRowItem key={course.id} course={course} />)}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

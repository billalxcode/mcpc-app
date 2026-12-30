import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ContestProblemsCard, { type AttachedProblem, type AvailableProblem } from '@/Components/admin/contests/ContestProblemsCard';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput, FormSelect, FormTextarea } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ScoringType } from '@/types/problem';

interface ContestAdminDetail {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    type: ScoringType;
    start_at: string;
    end_at: string;
    freeze_at: string;
    is_public: boolean;
    problems: AttachedProblem[];
}

interface ContestFormValues {
    title: string;
    slug: string;
    description_md: string;
    type: ScoringType;
    start_at: string;
    end_at: string;
    freeze_at: string;
    is_public: boolean;
}

function buildInitialValues(contest: ContestAdminDetail | null): ContestFormValues {
    return {
        title: contest?.title ?? '',
        slug: contest?.slug ?? '',
        description_md: contest?.description_md ?? '',
        type: contest?.type ?? 'icpc',
        start_at: contest?.start_at ?? '',
        end_at: contest?.end_at ?? '',
        freeze_at: contest?.freeze_at ?? '',
        is_public: contest?.is_public ?? false,
    };
}

export default function Form({ contest, availableProblems }: { contest: ContestAdminDetail | null; availableProblems: AvailableProblem[] }) {
    const isEditing = contest !== null;
    const form = useForm<ContestFormValues>(buildInitialValues(contest));

    const submitContest = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            form.patch(`/admin/contests/${contest.id}`);
            return;
        }
        form.post('/admin/contests');
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${contest.title}` : 'Buat Kontes'} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title={isEditing ? `Edit Kontes: ${contest.title}` : 'Buat Kontes Baru'}
                    actions={<Link href="/admin/contests" className="text-xs font-medium text-[#767A82] hover:text-[#141416]">Kembali ke Daftar Kontes</Link>}
                />
                <SurfaceCard>
                    <form onSubmit={submitContest} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Judul Kontes" error={form.errors.title}><FormInput type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></FormField>
                            <FormField label="Slug" error={form.errors.slug}><FormInput type="text" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} required className="font-mono" /></FormField>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-4">
                            <FormField label="Format">
                                <FormSelect value={form.data.type} onChange={(e) => form.setData('type', e.target.value as ScoringType)}>
                                    <option value="icpc">ICPC</option>
                                    <option value="ioi">IOI</option>
                                </FormSelect>
                            </FormField>
                            <FormField label="Mulai"><FormInput type="datetime-local" value={form.data.start_at} onChange={(e) => form.setData('start_at', e.target.value)} required className="text-xs" /></FormField>
                            <FormField label="Selesai"><FormInput type="datetime-local" value={form.data.end_at} onChange={(e) => form.setData('end_at', e.target.value)} required className="text-xs" /></FormField>
                            <FormField label="Freeze (Opsional)"><FormInput type="datetime-local" value={form.data.freeze_at} onChange={(e) => form.setData('freeze_at', e.target.value)} className="text-xs" /></FormField>
                        </div>
                        <FormField label="Deskripsi dan Peraturan (Markdown)"><FormTextarea rows={5} value={form.data.description_md} onChange={(e) => form.setData('description_md', e.target.value)} className="font-mono text-xs" /></FormField>
                        <FormCheckbox label="Publikasikan kontes" checked={form.data.is_public} onChange={(v) => form.setData('is_public', v)} />
                        <div className="pt-2"><Button type="submit" variant="obsidian" disabled={form.processing}>{isEditing ? 'Simpan Kontes' : 'Buat Kontes'}</Button></div>
                    </form>
                </SurfaceCard>
                {isEditing && <ContestProblemsCard contestId={contest.id} problems={contest.problems} availableProblems={availableProblems} />}
            </div>
        </AppLayout>
    );
}

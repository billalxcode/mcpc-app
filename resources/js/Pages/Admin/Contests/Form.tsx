import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ContestProblemsCard, {
    type AttachedProblem,
    type AvailableProblem,
} from '@/Components/admin/contests/ContestProblemsCard';
import FormField from '@/Components/ui/FormField';
import PageHeader from '@/Components/ui/PageHeader';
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

export default function Form({
    contest,
    availableProblems,
}: {
    contest: ContestAdminDetail | null;
    availableProblems: AvailableProblem[];
}) {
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

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
                <PageHeader
                    title={
                        isEditing
                            ? `Edit Kontes: ${contest.title}`
                            : 'Buat Kontes Baru'
                    }
                    actions={
                        <Link
                            href="/admin/contests"
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            &larr; Kembali
                        </Link>
                    }
                />

                <form
                    onSubmit={submitContest}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="Judul Kontes" error={form.errors.title}>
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

                    <div className="grid gap-4 sm:grid-cols-4">
                        <FormField label="Format">
                            <select
                                value={form.data.type}
                                onChange={(e) =>
                                    form.setData('type', e.target.value as ScoringType)
                                }
                                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="icpc">ICPC</option>
                                <option value="ioi">IOI</option>
                            </select>
                        </FormField>

                        <FormField label="Mulai">
                            <input
                                type="datetime-local"
                                value={form.data.start_at}
                                onChange={(e) => form.setData('start_at', e.target.value)}
                                required
                                className="block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </FormField>

                        <FormField label="Selesai">
                            <input
                                type="datetime-local"
                                value={form.data.end_at}
                                onChange={(e) => form.setData('end_at', e.target.value)}
                                required
                                className="block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </FormField>

                        <FormField label="Freeze (Opsional)">
                            <input
                                type="datetime-local"
                                value={form.data.freeze_at}
                                onChange={(e) => form.setData('freeze_at', e.target.value)}
                                className="block w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
                            />
                        </FormField>
                    </div>

                    <FormField label="Deskripsi / Peraturan (Markdown)">
                        <textarea
                            rows={5}
                            value={form.data.description_md}
                            onChange={(e) => form.setData('description_md', e.target.value)}
                            className="block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                        />
                    </FormField>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.is_public}
                            onChange={(e) => form.setData('is_public', e.target.checked)}
                            className="rounded border-slate-300 text-blue-600"
                        />
                        Publikasikan kontes
                    </label>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        {isEditing ? 'Simpan Kontes' : 'Buat Kontes'}
                    </button>
                </form>

                {isEditing && (
                    <ContestProblemsCard
                        contestId={contest.id}
                        problems={contest.problems}
                        availableProblems={availableProblems}
                    />
                )}
            </div>
        </AppLayout>
    );
}

import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import SubtaskManagerCard, { type SubtaskItem } from '@/Components/admin/problems/SubtaskManagerCard';
import TestCaseManagerCard, { type TestCaseItem } from '@/Components/admin/problems/TestCaseManagerCard';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput, FormSelect, FormTextarea } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import MarkdownPreviewEditor from '@/Components/molecules/MarkdownPreviewEditor';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { Difficulty, ScoringType } from '@/types/problem';

interface ProblemAdminDetail {
    id: number;
    slug: string;
    title: string;
    statement_md: string;
    editorial_md: string;
    checker_code: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: ScoringType;
    difficulty: Difficulty;
    tags_input: string;
    is_public: boolean;
    subtasks: SubtaskItem[];
    test_cases: TestCaseItem[];
}

interface ProblemFormValues {
    title: string;
    slug: string;
    statement_md: string;
    editorial_md: string;
    checker_code: string;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: ScoringType;
    difficulty: Difficulty;
    tags_input: string;
    is_public: boolean;
}

function buildInitialValues(problem: ProblemAdminDetail | null): ProblemFormValues {
    return {
        title: problem?.title ?? '',
        slug: problem?.slug ?? '',
        statement_md: problem?.statement_md ?? '',
        editorial_md: problem?.editorial_md ?? '',
        checker_code: problem?.checker_code ?? '',
        time_limit_ms: problem?.time_limit_ms ?? 1000,
        memory_limit_kb: problem?.memory_limit_kb ?? 262144,
        scoring_type: problem?.scoring_type ?? 'icpc',
        difficulty: problem?.difficulty ?? 'easy',
        tags_input: problem?.tags_input ?? '',
        is_public: problem?.is_public ?? false,
    };
}

function triggerRejudge(problemId: number): void {
    if (!window.confirm('Rejudge seluruh submission untuk soal ini?')) {
        return;
    }
    router.post(`/admin/problems/${problemId}/rejudge`);
}

export default function Form({ problem }: { problem: ProblemAdminDetail | null }) {
    const isEditing = problem !== null;
    const form = useForm<ProblemFormValues>(buildInitialValues(problem));

    const submitProblem = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            form.patch(`/admin/problems/${problem.id}`);
            return;
        }
        form.post('/admin/problems');
    };

    return (
        <AppLayout>
            <Head title={isEditing ? `Edit: ${problem.title}` : 'Buat Soal'} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title={isEditing ? `Edit Soal: ${problem.title}` : 'Buat Soal Baru'}
                    actions={<Link href="/admin/problems" className="text-xs font-medium text-[#767A82] hover:text-[#141416]">Kembali ke Daftar Soal</Link>}
                />
                <SurfaceCard>
                    <form onSubmit={submitProblem} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Judul Soal" error={form.errors.title}><FormInput type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></FormField>
                            <FormField label="Slug URL" error={form.errors.slug}><FormInput type="text" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} required placeholder="contoh-soal-1" className="font-mono" /></FormField>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <FormField label="Tipe Penilaian">
                                <FormSelect value={form.data.scoring_type} onChange={(e) => form.setData('scoring_type', e.target.value as ScoringType)}>
                                    <option value="icpc">ICPC (All or Nothing)</option>
                                    <option value="ioi">IOI (Subtask Partial)</option>
                                </FormSelect>
                            </FormField>
                            <FormField label="Time Limit (ms)"><FormInput type="number" value={form.data.time_limit_ms} onChange={(e) => form.setData('time_limit_ms', Number(e.target.value))} /></FormField>
                            <FormField label="Memory Limit (KB)"><FormInput type="number" value={form.data.memory_limit_kb} onChange={(e) => form.setData('memory_limit_kb', Number(e.target.value))} /></FormField>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Tingkat Kesulitan">
                                <FormSelect value={form.data.difficulty} onChange={(e) => form.setData('difficulty', e.target.value as Difficulty)}>
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </FormSelect>
                            </FormField>
                            <FormField label="Tags (pisahkan koma)"><FormInput type="text" value={form.data.tags_input} onChange={(e) => form.setData('tags_input', e.target.value)} placeholder="dasar, dp, graf" /></FormField>
                        </div>
                        <FormField label="Deskripsi Soal (Markdown + LaTeX + Mermaid)" error={form.errors.statement_md}>
                            <MarkdownPreviewEditor rows={10} required value={form.data.statement_md} onChange={(val) => form.setData('statement_md', val)} />
                        </FormField>
                        <FormField label="Editorial / Pembahasan (Opsional)">
                            <MarkdownPreviewEditor rows={5} value={form.data.editorial_md} onChange={(val) => form.setData('editorial_md', val)} placeholder="Pembahasan algoritma..." />
                        </FormField>
                        <FormField label="Custom Checker C++ (Opsional: argv[1]=in, argv[2]=expected, argv[3]=actual)"><FormTextarea rows={4} value={form.data.checker_code} onChange={(e) => form.setData('checker_code', e.target.value)} placeholder="Kosongkan untuk teks standar. Exit 0 = AC." className="font-mono text-xs" /></FormField>
                        <FormCheckbox label="Publikasikan soal di Arsip Soal" checked={form.data.is_public} onChange={(v) => form.setData('is_public', v)} />
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Button type="submit" variant="obsidian" disabled={form.processing}>{isEditing ? 'Simpan Perubahan' : 'Buat Soal'}</Button>
                            {isEditing && <Button variant="outline" onClick={() => triggerRejudge(problem.id)}>Rejudge Semua Submission</Button>}
                        </div>
                    </form>
                </SurfaceCard>
                {isEditing && problem.scoring_type === 'ioi' && <SubtaskManagerCard problemId={problem.id} subtasks={problem.subtasks} />}
                {isEditing && <TestCaseManagerCard problemId={problem.id} scoringType={problem.scoring_type} subtasks={problem.subtasks} testCases={problem.test_cases} />}
            </div>
        </AppLayout>
    );
}

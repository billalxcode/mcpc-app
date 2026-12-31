import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import type { ScoringType } from '@/types/problem';
import type { SubtaskItem } from './SubtaskManagerCard';

export interface TestCaseItem {
    id: number;
    subtask_id: number | null;
    is_sample: boolean;
    order: number;
}

function SingleUploadForm({ problemId, scoringType, subtasks }: { problemId: number; scoringType: ScoringType; subtasks: SubtaskItem[] }) {
    const form = useForm<{ input_file: File | null; output_file: File | null; subtask_id: string; is_sample: boolean }>({ input_file: null, output_file: null, subtask_id: '', is_sample: false });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/problems/${problemId}/test-cases`, { preserveScroll: true, forceFormData: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="grid gap-3 border-t border-[#EAECEF] pt-4 sm:grid-cols-2">
            <FormField label="File Input (.in)"><input type="file" onChange={(e) => form.setData('input_file', e.target.files?.[0] ?? null)} required className="block w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-2 text-xs" /></FormField>
            <FormField label="File Output (.out)"><input type="file" onChange={(e) => form.setData('output_file', e.target.files?.[0] ?? null)} required className="block w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-2 text-xs" /></FormField>
            {scoringType === 'ioi' && (
                <FormField label="Subtask">
                    <FormSelect value={form.data.subtask_id} onChange={(e) => form.setData('subtask_id', e.target.value)}>
                        <option value="">Tanpa Subtask</option>
                        {subtasks.map((st) => <option key={st.id} value={st.id}>{st.name} ({st.points} pts)</option>)}
                    </FormSelect>
                </FormField>
            )}
            <div className="flex items-center">
                <FormCheckbox label="Tandai sebagai Sample Test Case" checked={form.data.is_sample} onChange={(v) => form.setData('is_sample', v)} />
            </div>
            <div className="sm:col-span-2"><Button type="submit" variant="obsidian" size="sm" disabled={form.processing}>Unggah Test Case</Button></div>
        </form>
    );
}

function ZipUploadForm({ problemId, scoringType, subtasks }: { problemId: number; scoringType: ScoringType; subtasks: SubtaskItem[] }) {
    const form = useForm<{ archive: File | null; subtask_id: string }>({ archive: null, subtask_id: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/problems/${problemId}/test-cases/zip`, { preserveScroll: true, forceFormData: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="grid items-end gap-3 border-t border-[#EAECEF] pt-4 sm:grid-cols-3">
            <FormField label="Batch Upload ZIP (.in & .out)"><input type="file" accept=".zip" onChange={(e) => form.setData('archive', e.target.files?.[0] ?? null)} required className="block w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-2 text-xs" /></FormField>
            {scoringType === 'ioi' && (
                <FormField label="Subtask">
                    <FormSelect value={form.data.subtask_id} onChange={(e) => form.setData('subtask_id', e.target.value)}>
                        <option value="">Tanpa Subtask</option>
                        {subtasks.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                    </FormSelect>
                </FormField>
            )}
            <div><Button type="submit" variant="outline" size="sm" disabled={form.processing}>Impor ZIP</Button></div>
        </form>
    );
}

export default function TestCaseManagerCard({ problemId, scoringType, subtasks, testCases }: { problemId: number; scoringType: ScoringType; subtasks: SubtaskItem[]; testCases: TestCaseItem[] }) {
    return (
        <SurfaceCard className="space-y-4">
            <h2 className="text-[17px] font-medium text-[#141416]">Test Cases ({testCases.length})</h2>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {testCases.map((tc, index) => (
                    <div key={tc.id} className="flex items-center justify-between py-2.5">
                        <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs text-[#767A82]">#{index + 1}</span>
                            {tc.is_sample && <Pill tone="cobalt">Sample</Pill>}
                            {tc.subtask_id && <span className="text-xs text-[#767A82]">Subtask ID: {tc.subtask_id}</span>}
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/problems/${problemId}/test-cases/${tc.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <SingleUploadForm problemId={problemId} scoringType={scoringType} subtasks={subtasks} />
            <ZipUploadForm problemId={problemId} scoringType={scoringType} subtasks={subtasks} />
        </SurfaceCard>
    );
}

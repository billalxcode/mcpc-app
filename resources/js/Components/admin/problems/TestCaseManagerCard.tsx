import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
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
        <form onSubmit={submit} className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div><label className="block text-xs font-medium text-slate-600">File Input (.in)</label><input type="file" onChange={(e) => form.setData('input_file', e.target.files?.[0] ?? null)} required className="mt-1 block w-full text-xs" /></div>
            <div><label className="block text-xs font-medium text-slate-600">File Output (.out)</label><input type="file" onChange={(e) => form.setData('output_file', e.target.files?.[0] ?? null)} required className="mt-1 block w-full text-xs" /></div>
            {scoringType === 'ioi' && (
                <div>
                    <label className="block text-xs font-medium text-slate-600">Subtask</label>
                    <select value={form.data.subtask_id} onChange={(e) => form.setData('subtask_id', e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm">
                        <option value="">Tanpa Subtask</option>
                        {subtasks.map((st) => <option key={st.id} value={st.id}>{st.name} ({st.points} pts)</option>)}
                    </select>
                </div>
            )}
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.data.is_sample} onChange={(e) => form.setData('is_sample', e.target.checked)} className="rounded border-slate-300 text-blue-600" /> Tandai sebagai Sample Test Case</label>
            <div className="sm:col-span-2"><button type="submit" disabled={form.processing} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">Unggah Test Case</button></div>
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
        <form onSubmit={submit} className="grid items-end gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div><label className="block text-xs font-medium text-slate-600">Batch Upload ZIP (.in &amp; .out)</label><input type="file" accept=".zip" onChange={(e) => form.setData('archive', e.target.files?.[0] ?? null)} required className="mt-1 block w-full text-xs" /></div>
            {scoringType === 'ioi' && (
                <div>
                    <label className="block text-xs font-medium text-slate-600">Subtask</label>
                    <select value={form.data.subtask_id} onChange={(e) => form.setData('subtask_id', e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm">
                        <option value="">Tanpa Subtask</option>
                        {subtasks.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                    </select>
                </div>
            )}
            <div><button type="submit" disabled={form.processing} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60">Impor ZIP</button></div>
        </form>
    );
}

export default function TestCaseManagerCard({ problemId, scoringType, subtasks, testCases }: { problemId: number; scoringType: ScoringType; subtasks: SubtaskItem[]; testCases: TestCaseItem[] }) {
    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Test Cases ({testCases.length})</h2>
            <div className="divide-y divide-slate-100 text-sm">
                {testCases.map((tc, index) => (
                    <div key={tc.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-xs text-slate-500">#{index + 1}</span>
                            {tc.is_sample && <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Sample</span>}
                            {tc.subtask_id && <span className="text-xs text-slate-500">Subtask ID: {tc.subtask_id}</span>}
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/problems/${problemId}/test-cases/${tc.id}`, { preserveScroll: true })} className="text-xs text-red-600 hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <SingleUploadForm problemId={problemId} scoringType={scoringType} subtasks={subtasks} />
            <ZipUploadForm problemId={problemId} scoringType={scoringType} subtasks={subtasks} />
        </div>
    );
}

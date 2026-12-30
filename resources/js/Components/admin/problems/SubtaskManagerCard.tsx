import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export interface SubtaskItem {
    id: number;
    name: string;
    points: number;
    order: number;
}

export default function SubtaskManagerCard({
    problemId,
    subtasks,
}: {
    problemId: number;
    subtasks: SubtaskItem[];
}) {
    const form = useForm({ name: '', points: 20 });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/problems/${problemId}/subtasks`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Subtasks (Mode IOI)</h2>
            <div className="divide-y divide-slate-100 text-sm">
                {subtasks.map((st) => (
                    <div key={st.id} className="flex items-center justify-between py-2">
                        <span><strong>{st.name}</strong> &mdash; {st.points} poin</span>
                        <button type="button" onClick={() => router.delete(`/admin/problems/${problemId}/subtasks/${st.id}`, { preserveScroll: true })} className="text-xs text-red-600 hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <form onSubmit={submit} className="flex flex-wrap gap-2 pt-2">
                <input type="text" placeholder="Nama Subtask (mis. Subtask 2)" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
                <input type="number" placeholder="Poin" value={form.data.points} onChange={(e) => form.setData('points', Number(e.target.value))} required className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
                <button type="submit" className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800">Tambah Subtask</button>
            </form>
        </div>
    );
}

import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';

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
        <SurfaceCard className="space-y-4">
            <h2 className="text-[17px] font-medium text-[#141416]">Subtasks (Mode IOI)</h2>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {subtasks.map((st) => (
                    <div key={st.id} className="flex items-center justify-between py-2.5">
                        <div className="flex items-center gap-2.5">
                            <span className="font-medium text-[#141416]">{st.name}</span>
                            <Pill tone="cobalt">{st.points} poin</Pill>
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/problems/${problemId}/subtasks/${st.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Hapus</button>
                    </div>
                ))}
            </div>
            <form onSubmit={submit} className="flex flex-wrap items-center gap-2 pt-2">
                <FormInput type="text" placeholder="Nama Subtask (mis. Subtask 2)" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required className="flex-1 min-w-[200px]" />
                <FormInput type="number" placeholder="Poin" value={form.data.points} onChange={(e) => form.setData('points', Number(e.target.value))} required className="w-24" />
                <Button type="submit" variant="obsidian" size="sm">Tambah Subtask</Button>
            </form>
        </SurfaceCard>
    );
}

import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';

export interface AttachedProblem {
    id: number;
    problem_id: number;
    label: string;
    order: number;
    title: string;
    slug: string;
}

export interface AvailableProblem {
    id: number;
    slug: string;
    title: string;
    scoring_type: string;
}

export default function ContestProblemsCard({
    contestId,
    problems,
    availableProblems,
}: {
    contestId: number;
    problems: AttachedProblem[];
    availableProblems: AvailableProblem[];
}) {
    const form = useForm({ problem_id: availableProblems[0]?.id ? String(availableProblems[0].id) : '', label: 'A' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/contests/${contestId}/problems`, { preserveScroll: true });
    };

    return (
        <SurfaceCard className="space-y-4">
            <h2 className="text-[17px] font-medium text-[#141416]">Daftar Soal Kontes ({problems.length})</h2>
            <div className="divide-y divide-[#EAECEF] text-sm">
                {problems.map((cp) => (
                    <div key={cp.id} className="flex items-center justify-between py-2.5">
                        <div className="flex items-center gap-2.5">
                            <Pill tone="chip" className="font-mono font-semibold">{cp.label}</Pill>
                            <span className="font-medium text-[#141416]">{cp.title}</span>
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/contests/${contestId}/problems/${cp.id}`, { preserveScroll: true })} className="text-xs font-medium text-[#C82333] hover:underline">Lepas</button>
                    </div>
                ))}
            </div>
            {availableProblems.length > 0 && (
                <form onSubmit={submit} className="flex flex-wrap items-center gap-2 border-t border-[#EAECEF] pt-4">
                    <FormInput type="text" value={form.data.label} onChange={(e) => form.setData('label', e.target.value)} placeholder="Label (A)" required className="w-20 font-mono uppercase" />
                    <FormSelect value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)} className="flex-1">
                        {availableProblems.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.scoring_type.toUpperCase()})</option>)}
                    </FormSelect>
                    <Button type="submit" variant="obsidian" size="sm">Tambahkan Soal</Button>
                </form>
            )}
        </SurfaceCard>
    );
}

import { Link } from '@inertiajs/react';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { ScoreboardCell, ScoreboardProblem, ScoreboardRow } from '@/types/contest';
import type { ScoringType } from '@/types/problem';

function ProblemScoreCell({ cell, type }: { cell?: ScoreboardCell; type: ScoringType }) {
    if (!cell || cell.attempts === 0) {
        return <td className="px-3 py-3 text-center font-mono text-xs text-slate-300">&mdash;</td>;
    }
    if (type === 'icpc') {
        const cls = cell.solved ? 'bg-emerald-50 font-semibold text-emerald-700' : 'bg-red-50 text-red-700';
        const text = cell.solved ? `+${cell.wrong_attempts > 0 ? cell.wrong_attempts : ''} (${cell.ac_minutes})` : `-${cell.wrong_attempts}`;
        return <td className={`px-3 py-3 text-center font-mono text-xs ${cls}`}>{text}</td>;
    }
    const cls = cell.score >= 100 ? 'bg-emerald-50 font-semibold text-emerald-700' : cell.score > 0 ? 'bg-amber-50 font-semibold text-amber-700' : 'bg-red-50 text-red-700';
    return <td className={`px-3 py-3 text-center font-mono text-xs ${cls}`}>{cell.score}</td>;
}

export default function ScoreboardTable({
    type,
    problems,
    rows,
}: {
    type: ScoringType;
    problems: ScoreboardProblem[];
    rows: ScoreboardRow[];
}) {
    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="w-14 px-4 py-3 text-center">#</th>
                        <th className="px-4 py-3">Peserta</th>
                        {type === 'icpc' ? (<><th className="px-3 py-3 text-center">AC</th><th className="px-3 py-3 text-center">Penalty</th></>) : <th className="px-3 py-3 text-center">Total</th>}
                        {problems.map((p) => <th key={p.id} className="px-3 py-3 text-center font-mono">{p.label}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.map((row) => (
                        <tr key={row.user_id}>
                            <td className="px-4 py-3 text-center font-mono font-bold text-slate-700">{row.rank}</td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                    <Link href={`/users/${row.username}`} className="font-semibold text-slate-900 hover:text-blue-600 hover:underline">{row.username}</Link>
                                    <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                                </div>
                                {row.institution && <div className="text-xs text-slate-500">{row.institution}</div>}
                            </td>
                            {type === 'icpc' ? (<><td className="px-3 py-3 text-center font-mono font-bold text-slate-900">{row.solved_count}</td><td className="px-3 py-3 text-center font-mono text-xs text-slate-600">{row.total_penalty}</td></>) : <td className="px-3 py-3 text-center font-mono font-bold text-slate-900">{row.total_score}</td>}
                            {problems.map((p) => <ProblemScoreCell key={p.id} cell={row.cells[p.label]} type={type} />)}
                        </tr>
                    ))}
                    {rows.length === 0 && <tr><td colSpan={problems.length + 4} className="px-4 py-8 text-center text-slate-500">Belum ada peserta pada kategori ini.</td></tr>}
                </tbody>
            </table>
        </div>
    );
}

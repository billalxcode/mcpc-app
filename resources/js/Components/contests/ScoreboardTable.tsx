import { Link } from '@inertiajs/react';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { ScoreboardCell, ScoreboardProblem, ScoreboardRow } from '@/types/contest';
import type { ScoringType } from '@/types/problem';

function ProblemScoreCell({ cell, type }: { cell?: ScoreboardCell; type: ScoringType }) {
    if (!cell || cell.attempts === 0) {
        return <td className="px-3 py-3.5 text-center font-mono text-xs text-[#9CA3AF]">-</td>;
    }
    if (type === 'icpc') {
        const cls = cell.solved ? 'bg-[#E9F8ED] font-semibold text-[#0A7A22]' : 'bg-[#FFEAF3] text-[#C21862]';
        const text = cell.solved ? `+${cell.wrong_attempts > 0 ? cell.wrong_attempts : ''} (${cell.ac_minutes})` : `-${cell.wrong_attempts}`;
        return <td className={`px-3 py-3.5 text-center font-mono text-xs tabular-kpi ${cls}`}>{text}</td>;
    }
    const cls = cell.score >= 100 ? 'bg-[#E9F8ED] font-semibold text-[#0A7A22]' : cell.score > 0 ? 'bg-[#EAF2FF] font-semibold text-[#125AD6]' : 'bg-[#FFEAF3] text-[#C21862]';
    return <td className={`px-3 py-3.5 text-center font-mono text-xs tabular-kpi ${cls}`}>{cell.score}</td>;
}

export default function ScoreboardTable({
    contestSlug,
    type,
    problems,
    rows,
}: {
    contestSlug: string;
    type: ScoringType;
    problems: ScoreboardProblem[];
    rows: ScoreboardRow[];
}) {
    return (
        <div className="space-y-2">
            {problems.length > 0 && (
                <p className="text-xs text-[#767A82] sm:hidden">Geser tabel ke samping untuk melihat nilai per soal.</p>
            )}
            <SurfaceCard padding="none" className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                    <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                        <tr>
                            <th className="w-12 px-4 py-3.5 text-center">#</th>
                            <th className="px-4 py-3.5">Peserta</th>
                            {type === 'icpc' ? (<><th className="px-3 py-3.5 text-center">AC</th><th className="px-3 py-3.5 text-center">Penalty</th></>) : <th className="px-3 py-3.5 text-center">Total</th>}
                            {problems.map((p) => (
                                <th key={p.id} className="px-3 py-3.5 text-center font-mono">
                                    <Link href={`/contests/${contestSlug}/problems/${p.label}`} title={p.title} className="text-[#141416] hover:text-[#1A76FF] hover:underline">
                                        {p.label}
                                    </Link>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECEF]">
                        {rows.map((row) => (
                            <tr key={row.user_id} className="hover:bg-[#F6F7F9]">
                                <td className="px-4 py-3.5 text-center font-mono font-semibold text-[#141416] tabular-kpi">{row.rank}</td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Link href={`/users/${row.username}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">{row.username}</Link>
                                        <MajalengkaBadge verified={row.is_majalengka_verified} compact />
                                    </div>
                                    {row.institution && <div className="text-xs text-[#767A82]">{row.institution}</div>}
                                </td>
                                {type === 'icpc' ? (<><td className="px-3 py-3.5 text-center font-mono font-semibold text-[#141416] tabular-kpi">{row.solved_count}</td><td className="px-3 py-3.5 text-center font-mono text-xs text-[#767A82] tabular-kpi">{row.total_penalty}</td></>) : <td className="px-3 py-3.5 text-center font-mono font-semibold text-[#141416] tabular-kpi">{row.total_score}</td>}
                                {problems.map((p) => <ProblemScoreCell key={p.id} cell={row.cells[p.label]} type={type} />)}
                            </tr>
                        ))}
                        {rows.length === 0 && <tr><td colSpan={problems.length + 4} className="px-4 py-10 text-center text-sm text-[#767A82]">Belum ada peserta pada kategori ini.</td></tr>}
                    </tbody>
                </table>
            </SurfaceCard>
        </div>
    );
}

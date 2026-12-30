import SurfaceCard from '@/Components/atoms/SurfaceCard';
import VerdictBadge from '@/Components/VerdictBadge';
import type { ScoringType } from '@/types/problem';
import type { TestCaseResult } from '@/types/submission';
import { formatKb, formatMs } from '@/utils/format';

export default function TestCaseResultsTable({
    results,
    scoringType,
}: {
    results: TestCaseResult[];
    scoringType: ScoringType;
}) {
    if (results.length === 0) {
        return null;
    }

    return (
        <SurfaceCard padding="none" className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                    <tr>
                        <th className="px-5 py-3.5">Test Case</th>
                        {scoringType === 'ioi' && <th className="px-5 py-3.5">Subtask</th>}
                        <th className="px-5 py-3.5">Verdict</th>
                        <th className="px-5 py-3.5">CPU Time</th>
                        <th className="px-5 py-3.5">Wall Time</th>
                        <th className="px-5 py-3.5">Memori</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                    {results.map((res) => (
                        <tr key={res.id} className="hover:bg-[#F6F7F9]">
                            <td className="px-5 py-3 font-mono text-xs text-[#4C4C4C]">#{res.order}</td>
                            {scoringType === 'ioi' && <td className="px-5 py-3 text-xs text-[#4C4C4C]">{res.subtask_name ?? '-'}</td>}
                            <td className="px-5 py-3"><VerdictBadge verdict={res.verdict} label={res.verdict_label} /></td>
                            <td className="px-5 py-3 font-mono text-xs text-[#4C4C4C] tabular-kpi">{formatMs(res.cpu_time_ms)}</td>
                            <td className="px-5 py-3 font-mono text-xs text-[#4C4C4C] tabular-kpi">{formatMs(res.wall_time_ms)}</td>
                            <td className="px-5 py-3 font-mono text-xs text-[#4C4C4C] tabular-kpi">{formatKb(res.memory_kb)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </SurfaceCard>
    );
}

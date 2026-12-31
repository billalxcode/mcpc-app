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
                <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                    <tr>
                        <th className="px-4 py-3.5">Test</th>
                        {scoringType === 'ioi' && <th className="px-4 py-3.5">Subtask</th>}
                        <th className="px-4 py-3.5">Verdict</th>
                        <th className="px-4 py-3.5">CPU</th>
                        <th className="hidden px-4 py-3.5 sm:table-cell">Wall</th>
                        <th className="px-4 py-3.5 text-right">Memori</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                    {results.map((res) => (
                        <tr key={res.id} className="hover:bg-[#F6F7F9]">
                            <td className="px-4 py-3 font-mono text-xs text-[#4C4C4C]">#{res.order}</td>
                            {scoringType === 'ioi' && <td className="px-4 py-3 text-xs text-[#4C4C4C]">{res.subtask_name ?? '-'}</td>}
                            <td className="px-4 py-3 whitespace-nowrap"><VerdictBadge verdict={res.verdict} label={res.verdict_label} /></td>
                            <td className="px-4 py-3 font-mono text-xs text-[#4C4C4C] tabular-kpi whitespace-nowrap">{formatMs(res.cpu_time_ms)}</td>
                            <td className="hidden px-4 py-3 font-mono text-xs text-[#4C4C4C] tabular-kpi sm:table-cell whitespace-nowrap">{formatMs(res.wall_time_ms)}</td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-[#4C4C4C] tabular-kpi whitespace-nowrap">{formatKb(res.memory_kb)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </SurfaceCard>
    );
}

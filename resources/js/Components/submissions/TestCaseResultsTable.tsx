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
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-4 py-3">Test Case</th>
                        {scoringType === 'ioi' && <th className="px-4 py-3">Subtask</th>}
                        <th className="px-4 py-3">Verdict</th>
                        <th className="px-4 py-3">CPU Time</th>
                        <th className="px-4 py-3">Wall Time</th>
                        <th className="px-4 py-3">Memori</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {results.map((res) => (
                        <tr key={res.id}>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">#{res.order}</td>
                            {scoringType === 'ioi' && <td className="px-4 py-2.5 text-xs text-slate-600">{res.subtask_name ?? '-'}</td>}
                            <td className="px-4 py-2.5"><VerdictBadge verdict={res.verdict} label={res.verdict_label} /></td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{formatMs(res.cpu_time_ms)}</td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{formatMs(res.wall_time_ms)}</td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{formatKb(res.memory_kb)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

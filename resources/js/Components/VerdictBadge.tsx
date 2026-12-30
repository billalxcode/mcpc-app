const STYLES: Record<string, string> = {
    pending: 'bg-slate-100 text-slate-700 border-slate-200',
    judging: 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    wrong_answer: 'bg-red-50 text-red-700 border-red-200',
    time_limit_exceeded: 'bg-amber-50 text-amber-800 border-amber-200',
    memory_limit_exceeded: 'bg-orange-50 text-orange-800 border-orange-200',
    runtime_error: 'bg-purple-50 text-purple-700 border-purple-200',
    compilation_error: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    system_error: 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function VerdictBadge({
    verdict,
    label,
}: {
    verdict: string;
    label: string;
}) {
    const style = STYLES[verdict] ?? STYLES.pending;

    return (
        <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${style}`}
        >
            {label}
        </span>
    );
}

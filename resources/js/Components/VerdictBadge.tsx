const STYLES: Record<string, string> = {
    pending: 'bg-[#F2F2F2] text-[#4C4C4C]',
    judging: 'bg-[#EAF2FF] text-[#125AD6]',
    accepted: 'bg-[#E9F8ED] text-[#0A7A22]',
    wrong_answer: 'bg-[#FFEAF3] text-[#C21862]',
    time_limit_exceeded: 'bg-[#FFF5E5] text-[#9A5B00]',
    memory_limit_exceeded: 'bg-[#FFF5E5] text-[#9A5B00]',
    output_limit_exceeded: 'bg-[#FFF5E5] text-[#9A5B00]',
    runtime_error: 'bg-[#FFEAF3] text-[#C21862]',
    compilation_error: 'bg-[#F2F2F2] text-[#4C4C4C]',
    system_error: 'bg-[#FEE2E2] text-[#C82333]',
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
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${style}`}>
            {label}
        </span>
    );
}

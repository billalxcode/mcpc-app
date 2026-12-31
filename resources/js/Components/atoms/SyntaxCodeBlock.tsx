import { useMemo } from 'react';
import Icon from '@/Components/atoms/Icon';
import { useClipboard } from '@/hooks/useClipboard';
import { formatLanguageLabel, highlightCodeLines, type HighlightToken } from '@/utils/codeHighlight';

function CodeLineRow({ index, tokens }: { index: number; tokens: HighlightToken[] }) {
    return (
        <tr className="leading-[1.65]">
            <td className="w-10 select-none pr-4 text-right align-top font-mono text-[11.5px] text-[#5C6370] tabular-kpi">
                {index + 1}
            </td>
            <td className="whitespace-pre font-mono text-[13px] text-[#E5E7EB]">
                {tokens.length === 0 ? ' ' : tokens.map((tok, idx) => (
                    <span key={idx} className={tok.className}>{tok.text}</span>
                ))}
            </td>
        </tr>
    );
}

export default function SyntaxCodeBlock({
    code,
    language = '',
}: {
    code: string;
    language?: string;
}) {
    const { copiedKey, copy } = useClipboard();
    const lines = useMemo(() => highlightCodeLines(code, language), [code, language]);
    const label = formatLanguageLabel(language);

    return (
        <div className="my-4 w-full min-w-0 overflow-hidden rounded-2xl border border-[#2A2930] bg-[#1E1D22]">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#16151A] px-4 py-2.5">
                <div className="flex items-center gap-2">
                    <Icon name="code" className="h-3.5 w-3.5 text-[#61AFEF]" />
                    <span className="font-mono text-[11.5px] font-semibold tracking-wide text-[#E5E7EB]">
                        {label}
                    </span>
                    <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10.5px] text-[#9CA3AF] tabular-kpi">
                        {lines.length} baris
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => copy('code', code)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[#F4F5F7] transition hover:bg-white/20"
                >
                    <Icon name={copiedKey === 'code' ? 'check-circle' : 'copy'} className="h-3 w-3" />
                    <span>{copiedKey === 'code' ? 'Disalin' : 'Salin'}</span>
                </button>
            </div>
            <div className="w-full min-w-0 overflow-x-auto px-4 py-3.5">
                <table className="w-full border-collapse">
                    <tbody>
                        {lines.map((tokens, idx) => (
                            <CodeLineRow key={idx} index={idx} tokens={tokens} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

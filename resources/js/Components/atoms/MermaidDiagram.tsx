import { useEffect, useId, useState } from 'react';
import Icon from '@/Components/atoms/Icon';

let mermaidInitialized = false;

const MERMAID_CONFIG = {
    startOnLoad: false,
    securityLevel: 'strict' as const,
    theme: 'base' as const,
    themeVariables: {
        primaryColor: '#EEF5FF',
        primaryTextColor: '#141416',
        primaryBorderColor: '#1A76FF',
        lineColor: '#5E626A',
        secondaryColor: '#DCFCE7',
        tertiaryColor: '#F6F7F9',
        fontFamily: 'Plus Jakarta Sans, Inter, sans-serif',
        fontSize: '13px',
    },
};

async function renderMermaidSvg(id: string, code: string): Promise<string> {
    const { default: mermaid } = await import('mermaid');
    if (!mermaidInitialized) {
        mermaid.initialize(MERMAID_CONFIG);
        mermaidInitialized = true;
    }
    const { svg } = await mermaid.render(id, code.trim());
    return svg;
}

function DiagramToolbar({
    showSource,
    expanded,
    onToggleSource,
    onToggleExpand,
}: {
    showSource: boolean;
    expanded: boolean;
    onToggleSource: () => void;
    onToggleExpand: () => void;
}) {
    return (
        <div className="flex items-center justify-between border-b border-[#EAECEF] bg-[#F6F7F9] px-4 py-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5E626A]">
                Diagram Alur
            </span>
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={onToggleSource}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#5E626A] transition hover:bg-white hover:text-[#141416]"
                >
                    <Icon name="code" className="h-3 w-3" />
                    <span>{showSource ? 'Lihat Diagram' : 'Sumber'}</span>
                </button>
                <button
                    type="button"
                    onClick={onToggleExpand}
                    aria-label={expanded ? 'Perkecil diagram' : 'Perbesar diagram'}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#5E626A] transition hover:bg-white hover:text-[#141416]"
                >
                    <Icon name={expanded ? 'minimize' : 'maximize'} className="h-3 w-3" />
                    <span>{expanded ? 'Normal' : 'Perbesar'}</span>
                </button>
            </div>
        </div>
    );
}

export default function MermaidDiagram({ code }: { code: string }) {
    const reactId = useId().replace(/:/g, '');
    const [svg, setSvg] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [showSource, setShowSource] = useState(false);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let active = true;
        setError(null);
        renderMermaidSvg(`mermaid-${reactId}`, code)
            .then((result) => active && setSvg(result))
            .catch((err: unknown) => active && setError(err instanceof Error ? err.message : 'Gagal merender diagram.'));
        return () => {
            active = false;
        };
    }, [code, reactId]);

    return (
        <div className="my-4 overflow-hidden rounded-2xl border border-[#EAECEF] bg-white">
            <DiagramToolbar
                showSource={showSource}
                expanded={expanded}
                onToggleSource={() => setShowSource((v) => !v)}
                onToggleExpand={() => setExpanded((v) => !v)}
            />
            {error || showSource ? (
                <pre className="overflow-x-auto bg-[#FAFAFB] p-4 font-mono text-xs leading-relaxed text-[#4C4C4C]">
                    <code>{error ? `${error}\n\n${code}` : code}</code>
                </pre>
            ) : svg ? (
                <div
                    className={`overflow-x-auto p-4 [&_svg]:mx-auto [&_svg]:h-auto ${expanded ? '[&_svg]:min-w-[680px]' : '[&_svg]:max-w-full'}`}
                    dangerouslySetInnerHTML={{ __html: svg }}
                />
            ) : (
                <div className="p-6 text-center text-xs text-[#767A82]">Memuat diagram...</div>
            )}
        </div>
    );
}

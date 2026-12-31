import { useEffect, useState } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import { FormTextarea } from '@/Components/atoms/FormControls';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';

type EditorMode = 'write' | 'split' | 'preview';

const MODE_OPTIONS: readonly SegmentOption<EditorMode>[] = [
    { value: 'write', label: 'Tulis', ariaLabel: 'Mode tulis Markdown' },
    { value: 'split', label: 'Split', ariaLabel: 'Mode tulis dan pratinjau' },
    { value: 'preview', label: 'Pratinjau', ariaLabel: 'Mode pratinjau penuh' },
];

const SNIPPETS = {
    diagram: '\n```mermaid\nflowchart LR\n    A["Input"] --> B["Proses"] --> C["Output"]\n```\n',
    table: '\n| Kolom 1 | Kolom 2 |\n|---|---|\n| Nilai A | Nilai B |\n',
    code: '\n```cpp\n#include <iostream>\n\nint main() {\n  std::cout << "Halo\\n";\n  return 0;\n}\n```\n',
} as const;

function useDebouncedValue(value: string, delayMs: number): string {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(id);
    }, [value, delayMs]);

    return debounced;
}

function appendSnippet(current: string, snippet: string, onChange: (next: string) => void): void {
    const prefix = current.trim() === '' ? '' : `${current.replace(/\n+$/, '')}\n`;
    onChange(`${prefix}${snippet.trimStart()}`);
}

function EditorToolbar({
    mode,
    onModeChange,
    onInsert,
}: {
    mode: EditorMode;
    onModeChange: (mode: EditorMode) => void;
    onInsert: (snippet: string) => void;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedSwitcher value={mode} options={MODE_OPTIONS} onChange={onModeChange} />
            <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => onInsert(SNIPPETS.diagram)} className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4C4C4C] hover:bg-[#F6F7F9]">
                    + Diagram
                </button>
                <button type="button" onClick={() => onInsert(SNIPPETS.table)} className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4C4C4C] hover:bg-[#F6F7F9]">
                    + Tabel
                </button>
                <button type="button" onClick={() => onInsert(SNIPPETS.code)} className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4C4C4C] hover:bg-[#F6F7F9]">
                    + Kode
                </button>
            </div>
        </div>
    );
}

export default function MarkdownPreviewEditor({
    value,
    onChange,
    rows = 6,
    placeholder = 'Tulis Markdown, LaTeX ($...$), tabel, atau blok ```mermaid ...',
    required = false,
}: {
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    placeholder?: string;
    required?: boolean;
}) {
    const [mode, setMode] = useState<EditorMode>('split');
    const previewContent = useDebouncedValue(value, 180);

    return (
        <div className="space-y-2.5">
            <EditorToolbar
                mode={mode}
                onModeChange={setMode}
                onInsert={(snippet) => appendSnippet(value, snippet, onChange)}
            />
            <div className={`grid gap-3 ${mode === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
                {mode !== 'preview' && (
                    <FormTextarea
                        rows={rows}
                        required={required}
                        placeholder={placeholder}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="font-mono text-xs"
                    />
                )}
                {mode !== 'write' && (
                    <div className="min-h-[140px] rounded-2xl border border-[#EAECEF] bg-[#FAFAFB] p-4">
                        {previewContent.trim() ? (
                            <MarkdownRenderer content={previewContent} />
                        ) : (
                            <p className="text-xs text-[#767A82]">Pratinjau Markdown &amp; Mermaid akan tampil di sini.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

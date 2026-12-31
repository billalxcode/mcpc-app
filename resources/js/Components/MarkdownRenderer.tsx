import 'katex/dist/katex.min.css';
import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import SyntaxCodeBlock from '@/Components/atoms/SyntaxCodeBlock';
import MermaidDiagram from '@/Components/atoms/MermaidDiagram';

function extractCodeText(children: ReactNode): string {
    if (typeof children === 'string') {
        return children;
    }
    if (isValidElement<{ children?: ReactNode }>(children)) {
        return extractCodeText(children.props.children);
    }
    if (Array.isArray(children)) {
        return children.map(extractCodeText).join('');
    }
    return '';
}

function extractCodeLanguage(children: ReactNode): string {
    if (!isValidElement<{ className?: string }>(children)) {
        return '';
    }
    const match = /language-([a-zA-Z0-9+#-]+)/.exec(children.props.className ?? '');
    return match?.[1] ?? '';
}

function CodeBlock({ children }: { children?: ReactNode }) {
    const raw = extractCodeText(children).replace(/\n$/, '');
    const language = extractCodeLanguage(children);

    if (language.toLowerCase() === 'mermaid') {
        return <MermaidDiagram code={raw} />;
    }

    return <SyntaxCodeBlock code={raw} language={language} />;
}

type MarkdownSegment =
    | { kind: 'markdown'; text: string }
    | { kind: 'table'; headers: string[]; rows: string[][] };

function isTableSeparator(line: string): boolean {
    return /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line: string): string[] {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map((cell) => cell.trim());
}

function readTableBlock(lines: string[], start: number): { headers: string[]; rows: string[][]; nextIndex: number } {
    const headers = splitTableRow(lines[start]);
    const rows: string[][] = [];
    let idx = start + 2;
    while (idx < lines.length && lines[idx].includes('|') && lines[idx].trim() !== '') {
        rows.push(splitTableRow(lines[idx]));
        idx += 1;
    }
    return { headers, rows, nextIndex: idx };
}

function parseMarkdownSegments(content: string): MarkdownSegment[] {
    const lines = content.split('\n');
    const segments: MarkdownSegment[] = [];
    const buffer: string[] = [];
    let inFence = false;
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        if (line.trim().startsWith('```')) {
            inFence = !inFence;
        }
        if (!inFence && i + 1 < lines.length && line.includes('|') && isTableSeparator(lines[i + 1])) {
            if (buffer.length > 0) {
                segments.push({ kind: 'markdown', text: buffer.splice(0).join('\n') });
            }
            const table = readTableBlock(lines, i);
            segments.push({ kind: 'table', headers: table.headers, rows: table.rows });
            i = table.nextIndex;
            continue;
        }
        buffer.push(line);
        i += 1;
    }
    if (buffer.length > 0) {
        segments.push({ kind: 'markdown', text: buffer.join('\n') });
    }
    return segments;
}

function InlineParagraph({ children }: { children?: ReactNode }) {
    return <>{children}</>;
}

function InlineCell({ text }: { text: string }) {
    return (
        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={{ p: InlineParagraph }}>
            {text}
        </ReactMarkdown>
    );
}

function MarkdownTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
    return (
        <div className="my-4 overflow-x-auto rounded-2xl border border-[#EAECEF] bg-white">
            <table className="w-full border-collapse text-left text-[13.5px]">
                <thead className="border-b border-[#EAECEF] bg-[#F6F7F9] text-xs font-semibold text-[#141416]">
                    <tr>
                        {headers.map((header, idx) => (
                            <th key={idx} className="px-4 py-2.5 whitespace-nowrap">
                                <InlineCell text={header} />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF] text-[#374151]">
                    {rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="transition-colors hover:bg-[#FAFAFB]">
                            {headers.map((_, colIdx) => (
                                <td key={colIdx} className="px-4 py-2.5 align-top">
                                    <InlineCell text={row[colIdx] ?? ''} />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function MarkdownRenderer({ content }: { content: string }) {
    const segments = parseMarkdownSegments(content);

    return (
        <div className="space-y-3.5 text-[14.5px] leading-relaxed text-[#374151] [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[#141416] [&_h3]:mt-4 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-[#141416] [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:rounded-2xl [&_blockquote]:bg-[#F6F7F9] [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:text-sm [&_blockquote]:text-[#4C4C4C] [&_code]:rounded-md [&_code]:bg-[#F2F2F2] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12.5px] [&_code]:text-[#141416] [&_strong]:font-semibold [&_strong]:text-[#141416]">
            {segments.map((segment, idx) =>
                segment.kind === 'table' ? (
                    <MarkdownTable key={idx} headers={segment.headers} rows={segment.rows} />
                ) : (
                    <ReactMarkdown key={idx} remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={{ pre: CodeBlock }}>
                        {segment.text}
                    </ReactMarkdown>
                ),
            )}
        </div>
    );
}

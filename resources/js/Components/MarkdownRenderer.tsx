import 'katex/dist/katex.min.css';
import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { useClipboard } from '@/hooks/useClipboard';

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

function CodeBlock({ children }: { children?: ReactNode }) {
    const { copiedKey, copy } = useClipboard();
    const raw = extractCodeText(children).replace(/\n$/, '');

    return (
        <div className="group relative my-4 overflow-hidden rounded-2xl bg-[#1E1D22]">
            <button
                type="button"
                onClick={() => copy('code', raw)}
                className="absolute right-3 top-3 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-white/22"
            >
                {copiedKey === 'code' ? 'Disalin' : 'Salin'}
            </button>
            <pre className="overflow-x-auto p-4 pr-16 font-mono text-[13px] leading-relaxed text-[#F4F5F7] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[#F4F5F7]">
                {children}
            </pre>
        </div>
    );
}

export default function MarkdownRenderer({ content }: { content: string }) {
    return (
        <div className="space-y-3.5 text-[14.5px] leading-relaxed text-[#374151] [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[#141416] [&_h3]:mt-4 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-[#141416] [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:rounded-md [&_code]:bg-[#F2F2F2] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12.5px] [&_code]:text-[#141416] [&_strong]:font-semibold [&_strong]:text-[#141416]">
            <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{ pre: CodeBlock }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

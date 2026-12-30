import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import CodeMirror from '@uiw/react-codemirror';
import { useState, type FormEvent } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';

interface SampleCase {
    id: number;
    input: string;
    output: string;
}

interface ProblemDetail {
    id: number;
    slug: string;
    title: string;
    statement_md: string;
    editorial_md?: string | null;
    can_view_editorial?: boolean;
    time_limit_ms: number;
    memory_limit_kb: number;
    scoring_type: 'icpc' | 'ioi';
    samples: SampleCase[];
}

interface LanguageOption {
    code: string;
    name: string;
}

interface RecentSubmission {
    id: number;
    verdict: string;
    verdict_label: string;
    score: number;
    created_at: string | null;
}

const TEMPLATES: Record<string, string> = {
    cpp20: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`,
    cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`,
    c11: `#include <stdio.h>

int main(void) {
    return 0;
}
`,
    python3: `import sys


def main() -> None:
    data = sys.stdin.read().split()
    _ = data


if __name__ == "__main__":
    main()
`,
};

export default function Show({
    problem,
    languages,
    recentSubmissions,
    contestContext,
}: {
    problem: ProblemDetail;
    languages: LanguageOption[];
    recentSubmissions: RecentSubmission[];
    contestContext?: { id: number; slug: string; title: string };
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const initialLang = languages[0]?.code ?? 'cpp20';

    const { data, setData, post, processing, errors } = useForm<{
        language_code: string;
        source_code: string;
        source_file: File | null;
        contest_id: number | null;
    }>({
        language_code: initialLang,
        source_code: TEMPLATES[initialLang] ?? TEMPLATES.cpp20,
        source_file: null,
        contest_id: contestContext?.id ?? null,
    });

    const handleLanguageChange = (nextLang: string) => {
        const currentTemplate = TEMPLATES[data.language_code];
        const shouldReplaceCode =
            data.source_code.trim() === '' ||
            data.source_code === currentTemplate;

        setData((prev) => ({
            ...prev,
            language_code: nextLang,
            source_code: shouldReplaceCode
                ? (TEMPLATES[nextLang] ?? prev.source_code)
                : prev.source_code,
        }));
    };

    const copyText = (key: string, value: string) => {
        navigator.clipboard?.writeText(value);
        setCopiedId(key);
        setTimeout(() => setCopiedId(null), 1500);
    };

    const submitSolution = (e: FormEvent) => {
        e.preventDefault();
        post(`/problems/${problem.slug}/submit`, {
            forceFormData: data.source_file !== null,
        });
    };

    return (
        <AppLayout>
            <Head title={problem.title} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                {contestContext && (
                    <div className="mb-4 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
                        <span>
                            Kontes: <strong>{contestContext.title}</strong>
                        </span>
                        <Link
                            href={`/contests/${contestContext.slug}`}
                            className="font-semibold hover:underline"
                        >
                            &larr; Kembali ke Kontes
                        </Link>
                    </div>
                )}
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <div className="rounded-xl border border-slate-200 bg-white p-6">
                            <div className="border-b border-slate-100 pb-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h1 className="text-2xl font-bold text-slate-900">
                                        {problem.title}
                                    </h1>
                                    <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold uppercase text-slate-700">
                                        {problem.scoring_type}
                                    </span>
                                </div>
                                <div className="mt-2 flex gap-4 font-mono text-xs text-slate-500">
                                    <span>
                                        Time Limit: {problem.time_limit_ms} ms
                                    </span>
                                    <span>
                                        Memory Limit:{' '}
                                        {Math.round(
                                            problem.memory_limit_kb / 1024,
                                        )}{' '}
                                        MB
                                    </span>
                                </div>
                            </div>

                            <div className="mt-5">
                                <MarkdownRenderer
                                    content={problem.statement_md}
                                />
                            </div>
                        </div>

                        {problem.samples.length > 0 && (
                            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Contoh Masukan &amp; Keluaran
                                </h2>
                                {problem.samples.map((sample, idx) => (
                                    <div
                                        key={sample.id}
                                        className="grid gap-4 sm:grid-cols-2"
                                    >
                                        <div>
                                            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                                                <span>
                                                    Contoh Masukan #{idx + 1}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        copyText(
                                                            `in-${sample.id}`,
                                                            sample.input,
                                                        )
                                                    }
                                                    className="text-blue-600 hover:underline"
                                                >
                                                    {copiedId ===
                                                    `in-${sample.id}`
                                                        ? 'Disalin'
                                                        : 'Salin'}
                                                </button>
                                            </div>
                                            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                                                {sample.input}
                                            </pre>
                                        </div>

                                        <div>
                                            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                                                <span>
                                                    Contoh Keluaran #{idx + 1}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        copyText(
                                                            `out-${sample.id}`,
                                                            sample.output,
                                                        )
                                                    }
                                                    className="text-blue-600 hover:underline"
                                                >
                                                    {copiedId ===
                                                    `out-${sample.id}`
                                                        ? 'Disalin'
                                                        : 'Salin'}
                                                </button>
                                            </div>
                                            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                                                {sample.output}
                                            </pre>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {problem.can_view_editorial && problem.editorial_md && (
                            <div className="rounded-xl border border-emerald-200 bg-white p-6 space-y-3">
                                <h2 className="text-base font-bold text-emerald-900">
                                    Editorial / Pembahasan
                                </h2>
                                <MarkdownRenderer
                                    content={problem.editorial_md}
                                />
                            </div>
                        )}
                    </div>

                    <div className="space-y-6 lg:col-span-5">
                        <div className="rounded-xl border border-slate-200 bg-white p-5">
                            <h2 className="text-base font-bold text-slate-900">
                                Kirim Solusi
                            </h2>

                            {auth.user ? (
                                <form
                                    onSubmit={submitSolution}
                                    className="mt-4 space-y-4"
                                >
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Bahasa
                                        </label>
                                        <select
                                            value={data.language_code}
                                            onChange={(e) =>
                                                handleLanguageChange(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        >
                                            {languages.map((lang) => (
                                                <option
                                                    key={lang.code}
                                                    value={lang.code}
                                                >
                                                    {lang.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Editor Kode
                                        </label>
                                        <div className="overflow-hidden rounded-lg border border-slate-300">
                                            <CodeMirror
                                                value={data.source_code}
                                                height="320px"
                                                theme={oneDark}
                                                extensions={[
                                                    data.language_code ===
                                                    'python3'
                                                        ? python()
                                                        : cpp(),
                                                ]}
                                                onChange={(value) =>
                                                    setData(
                                                        'source_code',
                                                        value,
                                                    )
                                                }
                                            />
                                        </div>
                                        {errors.source_code && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.source_code}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-600">
                                            Atau unggah file (.cpp, .c, .py)
                                        </label>
                                        <input
                                            type="file"
                                            accept=".cpp,.cc,.cxx,.c,.py,.txt"
                                            onChange={(e) =>
                                                setData(
                                                    'source_file',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                            className="mt-1 block w-full text-xs text-slate-600"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                    >
                                        {processing
                                            ? 'Mengirim...'
                                            : 'Submit Kode'}
                                    </button>
                                </form>
                            ) : (
                                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                                    Silakan{' '}
                                    <Link
                                        href="/login"
                                        className="font-semibold text-blue-600 hover:underline"
                                    >
                                        masuk
                                    </Link>{' '}
                                    terlebih dahulu untuk mengirim solusi.
                                </div>
                            )}
                        </div>

                        {recentSubmissions.length > 0 && (
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <h3 className="text-sm font-bold text-slate-900">
                                    Submission Terakhir Anda
                                </h3>
                                <div className="mt-3 divide-y divide-slate-100 text-xs">
                                    {recentSubmissions.map((sub) => (
                                        <div
                                            key={sub.id}
                                            className="flex items-center justify-between py-2"
                                        >
                                            <Link
                                                href={`/submissions/${sub.id}`}
                                                className="font-mono text-blue-600 hover:underline"
                                            >
                                                #{sub.id}
                                            </Link>
                                            <div className="flex items-center gap-2">
                                                <VerdictBadge
                                                    verdict={sub.verdict}
                                                    label={sub.verdict_label}
                                                />
                                                <span className="font-mono text-slate-500">
                                                    {sub.score}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

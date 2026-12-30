import { Head, Link } from '@inertiajs/react';
import Avatar from '@/Components/atoms/Avatar';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';

interface ProfileInfo {
    name: string;
    username: string;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    total_submissions: number;
}

interface SolvedProblem {
    slug: string;
    title: string;
    scoring_type: string;
}

interface RecentSubmission {
    id: number;
    problem_slug: string;
    problem_title: string;
    language_code: string;
    verdict: string;
    verdict_label: string;
    score: number;
    created_at: string | null;
}

export default function Show({
    profile,
    solvedProblems,
    recentSubmissions,
}: {
    profile: ProfileInfo;
    solvedProblems: SolvedProblem[];
    recentSubmissions: RecentSubmission[];
}) {
    return (
        <AppLayout>
            <Head title={`@${profile.username}`} />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
                <SurfaceCard className="flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Avatar name={profile.name} size="md" />
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-medium text-[#141416]">{profile.name}</h1>
                                <MajalengkaBadge verified={profile.is_majalengka_verified} />
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-[#767A82]">@{profile.username}</p>
                            <p className="mt-1.5 text-sm text-[#4C4C4C]">{profile.institution ?? 'Independen'}{profile.city ? `, ${profile.city}` : ''}</p>
                        </div>
                    </div>
                    <div className="flex gap-8 text-right">
                        <div><div className="text-xs text-[#767A82]">Soal Solved</div><div className="mt-1 text-3xl font-medium text-[#0A7A22] tabular-kpi">{profile.solved_count}</div></div>
                        <div><div className="text-xs text-[#767A82]">Total Submit</div><div className="mt-1 text-3xl font-medium text-[#141416] tabular-kpi">{profile.total_submissions}</div></div>
                    </div>
                </SurfaceCard>

                <SurfaceCard>
                    <h2 className="text-[17px] font-medium text-[#141416]">Soal Terselesaikan ({solvedProblems.length})</h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {solvedProblems.map((p) => (
                            <Link key={p.slug} href={`/problems/${p.slug}`} className="transition hover:opacity-85">
                                <Pill tone="emerald">{p.title}</Pill>
                            </Link>
                        ))}
                        {solvedProblems.length === 0 && <p className="text-sm text-[#767A82]">Belum ada soal yang diselesaikan.</p>}
                    </div>
                </SurfaceCard>

                <SurfaceCard padding="none" className="overflow-x-auto">
                    <div className="border-b border-[#EAECEF] bg-[#F6F7F9] px-6 py-3.5">
                        <h2 className="text-sm font-medium text-[#141416]">Aktivitas Submission Terakhir</h2>
                    </div>
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <tbody className="divide-y divide-[#EAECEF]">
                            {recentSubmissions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-[#F6F7F9]">
                                    <td className="px-6 py-3 font-mono text-xs"><Link href={`/submissions/${sub.id}`} className="font-semibold text-[#1A76FF] hover:underline">#{sub.id}</Link></td>
                                    <td className="px-4 py-3"><Link href={`/problems/${sub.problem_slug}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">{sub.problem_title}</Link></td>
                                    <td className="px-4 py-3"><Pill tone="chip" className="font-mono">{sub.language_code}</Pill></td>
                                    <td className="px-4 py-3"><VerdictBadge verdict={sub.verdict} label={sub.verdict_label} /></td>
                                    <td className="px-6 py-3 text-right font-mono text-xs font-semibold text-[#141416] tabular-kpi">{sub.score}</td>
                                </tr>
                            ))}
                            {recentSubmissions.length === 0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-[#767A82]">Belum ada submission.</td></tr>}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

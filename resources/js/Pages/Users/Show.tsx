import { Head, Link, router, usePage } from '@inertiajs/react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import BentoKpiCard from '@/Components/molecules/BentoKpiCard';
import PageHeader from '@/Components/molecules/PageHeader';
import ActivityTrendCard from '@/Components/organisms/dashboard/ActivityTrendCard';
import VerdictStatusCard from '@/Components/organisms/dashboard/VerdictStatusCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';
import type { ActivityTrendData, VerdictStatusData } from '@/types/dashboard';
import { formatDateTime, formatKb, formatMs } from '@/utils/format';

interface PublicProfileInfo {
    name: string;
    username: string;
    role: string;
    institution: string | null;
    city: string | null;
    avatar_url?: string | null;
    is_majalengka_verified: boolean;
    created_at: string | null;
    solved_count: number;
    public_problems_count: number;
    total_submissions: number;
    contests_count: number;
}

interface SolvedProblem {
    slug: string;
    title: string;
    scoring_type: string;
    difficulty: 'easy' | 'medium' | 'hard';
}

interface RecentSubmission {
    id: number;
    problem_slug: string;
    problem_title: string;
    language_code: string;
    verdict: string;
    verdict_label: string;
    score: number;
    max_time_ms: number | null;
    max_memory_kb: number | null;
    created_at: string | null;
}

const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    setter: 'Problem Setter',
    user: 'Peserta',
};

const DIFFICULTY_TONES: Record<SolvedProblem['difficulty'], PillTone> = {
    easy: 'emerald',
    medium: 'cobalt',
    hard: 'magenta',
};

function ProfileIdentityCard({ profile }: { profile: PublicProfileInfo }) {
    const location = [profile.institution ?? 'Independen', profile.city].filter(Boolean).join(', ');

    return (
        <SurfaceCard className="flex h-full min-w-0 flex-col justify-between gap-4 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                    <Avatar name={profile.name} src={profile.avatar_url} size="lg" />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="truncate text-2xl font-medium tracking-[-0.02em] text-[#141416]">{profile.name}</h1>
                            <Pill tone="chip">{ROLE_LABELS[profile.role] ?? 'Peserta'}</Pill>
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-[#767A82]">@{profile.username}</div>
                    </div>
                </div>
                <MajalengkaBadge verified={profile.is_majalengka_verified} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECEF] pt-3.5 text-xs text-[#4C4C4C]">
                <div className="space-y-0.5">
                    <div className="font-medium text-[#141416]">{location}</div>
                    {profile.created_at && (
                        <div className="text-[11px] text-[#767A82] tabular-kpi">Bergabung {formatDateTime(profile.created_at)}</div>
                    )}
                </div>
                <Button variant="outline" size="sm" href={`/submissions?username=${profile.username}`}>
                    <span>Semua Submission</span>
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                </Button>
            </div>
        </SurfaceCard>
    );
}

function SolvedProblemsBentoCard({ problems }: { problems: SolvedProblem[] }) {
    const easy = problems.filter((p) => p.difficulty === 'easy').length;
    const medium = problems.filter((p) => p.difficulty === 'medium').length;
    const hard = problems.filter((p) => p.difficulty === 'hard').length;

    return (
        <SurfaceCard className="flex min-h-[416px] min-w-0 flex-col justify-between gap-4 md:col-span-2 lg:col-span-1">
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[17px] font-medium text-[#141416]">Soal Terselesaikan</h2>
                    <Pill tone="emerald" className="font-mono tabular-kpi">{problems.length}</Pill>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#F6F7F9] p-3 text-center">
                    <div>
                        <div className="text-[11px] text-[#767A82]">Easy</div>
                        <div className="mt-0.5 font-mono text-sm font-semibold text-[#0A7A22] tabular-kpi">{easy}</div>
                    </div>
                    <div>
                        <div className="text-[11px] text-[#767A82]">Medium</div>
                        <div className="mt-0.5 font-mono text-sm font-semibold text-[#125AD6] tabular-kpi">{medium}</div>
                    </div>
                    <div>
                        <div className="text-[11px] text-[#767A82]">Hard</div>
                        <div className="mt-0.5 font-mono text-sm font-semibold text-[#C21862] tabular-kpi">{hard}</div>
                    </div>
                </div>
                {problems.length > 0 ? (
                    <div className="flex max-h-[210px] flex-wrap gap-2 overflow-y-auto pr-1">
                        {problems.map((p) => (
                            <Link key={p.slug} href={`/problems/${p.slug}`} className="transition hover:opacity-85">
                                <Pill tone={DIFFICULTY_TONES[p.difficulty]}>{p.title}</Pill>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-[#F6F7F9] p-4 text-center text-xs text-[#767A82]">
                        Belum menyelesaikan soal publik dengan status Accepted.
                    </div>
                )}
            </div>
            <Button variant="outline" size="sm" href="/problems" className="w-full justify-center">
                <span>Jelajahi Arsip Soal</span>
                <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
            </Button>
        </SurfaceCard>
    );
}

function SubmissionHistoryRow({ sub }: { sub: RecentSubmission }) {
    const scoreTone = sub.score >= 100 ? 'text-[#0A7A22]' : 'text-[#141416]';

    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <Link href={`/submissions/${sub.id}`} className="font-mono text-xs font-semibold text-[#1A76FF] hover:underline">
                    #{sub.id}
                </Link>
                {sub.created_at && (
                    <div className="mt-0.5 text-[11px] text-[#767A82] tabular-kpi">{formatDateTime(sub.created_at)}</div>
                )}
            </td>
            <td className="px-5 py-3.5">
                <Link href={`/problems/${sub.problem_slug}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                    {sub.problem_title}
                </Link>
            </td>
            <td className="hidden px-5 py-3.5 font-mono text-xs text-[#4C4C4C] sm:table-cell">{sub.language_code}</td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-2">
                    <VerdictBadge verdict={sub.verdict} label={sub.verdict_label} />
                    <span className={`font-mono text-xs font-semibold tabular-kpi ${scoreTone}`}>{sub.score}</span>
                </div>
            </td>
            <td className="hidden px-5 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi sm:table-cell">
                {formatMs(sub.max_time_ms)}, {formatKb(sub.max_memory_kb)}
            </td>
        </tr>
    );
}

interface EarnedCertificate {
    certificate_code: string;
    course_slug: string;
    course_title: string;
    final_score: number;
    issued_at: string | null;
}

function EarnedCertificatesSection({ certificates }: { certificates: readonly EarnedCertificate[] }) {
    if (certificates.length === 0) {
        return null;
    }

    return (
        <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-medium text-[#141416]">Sertifikat &amp; Badge Kelulusan</h2>
                <Pill tone="emerald">{certificates.length} Kursus Lulus</Pill>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {certificates.map((cert) => (
                    <Link
                        key={cert.certificate_code}
                        href={`/certificates/${cert.certificate_code}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-4 transition hover:border-[#141416]"
                    >
                        <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-[#141416]">{cert.course_title}</div>
                            <div className="mt-1 font-mono text-[11px] text-[#5E626A]">
                                Skor {cert.final_score}/100
                            </div>
                        </div>
                        <Pill tone="emerald" className="shrink-0">Lihat</Pill>
                    </Link>
                ))}
            </div>
        </SurfaceCard>
    );
}

export default function Show({
    profile,
    solvedProblems,
    recentSubmissions,
    verdictStatus,
    activityTrend,
    certificates = [],
}: {
    profile: PublicProfileInfo;
    solvedProblems: SolvedProblem[];
    recentSubmissions: RecentSubmission[];
    verdictStatus: VerdictStatusData;
    activityTrend: ActivityTrendData;
    certificates?: EarnedCertificate[];
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const isOwnProfile = auth.user?.username === profile.username;
    const solvePct = profile.public_problems_count > 0 ? Math.round((profile.solved_count / profile.public_problems_count) * 100) : 0;
    const acCount = verdictStatus.items.find((i) => i.key === 'accepted')?.count ?? 0;
    const acRate = verdictStatus.total > 0 ? Math.round((acCount / verdictStatus.total) * 100) : 0;

    return (
        <AppLayout>
            <Head title={`@${profile.username}`} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title={`@${profile.username}`}
                    actions={
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" href="/leaderboard">
                                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                                <span>Leaderboard</span>
                            </Button>
                            {isOwnProfile && (
                                <Button variant="obsidian" size="sm" href="/profile">
                                    <span>Edit Profil</span>
                                </Button>
                            )}
                        </div>
                    }
                />

                <section aria-label="Identitas dan ringkasan peserta" className="grid gap-6 lg:grid-cols-12">
                    <ProfileIdentityCard profile={profile} />
                    <div className="min-w-0 lg:col-span-3">
                        <BentoKpiCard
                            title="Soal Terselesaikan"
                            value={profile.solved_count}
                            icon="folder-problem"
                            tone="emerald"
                            href="/problems"
                            actionLabel="Lihat arsip soal"
                            tooltip="Arsip soal"
                            footerIcon="infinity"
                            footerLabel={`dari ${profile.public_problems_count} soal publik`}
                            footerChip={`${solvePct}%`}
                        />
                    </div>
                    <div className="min-w-0 lg:col-span-3">
                        <BentoKpiCard
                            title="Partisipasi Kontes"
                            value={profile.contests_count}
                            icon="trophy"
                            tone="cobalt"
                            href="/contests"
                            actionLabel="Lihat daftar kontes"
                            tooltip="Kontes"
                            footerIcon="clipboard-task"
                            footerLabel={`${profile.total_submissions} total submit`}
                            footerChip={`${acRate}% AC`}
                        />
                    </div>
                </section>

                <section aria-label="Analitik aktivitas peserta" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <VerdictStatusCard
                        title="Distribusi Verdict"
                        data={verdictStatus}
                        onSelectKey={(key) => {
                            const verdict = key === 'accepted' ? 'accepted' : key === 'rejected' ? 'wrong_answer' : '';
                            router.get('/submissions', { username: profile.username, verdict });
                        }}
                    />
                    <ActivityTrendCard data={activityTrend} />
                    <SolvedProblemsBentoCard problems={solvedProblems} />
                </section>

                <EarnedCertificatesSection certificates={certificates} />

                <SurfaceCard padding="none" className="overflow-x-auto">
                    <div className="border-b border-[#EAECEF] bg-[#F6F7F9] px-5 py-3.5">
                        <h2 className="text-sm font-medium text-[#141416]">Aktivitas Submission Terakhir</h2>
                    </div>
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                            <tr>
                                <th className="px-5 py-3.5">Waktu, ID</th>
                                <th className="px-5 py-3.5">Soal</th>
                                <th className="hidden px-5 py-3.5 sm:table-cell">Bahasa</th>
                                <th className="px-5 py-3.5">Verdict, Skor</th>
                                <th className="hidden px-5 py-3.5 text-right sm:table-cell">Eksekusi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {recentSubmissions.map((sub) => <SubmissionHistoryRow key={sub.id} sub={sub} />)}
                            {recentSubmissions.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-5 py-8 text-center text-sm text-[#767A82]">
                                        Belum ada submission.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

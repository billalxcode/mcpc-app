import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import BentoKpiCard from '@/Components/molecules/BentoKpiCard';
import FormField from '@/Components/molecules/FormField';
import PageHeader from '@/Components/molecules/PageHeader';
import VerdictStatusCard from '@/Components/organisms/dashboard/VerdictStatusCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { VerdictStatusData } from '@/types/dashboard';
import { formatDateTime } from '@/utils/format';

interface ProfileData {
    name: string;
    username: string;
    email: string;
    role: string;
    institution: string | null;
    city: string | null;
    avatar_url?: string | null;
    is_majalengka_verified: boolean;
    majalengka_verified_at: string | null;
    created_at: string | null;
    solved_count: number;
    total_submissions: number;
    contests_count: number;
}

const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    setter: 'Problem Setter',
    user: 'Peserta',
};

function AvatarUploadControl({ avatarUrl }: { avatarUrl?: string | null }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const { errors } = usePage<{ errors?: { avatar?: string } }>().props;

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        setBusy(true);
        router.post('/profile/avatar', { avatar: file }, { forceFormData: true, preserveScroll: true, onFinish: () => setBusy(false) });
        e.target.value = '';
    };

    const handleRemove = () => {
        setBusy(true);
        router.delete('/profile/avatar', { preserveScroll: true, onFinish: () => setBusy(false) });
    };

    return (
        <div className="mt-2.5 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
                <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} className="sr-only" aria-label="Pilih file foto profil" />
                <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="min-h-[36px] rounded-full bg-[#F2F2F2] px-3 text-xs font-medium text-[#141416] hover:bg-[#E5E7EB] disabled:opacity-50">
                    {busy ? 'Mengunggah...' : avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}
                </button>
                {avatarUrl && (
                    <button type="button" disabled={busy} onClick={handleRemove} className="min-h-[36px] rounded-full px-3 text-xs font-medium text-[#C82333] hover:bg-[#FEE2E2] disabled:opacity-50">
                        Hapus Foto
                    </button>
                )}
            </div>
            {errors?.avatar && <p className="text-xs text-[#C82333]">{errors.avatar}</p>}
        </div>
    );
}

function AccountIdentityHeader({ profile }: { profile: ProfileData }) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
            <div className="flex min-w-0 items-start gap-4">
                <Avatar name={profile.name} src={profile.avatar_url} size="lg" />
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-xl font-medium tracking-[-0.02em] text-[#141416]">{profile.name}</h2>
                        <Pill tone="chip">{ROLE_LABELS[profile.role] ?? 'Peserta'}</Pill>
                    </div>
                    <div className="mt-1 font-mono text-xs text-[#767A82]">@{profile.username}</div>
                    <AvatarUploadControl avatarUrl={profile.avatar_url} />
                </div>
            </div>
            {profile.is_majalengka_verified ? <MajalengkaBadge verified /> : <Pill tone="neutral">Kategori Umum</Pill>}
        </div>
    );
}

function AccountMetaStrip({ profile }: { profile: ProfileData }) {
    return (
        <div className="mt-5 grid gap-3 rounded-2xl bg-[#F6F7F9] p-4 sm:grid-cols-2">
            <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#767A82]">Email Akun</div>
                <div className="mt-0.5 truncate text-xs font-medium text-[#141416]">{profile.email}</div>
            </div>
            <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#767A82]">Bergabung Sejak</div>
                <div className="mt-0.5 text-xs font-medium text-[#141416] tabular-kpi">
                    {profile.created_at ? formatDateTime(profile.created_at) : '-'}
                </div>
            </div>
        </div>
    );
}

function RegionalStatusCard({ profile }: { profile: ProfileData }) {
    return (
        <SurfaceCard className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-medium text-[#141416]">Verifikasi Regional</h2>
                {profile.is_majalengka_verified ? <MajalengkaBadge verified /> : <Pill tone="neutral">Umum</Pill>}
            </div>
            <p className="text-xs leading-relaxed text-[#767A82]">
                {profile.is_majalengka_verified
                    ? `Akun terverifikasi sebagai peserta regional Majalengka${profile.majalengka_verified_at ? ` pada ${formatDateTime(profile.majalengka_verified_at)}` : ''}.`
                    : 'Isi kota dan instansi Majalengka agar admin dapat memverifikasi keikutsertaan leaderboard regional.'}
            </p>
        </SurfaceCard>
    );
}

export default function Edit({
    profile,
    verdictStatus,
}: {
    profile: ProfileData;
    verdictStatus: VerdictStatusData;
}) {
    const { data, setData, patch, processing, errors, isDirty, recentlySuccessful, reset } = useForm({
        name: profile.name,
        institution: profile.institution ?? '',
        city: profile.city ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        patch('/profile', { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Profil Peserta" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Profil Peserta"
                    actions={
                        <Button variant="outline" size="sm" href={`/users/${profile.username}`}>
                            <span>Lihat Profil Publik</span>
                            <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                        </Button>
                    }
                />

                <section aria-label="Ringkasan aktivitas akun" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <BentoKpiCard
                        title="Soal Terselesaikan"
                        value={profile.solved_count}
                        icon="folder-problem"
                        tone="emerald"
                        href="/problems"
                        actionLabel="Buka arsip soal"
                        tooltip="Arsip soal"
                        footerIcon="check-circle"
                        footerLabel="Status Accepted"
                        footerChip="AC"
                    />
                    <BentoKpiCard
                        title="Total Submission"
                        value={profile.total_submissions}
                        icon="clipboard-task"
                        tone="cobalt"
                        href={`/submissions?username=${profile.username}`}
                        actionLabel="Lihat riwayat submission saya"
                        tooltip="Riwayat"
                        footerIcon="code"
                        footerLabel={`@${profile.username}`}
                        footerChip="Riwayat"
                    />
                    <BentoKpiCard
                        title="Partisipasi Kontes"
                        value={profile.contests_count}
                        icon="trophy"
                        tone="magenta"
                        href="/contests"
                        actionLabel="Buka daftar kontes"
                        tooltip="Kontes"
                        footerIcon="calendar"
                        footerLabel="Kontes terdaftar"
                        footerChip={profile.is_majalengka_verified ? 'Majalengka' : 'Umum'}
                    />
                </section>

                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    <SurfaceCard className="min-w-0 lg:col-span-7 sm:p-8">
                        <AccountIdentityHeader profile={profile} />
                        <AccountMetaStrip profile={profile} />

                        <form onSubmit={submit} className="mt-6 space-y-4">
                            <FormField label="Nama Lengkap" htmlFor="name" error={errors.name}>
                                <FormInput id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            </FormField>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField label="Sekolah, Kampus, atau Komunitas" htmlFor="institution" error={errors.institution}>
                                    <FormInput id="institution" type="text" value={data.institution} onChange={(e) => setData('institution', e.target.value)} placeholder="Contoh: SMAN 1 Majalengka" />
                                </FormField>
                                <FormField label="Kota atau Kabupaten" htmlFor="city" error={errors.city}>
                                    <FormInput id="city" type="text" value={data.city} onChange={(e) => setData('city', e.target.value)} placeholder="Contoh: Majalengka" />
                                </FormField>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button type="submit" variant="obsidian" disabled={processing || !isDirty}>
                                    {processing ? 'Menyimpan...' : 'Simpan Profil'}
                                </Button>
                                {isDirty && (
                                    <Button type="button" variant="ghost" size="sm" onClick={() => reset()}>
                                        Batal
                                    </Button>
                                )}
                                {recentlySuccessful && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A7A22]">
                                        <Icon name="check-circle" className="h-4 w-4" />
                                        <span>Perubahan tersimpan</span>
                                    </span>
                                )}
                            </div>
                        </form>
                    </SurfaceCard>

                    <div className="min-w-0 space-y-6 lg:col-span-5">
                        <VerdictStatusCard
                            title="Statistik Submission Saya"
                            data={verdictStatus}
                            onSelectKey={(key) => {
                                const verdict = key === 'accepted' ? 'accepted' : key === 'rejected' ? 'wrong_answer' : '';
                                router.get('/submissions', { username: profile.username, verdict });
                            }}
                        />
                        <RegionalStatusCard profile={profile} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

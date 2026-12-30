import { Head, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import PageHeader from '@/Components/molecules/PageHeader';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { UserRole } from '@/types';

interface ParticipantRow {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
    majalengka_verified_at: string | null;
}

function toggleVerification(userId: number): void {
    router.patch(`/admin/participants/${userId}/verify-majalengka`, {}, { preserveScroll: true });
}

function ParticipantRowItem({ participant }: { participant: ParticipantRow }) {
    return (
        <tr className="hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                    <Avatar name={participant.name} size="sm" />
                    <div>
                        <div className="font-medium text-[#141416]">{participant.name}</div>
                        <div className="font-mono text-xs text-[#767A82]">@{participant.username}</div>
                    </div>
                </div>
            </td>
            <td className="px-5 py-3.5 text-[#4C4C4C]">{participant.institution ?? '-'}</td>
            <td className="px-5 py-3.5 text-[#4C4C4C]">{participant.city ?? '-'}</td>
            <td className="px-5 py-3.5">
                {participant.is_majalengka_verified ? <MajalengkaBadge verified /> : <Pill tone="neutral">Umum</Pill>}
            </td>
            <td className="px-5 py-3.5 text-right">
                <Button variant={participant.is_majalengka_verified ? 'outline' : 'obsidian'} size="sm" onClick={() => toggleVerification(participant.id)}>
                    {participant.is_majalengka_verified ? 'Cabut Verifikasi' : 'Verifikasi Majalengka'}
                </Button>
            </td>
        </tr>
    );
}

export default function Index({ participants, filters }: { participants: ParticipantRow[]; filters: { search: string } }) {
    const [search, setSearch] = useState(filters.search);
    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/admin/participants', { search }, { preserveState: true, replace: true });
    };

    return (
        <AppLayout>
            <Head title="Verifikasi Peserta Majalengka" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Verifikasi Wilayah Majalengka"
                    subtitle="Kelola status peserta terverifikasi Majalengka Regional untuk filter scoreboard."
                    actions={
                        <form onSubmit={handleSearch} className="flex items-center gap-2">
                            <FormInput type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, username, kota..." aria-label="Cari peserta" className="w-56 !rounded-full" />
                            <Button type="submit" variant="obsidian" size="sm">Cari</Button>
                        </form>
                    }
                />
                <SurfaceCard padding="none" className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                            <tr>
                                <th className="px-5 py-3.5">Peserta</th>
                                <th className="px-5 py-3.5">Institusi</th>
                                <th className="px-5 py-3.5">Kota</th>
                                <th className="px-5 py-3.5">Status Wilayah</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {participants.map((p) => <ParticipantRowItem key={p.id} participant={p} />)}
                            {participants.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#767A82]">Tidak ada peserta ditemukan.</td></tr>}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

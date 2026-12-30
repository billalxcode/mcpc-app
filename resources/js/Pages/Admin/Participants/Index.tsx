import { Head, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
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

export default function Index({
    participants,
    filters,
}: {
    participants: ParticipantRow[];
    filters: { search: string };
}) {
    const [search, setSearch] = useState(filters.search);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/participants',
            { search },
            { preserveState: true, replace: true },
        );
    };

    const toggleVerification = (userId: number) => {
        router.patch(
            `/admin/participants/${userId}/verify-majalengka`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <AppLayout>
            <Head title="Verifikasi Peserta Majalengka" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Verifikasi Wilayah Majalengka
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola status peserta terverifikasi Majalengka
                            Regional untuk filter scoreboard.
                        </p>
                    </div>

                    <form onSubmit={handleSearch} className="flex gap-2">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, username, kota..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Cari
                        </button>
                    </form>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Peserta</th>
                                <th className="px-4 py-3">Institusi</th>
                                <th className="px-4 py-3">Kota</th>
                                <th className="px-4 py-3">Status Wilayah</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {participants.map((participant) => (
                                <tr key={participant.id}>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-900">
                                            {participant.name}
                                        </div>
                                        <div className="font-mono text-xs text-slate-500">
                                            @{participant.username}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {participant.institution ?? '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {participant.city ?? '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {participant.is_majalengka_verified ? (
                                            <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Majalengka Regional
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                Umum
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleVerification(
                                                    participant.id,
                                                )
                                            }
                                            className={`rounded-md px-3 py-1 text-xs font-semibold ${
                                                participant.is_majalengka_verified
                                                    ? 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                            }`}
                                        >
                                            {participant.is_majalengka_verified
                                                ? 'Cabut Verifikasi'
                                                : 'Verifikasi Majalengka'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {participants.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Tidak ada peserta ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

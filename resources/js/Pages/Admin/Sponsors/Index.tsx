import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface SponsorRow {
    id: number;
    name: string;
    logo_url: string | null;
    website_url: string | null;
    tier: string;
    is_active: boolean;
    order: number;
}

export default function Index({ sponsors }: { sponsors: SponsorRow[] }) {
    const form = useForm<{
        name: string;
        website_url: string;
        tier: 'platinum' | 'gold' | 'community';
        logo: File | null;
    }>({
        name: '',
        website_url: '',
        tier: 'community',
        logo: null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/sponsors', {
            forceFormData: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <AppLayout>
            <Head title="Kelola Sponsor" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Sponsor &amp; Partner Daerah
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Sponsor aktif akan ditampilkan di halaman beranda MCPC.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="rounded-xl border border-slate-200 bg-white p-6 grid gap-4 sm:grid-cols-4 items-end"
                >
                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Nama Sponsor
                        </label>
                        <input
                            type="text"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Website URL
                        </label>
                        <input
                            type="url"
                            value={form.data.website_url}
                            onChange={(e) =>
                                form.setData('website_url', e.target.value)
                            }
                            placeholder="https://..."
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Tier
                        </label>
                        <select
                            value={form.data.tier}
                            onChange={(e) =>
                                form.setData(
                                    'tier',
                                    e.target.value as
                                        | 'platinum'
                                        | 'gold'
                                        | 'community',
                                )
                            }
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        >
                            <option value="platinum">Platinum</option>
                            <option value="gold">Gold</option>
                            <option value="community">Community</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Logo (Opsional)
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                form.setData(
                                    'logo',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                            className="mt-1 block w-full text-xs"
                        />
                    </div>
                    <div className="sm:col-span-4">
                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            + Tambah Sponsor
                        </button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Sponsor</th>
                                <th className="px-4 py-3">Tier</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sponsors.map((sponsor) => (
                                <tr key={sponsor.id}>
                                    <td className="px-4 py-3 font-medium text-slate-900">
                                        {sponsor.name}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs uppercase text-slate-600">
                                        {sponsor.tier}
                                    </td>
                                    <td className="px-4 py-3">
                                        {sponsor.is_active ? (
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Aktif
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                                                Nonaktif
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    `/admin/sponsors/${sponsor.id}/toggle`,
                                                )
                                            }
                                            className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                                        >
                                            Toggle
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.delete(
                                                    `/admin/sponsors/${sponsor.id}`,
                                                )
                                            }
                                            className="px-2.5 py-1 text-xs font-medium text-red-600"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

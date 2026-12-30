import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormField from '@/Components/ui/FormField';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

type SponsorTier = 'platinum' | 'gold' | 'community';

interface SponsorRow {
    id: number;
    name: string;
    logo_url: string | null;
    website_url: string | null;
    tier: string;
    is_active: boolean;
    order: number;
}

interface SponsorFormValues {
    name: string;
    website_url: string;
    tier: SponsorTier;
    logo: File | null;
}

function AddSponsorForm() {
    const form = useForm<SponsorFormValues>({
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
        <form
            onSubmit={submit}
            className="rounded-xl border border-slate-200 bg-white p-6 grid gap-4 sm:grid-cols-4 items-end"
        >
            <FormField label="Nama Sponsor" error={form.errors.name}>
                <input
                    type="text"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    required
                    className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
            </FormField>

            <FormField label="Website URL" error={form.errors.website_url}>
                <input
                    type="url"
                    value={form.data.website_url}
                    onChange={(e) => form.setData('website_url', e.target.value)}
                    placeholder="https://..."
                    className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
            </FormField>

            <FormField label="Tier">
                <select
                    value={form.data.tier}
                    onChange={(e) =>
                        form.setData('tier', e.target.value as SponsorTier)
                    }
                    className="block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                    <option value="platinum">Platinum</option>
                    <option value="gold">Gold</option>
                    <option value="community">Community</option>
                </select>
            </FormField>

            <FormField label="Logo (Opsional)">
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                        form.setData('logo', e.target.files?.[0] ?? null)
                    }
                    className="block w-full text-xs"
                />
            </FormField>

            <div className="sm:col-span-4">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    + Tambah Sponsor
                </button>
            </div>
        </form>
    );
}

function SponsorRowItem({ sponsor }: { sponsor: SponsorRow }) {
    const statusStyle = sponsor.is_active
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-slate-100 text-slate-500';

    return (
        <tr>
            <td className="px-4 py-3 font-medium text-slate-900">
                {sponsor.name}
            </td>
            <td className="px-4 py-3 font-mono text-xs uppercase text-slate-600">
                {sponsor.tier}
            </td>
            <td className="px-4 py-3">
                <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle}`}
                >
                    {sponsor.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
            </td>
            <td className="px-4 py-3 text-right space-x-2">
                <button
                    type="button"
                    onClick={() =>
                        router.patch(`/admin/sponsors/${sponsor.id}/toggle`)
                    }
                    className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                    Toggle
                </button>
                <button
                    type="button"
                    onClick={() => router.delete(`/admin/sponsors/${sponsor.id}`)}
                    className="px-2.5 py-1 text-xs font-medium text-red-600"
                >
                    Hapus
                </button>
            </td>
        </tr>
    );
}

export default function Index({ sponsors }: { sponsors: SponsorRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Sponsor" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
                <PageHeader
                    title="Sponsor & Partner Daerah"
                    subtitle="Sponsor aktif akan ditampilkan di halaman beranda MCPC."
                />

                <AddSponsorForm />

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
                                <SponsorRowItem
                                    key={sponsor.id}
                                    sponsor={sponsor}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

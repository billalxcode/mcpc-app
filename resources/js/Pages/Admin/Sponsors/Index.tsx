import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import PageHeader from '@/Components/molecules/PageHeader';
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
    const form = useForm<SponsorFormValues>({ name: '', website_url: '', tier: 'community', logo: null });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/sponsors', { forceFormData: true, onSuccess: () => form.reset() });
    };

    return (
        <SurfaceCard>
            <form onSubmit={submit} className="grid items-end gap-4 sm:grid-cols-4">
                <FormField label="Nama Sponsor" error={form.errors.name}><FormInput type="text" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></FormField>
                <FormField label="Website URL" error={form.errors.website_url}><FormInput type="url" value={form.data.website_url} onChange={(e) => form.setData('website_url', e.target.value)} placeholder="https://..." /></FormField>
                <FormField label="Tier">
                    <FormSelect value={form.data.tier} onChange={(e) => form.setData('tier', e.target.value as SponsorTier)}>
                        <option value="platinum">Platinum</option>
                        <option value="gold">Gold</option>
                        <option value="community">Community</option>
                    </FormSelect>
                </FormField>
                <FormField label="Logo (Opsional)"><input type="file" accept="image/*" onChange={(e) => form.setData('logo', e.target.files?.[0] ?? null)} className="block w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-2 text-xs" /></FormField>
                <div className="sm:col-span-4"><Button type="submit" variant="obsidian" size="sm" disabled={form.processing}>+ Tambah Sponsor</Button></div>
            </form>
        </SurfaceCard>
    );
}

function SponsorRowItem({ sponsor }: { sponsor: SponsorRow }) {
    return (
        <tr className="hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5 font-medium text-[#141416]">{sponsor.name}</td>
            <td className="px-5 py-3.5"><Pill tone="chip" className="font-mono uppercase">{sponsor.tier}</Pill></td>
            <td className="px-5 py-3.5"><Pill tone={sponsor.is_active ? 'emerald' : 'neutral'}>{sponsor.is_active ? 'Aktif' : 'Nonaktif'}</Pill></td>
            <td className="px-5 py-3.5 text-right space-x-2">
                <Button variant="outline" size="sm" onClick={() => router.patch(`/admin/sponsors/${sponsor.id}/toggle`)}>Toggle</Button>
                <Button variant="danger" size="sm" onClick={() => router.delete(`/admin/sponsors/${sponsor.id}`)}>Hapus</Button>
            </td>
        </tr>
    );
}

export default function Index({ sponsors }: { sponsors: SponsorRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Sponsor" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Sponsor dan Partner Daerah" subtitle="Sponsor aktif ditampilkan di halaman beranda MCPC." />
                <AddSponsorForm />
                <SurfaceCard padding="none" className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                            <tr>
                                <th className="px-5 py-3.5">Sponsor</th>
                                <th className="px-5 py-3.5">Tier</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {sponsors.map((sponsor) => <SponsorRowItem key={sponsor.id} sponsor={sponsor} />)}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

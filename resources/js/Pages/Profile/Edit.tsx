import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import AppLayout from '@/Layouts/AppLayout';

interface ProfileData {
    name: string;
    username: string;
    email: string;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
    majalengka_verified_at: string | null;
}

export default function Edit({ profile }: { profile: ProfileData }) {
    const { data, setData, patch, processing, errors } = useForm({
        name: profile.name,
        institution: profile.institution ?? '',
        city: profile.city ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        patch('/profile');
    };

    return (
        <AppLayout>
            <Head title="Profil Peserta" />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                <SurfaceCard className="mx-auto max-w-2xl sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-5">
                        <div>
                            <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">Profil Peserta</h1>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[#767A82]">
                                <span>@{profile.username}</span>
                                <span className="font-sans">({profile.email})</span>
                            </div>
                        </div>
                        {profile.is_majalengka_verified ? <MajalengkaBadge verified /> : <Pill tone="neutral">Kategori Umum</Pill>}
                    </div>
                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <FormField label="Nama Lengkap" htmlFor="name" error={errors.name}><FormInput id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} required /></FormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Sekolah, Kampus, atau Komunitas" htmlFor="institution" error={errors.institution}><FormInput id="institution" type="text" value={data.institution} onChange={(e) => setData('institution', e.target.value)} /></FormField>
                            <FormField label="Kota atau Kabupaten" htmlFor="city" error={errors.city}><FormInput id="city" type="text" value={data.city} onChange={(e) => setData('city', e.target.value)} /></FormField>
                        </div>
                        <div className="pt-2">
                            <Button type="submit" variant="obsidian" disabled={processing}>{processing ? 'Menyimpan...' : 'Simpan Profil'}</Button>
                        </div>
                    </form>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

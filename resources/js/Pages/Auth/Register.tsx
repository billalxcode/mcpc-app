import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import AppLayout from '@/Layouts/AppLayout';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '', username: '', email: '', institution: '', city: '', password: '', password_confirmation: '',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <AppLayout>
            <Head title="Daftar Akun" />
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
                <SurfaceCard className="mx-auto max-w-lg sm:p-8">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">Daftar Akun MCPC</h1>
                    <p className="mt-1.5 text-sm text-[#767A82]">Terbuka untuk umum. Peserta asal Majalengka dapat mengisi kota dan institusi untuk verifikasi kategori regional.</p>
                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Nama Lengkap" htmlFor="name" error={errors.name}><FormInput id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} required /></FormField>
                            <FormField label="Username" htmlFor="username" error={errors.username}><FormInput id="username" type="text" value={data.username} onChange={(e) => setData('username', e.target.value)} required /></FormField>
                        </div>
                        <FormField label="Email" htmlFor="email" error={errors.email}><FormInput id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required /></FormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Sekolah, Kampus, atau Komunitas" htmlFor="institution" error={errors.institution}><FormInput id="institution" type="text" value={data.institution} onChange={(e) => setData('institution', e.target.value)} placeholder="Contoh: Universitas Majalengka" /></FormField>
                            <FormField label="Kota atau Kabupaten" htmlFor="city" error={errors.city}><FormInput id="city" type="text" value={data.city} onChange={(e) => setData('city', e.target.value)} placeholder="Contoh: Majalengka" /></FormField>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Kata Sandi" htmlFor="password" error={errors.password}><FormInput id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} required /></FormField>
                            <FormField label="Konfirmasi Kata Sandi" htmlFor="password_confirmation"><FormInput id="password_confirmation" type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} required /></FormField>
                        </div>
                        <Button type="submit" variant="obsidian" disabled={processing} className="w-full">
                            {processing ? 'Mendaftarkan...' : 'Buat Akun'}
                        </Button>
                    </form>
                    <p className="mt-6 text-center text-sm text-[#767A82]">Sudah punya akun? <Link href="/login" className="font-medium text-[#141416] hover:underline">Masuk di sini</Link></p>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

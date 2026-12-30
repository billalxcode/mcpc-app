import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormField from '@/Components/ui/FormField';
import AppLayout from '@/Layouts/AppLayout';

const INPUT_CLS = 'block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({ name: '', username: '', email: '', institution: '', city: '', password: '', password_confirmation: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <AppLayout>
            <Head title="Daftar Akun" />
            <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                    <h1 className="text-xl font-bold text-slate-900">Daftar Akun MCPC</h1>
                    <p className="mt-1 text-sm text-slate-500">Terbuka untuk umum. Peserta asal Majalengka dapat mengisi kota dan institusi untuk verifikasi kategori regional.</p>
                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Nama Lengkap" htmlFor="name" error={errors.name}><input id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} required className={INPUT_CLS} /></FormField>
                            <FormField label="Username" htmlFor="username" error={errors.username}><input id="username" type="text" value={data.username} onChange={(e) => setData('username', e.target.value)} required className={INPUT_CLS} /></FormField>
                        </div>
                        <FormField label="Email" htmlFor="email" error={errors.email}><input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required className={INPUT_CLS} /></FormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Sekolah / Kampus / Komunitas" htmlFor="institution" error={errors.institution}><input id="institution" type="text" value={data.institution} onChange={(e) => setData('institution', e.target.value)} placeholder="Contoh: Universitas Majalengka" className={INPUT_CLS} /></FormField>
                            <FormField label="Kota / Kabupaten" htmlFor="city" error={errors.city}><input id="city" type="text" value={data.city} onChange={(e) => setData('city', e.target.value)} placeholder="Contoh: Majalengka" className={INPUT_CLS} /></FormField>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Kata Sandi" htmlFor="password" error={errors.password}><input id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} required className={INPUT_CLS} /></FormField>
                            <FormField label="Konfirmasi Kata Sandi" htmlFor="password_confirmation"><input id="password_confirmation" type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} required className={INPUT_CLS} /></FormField>
                        </div>
                        <button type="submit" disabled={processing} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{processing ? 'Mendaftarkan...' : 'Buat Akun'}</button>
                    </form>
                    <p className="mt-5 text-center text-sm text-slate-600">Sudah punya akun? <Link href="/login" className="font-semibold text-blue-600 hover:underline">Masuk di sini</Link></p>
                </div>
            </div>
        </AppLayout>
    );
}

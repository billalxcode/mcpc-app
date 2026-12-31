import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput, FormPasswordInput } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
import AppLayout from '@/Layouts/AppLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AppLayout>
            <Head title="Masuk" />
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
                <SurfaceCard className="mx-auto max-w-md sm:p-8">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#141416]">Masuk ke MCPC</h1>
                    <p className="mt-1.5 text-sm text-[#767A82]">Gunakan akun terdaftar untuk mengikuti latihan dan kontes.</p>
                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <FormField label="Email" htmlFor="email" error={errors.email}>
                            <FormInput id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required autoFocus />
                        </FormField>
                        <FormField label="Kata Sandi" htmlFor="password" hint="Lupa kata sandi? Hubungi panitia atau admin MCPC." error={errors.password}>
                            <FormPasswordInput id="password" value={data.password} onChange={(e) => setData('password', e.target.value)} required />
                        </FormField>
                        <FormCheckbox label="Ingat saya" checked={data.remember} onChange={(v) => setData('remember', v)} />
                        <Button type="submit" variant="obsidian" disabled={processing} className="w-full">
                            {processing ? 'Memproses...' : 'Masuk'}
                        </Button>
                    </form>
                    <p className="mt-6 text-center text-sm text-[#767A82]">
                        Belum punya akun? <Link href="/register" className="font-medium text-[#141416] hover:underline">Daftar sekarang</Link>
                    </p>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}

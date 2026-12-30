import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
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

            <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                Profil Peserta
                            </h1>
                            <p className="mt-1 font-mono text-sm text-slate-500">
                                @{profile.username} &bull; {profile.email}
                            </p>
                        </div>

                        {profile.is_majalengka_verified ? (
                            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Terverifikasi Majalengka Regional
                            </span>
                        ) : (
                            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                Kategori Umum
                            </span>
                        )}
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-slate-700"
                            >
                                Nama Lengkap
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                required
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="institution"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Sekolah / Kampus / Komunitas
                                </label>
                                <input
                                    id="institution"
                                    type="text"
                                    value={data.institution}
                                    onChange={(e) =>
                                        setData('institution', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                                />
                                {errors.institution && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.institution}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="city"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Kota / Kabupaten
                                </label>
                                <input
                                    id="city"
                                    type="text"
                                    value={data.city}
                                    onChange={(e) =>
                                        setData('city', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                                />
                                {errors.city && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.city}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Profil'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import type { SharedPageProps } from '@/types';

export default function AppLayout({ children }: PropsWithChildren) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const user = auth.user;

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-8">
                        <Link
                            href="/"
                            className="flex items-center gap-2 font-bold tracking-tight text-slate-900"
                        >
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 font-mono text-xs font-bold text-white">
                                MC
                            </span>
                            <span>MCPC</span>
                        </Link>
                        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
                            <Link
                                href="/courses"
                                className="text-slate-700 hover:text-blue-600"
                            >
                                Courses
                            </Link>
                            <Link
                                href="/problems"
                                className="text-slate-700 hover:text-blue-600"
                            >
                                Problems
                            </Link>
                            <Link
                                href="/contests"
                                className="text-slate-700 hover:text-blue-600"
                            >
                                Contests
                            </Link>
                            <Link
                                href="/submissions"
                                className="text-slate-700 hover:text-blue-600"
                            >
                                Submissions
                            </Link>
                            <Link
                                href="/leaderboard"
                                className="text-slate-700 hover:text-blue-600"
                            >
                                Leaderboard
                            </Link>
                            {(user?.role === 'admin' ||
                                user?.role === 'setter') && (
                                <>
                                    <Link
                                        href="/admin/courses"
                                        className="text-slate-700 hover:text-blue-600"
                                    >
                                        Kursus
                                    </Link>
                                    <Link
                                        href="/admin/problems"
                                        className="text-slate-700 hover:text-blue-600"
                                    >
                                        Soal
                                    </Link>
                                    <Link
                                        href="/admin/contests"
                                        className="text-slate-700 hover:text-blue-600"
                                    >
                                        Kontes
                                    </Link>
                                </>
                            )}
                            {user?.role === 'admin' && (
                                <>
                                    <Link
                                        href="/admin/participants"
                                        className="text-slate-700 hover:text-blue-600"
                                    >
                                        Wilayah
                                    </Link>
                                    <Link
                                        href="/admin/sponsors"
                                        className="text-slate-700 hover:text-blue-600"
                                    >
                                        Sponsor
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-3 text-sm font-medium">
                        {user ? (
                            <>
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                                >
                                    <span>{user.username}</span>
                                    {user.is_majalengka_verified && (
                                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                            MJL
                                        </span>
                                    )}
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-md px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                >
                                    Keluar
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-md px-3 py-1.5 text-slate-700 hover:bg-slate-100"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
                                >
                                    Daftar
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {(flash.success || flash.error) && (
                <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
                    {flash.success && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                            {flash.error}
                        </div>
                    )}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
                    <p>
                        Majalengka Competitive Programming Contests (MCPC)
                        &mdash; Komunitas Pemrograman Kompetitif Majalengka
                    </p>
                    <p className="font-mono text-slate-400">
                        Laravel 13 &bull; Inertia React &bull; mcpcbox
                    </p>
                </div>
            </footer>
        </div>
    );
}

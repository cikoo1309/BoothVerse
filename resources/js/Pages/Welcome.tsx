import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth }: PageProps) {
    return (
        <>
            <Head title="Open Booth" />
            <div className="min-h-screen bg-[#f7f4ef] text-gray-900">
                <div className="max-w-6xl mx-auto px-6 py-6">
                    <header className="flex items-center justify-between gap-4">
                        <div className="font-semibold text-xl tracking-tight">Open Booth</div>
                        <nav className="flex items-center gap-4 text-sm">
                            <Link href={route('designs.index')} className="text-gray-700 hover:text-black">Explore</Link>
                            {auth.user ? (
                                <Link href={route('dashboard')} className="px-4 py-2 rounded bg-black text-white">Dashboard</Link>
                            ) : (
                                <>
                                    <Link href={route('login')} className="text-gray-700 hover:text-black">Log in</Link>
                                    <Link href={route('register')} className="px-4 py-2 rounded bg-black text-white">Register</Link>
                                </>
                            )}
                        </nav>
                    </header>

                    <main className="py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
                        <div>
                            <p className="text-sm uppercase tracking-[0.2em] text-gray-600 mb-4">Create. Customize. Share. Capture.</p>
                            <h1 className="text-4xl lg:text-6xl font-semibold leading-tight max-w-2xl">
                                Desain photobooth yang bisa dipakai, di-fork, dan dibagikan.
                            </h1>
                            <p className="mt-6 text-lg text-gray-700 max-w-xl">
                                Open Booth adalah platform khusus untuk desain photobooth. Buat layout, publikasikan versi, lalu pakai langsung dari browser untuk capture dan export.
                            </p>
                            <div className="mt-8 flex gap-3 flex-wrap">
                                <Link href={route('designs.index')} className="px-5 py-3 rounded bg-black text-white font-medium">Explore Designs</Link>
                                <Link href={auth.user ? route('studio.create') : route('register')} className="px-5 py-3 rounded border border-gray-300 bg-white font-medium">
                                    {auth.user ? 'Create Design' : 'Start Creating'}
                                </Link>
                            </div>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                            <div className="aspect-[4/5] rounded-xl bg-[#efe9e1] border border-[#ddd3c7] p-6 flex flex-col">
                                <div className="text-center text-sm tracking-wide text-gray-600 mb-4">OPEN BOOTH</div>
                                <div className="flex-1 grid gap-4">
                                    <div className="rounded-lg border-2 border-dashed border-gray-400 bg-white/70 flex items-center justify-center text-gray-500">Photo Slot 1</div>
                                    <div className="rounded-lg border-2 border-dashed border-gray-400 bg-white/70 flex items-center justify-center text-gray-500">Photo Slot 2</div>
                                </div>
                                <div className="text-center text-xs text-gray-500 mt-4">Template preview</div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}

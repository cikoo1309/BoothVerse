import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import DesignCanvas from '@/Components/design/DesignCanvas';

type DesignCard = any;

function DesignGrid({ title, designs, empty }: { title: string; designs: DesignCard[]; empty: string }) {
    return (
        <section className="mt-14">
            <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="text-2xl font-semibold">{title}</h2>
                <Link href={route('designs.index')} className="text-sm text-gray-700 underline underline-offset-4">View all</Link>
            </div>
            {designs.length === 0 ? (
                <div className="rounded-xl border border-[#E8E5DE] bg-white p-8 text-sm text-gray-600">{empty}</div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {designs.map((d) => (
                        <Link key={d.id} href={route('designs.show', d.slug)} className="group rounded-xl border border-[#E8E5DE] bg-white p-4 hover:border-[#8B9C87] transition">
                            <div className="flex h-52 items-center justify-center overflow-hidden rounded-lg bg-[#F4F2EC]">
                                {d.preview_config ? <DesignCanvas config={d.preview_config} width={170} maxHeight={190} alt={`${d.name} preview`} /> : <span className="text-sm text-gray-400">Preview</span>}
                            </div>
                            <div className="mt-3 font-medium line-clamp-1">{d.name}</div>
                            <div className="mt-1 text-xs text-gray-500">by {d.user?.username || 'creator'} · {d.usage_count ?? 0} uses</div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}

export default function Welcome({ auth, featuredDesigns = [], popularDesigns = [], recentDesigns = [] }: PageProps<{ featuredDesigns?: DesignCard[]; popularDesigns?: DesignCard[]; recentDesigns?: DesignCard[] }>) {
    const hero = featuredDesigns[0] || recentDesigns[0];
    return (
        <>
            <Head title="Open Booth" />
            <div className="min-h-screen bg-[#FDFCF8] text-[#252525]">
                <div className="mx-auto max-w-6xl px-6 py-6">
                    <header className="flex items-center justify-between gap-4">
                        <Link href="/" className="text-xl font-semibold tracking-tight">Open Booth</Link>
                        <nav className="flex items-center gap-5 text-sm">
                            <Link href={route('designs.index')} className="text-[#77736D] hover:text-[#252525]">Explore</Link>
                            <Link href={auth.user ? route('studio.create') : route('register')} className="text-[#77736D] hover:text-[#252525]">Create Design</Link>
                            {auth.user ? (
                                <Link href={route('dashboard')} className="rounded bg-[#252525] px-4 py-2 text-white">Dashboard</Link>
                            ) : (
                                <>
                                    <Link href={route('login')} className="text-[#77736D] hover:text-[#252525]">Log in</Link>
                                    <Link href={route('register')} className="rounded bg-[#252525] px-4 py-2 text-white">Register</Link>
                                </>
                            )}
                        </nav>
                    </header>
                    <main className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
                        <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-[#8B9C87]">Open-source photobooth design ecosystem</p>
                            <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight lg:text-6xl">Create. Customize. Share. Capture.</h1>
                            <p className="mt-6 max-w-xl text-lg leading-8 text-[#77736D]">Open Booth is a dedicated place for photobooth designs. Build a layout, publish it with attribution, fork community designs, then capture real photos right in the browser.</p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link href={route('designs.index')} className="rounded bg-[#252525] px-5 py-3 font-medium text-white">Explore Designs</Link>
                                <Link href={auth.user ? route('studio.create') : route('register')} className="rounded border border-[#E8E5DE] bg-white px-5 py-3 font-medium">Create Your Design</Link>
                            </div>
                            <p className="mt-5 text-sm text-[#77736D]">Photos stay local by default. No camera upload without your action.</p>
                        </div>
                        <div className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-sm">
                            <div className="flex min-h-[420px] items-center justify-center rounded-xl bg-[#F4F2EC] p-6">
                                {hero?.preview_config ? (
                                    <DesignCanvas config={hero.preview_config} width={280} maxHeight={520} alt={`${hero.name} preview`} />
                                ) : (
                                    <div className="aspect-[1/3] w-56 rounded-lg border border-[#E8E5DE] bg-white p-4">
                                        <div className="mb-3 text-center text-xs tracking-[0.2em] text-gray-500">OPEN BOOTH</div>
                                        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-20 rounded border-2 border-dashed border-[#D8D4CC] bg-[#FAF9F6]" />)}</div>
                                    </div>
                                )}
                            </div>
                            {hero && <div className="mt-4 text-sm text-[#77736D]">Featured: <Link href={route('designs.show', hero.slug)} className="text-[#252525] underline underline-offset-4">{hero.name}</Link></div>}
                        </div>
                    </main>
                    <DesignGrid title="Featured Designs" designs={featuredDesigns} empty="No published designs yet. Official templates are available in Create Design." />
                    <DesignGrid title="Popular Designs" designs={popularDesigns} empty="Usage counts will appear here after completed capture exports." />
                    <DesignGrid title="Recently Published" designs={recentDesigns} empty="New community designs will appear here once published." />
                    <section className="mt-16 rounded-2xl border border-[#E8E5DE] bg-white p-8">
                        <h2 className="text-2xl font-semibold">An open design ecosystem for photobooths</h2>
                        <p className="mt-3 max-w-3xl leading-7 text-[#77736D]">Every design is a structured configuration, not just a flat image. That means you can remix layouts, keep attribution, publish new versions, and use the same design from preview to capture to export.</p>
                    </section>
                    <footer className="mt-14 flex flex-col gap-4 border-t border-[#E8E5DE] py-8 text-sm text-[#77736D] sm:flex-row sm:items-center sm:justify-between">
                        <div>© {new Date().getFullYear()} Open Booth</div>
                        <div className="flex flex-wrap gap-4">
                            <Link href={route('designs.index')} className="hover:text-[#252525]">Explore</Link>
                            <Link href={route('licensing')} className="hover:text-[#252525]">Licensing</Link>
                            <Link href={route('help')} className="hover:text-[#252525]">Help</Link>
                            <Link href={route('terms')} className="hover:text-[#252525]">Terms</Link>
                            <Link href={route('privacy')} className="hover:text-[#252525]">Privacy</Link>
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}

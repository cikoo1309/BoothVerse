import { Head, Link } from '@inertiajs/react';

type Props = { title: string; intro: string; sections: { heading: string; body: string[] }[] };

export default function InfoPage({ title, intro, sections }: Props) {
    return (
        <div className="min-h-screen bg-[#FDFCF8] text-[#252525]">
            <Head title={title} />
            <div className="mx-auto max-w-4xl px-6 py-8">
                <div className="flex items-center justify-between gap-4">
                    <Link href="/" className="text-lg font-semibold tracking-tight">Open Booth</Link>
                    <div className="flex gap-4 text-sm text-gray-600">
                        <Link href={route('designs.index')} className="hover:text-black">Explore</Link>
                        <Link href={route('dashboard')} className="hover:text-black">Dashboard</Link>
                    </div>
                </div>
                <main className="mt-12">
                    <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Open Booth</p>
                    <h1 className="mt-3 text-4xl font-semibold">{title}</h1>
                    <p className="mt-4 max-w-2xl text-gray-700">{intro}</p>
                    <div className="mt-10 space-y-8">
                        {sections.map((section) => (
                            <section key={section.heading} className="rounded-xl border border-[#E8E5DE] bg-white p-6">
                                <h2 className="text-lg font-semibold">{section.heading}</h2>
                                <div className="mt-3 space-y-3 text-sm leading-6 text-gray-700">
                                    {section.body.map((p, i) => <p key={i}>{p}</p>)}
                                </div>
                            </section>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
}

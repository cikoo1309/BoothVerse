import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function DesignsIndex({
    designs,
    licenses,
    tags,
    filters,
    auth,
}: PageProps<{
    designs: any;
    licenses: any[];
    tags: any[];
    filters: any;
}>) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedTag, setSelectedTag] = useState(filters.tag || '');
    const [selectedLicense, setSelectedLicense] = useState(filters.license || '');
    const [sort, setSort] = useState(filters.sort || 'newest');

    return (
        <>
            <Head title="Explore Designs" />
            <div className="min-h-screen bg-gray-50 text-gray-900">
                <nav className="border-b bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                        <Link href="/" className="font-semibold tracking-tight text-lg">Open Booth</Link>
                        <div className="flex items-center gap-4 text-sm">
                            <Link href={route('designs.index')} className="font-medium">Explore</Link>
                            {auth.user ? (
                                <>
                                    <Link href={route('studio.create')} className="text-gray-600 hover:text-gray-900">Create</Link>
                                    <Link href={route('dashboard')} className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                                </>
                            ) : (
                                <>
                                    <Link href={route('login')} className="text-gray-600 hover:text-gray-900">Log in</Link>
                                    <Link href={route('register')} className="px-3 py-1.5 rounded bg-black text-white">Register</Link>
                                </>
                            )}
                        </div>
                    </div>
                </nav>

                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="w-full lg:w-72 flex-shrink-0">
                            <div className="bg-white border rounded-xl p-5">
                                <h2 className="text-lg font-semibold mb-4">Explore Designs</h2>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Search designs..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                        <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">All Categories</option>
                                            {tags.map((tag) => (<option key={tag.id} value={tag.slug}>{tag.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">License</label>
                                        <select value={selectedLicense} onChange={(e) => setSelectedLicense(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">All Licenses</option>
                                            {licenses.map((license) => (<option key={license.id} value={license.identifier}>{license.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Sort by</label>
                                        <select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="newest">Newest</option>
                                            <option value="recently_updated">Recently Updated</option>
                                            <option value="most_used">Most Used</option>
                                            <option value="most_forked">Most Forked</option>
                                        </select>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const params = new URLSearchParams();
                                            if (search) params.set('search', search);
                                            if (selectedTag) params.set('tag', selectedTag);
                                            if (selectedLicense) params.set('license', selectedLicense);
                                            params.set('sort', sort);
                                            window.location.href = `/designs?${params.toString()}`;
                                        }}
                                        className="w-full px-4 py-2 bg-black text-white rounded-lg font-medium text-sm"
                                    >
                                        Apply Filters
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-center mb-6 gap-4">
                                <div>
                                    <h1 className="text-2xl font-semibold">Community designs</h1>
                                    <p className="text-sm text-gray-600">Pick a design and start capturing.</p>
                                </div>
                                {auth.user && <Link href={route('studio.create')} className="px-4 py-2 bg-black text-white rounded-lg font-medium text-sm">Create Design</Link>}
                            </div>

                            {designs.data.length === 0 ? (
                                <div className="text-center py-16 bg-white border rounded-xl">
                                    <div className="text-4xl mb-3">📷</div>
                                    <h3 className="text-lg font-medium">No designs found</h3>
                                    <p className="text-gray-600 text-sm mt-1">Try adjusting filters or create the first design.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {designs.data.map((design: any) => (
                                        <Link key={design.id} href={route('designs.show', design.slug)} className="bg-white border rounded-xl p-4 hover:border-gray-400 transition block">
                                            <div className="aspect-[4/5] bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400">
                                                <span className="text-sm">Preview</span>
                                            </div>
                                            <h3 className="font-semibold mb-1 line-clamp-1">{design.name}</h3>
                                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{design.description || 'No description'}</p>
                                            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                                <span>by {design.user?.username || 'Unknown'}</span>
                                                <span>{design.fork_count ?? 0} forks</span>
                                            </div>
                                            <div className="flex items-center gap-1 flex-wrap">
                                                {design.tags?.slice(0, 3).map((tag: any) => (
                                                    <span key={tag.id} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px]">{tag.name}</span>
                                                ))}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

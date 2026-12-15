import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import DesignCanvas from '@/Components/design/DesignCanvas';
import Pagination from '@/Components/Pagination';

export default function DesignsIndex({
    designs,
    licenses,
    tags,
    slotCountOptions = [],
    filters,
    auth,
}: PageProps<{
    designs: any;
    licenses: any[];
    tags: any[];
    slotCountOptions?: number[];
    filters: any;
}>) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedTag, setSelectedTag] = useState(filters.tag || '');
    const [selectedLicense, setSelectedLicense] = useState(filters.license || '');
    const [slotCount, setSlotCount] = useState(filters.slot_count ? String(filters.slot_count) : '');
    const [orientation, setOrientation] = useState(filters.orientation || '');
    const [sort, setSort] = useState(filters.sort || 'newest');

    const applyFilters = (event: FormEvent) => {
        event.preventDefault();
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (selectedTag) params.tag = selectedTag;
        if (selectedLicense) params.license = selectedLicense;
        if (slotCount) params.slot_count = slotCount;
        if (orientation) params.orientation = orientation;
        params.sort = sort;
        router.get(route('designs.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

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
                                <form onSubmit={applyFilters} className="space-y-4">
                                    <div>
                                        <label htmlFor="design-search" className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                                        <input id="design-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Search designs..." />
                                    </div>
                                    <div>
                                        <label htmlFor="design-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                        <select id="design-category" value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">All Categories</option>
                                            {tags.map((tag) => (<option key={tag.id} value={tag.slug}>{tag.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="design-license" className="block text-sm font-medium text-gray-700 mb-1">License</label>
                                        <select id="design-license" value={selectedLicense} onChange={(e) => setSelectedLicense(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">All Licenses</option>
                                            {licenses.map((license) => (<option key={license.id} value={license.identifier}>{license.name}</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="design-slots" className="block text-sm font-medium text-gray-700 mb-1">Photo slots</label>
                                        <select id="design-slots" value={slotCount} onChange={(e) => setSlotCount(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">Any slot count</option>
                                            {slotCountOptions.map((count) => (<option key={count} value={count}>{count} slots</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="design-orientation" className="block text-sm font-medium text-gray-700 mb-1">Format</label>
                                        <select id="design-orientation" value={orientation} onChange={(e) => setOrientation(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="">Any format</option>
                                            <option value="portrait">Portrait</option>
                                            <option value="landscape">Landscape</option>
                                            <option value="square">Square</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="design-sort" className="block text-sm font-medium text-gray-700 mb-1">Sort by</label>
                                        <select id="design-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                                            <option value="newest">Newest</option>
                                            <option value="recently_updated">Recently Updated</option>
                                            <option value="most_used">Most Used</option>
                                            <option value="most_forked">Most Forked</option>
                                        </select>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full px-4 py-2 bg-black text-white rounded-lg font-medium text-sm"
                                    >
                                        Apply Filters
                                    </button>
                                </form>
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
                                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 h-12 w-12 text-gray-400">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
                                    </svg>
                                    <h3 className="text-lg font-medium">No designs found</h3>
                                    <p className="text-gray-600 text-sm mt-1">Try adjusting filters or create the first design.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {designs.data.map((design: any) => (
                                        <Link key={design.id} href={route('designs.show', design.slug)} className="bg-white border rounded-xl p-4 hover:border-gray-400 transition block">
                                            <div className="flex h-56 items-center justify-center overflow-hidden rounded-lg bg-[#F4F2EC] mb-4">
                                                {design.preview_config ? (
                                                    <DesignCanvas config={design.preview_config} width={200} maxHeight={210} alt={`${design.name} preview`} />
                                                ) : (
                                                    <span className="text-sm text-gray-400">Preview</span>
                                                )}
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
                            <Pagination paginator={designs} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

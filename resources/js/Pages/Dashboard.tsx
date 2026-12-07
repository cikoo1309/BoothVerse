import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard({ myDesigns = [], myFavorites = [] }: { myDesigns: any[]; myFavorites?: any[] }) {
    const user: any = usePage().props.auth.user;
    const canModerate = user?.role === 'admin' || user?.role === 'moderator';
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Dashboard</h2>}
        >
            <Head title="Dashboard" />
            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <div className="bg-white shadow-sm sm:rounded-lg p-6 flex items-center justify-between gap-4">
                        <div>
                            <div className="text-gray-900 font-medium">Your Open Booth workspace</div>
                            <div className="text-sm text-gray-600">Create a design, publish it, or test capture.</div>
                        </div>
                        <div className="flex gap-2">
                            {canModerate && <Link href={route('admin.reports.index')} className="px-4 py-2 rounded border text-sm">Report Queue</Link>}
                            {user?.role === 'admin' && <Link href={route('admin.audit-logs.index')} className="px-4 py-2 rounded border text-sm">Audit Logs</Link>}
                            {user?.role === 'admin' && <Link href={route('admin.tags.index')} className="px-4 py-2 rounded border text-sm">Tags</Link>}
                            {user?.role === 'admin' && <Link href={route('admin.templates.index')} className="px-4 py-2 rounded border text-sm">Templates</Link>}
                            {user?.role === 'admin' && <Link href={route('admin.users.index')} className="px-4 py-2 rounded border text-sm">Users</Link>}
                            <Link href={route('studio.create')} className="px-4 py-2 rounded bg-black text-white text-sm">Create Design</Link>
                        </div>
                    </div>

                    <div className="bg-white shadow-sm sm:rounded-lg p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">My designs</h3>
                        {myDesigns.length === 0 ? (
                            <p className="text-sm text-gray-600">No designs yet.</p>
                        ) : (
                            <div className="divide-y">
                                {myDesigns.map((d: any) => (
                                    <div key={d.id} className="py-3 flex items-center justify-between gap-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{d.name}</div>
                                            <div className="text-xs text-gray-500">{d.visibility} · forks {d.fork_count ?? 0} · uses {d.usage_count ?? 0} · updated {new Date(d.updated_at).toLocaleString()}</div>
                                        </div>
                                        <div className="flex gap-2 text-sm">
                                            <Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded">View</Link>
                                            <Link href={route('studio.edit', d.slug)} className="px-3 py-1.5 border rounded">Edit</Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-white shadow-sm sm:rounded-lg p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">My favorites</h3>
                        {myFavorites.length === 0 ? (
                            <p className="text-sm text-gray-600">No favorites yet.</p>
                        ) : (
                            <div className="divide-y">
                                {myFavorites.map((d: any) => (
                                    <div key={d.id} className="py-3 flex items-center justify-between gap-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{d.name}</div>
                                            <div className="text-xs text-gray-500">by {d.user?.username || d.user?.name || 'Unknown'} · {d.visibility}</div>
                                        </div>
                                        <Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded text-sm">Open</Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

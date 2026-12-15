import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Favorites({ favorites = [] }: { favorites: any[] }) {
  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">My Favorites</h2>}>
      <Head title="My Favorites" />
      <div className="py-12"><div className="mx-auto max-w-7xl sm:px-6 lg:px-8"><div className="bg-white shadow-sm sm:rounded-lg p-6">
        {favorites.length===0 ? <p className="text-sm text-gray-600">No favorites yet. <Link href={route('designs.index')} className="underline">Explore designs</Link>.</p> : <div className="divide-y">{favorites.map((d:any)=>(
          <div key={d.id} className="py-3 flex items-center justify-between gap-4">
            <div><div className="font-medium text-gray-900">{d.name}</div><div className="text-xs text-gray-500">by {d.user?.username || d.user?.name || 'Unknown'} · uses {d.usage_count ?? 0} · forks {d.fork_count ?? 0}</div></div>
            <div className="flex gap-2 text-sm"><Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded">Open</Link><button onClick={()=>router.post(route('designs.favorite', d.slug), {}, {preserveScroll:true})} className="px-3 py-1.5 border rounded">Remove</button></div>
          </div>))}</div>}
      </div></div></div>
    </AuthenticatedLayout>
  );
}

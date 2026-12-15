import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Forks({ forks = [] }: { forks: any[] }) {
  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">My Forks</h2>}>
      <Head title="My Forks" />
      <div className="py-12"><div className="mx-auto max-w-7xl sm:px-6 lg:px-8"><div className="bg-white shadow-sm sm:rounded-lg p-6">
        {forks.length===0 ? <p className="text-sm text-gray-600">No forks yet. Explore a published design and fork it to make your own version.</p> : <div className="divide-y">{forks.map((d:any)=>(
          <div key={d.id} className="py-3 flex items-center justify-between gap-4">
            <div><div className="font-medium text-gray-900">{d.name}</div><div className="text-xs text-gray-500">Forked from {d.source ? <Link className="underline" href={route('designs.show', d.source.slug)}>{d.source.name}</Link> : 'a design'}{d.source?.user ? ` by ${d.source.user.username || d.source.user.name}` : ''} · {d.visibility}</div></div>
            <div className="flex gap-2 text-sm"><Link href={route('studio.edit', d.slug)} className="px-3 py-1.5 border rounded">Edit</Link><Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded">View</Link></div>
          </div>))}</div>}
      </div></div></div>
    </AuthenticatedLayout>
  );
}

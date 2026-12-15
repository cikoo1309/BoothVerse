import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Designs({ designs = [] }: { designs: any[] }) {
  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">My Designs</h2>}>
      <Head title="My Designs" />
      <div className="py-12"><div className="mx-auto max-w-7xl sm:px-6 lg:px-8"><div className="bg-white shadow-sm sm:rounded-lg p-6">
        <div className="flex justify-between items-center mb-4"><p className="text-sm text-gray-600">All your drafts and published designs.</p><Link href={route('studio.create')} className="px-4 py-2 rounded bg-black text-white text-sm">Create Design</Link></div>
        {designs.length===0 ? <p className="text-sm text-gray-600">No designs yet.</p> : <div className="divide-y">{designs.map((d:any)=>(
          <div key={d.id} className="py-3 flex items-center justify-between gap-4">
            <div><div className="font-medium text-gray-900">{d.name}</div><div className="text-xs text-gray-500">{d.visibility}{d.parent_design_id ? ' · fork' : ''} · uses {d.usage_count ?? 0} · forks {d.fork_count ?? 0} · updated {new Date(d.updated_at).toLocaleString()}</div></div>
            <div className="flex gap-2 text-sm"><Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded">View</Link><Link href={route('studio.edit', d.slug)} className="px-3 py-1.5 border rounded">Edit</Link><Link href={route('dashboard.designs.versions', d.slug)} className="px-3 py-1.5 border rounded">Versions</Link></div>
          </div>))}</div>}
      </div></div></div>
    </AuthenticatedLayout>
  );
}

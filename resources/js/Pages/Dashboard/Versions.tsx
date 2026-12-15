import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Versions({ design, versions = [] }: { design: any; versions: any[] }) {
  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Versions: {design.name}</h2>}>
      <Head title="Design Versions" />
      <div className="py-12"><div className="mx-auto max-w-5xl sm:px-6 lg:px-8"><div className="bg-white shadow-sm sm:rounded-lg p-6">
        <div className="mb-4 flex items-center justify-between gap-4"><p className="text-sm text-gray-600">Published snapshots are immutable. Restoring creates a new draft working copy.</p><Link href={route('designs.show', design.slug)} className="text-sm underline">Open design</Link></div>
        {versions.length===0 ? <p className="text-sm text-gray-600">No published versions yet.</p> : <div className="divide-y">{versions.map((v:any)=>(
          <div key={v.id} className="py-3 flex items-center justify-between gap-4">
            <div><div className="font-medium text-gray-900">v{v.version_number} {design.latest_published_version_id===v.id && <span className="text-xs text-green-700">(latest)</span>}</div><div className="text-xs text-gray-500">{v.change_description || 'No change notes'} · {v.published_at ? new Date(v.published_at).toLocaleString() : ''} · {v.license?.name || 'No license snapshot'}</div></div>
            <button onClick={()=>{ if(confirm(`Restore v${v.version_number} into working draft?`)) router.post(route('designs.versions.restore', [design.slug, v.id]), {}, {preserveScroll:true}); }} className="px-3 py-1.5 border rounded text-sm">Restore to draft</button>
          </div>))}</div>}
      </div></div></div>
    </AuthenticatedLayout>
  );
}

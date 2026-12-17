import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Designs({ designs = [], groups }: { designs: any[]; groups?: any }) {
  const sections = [
    { title: 'Published', designs: groups?.published ?? [] },
    { title: 'Drafts', designs: groups?.drafts ?? [] },
    { title: 'Recently edited', designs: groups?.recentlyEdited ?? designs },
  ];

  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">My Designs</h2>}>
      <Head title="My Designs" />
      <div className="py-12"><div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
        <div className="bg-white shadow-sm sm:rounded-lg p-6 flex justify-between items-center">
          <p className="text-sm text-gray-600">Your published, draft, and recently edited designs.</p>
          <Link href={route('studio.create')} className="px-4 py-2 rounded bg-black text-white text-sm">Create Design</Link>
        </div>
        {sections.map((section) => (
          <div key={section.title} className="bg-white shadow-sm sm:rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-4">{section.title}</h3>
            {section.designs.length === 0 ? (
              <p className="text-sm text-gray-600">No {section.title.toLowerCase()} designs.</p>
            ) : (
              <div className="divide-y">{section.designs.map((d: any) => (
                <div key={d.id} className="py-3 flex items-center justify-between gap-4">
                  <div><div className="font-medium text-gray-900">{d.name}</div><div className="text-xs text-gray-500">{d.visibility}{d.parent_design_id ? ' · fork' : ''} · uses {d.usage_count ?? 0} · forks {d.fork_count ?? 0} · updated {new Date(d.updated_at).toLocaleString()}</div></div>
                  <div className="flex gap-2 text-sm"><Link href={route('designs.show', d.slug)} className="px-3 py-1.5 border rounded">View</Link><Link href={route('studio.edit', d.slug)} className="px-3 py-1.5 border rounded">Edit</Link><Link href={route('dashboard.designs.versions', d.slug)} className="px-3 py-1.5 border rounded">Versions</Link></div>
                </div>))}</div>
            )}
          </div>
        ))}
      </div></div>
    </AuthenticatedLayout>
  );
}

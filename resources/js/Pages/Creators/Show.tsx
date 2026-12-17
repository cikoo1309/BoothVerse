import { Head, Link } from '@inertiajs/react';
import DesignCanvas from '@/Components/design/DesignCanvas';
import Pagination from '@/Components/Pagination';

function DesignCard({ design, fork = false }: { design: any; fork?: boolean }) {
  return (
    <Link href={route('designs.show', design.slug)} className="bg-white border rounded-xl p-4 hover:border-gray-400">
      <div className="mb-3 flex h-48 items-center justify-center overflow-hidden rounded-lg bg-[#F4F2EC]">
        {design.preview_config ? (
          <DesignCanvas config={design.preview_config} width={180} maxHeight={180} alt={`${design.name} preview`} />
        ) : (
          <span className="text-sm text-gray-400">Preview</span>
        )}
      </div>
      <div className="font-medium line-clamp-1">{design.name}</div>
      <div className="text-xs text-gray-500 mt-1">
        {design.license?.name || 'No license'}
        {fork && design.source ? ` · forked from ${design.source.name}` : ''}
      </div>
    </Link>
  );
}

export default function CreatorShow({ creator, designs, forkedDesigns, totals }: { creator: any; designs: any; forkedDesigns?: any; totals?: any }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title={creator.username || creator.name} />
      <div className="max-w-6xl mx-auto p-6">
        <Link href={route('designs.index')} className="text-sm text-gray-600 hover:underline">← Explore</Link>
        <div className="mt-3 mb-8">
          <h1 className="text-3xl font-semibold">{creator.name || creator.username}</h1>
          <p className="text-gray-600">@{creator.username || 'user'}</p>
          {creator.bio && <p className="mt-3 text-sm text-gray-700 max-w-2xl">{creator.bio}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {[
              ['Published designs', totals?.publishedDesigns ?? 0],
              ['Valid uses', totals?.validUses ?? 0],
              ['Forks received', totals?.forksReceived ?? 0],
              ['Published forks', totals?.forkedDesigns ?? 0],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border bg-white px-4 py-2">
                <div className="text-lg font-semibold">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <h2 className="font-semibold mb-4">Published designs</h2>
        {designs.data.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-sm text-gray-600">No published designs yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {designs.data.map((d: any) => <DesignCard key={d.id} design={d} />)}
          </div>
        )}
        <Pagination paginator={designs} />

        <h2 className="mt-10 font-semibold mb-4">Forked designs</h2>
        {(forkedDesigns?.data ?? []).length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-sm text-gray-600">No published forks yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {forkedDesigns.data.map((d: any) => <DesignCard key={d.id} design={d} fork />)}
          </div>
        )}
        {forkedDesigns && <Pagination paginator={forkedDesigns} />}
      </div>
    </div>
  );
}

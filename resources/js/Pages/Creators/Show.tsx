import { Head, Link } from '@inertiajs/react';
import DesignCanvas from '@/Components/design/DesignCanvas';
import Pagination from '@/Components/Pagination';

export default function CreatorShow({ creator, designs }: { creator: any; designs: any }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title={creator.username || creator.name} />
      <div className="max-w-6xl mx-auto p-6">
        <Link href={route('designs.index')} className="text-sm text-gray-600 hover:underline">← Explore</Link>
        <div className="mt-3 mb-8">
          <h1 className="text-3xl font-semibold">{creator.name || creator.username}</h1>
          <p className="text-gray-600">@{creator.username || 'user'}</p>
          {creator.bio && <p className="mt-3 text-sm text-gray-700 max-w-2xl">{creator.bio}</p>}
        </div>
        <h2 className="font-semibold mb-4">Published designs</h2>
        {designs.data.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-sm text-gray-600">No published designs yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {designs.data.map((d: any) => (
              <Link key={d.id} href={route('designs.show', d.slug)} className="bg-white border rounded-xl p-4 hover:border-gray-400">
                <div className="mb-3 flex h-48 items-center justify-center overflow-hidden rounded-lg bg-[#F4F2EC]">
                  {d.preview_config ? (
                    <DesignCanvas config={d.preview_config} width={180} maxHeight={180} alt={`${d.name} preview`} />
                  ) : (
                    <span className="text-sm text-gray-400">Preview</span>
                  )}
                </div>
                <div className="font-medium line-clamp-1">{d.name}</div>
                <div className="text-xs text-gray-500 mt-1">{d.license?.name || 'No license'}</div>
              </Link>
            ))}
          </div>
        )}
        <Pagination paginator={designs} />
      </div>
    </div>
  );
}

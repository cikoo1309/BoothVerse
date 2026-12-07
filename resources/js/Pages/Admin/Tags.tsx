import { Head, Link, router, useForm } from '@inertiajs/react';

export default function Tags({ tags }: { tags: any[] }) {
  const form = useForm({ name: '' });
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Manage Tags" />
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Manage Tags</h1>
          <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
        </div>
        <div className="bg-white border rounded-xl p-4 mb-6">
          <form onSubmit={(e)=>{e.preventDefault(); form.post(route('admin.tags.store'), { onSuccess: ()=>form.reset() });}} className="flex gap-2">
            <input className="border rounded px-3 py-2 text-sm flex-1" placeholder="New tag name" value={form.data.name} onChange={e=>form.setData('name', e.target.value)} />
            <button disabled={form.processing} className="px-3 py-2 rounded bg-black text-white text-sm">Add</button>
          </form>
          {form.errors.name && <div className="text-sm text-red-600 mt-2">{form.errors.name}</div>}
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">Name</th><th className="p-3">Slug</th><th className="p-3">Designs</th><th className="p-3">Action</th></tr></thead>
            <tbody>
              {tags.map((t:any)=>(
                <tr key={t.id} className="border-t">
                  <td className="p-3">{t.name}</td>
                  <td className="p-3 text-gray-600">{t.slug}</td>
                  <td className="p-3">{t.designs_count}</td>
                  <td className="p-3"><button onClick={()=>{ if(confirm('Delete tag?')) router.delete(route('admin.tags.destroy', t.id)); }} className="text-red-700 text-xs hover:underline">Delete</button></td>
                </tr>
              ))}
              {tags.length===0 && <tr><td className="p-6 text-gray-500" colSpan={4}>No tags.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

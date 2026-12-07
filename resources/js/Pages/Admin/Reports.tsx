import { Head, Link, router } from '@inertiajs/react';
import Pagination from '@/Components/Pagination';

export default function Reports({ reports }: { reports: any }) {
  const act = (id: number, payload: any) => router.patch(route('admin.reports.resolve', id), payload);
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Report Queue" />
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Report Queue</h1>
          <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="p-3">Design</th><th className="p-3">Reason</th><th className="p-3">Reporter</th><th className="p-3">Status</th><th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.data.map((r: any) => (
                <tr key={r.id} className="border-t align-top">
                  <td className="p-3">
                    <div className="font-medium">{r.design?.name || 'Deleted design'}</div>
                    {r.design && <Link className="text-blue-600 hover:underline text-xs" href={route('designs.show', r.design.slug)}>Open</Link>}
                    {r.details && <div className="text-xs text-gray-600 mt-1 whitespace-pre-wrap">{r.details}</div>}
                  </td>
                  <td className="p-3">{r.reason}</td>
                  <td className="p-3">{r.reporter?.username || r.reporter?.name || 'Guest/Unknown'}</td>
                  <td className="p-3">{r.status}</td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => act(r.id,{status:'reviewing'})} className="px-2 py-1 border rounded">Reviewing</button>
                    <button onClick={() => act(r.id,{status:'dismissed'})} className="px-2 py-1 border rounded">Dismiss</button>
                    <button onClick={() => act(r.id,{status:'resolved', hide_design:true})} className="px-2 py-1 border rounded text-red-700">Resolve+Hide</button>
                  </td>
                </tr>
              ))}
              {reports.data.length === 0 && <tr><td className="p-6 text-gray-500" colSpan={5}>No reports.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination paginator={reports} />
      </div>
    </div>
  );
}

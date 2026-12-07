import { Head, Link } from '@inertiajs/react';
import Pagination from '@/Components/Pagination';

export default function AuditLogs({ logs }: { logs: any }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Audit Logs" />
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Audit Logs</h1>
          <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">Time</th><th className="p-3">User</th><th className="p-3">Action</th><th className="p-3">Target</th><th className="p-3">New values</th></tr></thead>
            <tbody>
              {logs.data.map((l: any) => (
                <tr key={l.id} className="border-t align-top">
                  <td className="p-3 text-xs text-gray-600">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="p-3">{l.user?.username || l.user?.name || 'System'}</td>
                  <td className="p-3">{l.action}</td>
                  <td className="p-3">{l.target_type ? `${l.target_type}#${l.target_id}` : '-'}</td>
                  <td className="p-3"><pre className="text-xs whitespace-pre-wrap">{l.new_values ? JSON.stringify(l.new_values) : ''}</pre></td>
                </tr>
              ))}
              {logs.data.length === 0 && <tr><td className="p-6 text-gray-500" colSpan={5}>No logs.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination paginator={logs} />
      </div>
    </div>
  );
}

import { Head, Link, usePage } from '@inertiajs/react';

export default function Overview({ stats, recentReports = [], recentAuditLogs = [], canManageUsers }: any) {
  const user: any = usePage().props.auth.user;
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Admin Overview" />
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div><h1 className="text-2xl font-semibold">Admin Overview</h1><p className="text-sm text-gray-600">Moderation and platform management.</p></div>
          <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {[['Users', stats.users], ['Designs', stats.designs], ['Published', stats.published_designs], ['Open reports', stats.pending_reports]].map(([label,val])=> (
            <div key={String(label)} className="bg-white border rounded-xl p-4"><div className="text-xs text-gray-500">{label}</div><div className="text-2xl font-semibold mt-1">{val}</div></div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-6 text-sm">
          <Link href={route('admin.reports.index')} className="px-4 py-2 rounded border bg-white">Report Queue</Link>
          {user?.role==='admin' && <Link href={route('admin.templates.index')} className="px-4 py-2 rounded border bg-white">Templates</Link>}
          {user?.role==='admin' && <Link href={route('admin.tags.index')} className="px-4 py-2 rounded border bg-white">Tags</Link>}
          {user?.role==='admin' && <Link href={route('admin.audit-logs.index')} className="px-4 py-2 rounded border bg-white">Audit Logs</Link>}
          {canManageUsers && <Link href={route('admin.users.index')} className="px-4 py-2 rounded border bg-white">Users</Link>}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="bg-white border rounded-xl p-4"><h2 className="font-semibold mb-3">Recent reports</h2>
            <div className="divide-y text-sm">{recentReports.length===0 ? <p className="text-gray-600">No reports.</p> : recentReports.map((r:any)=>(<div key={r.id} className="py-2 flex justify-between gap-3"><div><div className="font-medium">{r.design?.name || 'Deleted design'}</div><div className="text-xs text-gray-500">{r.reason} · {r.status}</div></div><span className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</span></div>))}</div>
          </div>
          <div className="bg-white border rounded-xl p-4"><h2 className="font-semibold mb-3">Recent audit logs</h2>
            <div className="divide-y text-sm">{recentAuditLogs.length===0 ? <p className="text-gray-600">No logs.</p> : recentAuditLogs.map((l:any)=>(<div key={l.id} className="py-2 flex justify-between gap-3"><div><div className="font-medium">{l.action}</div><div className="text-xs text-gray-500">{l.user?.username || l.user?.name || 'System'}</div></div><span className="text-xs text-gray-500">{new Date(l.created_at).toLocaleString()}</span></div>))}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

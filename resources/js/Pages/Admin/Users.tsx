import { Head, Link, router } from '@inertiajs/react';
import Pagination from '@/Components/Pagination';

export default function Users({ users }: { users: any }) {
  const update = (id:number, role:string, status:string) => router.patch(route('admin.users.update', id), { role, status }, { preserveScroll: true });
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Manage Users" />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Manage Users</h1>
          <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">User</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead>
            <tbody>
              {users.data.map((u:any)=> (
                <tr key={u.id} className="border-t">
                  <td className="p-3"><div className="font-medium">{u.username || u.name}</div><div className="text-xs text-gray-500">{u.name}</div></td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <select defaultValue={u.role} id={`role-${u.id}`} className="border rounded px-2 py-1">
                      <option value="user">user</option><option value="moderator">moderator</option><option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <select defaultValue={u.status} id={`status-${u.id}`} className="border rounded px-2 py-1">
                      <option value="active">active</option><option value="suspended">suspended</option><option value="deleted">deleted</option>
                    </select>
                  </td>
                  <td className="p-3"><button onClick={()=>{ const role=(document.getElementById(`role-${u.id}`) as HTMLSelectElement).value; const status=(document.getElementById(`status-${u.id}`) as HTMLSelectElement).value; update(u.id, role, status); }} className="px-3 py-1.5 border rounded">Save</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination paginator={users} />
      </div>
    </div>
  );
}

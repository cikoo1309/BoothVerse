import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import DesignCanvas from '@/Components/design/DesignCanvas';

type Props = {
  design: any;
  previewConfig: any;
  isOwner: boolean;
  isFavorited: boolean;
  canFork: boolean;
  canEdit: boolean;
  canPublish: boolean;
  licenses: any[];
  auth: { user: any };
};

export default function Show({ design, previewConfig, isOwner, isFavorited, canFork, canEdit, canPublish, licenses, auth }: Props) {
  const [licenseId, setLicenseId] = useState(design.license_id || (licenses[0]?.id ?? ''));
  const [changeDescription, setChangeDescription] = useState('');
  const flash: any = usePage().props.flash;
  const reportForm = useForm({ reason: 'inappropriate', details: '' });

  const submitPublish = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(route('designs.publish', design.slug), { license_id: licenseId, change_description: changeDescription });
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title={design.name} />
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href={route('designs.index')} className="text-sm text-gray-600 hover:underline">← Back to Explore</Link>
            <h1 className="text-3xl font-semibold mt-2">{design.name}</h1>
            <p className="text-sm text-gray-600 mt-1">
              by {design.user?.username ? <Link className="hover:underline" href={route('creators.show', design.user.username)}>{design.user.username}</Link> : (design.user?.name || 'Unknown')} · {design.visibility}
              {design.license ? ` · ${design.license.name}` : ''}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap justify-start sm:justify-end">
            <Link href={route('capture.show', design.slug)} className="px-4 py-2 rounded bg-black text-white text-sm">Use This Design</Link>
            {auth.user && (
              <button type="button" onClick={() => router.post(route('designs.favorite', design.slug), {}, { preserveScroll: true })} className="px-4 py-2 rounded border text-sm">
                {isFavorited ? 'Unfavorite' : 'Favorite'}
              </button>
            )}
            {canFork && (
              <button type="button" onClick={() => router.post(route('designs.fork', design.slug))} className="px-4 py-2 rounded border text-sm">Fork</button>
            )}
            {canEdit && (
              <Link href={route('studio.edit', design.slug)} className="px-4 py-2 rounded border text-sm">Edit</Link>
            )}
            {isOwner && design.visibility === 'published' && (
              <button type="button" onClick={() => router.post(route('designs.unpublish', design.slug), {}, { preserveScroll: true })} className="px-4 py-2 rounded border text-sm">Unpublish</button>
            )}
            {isOwner && (
              <button type="button" onClick={() => { if (confirm('Delete this design?')) router.delete(route('designs.destroy', design.slug)); }} className="px-4 py-2 rounded border border-red-200 text-red-700 text-sm">Delete</button>
            )}
          </div>
        </div>

        {flash?.success && <div role="status" className="mb-4 p-3 rounded bg-green-50 border border-green-200 text-sm">{flash.success}</div>}
        {flash?.error && <div role="alert" className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-sm">{flash.error}</div>}

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white border rounded-xl p-4">
              <div className="flex max-h-[720px] items-center justify-center overflow-hidden rounded-lg bg-[#F4F2EC] p-2">
                {previewConfig ? (
                  <DesignCanvas config={previewConfig} width={420} maxHeight={700} alt={`${design.name} preview`} />
                ) : design.preview_path ? (
                  <img src={design.preview_path} alt={design.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="text-center">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-2 h-12 w-12 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                    </svg>
                    <div className="text-sm">Preview not available</div>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{design.description || 'No description.'}</p>
              <div className="mt-4 flex gap-2 flex-wrap">
                {design.tags?.map((t: any) => <span key={t.id} className="text-xs px-2 py-1 bg-gray-100 rounded">{t.name}</span>)}
              </div>
            </div>

            <div className="bg-white border rounded-xl p-4">
              <h2 className="font-semibold mb-3">Versions</h2>
              {design.versions?.length ? (
                <ul className="space-y-2 text-sm">
                  {design.versions.map((v: any) => (
                    <li key={v.id} className="flex justify-between gap-4 border-b last:border-b-0 pb-2">
                      <div>
                        <div className="font-medium">v{v.version_number} {design.latest_published_version_id === v.id && <span className="text-xs text-green-700">(latest)</span>}</div>
                        <div className="text-gray-600">{v.change_description || 'No change notes'}</div>
                        {isOwner && (
                          <button type="button" onClick={() => { if (confirm(`Restore v${v.version_number} into working draft?`)) router.post(route('designs.versions.restore', [design.slug, v.id]), {}, { preserveScroll: true }); }} className="mt-1 text-xs text-blue-600 hover:underline">Restore to draft</button>
                        )}
                      </div>
                      <div className="text-gray-500 text-xs">{v.published_at ? new Date(v.published_at).toLocaleString() : ''}</div>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-gray-600">No published versions yet.</p>}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border rounded-xl p-4 text-sm">
              <h2 className="font-semibold mb-3">Design Info</h2>
              <dl className="space-y-2">
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Uses</dt><dd>{design.usage_count ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Forks</dt><dd>{design.fork_count ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Photo slots</dt><dd>{design.slot_count ?? '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Format</dt><dd className="capitalize">{design.orientation ?? '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Output</dt><dd>{design.canvas_width && design.canvas_height ? `${design.canvas_width} × ${design.canvas_height}px` : '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">Schema</dt><dd>{design.schema_version}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-gray-500">License</dt><dd className="text-right">{design.license?.name || 'Not set'}</dd></div>
              </dl>
              {design.license?.official_url && <a className="text-xs text-blue-600 hover:underline mt-3 inline-block" href={design.license.official_url} target="_blank" rel="noreferrer">View license</a>}
            </div>

            {design.fork_relationship && (
              <div className="bg-white border rounded-xl p-4 text-sm">
                <h2 className="font-semibold mb-2">Attribution</h2>
                <p className="text-gray-700">Forked from <Link className="text-blue-600 hover:underline" href={route('designs.show', design.fork_relationship.source_design?.slug || design.slug)}>{design.fork_relationship.source_design?.name || 'source design'}</Link></p>
                <p className="text-gray-700 mt-1">Original by {design.fork_relationship.original_creator?.username || design.fork_relationship.original_creator?.name || 'creator'}</p>
              </div>
            )}

            {auth.user && !isOwner && (
              <div className="bg-white border rounded-xl p-4">
                <h2 className="font-semibold mb-2">Report design</h2>
                <form onSubmit={(e)=>{e.preventDefault(); reportForm.post(route('designs.report', design.slug), { preserveScroll: true, onSuccess: ()=>reportForm.reset('details') });}} className="space-y-2">
                  <select aria-label="Report reason" className="w-full border rounded px-3 py-2 text-sm" value={reportForm.data.reason} onChange={e=>reportForm.setData('reason', e.target.value)}>
                    <option value="inappropriate">Inappropriate</option>
                    <option value="spam">Spam</option>
                    <option value="copyright">Copyright</option>
                    <option value="other">Other</option>
                  </select>
                  <textarea aria-label="Report details" className="w-full border rounded px-3 py-2 text-sm" rows={3} placeholder="Details (optional)" value={reportForm.data.details} onChange={e=>reportForm.setData('details', e.target.value)} />
                  <button disabled={reportForm.processing} className="px-3 py-2 border rounded text-sm">Submit report</button>
                </form>
              </div>
            )}

            {isOwner && canPublish && (
              <div className="bg-white border rounded-xl p-4">
                <h2 className="font-semibold mb-2">{design.visibility === 'published' ? 'Publish New Version' : 'Publish'}</h2>
                <p className="text-xs text-gray-600 mb-3">Publishing creates an immutable version snapshot from the current working config.</p>
                <form onSubmit={submitPublish} className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">License</label>
                    <select className="w-full border rounded px-3 py-2 text-sm" value={licenseId} onChange={e => setLicenseId(e.target.value)} required>
                      <option value="" disabled>Select license</option>
                      {licenses.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Change notes (optional)</label>
                    <textarea className="w-full border rounded px-3 py-2 text-sm" value={changeDescription} onChange={e => setChangeDescription(e.target.value)} rows={3} />
                  </div>
                  <button type="submit" className="w-full px-4 py-2 rounded bg-black text-white text-sm">Publish Version</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

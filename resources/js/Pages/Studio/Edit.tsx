import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';

type Props = { design: any; licenses: any[]; tags: any[] };

export default function Edit({ design, licenses, tags }: Props) {
  const [configText, setConfigText] = useState(JSON.stringify(design.working_config ?? {}, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const form = useForm({
    name: design.name || '',
    description: design.description || '',
    config: design.working_config || {},
    tags: (design.tags || []).map((t: any) => t.id) as number[],
  });

  const previewConfig = useMemo(() => {
    try { return JSON.parse(configText); } catch { return null; }
  }, [configText]);

  const onConfigChange = (v: string) => {
    setConfigText(v);
    try {
      const parsed = JSON.parse(v);
      setParseError(null);
      form.setData('config', parsed);
    } catch {
      setParseError('Invalid JSON');
    }
  };

  const toggleTag = (id: number) => {
    const next = form.data.tags.includes(id) ? form.data.tags.filter((t) => t !== id) : [...form.data.tags, id];
    form.setData('tags', next);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(configText);
      form.transform(() => ({ name: form.data.name, description: form.data.description, config: parsed, tags: form.data.tags }));
      form.put(route('designs.update', design.slug));
    } catch {
      setParseError('Invalid JSON');
    }
  };

  const publishQuick = () => {
    const licenseId = design.license_id || licenses[0]?.id;
    if (!licenseId) { alert('No license available.'); return; }
    router.post(route('designs.publish', design.slug), { license_id: licenseId, change_description: 'Published from studio' });
  };

  const slots = (previewConfig?.design?.elements || []).filter((e: any) => e?.type === 'photo_slot');

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title={`Edit ${design.name}`} />
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <Link href={route('designs.show', design.slug)} className="text-sm text-gray-600 hover:underline">← Back to design</Link>
            <h1 className="text-2xl font-semibold mt-2">Studio: {design.name}</h1>
            <p className="text-sm text-gray-600">
              {design.visibility === 'draft'
                ? 'Draft editor (config JSON). Publish creates an immutable version.'
                : 'Published design: you can update working config, then publish a new version from the detail page.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={route('capture.show', design.slug)} className="px-3 py-2 border rounded text-sm">Test Capture</Link>
            {design.visibility === 'draft' && <button onClick={publishQuick} className="px-3 py-2 bg-black text-white rounded text-sm">Quick Publish</button>}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border rounded-xl p-4">
            <form onSubmit={save} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input className="w-full border rounded px-3 py-2" value={form.data.name} onChange={e => form.setData('name', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea className="w-full border rounded px-3 py-2" rows={3} value={form.data.description} onChange={e => form.setData('description', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t: any) => (
                    <button type="button" key={t.id} onClick={() => toggleTag(t.id)} className={`px-2 py-1 rounded border text-xs ${form.data.tags.includes(t.id) ? 'bg-black text-white border-black' : 'bg-white'}`}>
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium">Design Config (JSON)</label>
                  <span className={`text-xs ${parseError ? 'text-red-600' : 'text-green-700'}`}>{parseError || 'JSON valid'}</span>
                </div>
                <textarea className="w-full border rounded px-3 py-2 font-mono text-xs min-h-[520px]" value={configText} onChange={e => onConfigChange(e.target.value)} spellCheck={false} />
              </div>
              {Object.keys(form.errors).length > 0 && (
                <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">
                  {Object.values(form.errors).map((e:any,i)=><div key={i}>{String(e)}</div>)}
                </div>
              )}
              <div className="flex gap-2">
                <button disabled={form.processing || !!parseError} className="px-4 py-2 rounded bg-black text-white text-sm disabled:opacity-50">{form.processing ? 'Saving...' : 'Save Changes'}</button>
                <span className="text-xs text-gray-500 self-center">{design.visibility === 'draft' ? 'Draft can be edited freely.' : 'Saving updates working config; publish a new version to expose changes publicly.'}</span>
              </div>
            </form>
          </div>

          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-medium mb-3">Preview (simple)</h2>
            {!previewConfig ? (
              <div className="text-sm text-red-600">Fix JSON to see preview.</div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-gray-600">
                  Canvas: {previewConfig?.design?.canvas?.width} x {previewConfig?.design?.canvas?.height} · Slots: {slots.length}
                </div>
                <div className="border rounded bg-gray-50 overflow-auto p-2">
                  <div
                    className="relative mx-auto"
                    style={{
                      width: Math.min(420, (previewConfig?.design?.canvas?.width || 1200) / 3),
                      height: Math.min(630, (previewConfig?.design?.canvas?.height || 1800) / 3),
                      background: previewConfig?.design?.canvas?.background || '#fff',
                    }}
                  >
                    {(previewConfig?.design?.elements || []).map((el: any, i: number) => {
                      const scale = Math.min(420 / (previewConfig?.design?.canvas?.width || 1200), 630 / (previewConfig?.design?.canvas?.height || 1800));
                      const common: any = { position: 'absolute', left: (el.x||0)*scale, top: (el.y||0)*scale, width: (el.width||0)*scale, height: (el.height||0)*scale };
                      if (el.type === 'shape') return <div key={el.id || i} style={{ ...common, background: el.fill || '#000', opacity: el.opacity ?? 1, borderRadius: el.shape==='circle' ? 9999 : 0 }} />;
                      if (el.type === 'text') return <div key={el.id || i} style={{ ...common, color: el.color || '#111', fontSize: (el.fontSize||24)*scale, fontWeight: el.fontWeight||400, textAlign: el.align||'left', overflow: 'hidden' }}>{el.text}</div>;
                      if (el.type === 'photo_slot') return <div key={el.id || i} style={{ ...common, background: el.background || '#e5e7eb', border: `${Math.max(1,(el.borderWidth||2)*scale)}px solid ${el.borderColor || '#9ca3af'}` }} className="flex items-center justify-center text-[10px] text-gray-500">photo slot</div>;
                      return null;
                    })}
                  </div>
                </div>
 
                <p className="text-xs text-gray-500">Preview ini sederhana (bukan renderer final). Gunakan "Test Capture" untuk cek slot.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

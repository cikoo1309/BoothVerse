import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';

type TemplateKey = 'strip2' | 'strip3' | 'single' | 'blank';

function makeConfig(name: string, key: TemplateKey) {
  const base = { schema_version: '1.0', design: { name, canvas: { width: 1200, height: 1800, background: '#f8f5f1' }, elements: [] as any[] } };
  const els = base.design.elements;
  els.push({ id: 'bg', type: 'shape', shape: 'rect', x: 0, y: 0, width: 1200, height: 1800, fill: '#f8f5f1', opacity: 1 });
  els.push({ id: 'title', type: 'text', text: name || 'Open Booth', x: 100, y: 90, width: 1000, fontFamily: 'Arial', fontSize: 72, fontWeight: 700, color: '#1f2937', align: 'center' });
  const slot = (id: string, y: number, h: number) => ({ id, type: 'photo_slot', x: 150, y, width: 900, height: h, borderWidth: 4, borderColor: '#111827', background: '#e5e7eb' });
  if (key === 'strip3') { els.push(slot('slot-1', 220, 420), slot('slot-2', 670, 420), slot('slot-3', 1120, 420)); base.design.canvas.height = 1700; (els[0] as any).height = 1700; }
  else if (key === 'single') { els.push(slot('slot-1', 260, 1100)); }
  else if (key === 'blank') { /* no slots except one placeholder */ els.push(slot('slot-1', 260, 1100)); (els[1] as any).text = name || 'Blank Photobooth'; }
  else { els.push(slot('slot-1', 220, 600), slot('slot-2', 860, 600)); }
  els.push({ id: 'footer', type: 'text', text: 'Open Booth', x: 100, y: base.design.canvas.height - 120, width: 1000, fontFamily: 'Arial', fontSize: 36, fontWeight: 500, color: '#4b5563', align: 'center' });
  return base;
}

const templates: { key: TemplateKey; label: string; desc: string }[] = [
  { key: 'strip2', label: '2-Photo Strip', desc: 'Classic 2 slot portrait layout.' },
  { key: 'strip3', label: '3-Photo Strip', desc: 'Three stacked photo slots.' },
  { key: 'single', label: 'Single Frame', desc: 'One large photo slot.' },
  { key: 'blank', label: 'Blank Photobooth', desc: 'Minimal starting point.' },
];

export default function Create() {
  const [name, setName] = useState('My Photobooth Design');
  const [description, setDescription] = useState('');
  const [templateKey, setTemplateKey] = useState<TemplateKey>('strip2');
  const template = useMemo(() => makeConfig(name, templateKey), [name, templateKey]);
  const form = useForm({ name, description, config: template as any });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    form.transform(() => ({ name, description, config: makeConfig(name, templateKey) }));
    form.post(route('designs.store'));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title="Create Design" />
      <div className="max-w-3xl mx-auto p-6">
        <Link href={route('designs.index')} className="text-sm text-gray-600 hover:underline">← Back</Link>
        <h1 className="text-3xl font-semibold mt-2 mb-6">Create a design</h1>
        <div className="bg-white border rounded-xl p-6">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input className="w-full border rounded px-3 py-2" value={name} onChange={e => setName(e.target.value)} required maxLength={255} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description (optional)</label>
              <textarea className="w-full border rounded px-3 py-2" value={description} onChange={e => setDescription(e.target.value)} rows={4} maxLength={1000} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Starter template</label>
              <div className="grid sm:grid-cols-2 gap-2">
                {templates.map(t => (
                  <button type="button" key={t.key} onClick={() => setTemplateKey(t.key)} className={`text-left border rounded p-3 ${templateKey===t.key ? 'border-black bg-gray-50' : 'border-gray-200'}`}>
                    <div className="font-medium text-sm">{t.label}</div>
                    <div className="text-xs text-gray-600">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="text-sm text-gray-600 bg-gray-50 border rounded p-3">
              A draft will be created from the selected starter config (editable JSON in studio). You can publish later to create an immutable version.
            </div>
            {Object.keys(form.errors).length > 0 && (
              <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">
                {Object.values(form.errors).map((e:any,i)=><div key={i}>{String(e)}</div>)}
              </div>
            )}
            <button disabled={form.processing} className="px-4 py-2 rounded bg-black text-white text-sm disabled:opacity-50">
              {form.processing ? 'Creating...' : 'Create Draft'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

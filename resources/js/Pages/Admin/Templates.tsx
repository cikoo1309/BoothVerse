import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type Template = {
    id: number;
    name: string;
    slug: string;
    category: string | null;
    description: string | null;
    config: any;
    sort_order: number;
    active: boolean;
};

const SAMPLE_CONFIG = {
    schema_version: '1.0',
    design: {
        name: 'New Template',
        canvas: { width: 600, height: 1800, background: '#FFFFFF' },
        elements: [
            {
                id: 'slot-1',
                type: 'photo_slot',
                x: 40,
                y: 120,
                width: 520,
                height: 330,
                fit: 'cover',
                borderWidth: 2,
                borderColor: '#252525',
                borderRadius: 0,
                background: '#EEEEEE',
                zIndex: 2,
            },
        ],
    },
    output: { safe_margin: 40, background_transparent: false, default_format: 'png' },
};

export default function Templates({ templates = [] }: { templates?: Template[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [sortOrder, setSortOrder] = useState(0);
    const [active, setActive] = useState(true);
    const [configText, setConfigText] = useState(JSON.stringify(SAMPLE_CONFIG, null, 2));
    const [errors, setErrors] = useState<any>({});
    const [localError, setLocalError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const resetForm = () => {
        setEditingId(null);
        setName('');
        setSlug('');
        setCategory('');
        setDescription('');
        setSortOrder(0);
        setActive(true);
        setConfigText(JSON.stringify(SAMPLE_CONFIG, null, 2));
        setErrors({});
        setLocalError(null);
    };

    const startEdit = (template: Template) => {
        setEditingId(template.id);
        setName(template.name);
        setSlug(template.slug);
        setCategory(template.category ?? '');
        setDescription(template.description ?? '');
        setSortOrder(template.sort_order);
        setActive(template.active);
        setConfigText(JSON.stringify(template.config, null, 2));
        setErrors({});
        setLocalError(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        let config: any;
        try {
            config = JSON.parse(configText);
        } catch {
            setLocalError('Config must be valid JSON.');
            return;
        }

        setLocalError(null);
        setBusy(true);

        const payload = {
            name,
            slug: slug || null,
            category: category || null,
            description: description || null,
            config,
            sort_order: Number(sortOrder) || 0,
            active,
        };

        const options = {
            onSuccess: () => resetForm(),
            onError: (err: any) => setErrors(err),
            onFinish: () => setBusy(false),
        };

        if (editingId) {
            router.patch(route('admin.templates.update', editingId), payload, options);
        } else {
            router.post(route('admin.templates.store'), payload, options);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <Head title="Manage Templates" />
            <div className="mx-auto max-w-5xl p-6">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Manage Templates</h1>
                    <Link href={route('dashboard')} className="text-sm text-gray-600 hover:underline">Dashboard</Link>
                </div>

                <form onSubmit={submit} className="mb-6 space-y-4 rounded-xl border bg-white p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold">{editingId ? `Edit template #${editingId}` : 'New template'}</h2>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="text-xs text-gray-600 hover:underline">Cancel edit</button>
                        )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-sm">
                            <span className="mb-1 block font-medium">Name</span>
                            <input className="w-full rounded border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required maxLength={255} />
                            {errors.name && <span className="mt-1 block text-xs text-red-600">{errors.name}</span>}
                        </label>
                        <label className="text-sm">
                            <span className="mb-1 block font-medium">Slug (optional)</span>
                            <input className="w-full rounded border px-3 py-2" value={slug} onChange={(e) => setSlug(e.target.value)} maxLength={255} placeholder="auto-generated" />
                            {errors.slug && <span className="mt-1 block text-xs text-red-600">{errors.slug}</span>}
                        </label>
                        <label className="text-sm">
                            <span className="mb-1 block font-medium">Category</span>
                            <input className="w-full rounded border px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={120} />
                        </label>
                        <label className="text-sm">
                            <span className="mb-1 block font-medium">Sort order</span>
                            <input type="number" min={0} className="w-full rounded border px-3 py-2" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
                        </label>
                    </div>

                    <label className="block text-sm">
                        <span className="mb-1 block font-medium">Description</span>
                        <textarea className="w-full rounded border px-3 py-2" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} />
                    </label>

                    <label className="block text-sm">
                        <span className="mb-1 block font-medium">Configuration JSON</span>
                        <textarea className="w-full rounded border px-3 py-2 font-mono text-xs" rows={12} value={configText} onChange={(e) => setConfigText(e.target.value)} spellCheck={false} />
                        <span className="mt-1 block text-xs text-gray-500">Validated against the design schema. Must include at least one photo slot.</span>
                        {localError && <span className="mt-1 block text-xs text-red-600">{localError}</span>}
                        {errors.config && <span className="mt-1 block text-xs text-red-600">{errors.config}</span>}
                    </label>

                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
                            Active (visible in Studio)
                        </label>
                        <button disabled={busy} className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50">
                            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create template'}
                        </button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-xl border bg-white">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-left">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Slug</th>
                                <th className="p-3">Category</th>
                                <th className="p-3">Order</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {templates.map((template) => (
                                <tr key={template.id} className="border-t">
                                    <td className="p-3">{template.name}</td>
                                    <td className="p-3 text-gray-600">{template.slug}</td>
                                    <td className="p-3 text-gray-600">{template.category ?? '—'}</td>
                                    <td className="p-3">{template.sort_order}</td>
                                    <td className="p-3">{template.active ? 'Active' : 'Hidden'}</td>
                                    <td className="flex gap-3 p-3">
                                        <button type="button" onClick={() => startEdit(template)} className="text-xs text-blue-700 hover:underline">Edit</button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm(`Delete template "${template.name}"?`)) {
                                                    router.delete(route('admin.templates.destroy', template.id));
                                                }
                                            }}
                                            className="text-xs text-red-700 hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {templates.length === 0 && (
                                <tr>
                                    <td className="p-6 text-gray-500" colSpan={6}>No templates yet. Seed the database or create one above.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

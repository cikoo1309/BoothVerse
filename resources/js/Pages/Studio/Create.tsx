import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';
import DesignCanvas from '@/Components/design/DesignCanvas';
import { OFFICIAL_TEMPLATES, configForTemplate, makeBlankConfig } from '@/lib/design/templates';

type StoredTemplate = {
    id: number;
    name: string;
    slug: string;
    category?: string | null;
    description?: string | null;
    config: any;
};

type TemplateOption = { id: string; name: string; description: string; category: string; config?: any };

function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value));
}

export default function Create({ templates = [] }: { templates?: StoredTemplate[] }) {
    const options = useMemo<TemplateOption[]>(() => {
        const stored = templates.map((template) => ({
            id: `db:${template.id}`,
            name: template.name,
            description: template.description || '',
            category: template.category || 'Official',
            config: template.config,
        }));

        const source = stored.length > 0
            ? stored
            : OFFICIAL_TEMPLATES.map((t) => ({ id: t.id, name: t.name, description: t.description, category: t.category }));

        return [
            ...source,
            { id: 'blank', name: 'Blank Photobooth', description: 'Minimal starting point with a single photo slot.', category: 'Custom Layout' },
        ];
    }, [templates]);

    const [name, setName] = useState('My Photobooth Design');
    const [description, setDescription] = useState('');
    const [templateId, setTemplateId] = useState<string>(options[0]?.id ?? 'blank');
    const [errors, setErrors] = useState<any>({});
    const form = useForm({ name, description });

    const buildConfig = (id: string) => {
        if (id === 'blank') return makeBlankConfig(name);
        const option = options.find((o) => o.id === id);
        if (option?.config) {
            const config = clone(option.config);
            config.design = { ...(config.design || {}), name };
            return config;
        }
        return configForTemplate(id, name);
    };

    const previewConfig = useMemo(() => buildConfig(templateId), [templateId, name, options]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const config = buildConfig(templateId);
        form.transform(() => ({ name, description, config }));
        form.post(route('designs.store'), {
            onError: (err) => setErrors(err),
        });
    };

    return (
        <div className="min-h-screen bg-[#FDFCF8] text-[#252525]">
            <Head title="Create Design" />
            <div className="mx-auto max-w-6xl p-6">
                <Link href={route('designs.index')} className="text-sm text-gray-500 hover:underline">← Back to Explore</Link>
                <h1 className="mt-2 text-3xl font-semibold">Create a design</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Start from one of the official templates or a blank booth. Everything is editable in the Studio.
                </p>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                    <div className="rounded-xl border bg-white p-5">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {options.map((option) => {
                                const config = option.config ? (() => { const c = clone(option.config); c.design = { ...(c.design || {}), name }; return c; })() : option.id === 'blank' ? makeBlankConfig(name) : configForTemplate(option.id, name);
                                const active = templateId === option.id;
                                return (
                                    <button
                                        type="button"
                                        key={option.id}
                                        onClick={() => setTemplateId(option.id)}
                                        className={`group overflow-hidden rounded-lg border p-2 text-left transition ${active ? 'border-black ring-1 ring-black' : 'border-gray-200 hover:border-gray-400'}`}
                                    >
                                        <div className="flex h-[200px] items-center justify-center overflow-hidden rounded bg-gray-100">
                                            <DesignCanvas config={config} width={160} maxHeight={190} />
                                        </div>
                                        <div className="mt-2 text-sm font-medium">{option.name}</div>
                                        <div className="text-[11px] text-gray-500">{option.category}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-xl border bg-white p-5">
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Name</label>
                                    <input className="w-full rounded border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required maxLength={255} />
                                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Description (optional)</label>
                                    <textarea className="w-full rounded border px-3 py-2" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={1000} />
                                    {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
                                </div>
                                <div className="rounded border bg-gray-50 p-3 text-xs text-gray-600">
                                    A private draft is created with this configuration. You can edit it visually in the Studio and publish when ready.
                                </div>
                                {Object.keys(errors).length > 0 && (
                                    <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                        {Object.values(errors).map((err: any, i) => <div key={i}>{String(err)}</div>)}
                                    </div>
                                )}
                                <button disabled={form.processing} className="w-full rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                                    {form.processing ? 'Creating…' : 'Create Draft'}
                                </button>
                            </form>
                        </div>

                        <div className="rounded-xl border bg-white p-5">
                            <h2 className="mb-2 text-sm font-semibold">Preview</h2>
                            <div className="flex justify-center rounded bg-gray-100 py-3">
                                <DesignCanvas config={previewConfig} width={220} maxHeight={420} alt="Template preview" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

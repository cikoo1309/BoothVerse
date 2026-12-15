import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import CanvasStage from './Partials/CanvasStage';
import ElementProperties from './Partials/ElementProperties';
import { getCanvasInfo, getElements } from '@/lib/design/render';
import {
    bringToFront,
    clone,
    duplicateElement,
    findElement,
    getCanvas,
    makeElement,
    moveElementOrder,
    removeElement,
    sendToBack,
    updateElement,
} from '@/lib/design/editor';
import { makeBlankConfig } from '@/lib/design/templates';
import { DESIGN_PRESETS } from '@/lib/design/presets';

type Props = { design: any; licenses: any[]; tags: any[] };

type SaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

const STATUS_LABEL: Record<SaveStatus, string> = {
    saved: 'All changes saved',
    unsaved: 'Unsaved changes',
    saving: 'Saving…',
    error: 'Save failed — retry',
};

export default function Edit({ design, licenses, tags }: Props) {
    const initialConfig = design.working_config && design.working_config.design ? design.working_config : makeBlankConfig(design.name);

    const [config, setConfig] = useState<any>(initialConfig);
    const [name, setName] = useState(design.name || '');
    const [description, setDescription] = useState(design.description || '');
    const [selectedTags, setSelectedTags] = useState<number[]>((design.tags || []).map((t: any) => t.id));
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [zoom, setZoom] = useState(0.35);
    const [showSafeMargin, setShowSafeMargin] = useState(true);
    const [snapEnabled, setSnapEnabled] = useState(true);
    const [panMode, setPanMode] = useState(false);
    const [spaceDown, setSpaceDown] = useState(false);
    const [mobilePanel, setMobilePanel] = useState<'none' | 'design' | 'inspector'>('none');
    const [status, setStatus] = useState<SaveStatus>('saved');
    const [showPublish, setShowPublish] = useState(false);
    const [publishLicense, setPublishLicense] = useState<string>(String(design.license_id || licenses[0]?.id || ''));
    const [publishNotes, setPublishNotes] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const configRef = useRef<any>(initialConfig);
    const nameRef = useRef(name);
    const descriptionRef = useRef(description);
    const selectedTagsRef = useRef(selectedTags);
    const statusRef = useRef<SaveStatus>('saved');
    const historyRef = useRef<{ past: any[]; future: any[] }>({ past: [], future: [] });
    const [historyVersion, setHistoryVersion] = useState(0);
    const debounceRef = useRef<number | null>(null);
    const savingRef = useRef(false);
    const pendingRef = useRef(false);
    const stageRef = useRef<HTMLDivElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const panStartRef = useRef<{ clientX: number; clientY: number; scrollLeft: number; scrollTop: number } | null>(null);
    const mountedRef = useRef(true);

    const panActive = panMode || spaceDown;

    nameRef.current = name;
    descriptionRef.current = description;
    selectedTagsRef.current = selectedTags;
    statusRef.current = status;

    const canvas = getCanvasInfo(config);
    const canvasDims = getCanvas(config);
    const elements = getElements(config);
    const selectedElement = useMemo(() => findElement(config, selectedId), [config, selectedId]);

    useEffect(() => () => {
        mountedRef.current = false;
    }, []);

    useEffect(() => {
        const handler = (event: BeforeUnloadEvent) => {
            if (statusRef.current === 'unsaved' || statusRef.current === 'saving') {
                event.preventDefault();
                event.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, []);

    useEffect(() => {
        const isEditable = (target: EventTarget | null) => {
            const el = target as HTMLElement | null;
            if (!el) return false;
            return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
        };
        const down = (event: KeyboardEvent) => {
            if (event.code === 'Space' && !isEditable(event.target)) {
                event.preventDefault();
                setSpaceDown(true);
            }
        };
        const up = (event: KeyboardEvent) => {
            if (event.code === 'Space') setSpaceDown(false);
        };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        return () => {
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
        };
    }, []);

    const startPan = (event: ReactPointerEvent<HTMLElement>) => {
        if (!panActive) return;
        const container = event.currentTarget;
        event.preventDefault();
        panStartRef.current = {
            clientX: event.clientX,
            clientY: event.clientY,
            scrollLeft: container.scrollLeft,
            scrollTop: container.scrollTop,
        };
        const move = (e: PointerEvent) => {
            const start = panStartRef.current;
            if (!start) return;
            container.scrollLeft = start.scrollLeft - (e.clientX - start.clientX);
            container.scrollTop = start.scrollTop - (e.clientY - start.clientY);
        };
        const up = () => {
            panStartRef.current = null;
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
    };

    const canUndo = historyRef.current.past.length > 0;
    const canRedo = historyRef.current.future.length > 0;
    void historyVersion;

    const bumpHistory = () => setHistoryVersion((v) => v + 1);

    const pushHistory = (snapshot: any) => {
        historyRef.current.past.push(clone(snapshot));
        if (historyRef.current.past.length > 50) historyRef.current.past.shift();
        historyRef.current.future = [];
        bumpHistory();
    };

    const beginHistory = () => pushHistory(configRef.current);

    const queueSave = () => {
        if (debounceRef.current) window.clearTimeout(debounceRef.current);
        debounceRef.current = window.setTimeout(() => {
            debounceRef.current = null;
            persist();
        }, 1200);
    };

    const markDirty = () => {
        setStatus('unsaved');
        queueSave();
    };

    const liveUpdate = (next: any) => {
        configRef.current = next;
        setConfig(next);
        markDirty();
    };

    const apply = (next: any) => {
        if (!next) return;
        pushHistory(configRef.current);
        configRef.current = next;
        setConfig(next);
        markDirty();
    };

    const updateDesignMeta = () => {
        markDirty();
    };

    const persist = () => {
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
            debounceRef.current = null;
        }
        if (savingRef.current) {
            pendingRef.current = true;
            return;
        }
        savingRef.current = true;
        setStatus('saving');

        const payload = {
            name: nameRef.current,
            description: descriptionRef.current,
            tags: selectedTagsRef.current,
            config: { ...configRef.current, design: { ...configRef.current.design, name: nameRef.current } },
        };

        router.put(route('designs.update', design.slug), payload, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                savingRef.current = false;
                if (!mountedRef.current) return;
                if (pendingRef.current) {
                    pendingRef.current = false;
                    setStatus('unsaved');
                    queueSave();
                } else {
                    setStatus('saved');
                }
            },
            onError: () => {
                savingRef.current = false;
                if (!mountedRef.current) return;
                setStatus('error');
            },
        });
    };

    const undo = () => {
        const history = historyRef.current;
        if (history.past.length === 0) return;
        const previous = history.past.pop()!;
        history.future.push(clone(configRef.current));
        configRef.current = previous;
        setConfig(previous);
        setSelectedId((id) => (findElement(previous, id) ? id : null));
        bumpHistory();
        markDirty();
    };

    const redo = () => {
        const history = historyRef.current;
        if (history.future.length === 0) return;
        const nextSnap = history.future.pop()!;
        history.past.push(clone(configRef.current));
        configRef.current = nextSnap;
        setConfig(nextSnap);
        setSelectedId((id) => (findElement(nextSnap, id) ? id : null));
        bumpHistory();
        markDirty();
    };

    const addElement = (type: string) => {
        const el = makeElement(type, configRef.current);
        const next = clone(configRef.current);
        next.design.elements = [...(next.design.elements || []), el];
        apply(next);
        setSelectedId(el.id);
    };

    const uploadImage = async (file: File) => {
        setUploading(true);
        setUploadError(null);

        try {
            const body = new FormData();
            body.append('file', file);

            const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
            const token = match ? decodeURIComponent(match[1]) : '';

            const response = await fetch(route('designs.assets.store', design.slug), {
                method: 'POST',
                body,
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': token,
                },
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.errors?.file?.[0] || data?.message || 'Upload failed.');
            }

            const { asset } = await response.json();
            const ratio = asset.width && asset.height ? asset.width / asset.height : 1;
            let width = Math.min(canvasDims.width * 0.5, 360);
            let height = width / ratio;
            if (height > canvasDims.height * 0.5) {
                height = canvasDims.height * 0.5;
                width = height * ratio;
            }

            const element = {
                ...makeElement('image', configRef.current),
                assetId: asset.id,
                src: asset.url,
                width: Math.round(width),
                height: Math.round(height),
                x: Math.round((canvasDims.width - width) / 2),
                y: Math.round((canvasDims.height - height) / 2),
            };

            const next = clone(configRef.current);
            next.design.elements = [...(next.design.elements || []), element];
            apply(next);
            setSelectedId(element.id);
        } catch (error: any) {
            setUploadError(error?.message || 'Upload failed.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const changeElement = (patch: Record<string, any>) => {
        if (!selectedId) return;
        apply(updateElement(configRef.current, selectedId, patch));
    };

    const deleteSelected = () => {
        if (!selectedId) return;
        apply(removeElement(configRef.current, selectedId));
        setSelectedId(null);
    };

    const duplicateSelected = () => {
        if (!selectedId) return;
        const next = duplicateElement(configRef.current, selectedId);
        if (next === configRef.current) return;
        apply(next);
        const cloned: any[] = (next as any).design.elements;
        const sourceIndex = cloned.findIndex((el: any) => el.id === selectedId);
        const copy = cloned[sourceIndex + 1];
        if (copy) setSelectedId(copy.id);
    };

    const changePreset = (presetId: string) => {
        const preset = DESIGN_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        const next = clone(configRef.current);
        next.design.canvas = { ...next.design.canvas, width: preset.width, height: preset.height };
        apply(next);
    };

    const fitToScreen = () => {
        const container = stageRef.current;
        if (!container) return;
        const available = container.clientWidth - 64;
        const next = Math.max(0.1, Math.min(2, available / canvasDims.width));
        setZoom(Number(next.toFixed(2)));
    };

    useEffect(() => {
        fitToScreen();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveThenPublish = () => {
        if (savingRef.current) return;
        savingRef.current = true;
        setStatus('saving');
        const payload = {
            name: nameRef.current,
            description: descriptionRef.current,
            tags: selectedTagsRef.current,
            config: { ...configRef.current, design: { ...configRef.current.design, name: nameRef.current } },
        };
        router.put(route('designs.update', design.slug), payload, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                savingRef.current = false;
                if (!mountedRef.current) return;
                setStatus('saved');
                router.post(
                    route('designs.publish', design.slug),
                    { license_id: publishLicense, change_description: publishNotes || undefined },
                    { onSuccess: () => setShowPublish(false) },
                );
            },
            onError: () => {
                savingRef.current = false;
                if (mountedRef.current) setStatus('error');
            },
        });
    };

    const toggleTag = (id: number) => {
        setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
        updateDesignMeta();
    };

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-[#F4F2EC] text-[#252525]">
            <Head title={`Studio · ${design.name}`} />

            <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-white px-4 py-2">
                <div className="flex items-center gap-3">
                    <Link href={route('designs.show', design.slug)} className="text-sm text-gray-500 hover:text-gray-900">← Back</Link>
                    <span className="hidden text-sm font-semibold sm:inline">{name || 'Design Studio'}</span>
                    <div className="flex items-center gap-1 lg:hidden">
                        <button
                            type="button"
                            onClick={() => setMobilePanel((p) => (p === 'design' ? 'none' : 'design'))}
                            className={`rounded border px-2 py-1 text-xs ${mobilePanel === 'design' ? 'border-black bg-black text-white' : ''}`}
                        >
                            Design
                        </button>
                        <button
                            type="button"
                            onClick={() => setMobilePanel((p) => (p === 'inspector' ? 'none' : 'inspector'))}
                            className={`rounded border px-2 py-1 text-xs ${mobilePanel === 'inspector' ? 'border-black bg-black text-white' : ''}`}
                        >
                            Edit
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <button type="button" onClick={undo} disabled={!canUndo} className="rounded border px-2.5 py-1.5 text-xs disabled:opacity-40">Undo</button>
                    <button type="button" onClick={redo} disabled={!canRedo} className="rounded border px-2.5 py-1.5 text-xs disabled:opacity-40">Redo</button>
                    <span className="mx-1 h-5 w-px bg-gray-200" />
                    <button type="button" onClick={() => setZoom((z) => Math.max(0.1, Number((z - 0.05).toFixed(2))))} aria-label="Zoom out" className="rounded border px-2 py-1.5 text-xs">−</button>
                    <span className="w-12 text-center text-xs tabular-nums" aria-live="off">{Math.round(zoom * 100)}%</span>
                    <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.05).toFixed(2))))} aria-label="Zoom in" className="rounded border px-2 py-1.5 text-xs">+</button>
                    <button type="button" onClick={fitToScreen} aria-label="Fit canvas to screen" className="rounded border px-2.5 py-1.5 text-xs">Fit</button>
                    <button
                        type="button"
                        onClick={() => setPanMode((p) => !p)}
                        aria-pressed={panActive}
                        title="Pan mode (hold Space)"
                        className={`rounded border px-2.5 py-1.5 text-xs ${panActive ? 'border-black bg-black text-white' : ''}`}
                    >
                        Pan
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <span
                        role="status"
                        aria-live="polite"
                        className={`hidden text-xs sm:inline ${
                            status === 'saved' ? 'text-green-700' : status === 'error' ? 'text-red-600' : 'text-amber-600'
                        }`}
                    >
                        {STATUS_LABEL[status]}
                    </span>
                    <button type="button" onClick={persist} disabled={status === 'saving'} className="rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-50">Save</button>
                    <button type="button" onClick={() => setShowPublish(true)} className="rounded bg-black px-3 py-1.5 text-xs font-medium text-white">Publish…</button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                <aside className={`${mobilePanel === 'design' ? 'block' : 'hidden'} w-full flex-shrink-0 overflow-y-auto border-r bg-white lg:block lg:w-72`}>
                    <div className="space-y-5 p-4">
                        <section className="space-y-2">
                            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Design</h2>
                            <input
                                className="w-full rounded border px-2 py-1.5 text-sm"
                                value={name}
                                maxLength={255}
                                onChange={(e) => { setName(e.target.value); updateDesignMeta(); }}
                                placeholder="Design name"
                            />
                            <textarea
                                className="w-full rounded border px-2 py-1.5 text-sm"
                                rows={2}
                                maxLength={1000}
                                value={description}
                                onChange={(e) => { setDescription(e.target.value); updateDesignMeta(); }}
                                placeholder="Description"
                            />
                            <div className="flex flex-wrap gap-1">
                                {tags.map((tag: any) => (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        onClick={() => toggleTag(tag.id)}
                                        className={`rounded border px-2 py-0.5 text-[11px] ${selectedTags.includes(tag.id) ? 'border-black bg-black text-white' : 'bg-white text-gray-600'}`}
                                    >
                                        {tag.name}
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Canvas</h2>
                            <select className="w-full rounded border px-2 py-1.5 text-sm" value={presetIdForSize(canvasDims.width, canvasDims.height)} onChange={(e) => changePreset(e.target.value)}>
                                {DESIGN_PRESETS.map((preset) => (
                                    <option key={preset.id} value={preset.id}>{preset.name} · {preset.width}×{preset.height}</option>
                                ))}
                            </select>
                            <label className="flex items-center justify-between text-xs text-gray-600">
                                Background
                                <input
                                    type="color"
                                    className="h-7 w-10 cursor-pointer rounded border p-0.5"
                                    value={/^#[0-9a-fA-F]{6}$/.test(canvas.background) ? canvas.background : '#ffffff'}
                                    onChange={(e) => {
                                        const next = clone(configRef.current);
                                        next.design.canvas = { ...next.design.canvas, background: e.target.value };
                                        apply(next);
                                    }}
                                />
                            </label>
                            <label className="flex items-center gap-2 text-xs text-gray-600">
                                <input type="checkbox" checked={showSafeMargin} onChange={(e) => setShowSafeMargin(e.target.checked)} />
                                Show safe margin
                            </label>
                            <label className="flex items-center gap-2 text-xs text-gray-600">
                                <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} />
                                Snap to grid &amp; guides
                            </label>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Add elements</h2>
                            <div className="grid grid-cols-3 gap-1.5">
                                <button type="button" onClick={() => addElement('photo_slot')} className="rounded border px-1 py-2 text-[11px] hover:bg-gray-50">Photo slot</button>
                                <button type="button" onClick={() => addElement('text')} className="rounded border px-1 py-2 text-[11px] hover:bg-gray-50">Text</button>
                                <button type="button" onClick={() => addElement('shape')} className="rounded border px-1 py-2 text-[11px] hover:bg-gray-50">Shape</button>
                                <button type="button" onClick={() => addElement('decoration')} className="rounded border px-1 py-2 text-[11px] hover:bg-gray-50">Deco</button>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className="rounded border px-1 py-2 text-[11px] hover:bg-gray-50 disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading…' : 'Image'}
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(event) => {
                                        const file = event.target.files?.[0];
                                        if (file) void uploadImage(file);
                                    }}
                                />
                            </div>
                            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
                            <p className="text-[10px] text-gray-500">PNG, JPEG, or WebP up to 5 MB. Only upload images you have the rights to use.</p>
                        </section>

                        <section className="space-y-1.5">
                            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Layers ({elements.length})</h2>
                            <div className="space-y-1">
                                {[...elements].reverse().map((el: any) => (
                                    <div
                                        key={el.id}
                                        className={`flex items-center justify-between gap-1 rounded border px-2 py-1 text-xs ${selectedId === el.id ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-gray-50'}`}
                                    >
                                        <button type="button" onClick={() => setSelectedId(el.id)} className="flex-1 truncate text-left">
                                            {el.name || el.type}
                                        </button>
                                        <div className="flex items-center gap-0.5">
                                            <button type="button" title="Toggle visibility" onClick={() => apply(updateElement(configRef.current, el.id, { visible: el.visible === false }))} className="rounded px-1 text-gray-500 hover:bg-gray-200">
                                                {el.visible === false ? 'Off' : 'On'}
                                            </button>
                                            <button type="button" title="Toggle lock" onClick={() => apply(updateElement(configRef.current, el.id, { locked: !el.locked }))} className="rounded px-1 text-gray-500 hover:bg-gray-200">
                                                {el.locked ? 'Unlock' : 'Lock'}
                                            </button>
                                            <button type="button" title="Move up" onClick={() => apply(moveElementOrder(configRef.current, el.id, 1))} className="rounded px-1 text-gray-500 hover:bg-gray-200">↑</button>
                                            <button type="button" title="Move down" onClick={() => apply(moveElementOrder(configRef.current, el.id, -1))} className="rounded px-1 text-gray-500 hover:bg-gray-200">↓</button>
                                        </div>
                                    </div>
                                ))}
                                {elements.length === 0 && <p className="text-xs text-gray-500">No elements yet.</p>}
                            </div>
                        </section>
                    </div>
                </aside>

                <main
                    ref={stageRef}
                    onPointerDown={startPan}
                    className={`${mobilePanel === 'none' ? 'flex' : 'hidden'} flex-1 overflow-auto bg-[#E8E5DE] p-8 lg:flex ${panActive ? 'cursor-grab active:cursor-grabbing' : ''}`}
                >
                    <CanvasStage
                        config={config}
                        zoom={zoom}
                        selectedId={selectedId}
                        onSelect={(id) => {
                            setSelectedId(id);
                            if (id) setMobilePanel('inspector');
                        }}
                        onBeginHistory={beginHistory}
                        onLiveConfig={liveUpdate}
                        showSafeMargin={showSafeMargin}
                        panActive={panActive}
                        snapEnabled={snapEnabled}
                    />
                    <div className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-2 text-xs text-gray-600">
                        <button type="button" onClick={() => apply(bringToFront(configRef.current, selectedId || ''))} disabled={!selectedId} className="rounded border bg-white px-2 py-1 disabled:opacity-40">Front</button>
                        <button type="button" onClick={() => apply(sendToBack(configRef.current, selectedId || ''))} disabled={!selectedId} className="rounded border bg-white px-2 py-1 disabled:opacity-40">Back</button>
                        <button type="button" onClick={duplicateSelected} disabled={!selectedId} className="rounded border bg-white px-2 py-1 disabled:opacity-40">Duplicate</button>
                        <button type="button" onClick={deleteSelected} disabled={!selectedId} className="rounded border bg-white px-2 py-1 text-red-600 disabled:opacity-40">Delete</button>
                    </div>
                </main>

                <aside className={`${mobilePanel === 'inspector' ? 'block' : 'hidden'} w-full flex-shrink-0 overflow-y-auto border-l bg-white lg:block lg:w-80`}>
                    <div className="p-4">
                        {selectedElement ? (
                            <ElementProperties element={selectedElement} canvas={canvasDims} onChange={changeElement} />
                        ) : (
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-900">Canvas</h3>
                                <dl className="space-y-2 text-sm">
                                    <div className="flex justify-between"><dt className="text-gray-500">Width</dt><dd>{canvasDims.width}px</dd></div>
                                    <div className="flex justify-between"><dt className="text-gray-500">Height</dt><dd>{canvasDims.height}px</dd></div>
                                    <div className="flex justify-between"><dt className="text-gray-500">Photo slots</dt><dd>{elements.filter((e: any) => e.type === 'photo_slot').length}</dd></div>
                                    <div className="flex justify-between"><dt className="text-gray-500">Elements</dt><dd>{elements.length}</dd></div>
                                </dl>
                                <div className="rounded border bg-gray-50 p-3 text-xs text-gray-600">
                                    Select an element on the canvas or in the layers list to edit its properties. Drag to move, use corner handles to resize. Pink guides show canvas/element alignment when snapping is enabled. Changes autosave as a draft; publishing creates an immutable version.
                                </div>
                            </div>
                        )}
                    </div>
                </aside>
            </div>

            {showPublish && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div role="dialog" aria-modal="true" aria-labelledby="publish-title" className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
                        <h2 id="publish-title" className="text-lg font-semibold">Publish design</h2>
                        <p className="mt-1 text-xs text-gray-600">
                            Publishing saves the current working config and creates an immutable published version.
                        </p>
                        <div className="mt-4 space-y-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-medium text-gray-600">License</span>
                                <select className="w-full rounded border px-2 py-2 text-sm" value={publishLicense} onChange={(e) => setPublishLicense(e.target.value)}>
                                    <option value="" disabled>Select license</option>
                                    {licenses.map((license: any) => (
                                        <option key={license.id} value={license.id}>{license.name}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs font-medium text-gray-600">Change notes (optional)</span>
                                <textarea className="w-full rounded border px-2 py-2 text-sm" rows={2} value={publishNotes} onChange={(e) => setPublishNotes(e.target.value)} />
                            </label>
                        </div>
                        <div className="mt-5 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowPublish(false)} className="rounded border px-3 py-2 text-sm">Cancel</button>
                            <button type="button" onClick={saveThenPublish} disabled={!publishLicense || status === 'saving'} className="rounded bg-black px-3 py-2 text-sm text-white disabled:opacity-50">
                                Save &amp; Publish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function presetIdForSize(width: number, height: number): string {
    return DESIGN_PRESETS.find((preset) => preset.width === width && preset.height === height)?.id ?? DESIGN_PRESETS[0].id;
}

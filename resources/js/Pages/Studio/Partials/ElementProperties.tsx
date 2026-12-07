type Props = {
    element: any;
    canvas: { width: number; height: number };
    onChange: (patch: Record<string, any>) => void;
};

const FONTS = ['Arial', 'Georgia', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Trebuchet MS'];

const num = (value: unknown, fallback = 0) => {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : fallback;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1 block text-xs font-medium text-gray-600">{label}</span>
            {children}
        </label>
    );
}

function NumberField({
    label,
    value,
    onChange,
    min,
    max,
    step = 1,
}: {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
}) {
    return (
        <Row label={label}>
            <input
                type="number"
                className="w-full rounded border px-2 py-1.5 text-sm"
                value={Number.isFinite(value) ? value : 0}
                min={min}
                max={max}
                step={step}
                onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
            />
        </Row>
    );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    const safe = typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#252525';
    return (
        <Row label={label}>
            <div className="flex items-center gap-2">
                <input
                    type="color"
                    className="h-8 w-10 cursor-pointer rounded border bg-white p-0.5"
                    value={safe}
                    onChange={(e) => onChange(e.target.value)}
                />
                <input
                    type="text"
                    className="w-full rounded border px-2 py-1.5 font-mono text-xs"
                    value={value ?? safe}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        </Row>
    );
}

export default function ElementProperties({ element, canvas, onChange }: Props) {
    const update = (patch: Record<string, any>) => onChange(patch);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">{element.name || element.type}</h3>
                <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] uppercase tracking-wide text-gray-500">{element.type}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <NumberField label="X" value={num(element.x)} min={0} max={canvas.width} onChange={(v) => update({ x: v })} />
                <NumberField label="Y" value={num(element.y)} min={0} max={canvas.height} onChange={(v) => update({ y: v })} />
                <NumberField label="Width" value={num(element.width)} min={1} max={canvas.width} onChange={(v) => update({ width: v })} />
                <NumberField label="Height" value={num(element.height)} min={1} max={canvas.height} onChange={(v) => update({ height: v })} />
                <NumberField label="Rotation" value={num(element.rotation)} min={-360} max={360} onChange={(v) => update({ rotation: v })} />
                <NumberField label="Z Index" value={num(element.zIndex ?? element.z_index)} min={-100} max={100} onChange={(v) => update({ zIndex: v })} />
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-700">
                <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={element.visible !== false} onChange={(e) => update({ visible: e.target.checked })} />
                    Visible
                </label>
                <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={element.locked === true} onChange={(e) => update({ locked: e.target.checked })} />
                    Locked
                </label>
            </div>

            <hr className="border-gray-200" />

            {element.type === 'photo_slot' && (
                <div className="space-y-3">
                    <Row label="Image fit">
                        <select
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            value={element.fit || 'cover'}
                            onChange={(e) => update({ fit: e.target.value })}
                        >
                            <option value="cover">Cover</option>
                            <option value="contain">Contain</option>
                            <option value="fill">Fill</option>
                        </select>
                    </Row>
                    <div className="grid grid-cols-2 gap-2">
                        <NumberField label="Border width" value={num(element.borderWidth ?? element.border_width)} min={0} max={40} onChange={(v) => update({ borderWidth: v })} />
                        <NumberField label="Corner radius" value={num(element.borderRadius ?? element.border_radius)} min={0} max={400} onChange={(v) => update({ borderRadius: v })} />
                    </div>
                    <ColorField label="Border color" value={element.borderColor ?? element.border_color ?? '#252525'} onChange={(v) => update({ borderColor: v })} />
                    <ColorField label="Placeholder color" value={element.background ?? element.placeholder_color ?? '#EEEEEE'} onChange={(v) => update({ background: v })} />
                </div>
            )}

            {element.type === 'text' && (
                <div className="space-y-3">
                    <Row label="Text">
                        <textarea
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            rows={3}
                            maxLength={500}
                            value={element.text ?? ''}
                            onChange={(e) => update({ text: e.target.value })}
                        />
                    </Row>
                    <Row label="Font family">
                        <select
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            value={element.fontFamily ?? element.font_family ?? 'Arial'}
                            onChange={(e) => update({ fontFamily: e.target.value })}
                        >
                            {FONTS.map((font) => (
                                <option key={font} value={font}>{font}</option>
                            ))}
                        </select>
                    </Row>
                    <div className="grid grid-cols-2 gap-2">
                        <NumberField label="Font size" value={num(element.fontSize ?? element.font_size, 24)} min={8} max={300} onChange={(v) => update({ fontSize: v })} />
                        <Row label="Weight">
                            <select
                                className="w-full rounded border px-2 py-1.5 text-sm"
                                value={String(element.fontWeight ?? element.font_weight ?? 600)}
                                onChange={(e) => update({ fontWeight: Number(e.target.value) })}
                            >
                                {[300, 400, 500, 600, 700, 800, 900].map((w) => (
                                    <option key={w} value={w}>{w}</option>
                                ))}
                            </select>
                        </Row>
                        <NumberField label="Letter spacing" value={num(element.letterSpacing ?? element.letter_spacing)} min={-20} max={40} onChange={(v) => update({ letterSpacing: v })} />
                        <NumberField label="Line height" value={num(element.lineHeight ?? element.line_height, 1.2)} min={0.8} max={3} step={0.1} onChange={(v) => update({ lineHeight: v })} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Row label="Align">
                            <select
                                className="w-full rounded border px-2 py-1.5 text-sm"
                                value={element.align ?? element.text_align ?? 'center'}
                                onChange={(e) => update({ align: e.target.value })}
                            >
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                            </select>
                        </Row>
                        <Row label="Vertical align">
                            <select
                                className="w-full rounded border px-2 py-1.5 text-sm"
                                value={element.verticalAlign ?? element.vertical_align ?? 'top'}
                                onChange={(e) => update({ verticalAlign: e.target.value })}
                            >
                                <option value="top">Top</option>
                                <option value="middle">Middle</option>
                                <option value="bottom">Bottom</option>
                            </select>
                        </Row>
                    </div>
                    <ColorField label="Color" value={element.color ?? '#252525'} onChange={(v) => update({ color: v })} />
                </div>
            )}

            {element.type === 'shape' && (
                <div className="space-y-3">
                    <Row label="Shape">
                        <select
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            value={element.shape ?? element.shape_type ?? 'rectangle'}
                            onChange={(e) => update({ shape: e.target.value })}
                        >
                            <option value="rectangle">Rectangle</option>
                            <option value="circle">Circle / Ellipse</option>
                            <option value="line">Line</option>
                        </select>
                    </Row>
                    <ColorField label="Fill" value={element.fill ?? '#8B9C87'} onChange={(v) => update({ fill: v })} />
                    <NumberField label="Corner radius" value={num(element.cornerRadius ?? element.corner_radius)} min={0} max={400} onChange={(v) => update({ cornerRadius: v })} />
                    <ColorField label="Stroke" value={element.stroke ?? '#252525'} onChange={(v) => update({ stroke: v })} />
                    <NumberField label="Stroke width" value={num(element.strokeWidth ?? element.stroke_width)} min={0} max={40} onChange={(v) => update({ strokeWidth: v })} />
                    <Row label={`Opacity — ${Math.round(num(element.opacity, 1) * 100)}%`}>
                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={num(element.opacity, 1)}
                            onChange={(e) => update({ opacity: Number(e.target.value) })}
                            className="w-full"
                        />
                    </Row>
                </div>
            )}

            {element.type === 'decoration' && (
                <div className="space-y-3">
                    <Row label="Pattern">
                        <select
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            value={element.decoration ?? element.decoration_type ?? 'confetti'}
                            onChange={(e) => update({ decoration: e.target.value })}
                        >
                            <option value="confetti">Confetti</option>
                            <option value="dots">Dots</option>
                            <option value="stars">Stars</option>
                            <option value="hearts">Hearts</option>
                            <option value="stripes">Stripes</option>
                            <option value="frame">Frame</option>
                        </select>
                    </Row>
                    <ColorField label="Color" value={element.color ?? element.fill ?? '#E7C6E0'} onChange={(v) => update({ color: v, fill: v })} />
                    <Row label={`Opacity — ${Math.round(num(element.opacity, 1) * 100)}%`}>
                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={num(element.opacity, 1)}
                            onChange={(e) => update({ opacity: Number(e.target.value) })}
                            className="w-full"
                        />
                    </Row>
                </div>
            )}

            {element.type === 'image' && (
                <div className="space-y-3">
                    {element.src && (
                        <img src={element.src} alt="Selected asset" className="max-h-28 w-full rounded border bg-gray-50 object-contain" />
                    )}
                    <Row label="Image fit">
                        <select
                            className="w-full rounded border px-2 py-1.5 text-sm"
                            value={element.fit || 'contain'}
                            onChange={(e) => update({ fit: e.target.value })}
                        >
                            <option value="cover">Cover</option>
                            <option value="contain">Contain</option>
                            <option value="fill">Fill</option>
                        </select>
                    </Row>
                    <NumberField label="Corner radius" value={num(element.borderRadius ?? element.border_radius)} min={0} max={400} onChange={(v) => update({ borderRadius: v })} />
                    <Row label={`Opacity — ${Math.round(num(element.opacity, 1) * 100)}%`}>
                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={num(element.opacity, 1)}
                            onChange={(e) => update({ opacity: Number(e.target.value) })}
                            className="w-full"
                        />
                    </Row>
                    <p className="text-xs text-gray-500">Asset #{element.assetId ?? element.asset_id}</p>
                </div>
            )}

            {!['photo_slot', 'text', 'shape', 'decoration', 'image'].includes(element.type) && (
                <p className="text-xs text-gray-500">
                    This element type is preserved but has limited editing controls in the studio.
                </p>
            )}
        </div>
    );
}

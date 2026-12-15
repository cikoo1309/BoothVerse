import { PointerEvent as ReactPointerEvent, useState } from 'react';
import DesignCanvas from '@/Components/design/DesignCanvas';
import { getCanvasInfo, getElements } from '@/lib/design/render';
import { snapMove, snapResize, updateElement, type SnapGuides } from '@/lib/design/editor';

type Props = {
    config: any;
    zoom: number;
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onBeginHistory: () => void;
    onLiveConfig: (config: any) => void;
    showSafeMargin: boolean;
    panActive?: boolean;
    snapEnabled?: boolean;
};

const MIN_SIZE = 20;
const HANDLES: { dir: string; className: string }[] = [
    { dir: 'nw', className: '-left-1.5 -top-1.5 cursor-nwse-resize' },
    { dir: 'n', className: 'left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize' },
    { dir: 'ne', className: '-right-1.5 -top-1.5 cursor-nesw-resize' },
    { dir: 'e', className: '-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize' },
    { dir: 'se', className: '-right-1.5 -bottom-1.5 cursor-nwse-resize' },
    { dir: 's', className: 'left-1/2 -bottom-1.5 -translate-x-1/2 cursor-ns-resize' },
    { dir: 'sw', className: '-left-1.5 -bottom-1.5 cursor-nesw-resize' },
    { dir: 'w', className: '-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize' },
];

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const num = (value: unknown, fallback = 0) => {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : fallback;
};

export default function CanvasStage({
    config,
    zoom,
    selectedId,
    onSelect,
    onBeginHistory,
    onLiveConfig,
    showSafeMargin,
    panActive = false,
    snapEnabled = true,
}: Props) {
    const [guides, setGuides] = useState<SnapGuides>({ vertical: [], horizontal: [] });
    const { width: canvasW, height: canvasH } = getCanvasInfo(config);
    const elements = getElements(config);
    const displayW = canvasW * zoom;
    const displayH = canvasH * zoom;

    const startDrag = (event: ReactPointerEvent, el: any) => {
        if (panActive) return;
        event.preventDefault();
        event.stopPropagation();
        onSelect(el.id);
        if (el.locked || el.visible === false) return;
        onBeginHistory();

        const startConfig = config;
        const originX = num(el.x);
        const originY = num(el.y);
        const w = num(el.width);
        const h = num(el.height);
        const startClientX = event.clientX;
        const startClientY = event.clientY;

        const move = (e: PointerEvent) => {
            const dx = (e.clientX - startClientX) / zoom;
            const dy = (e.clientY - startClientY) / zoom;
            const desired = {
                x: clamp(Math.round(originX + dx), 0, Math.max(0, canvasW - w)),
                y: clamp(Math.round(originY + dy), 0, Math.max(0, canvasH - h)),
            };
            const snapped = snapEnabled
                ? snapMove(startConfig, el.id, desired, { width: w, height: h }, { width: canvasW, height: canvasH }, zoom)
                : { ...desired, guides: { vertical: [], horizontal: [] } };
            setGuides(snapped.guides);
            onLiveConfig(updateElement(startConfig, el.id, { x: snapped.x, y: snapped.y }));
        };
        const up = () => {
            setGuides({ vertical: [], horizontal: [] });
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
    };

    const startResize = (event: ReactPointerEvent, el: any, dir: string) => {
        if (panActive) return;
        event.preventDefault();
        event.stopPropagation();
        onBeginHistory();

        const startConfig = config;
        const startLeft = num(el.x);
        const startTop = num(el.y);
        const startRight = startLeft + num(el.width);
        const startBottom = startTop + num(el.height);
        const startClientX = event.clientX;
        const startClientY = event.clientY;

        const move = (e: PointerEvent) => {
            const dx = (e.clientX - startClientX) / zoom;
            const dy = (e.clientY - startClientY) / zoom;
            let left = startLeft;
            let top = startTop;
            let right = startRight;
            let bottom = startBottom;

            if (dir.includes('w')) left = clamp(startLeft + dx, 0, startRight - MIN_SIZE);
            if (dir.includes('e')) right = clamp(startRight + dx, startLeft + MIN_SIZE, canvasW);
            if (dir.includes('n')) top = clamp(startTop + dy, 0, startBottom - MIN_SIZE);
            if (dir.includes('s')) bottom = clamp(startBottom + dy, startTop + MIN_SIZE, canvasH);

            const resized = snapEnabled
                ? snapResize(
                    startConfig,
                    el.id,
                    { left, top, right, bottom },
                    dir,
                    { width: canvasW, height: canvasH },
                    zoom,
                    MIN_SIZE,
                )
                : { bounds: { left, top, right, bottom }, guides: { vertical: [], horizontal: [] } };
            setGuides(resized.guides);
            const next = resized.bounds;
            onLiveConfig(
                updateElement(startConfig, el.id, {
                    x: Math.round(next.left),
                    y: Math.round(next.top),
                    width: Math.round(next.right - next.left),
                    height: Math.round(next.bottom - next.top),
                }),
            );
        };
        const up = () => {
            setGuides({ vertical: [], horizontal: [] });
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
    };

    const selected = elements.find((el) => el.id === selectedId);

    return (
        <div
            className="relative mx-auto select-none touch-none"
            style={{ width: displayW, height: displayH }}
            onPointerDown={() => {
                if (!panActive) onSelect(null);
            }}
        >
            <DesignCanvas config={config} width={displayW} className="pointer-events-none absolute inset-0" />

            {showSafeMargin && (
                <div
                    className="pointer-events-none absolute border border-dashed border-blue-500/40"
                    style={{ left: 40 * zoom, top: 40 * zoom, right: 40 * zoom, bottom: 40 * zoom }}
                />
            )}

            {elements.map((el) => {
                if (el.visible === false) return null;
                const x = num(el.x) * zoom;
                const y = num(el.y) * zoom;
                const w = num(el.width) * zoom;
                const h = num(el.height) * zoom;
                const rotation = num(el.rotation);
                const slotIndex = el.type === 'photo_slot' ? elements.filter((e) => e.type === 'photo_slot').findIndex((s) => s.id === el.id) : -1;

                return (
                    <div
                        key={el.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${el.name || el.type}`}
                        onPointerDown={(e) => startDrag(e, el)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelect(el.id);
                            }
                        }}
                        className={`absolute cursor-move ${selectedId === el.id ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-blue-400/60'}`}
                        style={{
                            left: x,
                            top: y,
                            width: w,
                            height: h,
                            transform: rotation ? `rotate(${rotation}deg)` : undefined,
                        }}
                    >
                        {slotIndex >= 0 && (
                            <span className="pointer-events-none absolute left-1 top-1 rounded bg-black/60 px-1 text-[10px] font-medium text-white">
                                {slotIndex + 1}
                            </span>
                        )}
                        {el.locked && (
                            <span className="pointer-events-none absolute right-1 top-1 rounded bg-black/60 px-1 text-[10px] text-white">
                                locked
                            </span>
                        )}
                    </div>
                );
            })}

            {selected && selected.visible !== false && (
                <div
                    className="pointer-events-none absolute"
                    style={{
                        left: num(selected.x) * zoom,
                        top: num(selected.y) * zoom,
                        width: num(selected.width) * zoom,
                        height: num(selected.height) * zoom,
                    }}
                >
                    {HANDLES.map((handle) => (
                        <div
                            key={handle.dir}
                            aria-hidden="true"
                            className={`pointer-events-auto absolute h-3 w-3 rounded-sm border border-blue-600 bg-white ${handle.className}`}
                            onPointerDown={(e) => startResize(e, selected, handle.dir)}
                        />
                    ))}
                </div>
            )}

            {guides.vertical.map((x, index) => (
                <div
                    key={`v-${index}-${x}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-fuchsia-500/70"
                    style={{ left: x * zoom }}
                />
            ))}
            {guides.horizontal.map((y, index) => (
                <div
                    key={`h-${index}-${y}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 z-10 h-px bg-fuchsia-500/70"
                    style={{ top: y * zoom }}
                />
            ))}
        </div>
    );
}

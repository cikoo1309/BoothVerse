/**
 * Shared design renderer.
 *
 * One source of truth for both the on-screen preview and the exported file.
 * The design configuration uses logical pixels in a fixed canvas coordinate
 * space. `renderDesign` draws that space into a 2D canvas using a single
 * uniform `scale`, so previews and exports share identical geometry.
 *
 * DOM/canvas only — must never execute code from the configuration.
 */

export type DesignConfig = {
    schema_version?: string;
    design?: {
        name?: string;
        canvas?: { width?: number; height?: number; background?: string };
        elements?: DesignElement[];
    };
    output?: { safe_margin?: number; background_transparent?: boolean; default_format?: 'png' | 'jpeg'; [key: string]: any };
    [key: string]: any;
};

export type DesignElement = {
    id: string;
    type: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    rotation?: number;
    zIndex?: number;
    z_index?: number;
    visible?: boolean;
    [key: string]: any;
};

export type ImageSources = Record<string, string | undefined>;

export type DesignCanvasInfo = {
    width: number;
    height: number;
    background: string;
};

const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 1800;
const DEFAULT_BACKGROUND = '#FFFFFF';

function num(value: unknown, fallback = 0): number {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function pick(el: any, keys: string[], fallback: any): any {
    for (const key of keys) {
        if (el?.[key] !== undefined && el?.[key] !== null) return el[key];
    }
    return fallback;
}

function color(el: any, keys: string[], fallback: string): string {
    const value = pick(el, keys, fallback);
    return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}

export function getCanvasInfo(config: DesignConfig | null | undefined): DesignCanvasInfo {
    const canvas = config?.design?.canvas;
    const width = num(canvas?.width, DEFAULT_WIDTH);
    const height = num(canvas?.height, DEFAULT_HEIGHT);
    return {
        width: width > 0 ? width : DEFAULT_WIDTH,
        height: height > 0 ? height : DEFAULT_HEIGHT,
        background: color(canvas, ['background'], DEFAULT_BACKGROUND),
    };
}

export function getElements(config: DesignConfig | null | undefined): DesignElement[] {
    const elements = config?.design?.elements;
    return Array.isArray(elements) ? (elements as DesignElement[]) : [];
}

export function getPhotoSlots(config: DesignConfig | null | undefined): DesignElement[] {
    return getElements(config).filter((el) => el?.type === 'photo_slot');
}

/** Elements in paint order (lowest z-index first, stable for ties). */
export function getPaintOrder(config: DesignConfig | null | undefined): DesignElement[] {
    return getElements(config)
        .map((el, index) => ({ el, index }))
        .filter(({ el }) => el?.visible !== false)
        .sort((a, b) => {
            const za = num(pick(a.el, ['zIndex', 'z_index'], 0));
            const zb = num(pick(b.el, ['zIndex', 'z_index'], 0));
            if (za !== zb) return za - zb;
            return a.index - b.index;
        })
        .map(({ el }) => el);
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
    const cached = imageCache.get(src);
    if (cached) return cached;
    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = src;
    });
    imageCache.set(src, promise);
    return promise;
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number) {
    const r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
    if (r <= 0) {
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        return;
    }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function drawImageFit(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    fit: string,
) {
    if (!img.width || !img.height) return;
    if (fit === 'fill') {
        ctx.drawImage(img, x, y, w, h);
        return;
    }
    const ratio =
        fit === 'contain'
            ? Math.min(w / img.width, h / img.height)
            : Math.max(w / img.width, h / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const rawLines = text.split('\n');
    if (!maxWidth || maxWidth <= 0) return rawLines;
    const lines: string[] = [];
    for (const raw of rawLines) {
        const words = raw.split(' ');
        let current = '';
        for (const word of words) {
            const candidate = current ? `${current} ${word}` : word;
            if (ctx.measureText(candidate).width > maxWidth && current) {
                lines.push(current);
                current = word;
            } else {
                current = candidate;
            }
        }
        lines.push(current);
    }
    return lines;
}

function drawPhotoSlot(ctx: CanvasRenderingContext2D, el: DesignElement, images: Record<string, HTMLImageElement>) {
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width);
    const h = num(el.height);
    const radius = num(pick(el, ['borderRadius', 'border_radius'], 0));
    const borderWidth = num(pick(el, ['borderWidth', 'border_width'], 0));
    const borderColor = color(el, ['borderColor', 'border_color'], '#252525');
    const placeholder = color(el, ['background', 'placeholderColor', 'placeholder_color'], '#EEEEEE');

    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = placeholder;
    ctx.fill();

    const img = images[el.id];
    if (img) {
        ctx.save();
        roundedRectPath(ctx, x, y, w, h, radius);
        ctx.clip();
        drawImageFit(ctx, img, x, y, w, h, String(pick(el, ['fit'], 'cover')));
        ctx.restore();
    }

    if (borderWidth > 0) {
        roundedRectPath(ctx, x, y, w, h, radius);
        ctx.lineWidth = borderWidth;
        ctx.strokeStyle = borderColor;
        ctx.stroke();
    }
}

function drawImageElement(ctx: CanvasRenderingContext2D, el: DesignElement, img?: HTMLImageElement) {
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width);
    const h = num(el.height);
    if (w <= 0 || h <= 0) return;

    const radius = num(pick(el, ['borderRadius', 'border_radius'], 0));
    const opacity = Math.max(0, Math.min(1, num(pick(el, ['opacity'], 1))));

    ctx.save();
    ctx.globalAlpha = opacity;
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();

    if (img) {
        drawImageFit(ctx, img, x, y, w, h, String(pick(el, ['fit'], 'cover')));
    } else {
        ctx.fillStyle = color(el, ['background'], '#EEEEEE');
        ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
}

function drawText(ctx: CanvasRenderingContext2D, el: DesignElement) {
    const text = String(pick(el, ['text', 'content'], ''));
    if (text === '') return;
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width, 0);
    const h = num(el.height, 0);
    const fontSize = Math.max(1, num(pick(el, ['fontSize', 'font_size'], 24)));
    const fontFamily = String(pick(el, ['fontFamily', 'font_family'], 'Arial'));
    const fontWeight = String(pick(el, ['fontWeight', 'font_weight'], 400));
    const fill = color(el, ['color'], '#252525');
    const align = String(pick(el, ['align', 'textAlign', 'text_align'], 'left'));
    const verticalAlign = String(pick(el, ['verticalAlign', 'vertical_align'], 'top'));
    const lineHeight = Math.max(0.1, num(pick(el, ['lineHeight', 'line_height'], 1.2)));
    const letterSpacing = num(pick(el, ['letterSpacing', 'letter_spacing'], 0));

    ctx.save();
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = fill;
    ctx.textBaseline = 'top';
    if ('letterSpacing' in ctx) {
        (ctx as any).letterSpacing = `${letterSpacing}px`;
    }

    const lines = wrapLines(ctx, text, w);
    const lineHeightPx = fontSize * lineHeight;
    const totalHeight = lines.length * lineHeightPx;

    let startY = y;
    if (verticalAlign === 'middle') startY = y + (h - totalHeight) / 2;
    else if (verticalAlign === 'bottom') startY = y + h - totalHeight;

    const anchorX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
    ctx.textAlign = align === 'center' ? 'center' : align === 'right' ? 'right' : 'left';

    lines.forEach((line, i) => ctx.fillText(line, anchorX, startY + i * lineHeightPx));
    ctx.restore();
}

function drawShape(ctx: CanvasRenderingContext2D, el: DesignElement) {
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width);
    const h = num(el.height);
    const shapeType = String(pick(el, ['shape', 'shapeType', 'shape_type'], 'rectangle'));
    const fill = pick(el, ['fill'], null);
    const stroke = pick(el, ['stroke'], null);
    const strokeWidth = num(pick(el, ['strokeWidth', 'stroke_width'], 0));
    const radius = num(pick(el, ['cornerRadius', 'corner_radius', 'borderRadius', 'border_radius'], 0));
    const opacity = Math.max(0, Math.min(1, num(pick(el, ['opacity'], 1))));

    ctx.save();
    ctx.globalAlpha = opacity;

    if (shapeType === 'ellipse' || shapeType === 'circle') {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, Math.PI * 2);
    } else if (shapeType === 'line') {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineWidth = strokeWidth > 0 ? strokeWidth : 2;
        ctx.strokeStyle = typeof stroke === 'string' ? stroke : typeof fill === 'string' ? fill : '#252525';
        ctx.stroke();
        ctx.restore();
        return;
    } else {
        roundedRectPath(ctx, x, y, w, h, radius);
    }

    if (typeof fill === 'string' && fill !== '' ) {
        ctx.fillStyle = fill;
        ctx.fill();
    }
    if (typeof stroke === 'string' && stroke !== '' && strokeWidth > 0) {
        ctx.lineWidth = strokeWidth;
        ctx.strokeStyle = stroke;
        ctx.stroke();
    }
    ctx.restore();
}

function hashSeed(value: string): number {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function mulberry32(seed: number): () => number {
    let state = seed;
    return () => {
        state |= 0;
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? radius : radius * 0.45;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
    const top = cy - size * 0.35;
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.55);
    ctx.bezierCurveTo(cx + size, cy, cx + size * 0.75, top - size * 0.15, cx, top + size * 0.1);
    ctx.bezierCurveTo(cx - size * 0.75, top - size * 0.15, cx - size, cy, cx, cy + size * 0.55);
    ctx.closePath();
    ctx.fill();
}

function drawDecoration(ctx: CanvasRenderingContext2D, el: DesignElement) {
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width);
    const h = num(el.height);
    if (w <= 0 || h <= 0) return;
    const type = String(pick(el, ['decoration', 'decorationType', 'decoration_type'], 'confetti'));
    const primary = color(el, ['color', 'fill'], '#E7C6E0');
    const opacity = Math.max(0, Math.min(1, num(pick(el, ['opacity'], 1))));
    const palette = [primary, '#F2A0A0', '#8B9C87', '#5B7DB1', '#F4C95D', '#C58BAE'];

    ctx.save();
    ctx.globalAlpha = opacity;

    if (type === 'frame') {
        const strokeWidth = num(pick(el, ['strokeWidth', 'stroke_width'], Math.max(6, Math.min(w, h) * 0.035)));
        roundedRectPath(ctx, x + strokeWidth / 2, y + strokeWidth / 2, w - strokeWidth, h - strokeWidth, num(pick(el, ['cornerRadius', 'borderRadius'], 0)));
        ctx.lineWidth = strokeWidth;
        ctx.strokeStyle = primary;
        ctx.stroke();
        ctx.restore();
        return;
    }

    if (type === 'stripes') {
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        const spacing = num(pick(el, ['spacing'], 28));
        ctx.strokeStyle = primary;
        ctx.lineWidth = num(pick(el, ['strokeWidth', 'stroke_width'], 6));
        ctx.beginPath();
        for (let offset = -h; offset < w + h; offset += spacing) {
            ctx.moveTo(x + offset, y + h);
            ctx.lineTo(x + offset + h, y);
        }
        ctx.stroke();
        ctx.restore();
        return;
    }

    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    if (type === 'dots') {
        const radius = num(pick(el, ['radius'], 6));
        const spacing = Math.max(radius * 2 + 6, num(pick(el, ['spacing'], 34)));
        ctx.fillStyle = primary;
        for (let cy = y + spacing / 2; cy < y + h; cy += spacing) {
            for (let cx = x + spacing / 2; cx < x + w; cx += spacing) {
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
        return;
    }

    const count = Math.max(8, Math.min(220, Math.round((w * h) / 6500)));
    const random = mulberry32(hashSeed(String(el.id ?? 'decoration') + type));
    for (let i = 0; i < count; i += 1) {
        const cx = x + random() * w;
        const cy = y + random() * h;
        const scale = 0.5 + random() * 0.9;
        const fill = palette[Math.floor(random() * palette.length)];
        ctx.fillStyle = fill;

        if (type === 'stars') {
            ctx.globalAlpha = opacity * (0.6 + random() * 0.4);
            drawStar(ctx, cx, cy, 5 + scale * 7);
        } else if (type === 'hearts') {
            ctx.globalAlpha = opacity * (0.6 + random() * 0.4);
            drawHeart(ctx, cx, cy, 8 + scale * 8);
        } else {
            ctx.globalAlpha = opacity * (0.7 + random() * 0.3);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(random() * Math.PI);
            const size = 5 + scale * 7;
            ctx.fillRect(-size / 2, -size / 4, size, size / 2);
            ctx.restore();
        }
    }

    ctx.restore();
}

function drawElement(ctx: CanvasRenderingContext2D, el: DesignElement, images: Record<string, HTMLImageElement>) {
    const x = num(el.x);
    const y = num(el.y);
    const w = num(el.width);
    const h = num(el.height);
    const rotation = num(el.rotation, 0);

    ctx.save();
    if (rotation !== 0) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    switch (el.type) {
        case 'photo_slot':
            drawPhotoSlot(ctx, el, images);
            break;
        case 'text':
        case 'date_label':
            drawText(ctx, el);
            break;
        case 'shape':
            drawShape(ctx, el);
            break;
        case 'decoration':
            drawDecoration(ctx, el);
            break;
        case 'image':
            drawImageElement(ctx, el, images[el.id]);
            break;
        default:
            break;
    }

    ctx.restore();
}

export type RenderOptions = {
    images?: ImageSources;
    scale?: number;
    background?: string;
};

/**
 * Draw a design config into an existing canvas. The canvas pixel size is set to
 * `canvas size * scale`. Safe margin guides are intentionally NOT drawn here.
 */
export async function renderDesign(
    canvas: HTMLCanvasElement,
    config: DesignConfig | null | undefined,
    options: RenderOptions = {},
): Promise<void> {
    const { width, height } = getCanvasInfo(config);
    const scale = options.scale && options.scale > 0 ? options.scale : 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));

    const loaded: Record<string, HTMLImageElement> = {};
    const images = options.images || {};
    for (const el of getPhotoSlots(config)) {
        const src = images[el.id];
        if (!src) continue;
        try {
            loaded[el.id] = await loadImage(src);
        } catch {
            // Leave slot empty; preview and export both skip the missing image.
        }
    }

    for (const el of getElements(config)) {
        if (el.type !== 'image' || typeof el.src !== 'string' || el.src === '') continue;
        try {
            loaded[el.id] = await loadImage(el.src);
        } catch {
            // Missing asset: draw the placeholder instead of failing the export.
        }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);

    ctx.fillStyle = options.background ?? getCanvasInfo(config).background;
    ctx.fillRect(0, 0, width, height);

    for (const el of getPaintOrder(config)) {
        drawElement(ctx, el, loaded);
    }
}

export type ExportResult = {
    dataUrl: string;
    mime: string;
    extension: 'png' | 'jpg';
    width: number;
    height: number;
};

/**
 * Render a design to a downloadable data URL (PNG or JPEG). JPEG always gets a
 * solid background because the format does not support transparency.
 */
export async function exportDesign(
    config: DesignConfig,
    options: { images?: ImageSources; format?: 'png' | 'jpeg'; scale?: number } = {},
): Promise<ExportResult> {
    const format = options.format ?? 'png';
    const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const { width, height } = getCanvasInfo(config);
    const scale = options.scale && options.scale > 0 ? options.scale : 1;

    const canvas = document.createElement('canvas');
    await renderDesign(canvas, config, {
        images: options.images,
        scale,
        background: format === 'jpeg' ? getCanvasInfo(config).background : undefined,
    });

    const dataUrl = format === 'jpeg' ? canvas.toDataURL(mime, 0.95) : canvas.toDataURL(mime);
    return {
        dataUrl,
        mime,
        extension: format === 'jpeg' ? 'jpg' : 'png',
        width: Math.round(width * scale),
        height: Math.round(height * scale),
    };
}

export function safeFileName(slug: string | undefined, extension: string): string {
    const base = (slug || 'open-booth')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'open-booth';
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    return `${base}-${stamp}.${extension}`;
}

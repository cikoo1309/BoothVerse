import { DesignConfig } from './render';

export type OfficialTemplate = {
    id: string;
    name: string;
    description: string;
    category: string;
    config: DesignConfig;
};

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 1800;
const SLOT_X = 40;
const SLOT_WIDTH = 520;
const SLOT_HEIGHT = 330;
const SLOT_YS = [120, 470, 820, 1170];

function slot(
    id: string,
    y: number,
    overrides: Record<string, any> = {},
): Record<string, any> {
    return {
        id,
        type: 'photo_slot',
        x: SLOT_X,
        y,
        width: SLOT_WIDTH,
        height: SLOT_HEIGHT,
        fit: 'cover',
        borderWidth: 2,
        borderColor: '#252525',
        borderRadius: 0,
        background: '#EEEEEE',
        zIndex: 2,
        ...overrides,
    };
}

function text(
    id: string,
    content: string,
    y: number,
    overrides: Record<string, any> = {},
): Record<string, any> {
    return {
        id,
        type: 'text',
        text: content,
        x: SLOT_X,
        y,
        width: SLOT_WIDTH,
        height: 50,
        fontFamily: 'Arial',
        fontSize: 24,
        fontWeight: 600,
        color: '#252525',
        align: 'center',
        verticalAlign: 'top',
        lineHeight: 1.2,
        letterSpacing: 0,
        zIndex: 5,
        ...overrides,
    };
}

function shape(
    id: string,
    rect: { x: number; y: number; width: number; height: number },
    overrides: Record<string, any> = {},
): Record<string, any> {
    return {
        id,
        type: 'shape',
        shape: 'rectangle',
        fill: '#252525',
        opacity: 1,
        zIndex: 1,
        ...rect,
        ...overrides,
    };
}

function config(name: string, background: string, elements: Record<string, any>[]): DesignConfig {
    return {
        schema_version: '1.0',
        design: {
            name,
            canvas: { width: CANVAS_WIDTH, height: CANVAS_HEIGHT, background },
            elements: elements as any,
        },
        output: { safe_margin: 40, background_transparent: false, default_format: 'png' },
    };
}

const classicStrip: DesignConfig = config('Classic Strip', '#FFFFFF', [
    text('title', 'OPEN BOOTH', 40, { fontSize: 30, fontWeight: 700, letterSpacing: 6 }),
    shape('rule-top', { x: 40, y: 100, width: 520, height: 2 }, { fill: '#252525' }),
    ...SLOT_YS.map((y, i) => slot(`slot-${i + 1}`, y)),
    text('footer', 'CAPTURED MEMORIES', 1580, { fontSize: 22, fontWeight: 600, letterSpacing: 2 }),
    text('date', '— 2026 —', 1630, {
        fontSize: 16,
        fontWeight: 400,
        color: '#77736D',
        letterSpacing: 3,
    }),
]);

const minimalEditorial: DesignConfig = config('Minimal Editorial', '#F7F6F3', [
    text('title', 'EDITORIAL', 50, {
        fontSize: 46,
        fontWeight: 700,
        color: '#1A1A1A',
        align: 'left',
        letterSpacing: 8,
    }),
    text('subtitle', 'PHOTOBOOTH / SERIES 01', 114, {
        fontSize: 13,
        fontWeight: 500,
        color: '#77736D',
        align: 'left',
        letterSpacing: 4,
    }),
    ...SLOT_YS.map((y, i) =>
        slot(`slot-${i + 1}`, y + 74, {
            x: 60,
            width: 480,
            borderWidth: 0,
            background: '#E8E5DE',
        }),
    ),
    text('footer-left', 'OPEN BOOTH', 1620, {
        x: 60,
        width: 240,
        fontSize: 12,
        fontWeight: 600,
        color: '#77736D',
        align: 'left',
        letterSpacing: 3,
    }),
    text('footer-right', '2026', 1620, {
        x: 300,
        width: 240,
        fontSize: 12,
        fontWeight: 600,
        color: '#77736D',
        align: 'right',
        letterSpacing: 3,
    }),
]);

const retroFilm: DesignConfig = config('Retro Film', '#EFE3CF', [
    shape('top-bar', { x: 0, y: 0, width: 600, height: 40 }, { fill: '#6B4F3A' }),
    text('title', 'RETRO FILM', 70, {
        fontSize: 28,
        fontWeight: 700,
        color: '#6B4F3A',
        letterSpacing: 6,
    }),
    ...SLOT_YS.map((y, i) =>
        slot(`slot-${i + 1}`, y + 10, {
            x: 50,
            width: 500,
            height: 320,
            borderWidth: 6,
            borderColor: '#6B4F3A',
            borderRadius: 4,
            background: '#D8C7A8',
        }),
    ),
    text('timestamp', '26 ▸ 400 ISO', 1540, {
        fontSize: 16,
        fontWeight: 500,
        color: '#6B4F3A',
        letterSpacing: 4,
    }),
    shape('bottom-bar', { x: 0, y: 1770, width: 600, height: 30 }, { fill: '#6B4F3A' }),
]);

const softPastel: DesignConfig = config('Soft Pastel', '#FDEBF2', [
    shape('dot-top', { x: 500, y: 30, width: 70, height: 70 }, {
        shape: 'circle',
        fill: '#E7C6E0',
        opacity: 0.8,
    }),
    text('title', 'so sweet', 70, {
        fontSize: 48,
        fontWeight: 700,
        color: '#7A4E6B',
        letterSpacing: 1,
    }),
    text('subtitle', 'a little photo booth moment', 138, {
        fontSize: 17,
        fontWeight: 400,
        color: '#9C6B8A',
        letterSpacing: 1,
    }),
    ...SLOT_YS.map((y, i) =>
        slot(`slot-${i + 1}`, y + 60, {
            x: 60,
            width: 480,
            borderWidth: 4,
            borderColor: '#C9B8E8',
            borderRadius: 28,
            background: '#F7DCEB',
        }),
    ),
    text('hearts', '♥  ♥  ♥', 1600, {
        fontSize: 22,
        fontWeight: 500,
        color: '#C9B8E8',
        letterSpacing: 6,
    }),
    shape('dot-bottom', { x: 40, y: 1680, width: 60, height: 60 }, {
        shape: 'circle',
        fill: '#C9B8E8',
        opacity: 0.5,
    }),
]);

const celebration: DesignConfig = config('Celebration', '#FAF7F0', [
    shape('rule-top', { x: 40, y: 60, width: 520, height: 2 }, { fill: '#C9A24B' }),
    text('event', 'CELEBRATE', 88, {
        fontSize: 42,
        fontWeight: 700,
        color: '#8A6D2F',
        letterSpacing: 8,
        height: 60,
    }),
    text('subtitle', 'an evening to remember', 156, {
        fontSize: 17,
        fontWeight: 400,
        color: '#77736D',
        letterSpacing: 1,
    }),
    ...SLOT_YS.map((y, i) =>
        slot(`slot-${i + 1}`, y + 90, {
            x: 50,
            width: 500,
            height: 320,
            borderWidth: 3,
            borderColor: '#C9A24B',
            borderRadius: 2,
            background: '#EFE9DC',
        }),
    ),
    text('date', '01 · 01 · 2026', 1590, {
        fontSize: 22,
        fontWeight: 600,
        color: '#8A6D2F',
        letterSpacing: 6,
    }),
    text('message', 'with love & laughter', 1636, {
        fontSize: 15,
        fontWeight: 400,
        color: '#77736D',
        letterSpacing: 2,
    }),
    shape('rule-bottom', { x: 40, y: 1760, width: 520, height: 2 }, { fill: '#C9A24B' }),
]);

export const OFFICIAL_TEMPLATES: OfficialTemplate[] = [
    {
        id: 'classic-strip',
        name: 'Classic Strip',
        description: 'Universal and timeless four-photo strip in white and ink.',
        category: 'Classic',
        config: classicStrip,
    },
    {
        id: 'minimal-editorial',
        name: 'Minimal Editorial',
        description: 'Monochrome editorial layout with generous whitespace.',
        category: 'Minimalist',
        config: minimalEditorial,
    },
    {
        id: 'retro-film',
        name: 'Retro Film',
        description: 'Warm cream strip inspired by analog film borders.',
        category: 'Retro',
        config: retroFilm,
    },
    {
        id: 'soft-pastel',
        name: 'Soft Pastel',
        description: 'Playful pastel palette with rounded photo slots.',
        category: 'Pastel',
        config: softPastel,
    },
    {
        id: 'celebration',
        name: 'Celebration',
        description: 'Festive event layout with muted gold accents.',
        category: 'Celebration',
        config: celebration,
    },
];

export function cloneConfig<T>(value: T): T {
    return JSON.parse(JSON.stringify(value));
}

export function configForTemplate(templateId: string, name?: string): DesignConfig {
    const template = OFFICIAL_TEMPLATES.find((t) => t.id === templateId) ?? OFFICIAL_TEMPLATES[0];
    const config = cloneConfig(template.config);
    if (name) config.design!.name = name;
    return config;
}

export function makeBlankConfig(name = 'Untitled Booth'): DesignConfig {
    return config(name, '#FFFFFF', [
        text('title', 'OPEN BOOTH', 40, { fontSize: 30, fontWeight: 700, letterSpacing: 6 }),
        slot('slot-1', 120),
    ]);
}

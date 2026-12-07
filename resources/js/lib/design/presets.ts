export type DesignPreset = {
    id: string;
    name: string;
    description: string;
    width: number;
    height: number;
    orientation: 'portrait' | 'landscape' | 'square';
};

export const DESIGN_PRESETS: DesignPreset[] = [
    {
        id: 'strip-2x6',
        name: 'Strip 2×6',
        description: 'Classic portrait photo strip.',
        width: 600,
        height: 1800,
        orientation: 'portrait',
    },
    {
        id: 'photo-4x6',
        name: 'Photo 4×6',
        description: 'Portrait photo layout.',
        width: 1200,
        height: 1800,
        orientation: 'portrait',
    },
    {
        id: 'square',
        name: 'Square',
        description: 'Square photobooth layout.',
        width: 1200,
        height: 1200,
        orientation: 'square',
    },
];

export const DEFAULT_PRESET_ID = 'strip-2x6';

export function getPreset(id: string | null | undefined): DesignPreset | undefined {
    return DESIGN_PRESETS.find((preset) => preset.id === id);
}

export function presetForSize(width: number, height: number): DesignPreset | undefined {
    return DESIGN_PRESETS.find((preset) => preset.width === width && preset.height === height);
}

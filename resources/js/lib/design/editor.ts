import { DesignConfig, DesignElement } from './render';

export function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value));
}

export function genId(prefix = 'el'): string {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function num(value: unknown, fallback: number): number {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : fallback;
}

export function getCanvas(config: DesignConfig): { width: number; height: number } {
    return {
        width: num(config?.design?.canvas?.width, 1200),
        height: num(config?.design?.canvas?.height, 1800),
    };
}

export function findElement(config: DesignConfig, id: string | null): DesignElement | undefined {
    if (!id) return undefined;
    return (config?.design?.elements || []).find((el) => el.id === id);
}

export function updateElement(config: DesignConfig, id: string, patch: Partial<DesignElement>): DesignConfig {
    const next = clone(config);
    const elements = next.design?.elements || [];
    next.design!.elements = elements.map((el) => (el.id === id ? { ...el, ...patch } : el));
    return next;
}

export function removeElement(config: DesignConfig, id: string): DesignConfig {
    const next = clone(config);
    next.design!.elements = (next.design?.elements || []).filter((el) => el.id !== id);
    return next;
}

export function duplicateElement(config: DesignConfig, id: string): DesignConfig {
    const next = clone(config);
    const elements = next.design?.elements || [];
    const source = elements.find((el) => el.id === id);
    if (!source) return config;
    const copy: DesignElement = {
        ...clone(source),
        id: genId(source.type),
        x: num(source.x, 0) + 20,
        y: num(source.y, 0) + 20,
        name: source.name ? `${source.name} copy` : 'copy',
    };
    const index = elements.findIndex((el) => el.id === id);
    elements.splice(index + 1, 0, copy);
    next.design!.elements = elements;
    return next;
}

export function moveElementOrder(config: DesignConfig, id: string, direction: -1 | 1): DesignConfig {
    const next = clone(config);
    const elements = next.design?.elements || [];
    const index = elements.findIndex((el) => el.id === id);
    if (index < 0) return config;
    const target = index + direction;
    if (target < 0 || target >= elements.length) return config;
    const [item] = elements.splice(index, 1);
    elements.splice(target, 0, item);
    next.design!.elements = elements;
    return next;
}

export function bringToFront(config: DesignConfig, id: string): DesignConfig {
    const next = clone(config);
    const elements = next.design?.elements || [];
    const index = elements.findIndex((el) => el.id === id);
    if (index < 0) return config;
    const [item] = elements.splice(index, 1);
    elements.push(item);
    next.design!.elements = elements;
    return next;
}

export function sendToBack(config: DesignConfig, id: string): DesignConfig {
    const next = clone(config);
    const elements = next.design?.elements || [];
    const index = elements.findIndex((el) => el.id === id);
    if (index < 0) return config;
    const [item] = elements.splice(index, 1);
    elements.unshift(item);
    next.design!.elements = elements;
    return next;
}

export function makeElement(type: string, config: DesignConfig): DesignElement {
    const { width, height } = getCanvas(config);
    const centerX = Math.round(width / 2);
    const centerY = Math.round(height / 2);
    const base: DesignElement = {
        id: genId(type),
        type,
        name: type === 'photo_slot' ? 'Photo Slot' : type === 'text' ? 'Text' : 'Shape',
        x: 40,
        y: 40,
        width: 200,
        height: 120,
        rotation: 0,
        zIndex: 10,
        visible: true,
        locked: false,
    };

    if (type === 'photo_slot') {
        return {
            ...base,
            name: 'Photo Slot',
            x: 40,
            y: Math.max(40, centerY - 165),
            width: Math.max(120, width - 80),
            height: 300,
            fit: 'cover',
            borderWidth: 0,
            borderColor: '#252525',
            borderRadius: 0,
            background: '#EEEEEE',
        };
    }

    if (type === 'text') {
        return {
            ...base,
            name: 'Text',
            x: 40,
            y: Math.max(40, centerY - 30),
            width: Math.max(120, width - 80),
            height: 60,
            text: 'Your text',
            fontFamily: 'Arial',
            fontSize: 32,
            fontWeight: 600,
            color: '#252525',
            align: 'center',
            verticalAlign: 'middle',
            lineHeight: 1.2,
            letterSpacing: 0,
        };
    }

    if (type === 'image') {
        return {
            ...base,
            name: 'Image',
            x: Math.max(40, centerX - 150),
            y: Math.max(40, centerY - 100),
            width: 300,
            height: 200,
            fit: 'contain',
            opacity: 1,
            borderRadius: 0,
            background: '#EEEEEE',
        };
    }

    if (type === 'decoration') {
        return {
            ...base,
            name: 'Decoration',
            x: 40,
            y: 40,
            width: Math.max(120, width - 80),
            height: Math.max(120, Math.round(height * 0.2)),
            decoration: 'confetti',
            color: '#E7C6E0',
            opacity: 0.9,
        };
    }

    return {
        ...base,
        name: 'Shape',
        x: Math.max(40, centerX - 100),
        y: Math.max(40, centerY - 60),
        width: 200,
        height: 120,
        shape: 'rectangle',
        fill: '#8B9C87',
        opacity: 1,
        cornerRadius: 0,
        strokeWidth: 0,
    };
}

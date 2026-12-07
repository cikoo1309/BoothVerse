import { useEffect, useRef } from 'react';
import { DesignConfig, ImageSources, getCanvasInfo, renderDesign } from '@/lib/design/render';

type Props = {
    config: DesignConfig | null | undefined;
    images?: ImageSources;
    width?: number;
    maxHeight?: number;
    className?: string;
    alt?: string;
};

/**
 * Renders a design config onto a canvas using the shared renderer. Used for
 * catalog cards, design detail previews, the studio and capture.
 */
export default function DesignCanvas({ config, images, width = 360, maxHeight, className, alt }: Props) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const { width: canvasWidth, height: canvasHeight } = getCanvasInfo(config);

    const scaleByWidth = width / canvasWidth;
    const scaleByHeight = maxHeight ? maxHeight / canvasHeight : scaleByWidth;
    const scale = Math.max(0.01, Math.min(scaleByWidth, scaleByHeight));
    const displayWidth = Math.round(canvasWidth * scale);
    const displayHeight = Math.round(canvasHeight * scale);

    useEffect(() => {
        let cancelled = false;
        const canvas = canvasRef.current;
        if (!canvas) return;
        renderDesign(canvas, config, { images, scale }).catch(() => {
            // Rendering failures leave the previous frame; never throw into render.
        });
        return () => {
            cancelled = true;
            void cancelled;
        };
    }, [config, images, scale]);

    return (
        <canvas
            ref={canvasRef}
            role="img"
            aria-label={alt || config?.design?.name || 'Design preview'}
            className={className}
            style={{ width: displayWidth, height: displayHeight, display: 'block' }}
        />
    );
}

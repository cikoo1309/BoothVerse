import type { Page } from '@playwright/test';

export type CameraMode = 'ok' | 'denied' | 'missing';

type E2EState = {
    mode: CameraMode;
    color: string;
    gUMCalls: unknown[];
    stoppedIds: string[];
    activeTracks: string[];
    interruptStream: () => void;
};

declare global {
    interface Window {
        __e2e?: E2EState;
    }
}

export async function installCameraMock(page: Page, mode: CameraMode = 'ok', color = '#FF0000') {
    await page.addInitScript(({ mode, color }) => {
        let lastTrack: MediaStreamTrack | undefined;

        const state = {
            mode,
            color,
            gUMCalls: [] as unknown[],
            stoppedIds: [] as string[],
            activeTracks: [] as string[],
            interruptStream: () => lastTrack?.dispatchEvent(new Event('ended')),
        };

        const makeStream = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 320;
            canvas.height = 180;
            const context = canvas.getContext('2d')!;
            const stream = (canvas as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(15);
            const track = stream.getVideoTracks()[0];
            const originalStop = track.stop.bind(track);

            const draw = () => {
                if (track.readyState === 'ended') {
                    return;
                }
                context.fillStyle = state.color;
                context.fillRect(0, 0, canvas.width, canvas.height);
                requestAnimationFrame(draw);
            };

            track.stop = () => {
                if (!state.stoppedIds.includes(track.id)) {
                    state.stoppedIds.push(track.id);
                }
                originalStop();
            };

            lastTrack = track;
            state.activeTracks.push(track.id);
            draw();

            return stream;
        };

        const mediaDevices = navigator.mediaDevices as MediaDevices & { getUserMedia: (constraints: MediaStreamConstraints) => Promise<MediaStream> };

        mediaDevices.getUserMedia = async (constraints) => {
            state.gUMCalls.push(JSON.parse(JSON.stringify(constraints)));

            if (state.mode === 'denied') {
                throw new DOMException('denied', 'NotAllowedError');
            }
            if (state.mode === 'missing') {
                throw new DOMException('missing', 'NotFoundError');
            }

            return makeStream();
        };

        mediaDevices.enumerateDevices = async () => [
            { deviceId: 'camera-1', kind: 'videoinput', label: 'Fake Camera 1', groupId: 'fake-1', toJSON: () => ({}) },
            { deviceId: 'camera-2', kind: 'videoinput', label: 'Fake Camera 2', groupId: 'fake-2', toJSON: () => ({}) },
        ] as MediaDeviceInfo[];

        window.__e2e = state;
    }, { mode, color });
}

export async function setCameraColor(page: Page, color: string) {
    await page.evaluate(async (value) => {
        if (window.__e2e) {
            window.__e2e.color = value;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
    }, color);
}

export async function e2eState(page: Page) {
    return page.evaluate(() => JSON.parse(JSON.stringify(window.__e2e ?? {}))) as {
        mode: CameraMode;
        color: string;
        gUMCalls: any[];
        stoppedIds: string[];
        activeTracks: string[];
    };
}

export async function interruptStream(page: Page) {
    await page.evaluate(() => window.__e2e?.interruptStream());
}

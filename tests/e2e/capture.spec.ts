import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { e2eState, installCameraMock, interruptStream, setCameraColor } from './camera-mock';

const DESIGN_SLUG = 'e2e-capture-design';
const USE_ROUTE = `/designs/${DESIGN_SLUG}/use`;
const ALIAS_ROUTE = `/capture/${DESIGN_SLUG}`;

type Point = { x: number; y: number };
type Pixel = Point & { r: number; g: number; b: number; a: number };

function hexToRgb(hex: string) {
    const value = hex.replace('#', '');
    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16),
    };
}

function expectPixel(pixel: Pixel, hex: string, tolerance = 12) {
    const expected = hexToRgb(hex);
    expect(Math.abs(pixel.r - expected.r)).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(pixel.g - expected.g)).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(pixel.b - expected.b)).toBeLessThanOrEqual(tolerance);
    expect(pixel.a).toBe(255);
}

async function decodeImage(page: Page, filePath: string, points: Point[]) {
    const bytes = fs.readFileSync(filePath);
    const mime = filePath.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
    const url = `data:${mime};base64,${bytes.toString('base64')}`;

    return page.evaluate(async ({ url, points }) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return {
            width: canvas.width,
            height: canvas.height,
            pixels: points.map((point) => {
                const data = context.getImageData(point.x, point.y, 1, 1).data;
                return { ...point, r: data[0], g: data[1], b: data[2], a: data[3] };
            }),
        };
    }, { url, points });
}

test('capture routes open and camera permission is not requested before Start camera', async ({ page }) => {
    await installCameraMock(page, 'ok');

    for (const route of [USE_ROUTE, ALIAS_ROUTE]) {
        await page.goto(route);
        await expect(page.getByRole('heading', { name: 'Use: E2E Capture Design' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start camera' })).toBeVisible();
    }

    expect((await e2eState(page)).gUMCalls).toHaveLength(0);

    await page.getByRole('button', { name: 'Start camera' }).click();
    await expect(page.getByRole('button', { name: 'Stop camera' })).toBeVisible();
    await expect(page.getByLabel('Live camera preview')).toHaveJSProperty('videoWidth', 320);
    expect((await e2eState(page)).gUMCalls).toHaveLength(1);
});

test('permission denial and missing camera show actionable errors', async ({ page }) => {
    await installCameraMock(page, 'denied');
    await page.goto(USE_ROUTE);
    await page.getByRole('button', { name: 'Start camera' }).click();
    await expect(page.getByRole('alert')).toContainText('Camera permission was denied.');

    await page.goto(USE_ROUTE);
    await installCameraMock(page, 'missing');
    await page.reload();
    await page.getByRole('button', { name: 'Start camera' }).click();
    await expect(page.getByRole('alert')).toContainText('No camera was found on this device.');
});

test('timer options support off, 3s, 5s, and cancel', async ({ page }) => {
    await page.clock.install();
    await installCameraMock(page, 'ok');
    await page.goto(USE_ROUTE);
    await page.getByRole('button', { name: 'Start camera' }).click();

    const timer = page.getByLabel('Timer');
    await expect(timer.locator('option')).toHaveText(['Off', '3s', '5s']);

    await timer.selectOption('3');
    await page.getByRole('button', { name: 'Capture slot 1' }).click();
    await expect(page.getByRole('status')).toContainText('3');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByText('0/3 captured')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Capture slot 1' })).toBeEnabled();

    await timer.selectOption('5');
    await page.getByRole('button', { name: 'Capture slot 1' }).click();
    await expect(page.getByRole('status')).toContainText('5');
    await page.clock.runFor(5000);
    await expect(page.getByText('1/3 captured')).toBeVisible();

    await timer.selectOption('0');
    await page.getByRole('button', { name: 'Capture slot 2' }).click();
    await expect(page.getByText('2/3 captured')).toBeVisible();
});

test('multi-photo slots, retake, exports, privacy, and cleanup work end to end', async ({ page }) => {
    await installCameraMock(page, 'ok', '#FF0000');
    await page.goto(USE_ROUTE);
    await page.getByRole('button', { name: 'Start camera' }).click();
    await expect(page.getByLabel('Live camera preview')).toHaveJSProperty('videoWidth', 320);
    await page.getByLabel('Timer').selectOption('0');

    await setCameraColor(page, '#FF0000');
    await page.getByRole('button', { name: 'Capture slot 1' }).click();
    await expect(page.getByText('1/3 captured')).toBeVisible();

    await setCameraColor(page, '#00FF00');
    await page.getByRole('button', { name: 'Capture slot 2' }).click();
    await expect(page.getByText('2/3 captured')).toBeVisible();

    await setCameraColor(page, '#0000FF');
    await page.getByRole('button', { name: 'Capture slot 3' }).click();
    await expect(page.getByText('3/3 captured')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Select slot 1 (captured)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Select slot 2 (captured)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Select slot 3 (captured)' })).toBeVisible();

    await page.getByRole('button', { name: 'Retake slot 1' }).click();
    await expect(page.getByText('2/3 captured')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Select slot 2 (captured)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Select slot 3 (captured)' })).toBeVisible();
    await setCameraColor(page, '#FFFF00');
    await page.getByRole('button', { name: 'Capture slot 1' }).click();
    await expect(page.getByText('3/3 captured')).toBeVisible();

    const usageRequests: string[] = [];
    page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().includes('/usage')) {
            usageRequests.push(request.postData() ?? '');
        }
    });
    const usageResponse = page.waitForResponse((response) => response.url().includes('/usage') && response.request().method() === 'POST');

    const pngPath = test.info().outputPath('capture.png');
    const pngDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PNG' }).click();
    await (await pngDownload).saveAs(pngPath);
    await usageResponse;

    const pngHeader = fs.readFileSync(pngPath).subarray(0, 8);
    expect(Array.from(pngHeader)).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const png = await decodeImage(page, pngPath, [
        { x: 120, y: 300 },
        { x: 300, y: 300 },
        { x: 480, y: 300 },
        { x: 10, y: 300 },
        { x: 300, y: 200 },
        { x: 300, y: 400 },
    ]);
    expect(png.width).toBe(600);
    expect(png.height).toBe(600);
    expectPixel(png.pixels[0], '#FFFF00', 4);
    expectPixel(png.pixels[1], '#00FF00', 4);
    expectPixel(png.pixels[2], '#0000FF', 4);
    expectPixel(png.pixels[3], '#FFFFFF', 4);
    expectPixel(png.pixels[4], '#FFFFFF', 4);
    expectPixel(png.pixels[5], '#FFFFFF', 4);

    const jpegPath = test.info().outputPath('capture.jpg');
    const jpegDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download JPEG' }).click();
    await (await jpegDownload).saveAs(jpegPath);
    const jpegHeader = fs.readFileSync(jpegPath).subarray(0, 3);
    expect(Array.from(jpegHeader)).toEqual([255, 216, 255]);
    const jpeg = await decodeImage(page, jpegPath, [{ x: 120, y: 300 }]);
    expect(jpeg.width).toBe(600);
    expect(jpeg.height).toBe(600);
    expectPixel(jpeg.pixels[0], '#FFFF00', 24);

    expect(usageRequests.length).toBeGreaterThan(0);
    for (const body of usageRequests) {
        expect(body).not.toMatch(/data:image|base64|blob:/i);
        expect(body.length).toBeLessThan(1000);
    }

    await page.getByRole('button', { name: 'Stop camera' }).click();
    await expect(page.getByRole('button', { name: 'Start camera' })).toBeVisible();
    await expect(page.getByLabel('Live camera preview')).toBeHidden();
    const state = await e2eState(page);
    for (const id of state.activeTracks) {
        expect(state.stoppedIds).toContain(id);
    }
});

test('camera picker switches devices and stops the previous stream', async ({ page }) => {
    await installCameraMock(page, 'ok');
    await page.goto(USE_ROUTE);
    await page.getByRole('button', { name: 'Start camera' }).click();

    const picker = page.getByRole('combobox', { name: /Camera/ });
    await expect(picker).toBeVisible();
    await expect(picker.locator('option')).toHaveText(['Fake Camera 1', 'Fake Camera 2']);
    await picker.selectOption('camera-2');

    const switched = await e2eState(page);
    const lastCall = switched.gUMCalls.at(-1) as any;
    expect(lastCall.video.deviceId.exact).toBe('camera-2');
    expect(switched.stoppedIds).toContain(switched.activeTracks[0]);

    await page.getByRole('button', { name: 'Stop camera' }).click();
    const stopped = await e2eState(page);
    for (const id of stopped.activeTracks) {
        expect(stopped.stoppedIds).toContain(id);
    }
});

test('stream interruption returns to camera unavailable with a retry action', async ({ page }) => {
    await installCameraMock(page, 'ok');
    await page.goto(USE_ROUTE);
    await page.getByRole('button', { name: 'Start camera' }).click();
    await expect(page.getByRole('button', { name: 'Stop camera' })).toBeVisible();

    await interruptStream(page);
    await expect(page.getByRole('alert')).toContainText('The camera stream was interrupted.');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

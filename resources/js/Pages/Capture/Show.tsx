import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import DesignCanvas from '@/Components/design/DesignCanvas';
import { getPhotoSlots, exportDesign, safeFileName } from '@/lib/design/render';

type Props = { design: any; config: any };

type Phase =
    | 'ready'
    | 'requesting'
    | 'permission_denied'
    | 'camera_unavailable'
    | 'preview'
    | 'countdown'
    | 'review'
    | 'completed'
    | 'error';

const COUNTDOWN_OPTIONS = [0, 3, 5];

export default function CaptureShow({ design, config }: Props) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const streamEndHandlerRef = useRef<(() => void) | null>(null);
    const timerRef = useRef<number | null>(null);

    const [phase, setPhase] = useState<Phase>('ready');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [shots, setShots] = useState<string[]>([]);
    const [activeSlot, setActiveSlot] = useState(0);
    const [mirrored, setMirrored] = useState(true);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [timerSeconds, setTimerSeconds] = useState(3);
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState<string | null>(null);
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [deviceId, setDeviceId] = useState<string>('');

    const slots = useMemo(() => getPhotoSlots(config), [config]);
    const slotIds = useMemo(() => slots.map((slot) => slot.id), [slots]);

    const images = useMemo(() => {
        const map: Record<string, string | undefined> = {};
        slots.forEach((slot, index) => {
            if (shots[index]) map[slot.id] = shots[index];
        });
        return map;
    }, [slots, shots]);

    const allFilled = slots.length > 0 && slots.every((_: any, index: number) => Boolean(shots[index]));
    const filledCount = shots.filter(Boolean).length;

    const stopStream = (nextPhase?: Phase) => {
        if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setCountdown(null);
        streamEndHandlerRef.current?.();
        streamEndHandlerRef.current = null;
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        if (nextPhase) setPhase(nextPhase);
    };

    useEffect(() => () => stopStream(), []);

    const refreshDevices = async () => {
        if (!navigator.mediaDevices?.enumerateDevices) return;
        try {
            const list = await navigator.mediaDevices.enumerateDevices();
            setDevices(list.filter((device) => device.kind === 'videoinput'));
        } catch {
            // Device labels are only available after camera permission is granted.
        }
    };

    useEffect(() => {
        const media = navigator.mediaDevices;
        if (!media?.addEventListener) return;
        const handler = () => void refreshDevices();
        media.addEventListener('devicechange', handler);
        return () => media.removeEventListener('devicechange', handler);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const startCamera = async (preferredDeviceId?: string) => {
        if (!navigator.mediaDevices?.getUserMedia) {
            setPhase('camera_unavailable');
            setErrorMessage('This browser does not support camera capture. Try a recent version of Chrome, Edge, Safari, or Firefox over HTTPS.');
            return;
        }
        stopStream();
        setPhase('requesting');
        setErrorMessage(null);
        const targetId = preferredDeviceId || deviceId;
        try {
            const constraints: MediaStreamConstraints = {
                video: targetId ? { deviceId: { exact: targetId } } : { facingMode: 'user' },
                audio: false,
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            const activeTrack = stream.getVideoTracks()[0];
            if (activeTrack) {
                const handleEnded = () => {
                    stopStream('camera_unavailable');
                    setErrorMessage('The camera stream was interrupted. Start the camera again.');
                };
                activeTrack.addEventListener('ended', handleEnded);
                streamEndHandlerRef.current = () => activeTrack.removeEventListener('ended', handleEnded);
            }
            const activeId = activeTrack?.getSettings().deviceId;
            if (activeId) setDeviceId(activeId);
            void refreshDevices();
            setPhase('preview');
        } catch (error: any) {
            stopStream();
            const name = error?.name || '';
            if (name === 'NotAllowedError' || name === 'SecurityError') {
                setPhase('permission_denied');
                setErrorMessage('Camera permission was denied. Allow camera access in your browser site settings, then try again.');
            } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
                setPhase('camera_unavailable');
                setErrorMessage('No camera was found on this device.');
            } else if (name === 'NotReadableError') {
                setPhase('camera_unavailable');
                setErrorMessage('The camera is already in use by another application.');
            } else {
                setPhase('camera_unavailable');
                setErrorMessage(error?.message || 'Camera could not be started.');
            }
        }
    };

    const switchCamera = (nextId: string) => {
        setDeviceId(nextId);
        void startCamera(nextId);
    };

    const doCapture = () => {
        const video = videoRef.current;
        if (!video || !video.videoWidth) {
            setExportError('Camera frame was not ready. Wait a moment and try again.');
            return;
        }
        const tmp = document.createElement('canvas');
        tmp.width = video.videoWidth;
        tmp.height = video.videoHeight;
        const ctx = tmp.getContext('2d');
        if (!ctx) return;
        if (mirrored) {
            ctx.translate(tmp.width, 0);
            ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, tmp.width, tmp.height);
        const dataUrl = tmp.toDataURL('image/jpeg', 0.92);

        const target = activeSlot;
        setShots((prev) => {
            const next = [...prev];
            next[target] = dataUrl;
            const nextEmpty = slots.findIndex((_: any, index: number) => !next[index]);
            setActiveSlot(nextEmpty >= 0 ? nextEmpty : Math.min(target, Math.max(slots.length - 1, 0)));
            return next;
        });
        setPhase('review');
    };

    const capture = () => {
        if (phase !== 'preview' && phase !== 'review') return;
        if (slots.length === 0) return;
        if (timerSeconds <= 0) {
            doCapture();
            return;
        }
        setPhase('countdown');
        let left = timerSeconds;
        setCountdown(left);
        timerRef.current = window.setInterval(() => {
            left -= 1;
            if (left <= 0) {
                if (timerRef.current) window.clearInterval(timerRef.current);
                timerRef.current = null;
                setCountdown(null);
                doCapture();
                setPhase('review');
            } else {
                setCountdown(left);
            }
        }, 1000);
    };

    const cancelCountdown = () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setCountdown(null);
        setPhase('preview');
    };

    const retake = (index: number) => {
        setShots((prev) => {
            const next = [...prev];
            next[index] = '';
            return next;
        });
        setActiveSlot(index);
        setPhase('preview');
        setExportError(null);
    };

    const resetSession = () => {
        if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setCountdown(null);
        setShots([]);
        setActiveSlot(0);
        setExportError(null);
        setPhase(streamRef.current ? 'preview' : 'ready');
    };

    const download = async (format: 'png' | 'jpeg') => {
        setExportError(null);
        setExporting(true);
        try {
            const result = await exportDesign(config, { images, format });
            const anchor = document.createElement('a');
            anchor.href = result.dataUrl;
            anchor.download = safeFileName(design.slug, result.extension);
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            setPhase('completed');
            trackUsage();
        } catch (error: any) {
            setExportError(error?.message || 'Export failed. Please try again.');
        } finally {
            setExporting(false);
        }
    };

    const trackUsage = async () => {
        try {
            const key = 'openbooth_session_id';
            let sessionId = localStorage.getItem(key);
            if (!sessionId) {
                sessionId = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now());
                localStorage.setItem(key, sessionId);
            }
            await axios.post(route('designs.usage', design.slug), {
                published_version_id: design.latest_published_version_id ?? null,
                session_id: sessionId,
                completed: true,
            });
        } catch {
            // Usage tracking must never block a successful export.
        }
    };

    const cameraActive = phase === 'preview' || phase === 'countdown' || phase === 'review' || phase === 'completed';
    const canCapture = (phase === 'preview' || phase === 'review') && slots.length > 0;

    return (
        <div className="min-h-screen bg-[#FDFCF8] text-[#252525]">
            <Head title={`Use ${design.name}`} />
            <div className="mx-auto max-w-6xl p-6">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <Link href={route('designs.show', design.slug)} className="text-sm text-gray-500 hover:underline">← Back to design</Link>
                        <h1 className="mt-2 text-2xl font-semibold">Use: {design.name}</h1>
                        <p className="text-sm text-gray-600">Capture stays in your browser. Photos are never uploaded automatically.</p>
                    </div>
                    <span className="rounded-full border px-3 py-1 text-xs text-gray-600">{filledCount}/{slots.length} captured</span>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-white p-4">
                        <h2 className="mb-3 font-medium">Camera</h2>

                        {phase === 'ready' && (
                            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
                                <p className="text-sm text-gray-600">Your browser will ask for camera permission when you start. Nothing is recorded until you capture.</p>
                                <p className="mt-2 text-xs text-gray-500">This session is temporary: if you refresh or close the tab, captured photos may be lost.</p>
                                <button onClick={() => void startCamera()} className="mt-4 rounded bg-black px-4 py-2 text-sm font-medium text-white">Start camera</button>
                            </div>
                        )}

                        {(phase === 'requesting') && (
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-600">Requesting camera access…</div>
                        )}

                        {(phase === 'permission_denied' || phase === 'camera_unavailable' || phase === 'error') && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
                                <div className="mb-1 font-medium">Camera unavailable</div>
                                <div>{errorMessage || 'Camera could not be started.'}</div>
                                <button onClick={() => void startCamera()} className="mt-3 rounded border border-red-300 bg-white px-3 py-1.5 text-xs text-red-700">Try again</button>
                            </div>
                        )}

                        <div className={`relative ${cameraActive || phase === 'requesting' ? '' : 'hidden'}`}>
                            <video ref={videoRef} aria-label="Live camera preview" className={`aspect-video w-full rounded-lg bg-black object-cover ${mirrored ? '-scale-x-100' : ''}`} playsInline muted />
                            {countdown !== null && (
                                <div className="absolute inset-0 flex items-center justify-center" role="status" aria-live="assertive">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black/60 text-4xl font-semibold text-white">{countdown}</div>
                                </div>
                            )}
                        </div>

                        {cameraActive && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <button disabled={!canCapture || countdown !== null} onClick={capture} className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                                    {countdown !== null ? 'Capturing…' : `Capture slot ${Math.min(activeSlot + 1, Math.max(slots.length, 1))}`}
                                </button>
                                {countdown !== null && <button onClick={cancelCountdown} className="rounded border px-3 py-2 text-sm">Cancel</button>}
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                    Timer
                                    <select className="rounded border px-2 py-1 text-sm" value={timerSeconds} onChange={(e) => setTimerSeconds(Number(e.target.value))}>
                                        {COUNTDOWN_OPTIONS.map((option) => (
                                            <option key={option} value={option}>{option === 0 ? 'Off' : `${option}s`}</option>
                                        ))}
                                    </select>
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                    <input type="checkbox" checked={mirrored} onChange={(e) => setMirrored(e.target.checked)} />
                                    Mirror
                                </label>
                                {devices.length > 1 && (
                                    <label className="flex items-center gap-2 text-sm text-gray-600">
                                        Camera
                                        <select
                                            className="max-w-[11rem] rounded border px-2 py-1 text-sm"
                                            value={deviceId}
                                            onChange={(e) => switchCamera(e.target.value)}
                                        >
                                            {devices.map((device, index) => (
                                                <option key={device.deviceId || index} value={device.deviceId}>
                                                    {device.label || `Camera ${index + 1}`}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                )}
                                <button onClick={() => stopStream('ready')} className="rounded border px-3 py-2 text-sm">Stop camera</button>
                            </div>
                        )}

                        {cameraActive && slots.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {slots.map((slot: any, i: number) => (
                                    <button
                                        key={slot.id}
                                        onClick={() => { if (countdown !== null) return; setActiveSlot(i); setPhase('preview'); }}
                                        disabled={countdown !== null}
                                        aria-pressed={activeSlot === i}
                                        aria-label={`Select slot ${i + 1}${shots[i] ? ' (captured)' : ''}`}
                                        className={`rounded border px-3 py-1.5 text-sm disabled:opacity-50 ${activeSlot === i ? 'bg-gray-900 text-white' : 'bg-white'}`}
                                    >
                                        Slot {i + 1} {shots[i] ? '✓' : ''}
                                    </button>
                                ))}
                            </div>
                        )}

                        {slots.map((slot: any, i: number) => (shots[i] ? (
                            <button key={`retake-${slot.id}`} onClick={() => retake(i)} disabled={countdown !== null} className="mt-2 mr-3 text-xs text-blue-600 hover:underline disabled:opacity-50">Retake slot {i + 1}</button>
                        ) : null))}
                    </div>

                    <div className="rounded-xl border bg-white p-4">
                        <h2 className="mb-3 font-medium">Preview &amp; Export</h2>
                        <div className="flex justify-center rounded-lg border bg-gray-100 p-2">
                            <DesignCanvas config={config} images={images} width={340} maxHeight={560} alt="Capture result preview" />
                        </div>

                        {!allFilled && <p className="mt-3 text-xs text-gray-500">Capture every slot to enable export.</p>}
                        {exportError && <p className="mt-3 rounded border border-red-200 bg-red-50 p-2 text-xs text-red-700">{exportError}</p>}

                        <div className="mt-4 flex flex-wrap gap-2">
                            <button onClick={() => download('png')} disabled={!allFilled || exporting} className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                                {exporting ? 'Exporting…' : 'Download PNG'}
                            </button>
                            <button onClick={() => download('jpeg')} disabled={!allFilled || exporting} className="rounded border px-4 py-2 text-sm disabled:opacity-50">
                                Download JPEG
                            </button>
                            {filledCount > 0 && <button onClick={resetSession} className="rounded border px-4 py-2 text-sm">Start again</button>}
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            Session is local to this tab. Closing the tab discards captured photos.
                        </p>
                        {slotIds.length === 0 && <p className="mt-2 text-xs text-red-600">This design has no photo slots.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}

import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';

type Props = { design: any; config: any; auth: { user: any } };

export default function CaptureShow({ design, config }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [shots, setShots] = useState<string[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [mirrored, setMirrored] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(3);

  const slots = useMemo(() => (config?.design?.elements || []).filter((e: any) => e.type === 'photo_slot'), [config]);
  const canvasW = config?.design?.canvas?.width || 1200;
  const canvasH = config?.design?.canvas?.height || 1800;
  const bg = config?.design?.canvas?.background || '#ffffff';

  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
        }
      } catch (e: any) {
        setStreamError(e?.message || 'Camera access failed.');
      }
    })();
    return () => { stream?.getTracks().forEach(t => t.stop()); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const c = canvasRef.current; if (!c) return;
    c.width = canvasW; c.height = canvasH;
    const ctx = c.getContext('2d'); if (!ctx) return;

    const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

    (async () => {
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, canvasW, canvasH);

      // preload slot images
      const slotImages: Record<string, HTMLImageElement> = {};
      for (let i = 0; i < slots.length; i++) {
        const shot = shots[i];
        if (shot) {
          try { slotImages[slots[i].id] = await loadImage(shot); } catch { /* ignore */ }
        }
      }
      if (cancelled) return;

      for (const el of (config?.design?.elements || [])) {
        if (el.type === 'shape') {
          ctx.save();
          ctx.globalAlpha = el.opacity ?? 1;
          ctx.fillStyle = el.fill || '#000';
          if (el.shape === 'circle') {
            const r = Math.min(el.width, el.height) / 2;
            ctx.beginPath(); ctx.arc(el.x + r, el.y + r, r, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillRect(el.x, el.y, el.width, el.height);
          }
          ctx.restore();
        } else if (el.type === 'text') {
          ctx.save();
          ctx.fillStyle = el.color || '#111';
          ctx.font = `${el.fontWeight || 400} ${el.fontSize || 32}px ${el.fontFamily || 'Arial'}`;
          ctx.textAlign = (el.align || 'left');
          const x = el.align === 'center' ? el.x + (el.width || 0) / 2 : el.align === 'right' ? el.x + (el.width || 0) : el.x;
          ctx.fillText(el.text || '', x, el.y + (el.fontSize || 32));
          ctx.restore();
        } else if (el.type === 'photo_slot') {
          const idx = slots.findIndex((s: any) => s.id === el.id);
          const img = slotImages[el.id];
          ctx.save();
          ctx.fillStyle = el.background || '#e5e7eb';
          ctx.fillRect(el.x, el.y, el.width, el.height);
          ctx.strokeStyle = el.borderColor || '#9ca3af';
          ctx.lineWidth = el.borderWidth || 2;
          ctx.strokeRect(el.x, el.y, el.width, el.height);
          if (img) {
            const r = Math.max(el.width / img.width, el.height / img.height);
            const dw = img.width * r; const dh = img.height * r;
            const dx = el.x + (el.width - dw) / 2; const dy = el.y + (el.height - dh) / 2;
            ctx.beginPath(); ctx.rect(el.x, el.y, el.width, el.height); ctx.clip();
            ctx.drawImage(img, dx, dy, dw, dh);
          } else {
            ctx.fillStyle = '#6b7280';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`Slot ${idx + 1}`, el.x + el.width / 2, el.y + el.height / 2);
          }
          ctx.restore();
        }
      }
    })();

    return () => { cancelled = true; };
  }, [config, shots, slots, canvasW, canvasH, bg]);

  const doCapture = () => {
    const video = videoRef.current; if (!video) return;
    const tmp = document.createElement('canvas');
    tmp.width = video.videoWidth || 1280; tmp.height = video.videoHeight || 720;
    const tctx = tmp.getContext('2d'); if (!tctx) return;
    if (mirrored) { tctx.translate(tmp.width, 0); tctx.scale(-1, 1); }
    tctx.drawImage(video, 0, 0, tmp.width, tmp.height);
    const data = tmp.toDataURL('image/jpeg', 0.92);
    setShots(prev => {
      const next = [...prev];
      next[activeSlot] = data;
      return next;
    });
    setActiveSlot(s => Math.min(s + 1, Math.max(slots.length - 1, 0)));
  };

  const capture = () => {
    if (!ready || countdown !== null) return;
    if (timerSeconds <= 0) { doCapture(); return; }
    let left = timerSeconds;
    setCountdown(left);
    timerRef.current = window.setInterval(() => {
      left -= 1;
      if (left <= 0) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setCountdown(null);
        doCapture();
      } else {
        setCountdown(left);
      }
    }, 1000);
  };

  const cancelCountdown = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setCountdown(null);
  };

  const retake = (idx: number) => {
    setActiveSlot(idx);
    setShots(prev => { const n=[...prev]; n[idx]=''; return n; });
  };

  const download = (format: 'png' | 'jpeg') => {
    // rerender synchronously to a fresh canvas for export
    const c = document.createElement('canvas');
    c.width = canvasW; c.height = canvasH;
    const ctx = c.getContext('2d'); if (!ctx) return;
    ctx.fillStyle = bg; ctx.fillRect(0,0,canvasW,canvasH);
    const loadImage = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
    (async () => {
      // draw slots first
      for (let i=0;i<slots.length;i++){
        const el = slots[i];
        ctx.save(); ctx.fillStyle = el.background || '#e5e7eb'; ctx.fillRect(el.x,el.y,el.width,el.height);
        ctx.strokeStyle = el.borderColor || '#9ca3af'; ctx.lineWidth = el.borderWidth || 2; ctx.strokeRect(el.x,el.y,el.width,el.height);
        const shot = shots[i];
        if (shot) {
          const img = await loadImage(shot);
          const r = Math.max(el.width / img.width, el.height / img.height);
          const dw = img.width * r; const dh = img.height * r;
          const dx = el.x + (el.width - dw) / 2; const dy = el.y + (el.height - dh) / 2;
          ctx.beginPath(); ctx.rect(el.x, el.y, el.width, el.height); ctx.clip();
          ctx.drawImage(img, dx, dy, dw, dh);
        }
        ctx.restore();
      }
      // draw non-slot elements on top
      for (const el of (config?.design?.elements || [])) {
        if (el.type === 'photo_slot') continue;
        if (el.type === 'shape') {
          ctx.save(); ctx.globalAlpha = el.opacity ?? 1; ctx.fillStyle = el.fill || '#000';
          if (el.shape === 'circle') { const r=Math.min(el.width,el.height)/2; ctx.beginPath(); ctx.arc(el.x+r,el.y+r,r,0,Math.PI*2); ctx.fill(); }
          else ctx.fillRect(el.x, el.y, el.width, el.height);
          ctx.restore();
        } else if (el.type === 'text') {
          ctx.save(); ctx.fillStyle = el.color || '#111'; ctx.font = `${el.fontWeight || 400} ${el.fontSize || 32}px ${el.fontFamily || 'Arial'}`;
          ctx.textAlign = (el.align || 'left');
          const x = el.align === 'center' ? el.x + (el.width||0)/2 : el.align === 'right' ? el.x + (el.width||0) : el.x;
          ctx.fillText(el.text || '', x, el.y + (el.fontSize || 32)); ctx.restore();
        }
      }
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const a = document.createElement('a');
      a.href = c.toDataURL(mime, 0.95);
      a.download = `${design.slug || 'openbooth'}-${Date.now()}.${format === 'png' ? 'png' : 'jpg'}`;
      a.click();
      try {
        const key = 'openbooth_session_id';
        let sessionId = localStorage.getItem(key);
        if (!sessionId) { sessionId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()); localStorage.setItem(key, sessionId); }
        await axios.post(route('designs.usage', design.slug), {
          published_version_id: design.latest_published_version_id ?? null,
          session_id: sessionId,
          completed: true,
        });
      } catch {
        // ignore tracking failure; export already succeeded
      }
    })();
  };

  const allFilled = slots.length > 0 && slots.every((_: any, i: number) => !!shots[i]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Head title={`Use ${design.name}`} />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <Link href={route('designs.show', design.slug)} className="text-sm text-gray-600 hover:underline">← Back to design</Link>
            <h1 className="text-2xl font-semibold mt-2">Use: {design.name}</h1>
            <p className="text-sm text-gray-600">Photos stay in your browser unless you download them.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-medium mb-3">Camera</h2>
            {streamError ? (
              <div className="p-3 rounded bg-red-50 text-sm text-red-700 border border-red-200">
                <div className="font-medium mb-1">Camera unavailable</div>
                <div>{streamError}</div>
                <div className="text-xs mt-2 text-red-600">Allow camera permission in browser/site settings, then refresh.</div>
              </div>
            ) : (
              <div className="relative">
                <video ref={videoRef} className={`w-full rounded-lg bg-black aspect-video object-cover ${mirrored ? '-scale-x-100' : ''}`} playsInline muted />
                {countdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-black/60 text-white flex items-center justify-center text-4xl font-semibold">{countdown}</div>
                  </div>
                )}
              </div>
            )}
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <button disabled={!ready || slots.length===0 || countdown!==null} onClick={capture} className="px-4 py-2 rounded bg-black text-white text-sm disabled:opacity-50">
                {countdown!==null ? `Capturing...` : `Capture for slot ${Math.min(activeSlot + 1, Math.max(slots.length,1))}`}
              </button>
              {countdown !== null && <button onClick={cancelCountdown} className="px-3 py-2 rounded border text-sm">Cancel</button>}
              <label className="text-sm text-gray-600 flex items-center gap-2">
                Timer
                <select className="border rounded px-2 py-1 text-sm" value={timerSeconds} onChange={(e)=>setTimerSeconds(Number(e.target.value))}>
                  <option value={0}>Off</option>
                  <option value={3}>3s</option>
                  <option value={5}>5s</option>
                </select>
              </label>
              <label className="text-sm text-gray-600 flex items-center gap-2">
                <input type="checkbox" checked={mirrored} onChange={(e)=>setMirrored(e.target.checked)} />
                Mirror
              </label>
              <span className="text-sm text-gray-600">{shots.filter(Boolean).length}/{slots.length} captured</span>
            </div>
            <div className="mt-4 flex gap-2 flex-wrap">
              {slots.map((_: any, i: number) => (
                <button key={i} onClick={() => setActiveSlot(i)} className={`px-3 py-1.5 rounded border text-sm ${activeSlot===i ? 'bg-gray-900 text-white' : ''}`}>
                  Slot {i+1} {shots[i] ? '✓' : ''}
                </button>
              ))}
            </div>
            {slots.map((_: any, i: number) => shots[i] ? (
              <button key={`r${i}`} onClick={() => retake(i)} className="mt-2 mr-2 text-xs text-blue-600 hover:underline">Retake slot {i+1}</button>
            ) : null)}
          </div>

          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-medium mb-3">Preview & Export</h2>
            <canvas ref={canvasRef} className="w-full border rounded bg-white" style={{maxHeight: 700, objectFit: 'contain'}} />
            <div className="mt-4 flex gap-2 flex-wrap">
              <button onClick={() => download('png')} disabled={!allFilled} className="px-4 py-2 rounded bg-black text-white text-sm disabled:opacity-50">Download PNG</button>
              <button onClick={() => download('jpeg')} disabled={!allFilled} className="px-4 py-2 rounded border text-sm disabled:opacity-50">Download JPEG</button>
              {!allFilled && <span className="text-xs text-gray-500 self-center">Capture all slots to enable export.</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

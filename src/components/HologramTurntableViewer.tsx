import {useCallback, useEffect, useRef, useState} from 'react';
import {
  achievementThumbSrc,
  achievementViewSrc,
  turntableFrameSrc,
  type AchievementItem,
} from '../data/achievements';
import './hologramTurntable.css';

interface HologramTurntableViewerProps {
  item: AchievementItem;
  isHigh: boolean;
  reducedMotion: boolean;
  zoom: number;
  resetNonce: number;
  onZoomChange: (nextZoom: number) => void;
  stageSize: {w: number; h: number};
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const MAX_TILT_DEG = 10;
const AUTO_ROTATE_FPS = 9; // ~8s per 72-frame revolution
const IDLE_RESUME_MS = 1800;
const LOAD_CONCURRENCY = 4;

const MOTES = [
  {left: '26%', bottom: '18%', size: 3, dur: '4.4s', delay: '0s'},
  {left: '35%', bottom: '24%', size: 2, dur: '5.1s', delay: '0.8s'},
  {left: '44%', bottom: '14%', size: 3, dur: '4.8s', delay: '1.6s'},
  {left: '52%', bottom: '22%', size: 2, dur: '5.6s', delay: '0.3s'},
  {left: '61%', bottom: '16%', size: 3, dur: '4.6s', delay: '2.1s'},
  {left: '69%', bottom: '26%', size: 2, dur: '5.2s', delay: '1.1s'},
  {left: '74%', bottom: '19%', size: 2.5, dur: '4.9s', delay: '2.6s'},
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function wrapFrame(idx: number, count: number): number {
  const m = idx % count;
  return m < 0 ? m + count : m;
}

function findNearestLoaded(
  frames: (HTMLImageElement | null)[],
  target: number,
  count: number,
): HTMLImageElement | null {
  const t = wrapFrame(Math.round(target), count);
  if (frames[t]) return frames[t];
  for (let d = 1; d < count; d += 1) {
    const fwd = frames[(t + d) % count];
    if (fwd) return fwd;
    const bwd = frames[(t - d + count) % count];
    if (bwd) return bwd;
  }
  return null;
}

function buildLoadOrder(total: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>([0]);
  for (let i = 6; i < total; i += 6) {
    if (!seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  }
  for (let i = 1; i < total; i += 1) {
    if (!seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  }
  return order;
}

export function HologramTurntableViewer({
  item,
  isHigh,
  reducedMotion,
  zoom,
  resetNonce,
  onZoomChange,
  stageSize,
}: HologramTurntableViewerProps) {
  const turntable = item.turntable!;
  const totalFrames = turntable.frames;

  const allowAutoRotate = isHigh && !reducedMotion;
  const allowReflection = isHigh;
  const allowParticles = isHigh && !reducedMotion;

  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const reflCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const fallbackImgRef = useRef<HTMLImageElement | null>(null);

  const [hasTurntable, setHasTurntable] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [tiltX, setTiltX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [objectAspect, setObjectAspect] = useState<number>(
    item.viewWidth / Math.max(1, item.viewHeight),
  );

  // Continuous frame position (float for smooth inertia & auto-rotate)
  const framePosRef = useRef(0);
  const velRef = useRef(0);
  const tiltRef = useRef(0);
  const lastInteractRef = useRef(0);
  const draggingRef = useRef(false);
  const pointersRef = useRef<Map<number, {x: number; y: number}>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const lastTapRef = useRef(0);
  const drawnKeyRef = useRef<string>('');
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const drawCurrent = useCallback(
    (force = false) => {
      const mainCanvas = mainCanvasRef.current;
      if (!mainCanvas) return;

      const sourceImg = hasTurntable
        ? findNearestLoaded(framesRef.current, framePosRef.current, totalFrames)
        : fallbackImgRef.current;
      if (!sourceImg || !sourceImg.naturalWidth || !sourceImg.naturalHeight) return;

      const key = `${hasTurntable ? Math.round(framePosRef.current) : 'fb'}-${mainCanvas.width}x${mainCanvas.height}`;
      if (!force && drawnKeyRef.current === key) return;
      drawnKeyRef.current = key;

      const ctx = mainCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
      const iw = sourceImg.naturalWidth;
      const ih = sourceImg.naturalHeight;
      const scale = Math.min(mainCanvas.width / iw, mainCanvas.height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (mainCanvas.width - dw) * 0.5;
      const dy = mainCanvas.height - dh;
      ctx.drawImage(sourceImg, dx, dy, dw, dh);

      if (allowReflection && reflCanvasRef.current) {
        const rc = reflCanvasRef.current;
        const rctx = rc.getContext('2d');
        if (rctx) {
          rctx.clearRect(0, 0, rc.width, rc.height);
          rctx.drawImage(sourceImg, dx, dy, dw, dh);
        }
      }
    },
    [allowReflection, hasTurntable, totalFrames],
  );

  // Compute crisp object canvas dimensions leaving room for projector base & subtle reflection
  const baseReserve = allowReflection ? 74 : 58;
  const availW = Math.max(160, stageSize.w - 48);
  const availH = Math.max(140, stageSize.h - baseReserve - 28);
  let objW = availW;
  let objH = objW / Math.max(0.25, objectAspect);
  if (objH > availH) {
    objH = availH;
    objW = objH * Math.max(0.25, objectAspect);
  }
  objW = Math.max(120, Math.round(objW));
  objH = Math.max(120, Math.round(objH));

  // Size canvas backing store with devicePixelRatio capped at 2
  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mainCanvas = mainCanvasRef.current;
    if (mainCanvas) {
      mainCanvas.width = Math.round(objW * dpr);
      mainCanvas.height = Math.round(objH * dpr);
    }
    const reflCanvas = reflCanvasRef.current;
    if (reflCanvas) {
      reflCanvas.width = Math.round(objW * dpr);
      reflCanvas.height = Math.round(objH * dpr);
    }
    drawCurrent(true);
  }, [drawCurrent, objH, objW]);

  // Progressive frame loader: frame 0 first, then every 6th, then the rest.
  // If frame-000.webp fails, immediately fall back to the existing still photo without firing 71 extra requests.
  useEffect(() => {
    let cancelled = false;
    framesRef.current = new Array<HTMLImageElement | null>(totalFrames).fill(null);
    fallbackImgRef.current = null;
    framePosRef.current = 0;
    velRef.current = 0;
    tiltRef.current = 0;
    setTiltX(0);
    setHasTurntable(false);
    setFallbackActive(false);
    setLoadProgress(0);
    setObjectAspect(item.viewWidth / Math.max(1, item.viewHeight));
    drawnKeyRef.current = '';

    const activeImgs = new Set<HTMLImageElement>();

    const loadStillFallback = () => {
      if (cancelled) return;
      setFallbackActive(true);
      const thumb = new Image();
      thumb.onload = () => {
        if (cancelled) return;
        if (!fallbackImgRef.current) {
          fallbackImgRef.current = thumb;
          setObjectAspect(thumb.naturalWidth / Math.max(1, thumb.naturalHeight));
          drawCurrent(true);
        }
      };
      thumb.src = achievementThumbSrc(item);
      activeImgs.add(thumb);

      const view = new Image();
      const timeoutId = window.setTimeout(() => {
        view.onload = null;
      }, 1500);
      view.onload = () => {
        window.clearTimeout(timeoutId);
        if (cancelled) return;
        fallbackImgRef.current = view;
        setObjectAspect(view.naturalWidth / Math.max(1, view.naturalHeight));
        drawCurrent(true);
      };
      view.onerror = () => {
        window.clearTimeout(timeoutId);
      };
      view.src = achievementViewSrc(item);
      activeImgs.add(view);
    };

    const loadRemaining = () => {
      const queue = buildLoadOrder(totalFrames);
      let loadedCount = 1;
      let cursor = 0;
      let inflight = 0;

      const pump = () => {
        if (cancelled) return;
        while (inflight < LOAD_CONCURRENCY && cursor < queue.length) {
          const idx = queue[cursor];
          cursor += 1;
          inflight += 1;

          const img = new Image();
          activeImgs.add(img);
          img.onload = () => {
            activeImgs.delete(img);
            inflight -= 1;
            if (cancelled) return;
            framesRef.current[idx] = img;
            loadedCount += 1;
            setLoadProgress(loadedCount / totalFrames);
            if (Math.abs(wrapFrame(Math.round(framePosRef.current), totalFrames) - idx) <= 3) {
              drawCurrent(true);
            }
            pump();
          };
          img.onerror = () => {
            activeImgs.delete(img);
            inflight -= 1;
            if (cancelled) return;
            loadedCount += 1;
            setLoadProgress(loadedCount / totalFrames);
            pump();
          };
          img.src = turntableFrameSrc(turntable, idx);
        }
      };
      pump();
    };

    // Frame 0 first
    const first = new Image();
    activeImgs.add(first);
    first.onload = () => {
      activeImgs.delete(first);
      if (cancelled || first.naturalWidth <= 0) {
        loadStillFallback();
        return;
      }
      framesRef.current[0] = first;
      setHasTurntable(true);
      setLoadProgress(1 / totalFrames);
      setObjectAspect(first.naturalWidth / Math.max(1, first.naturalHeight));
      drawCurrent(true);
      loadRemaining();
    };
    first.onerror = () => {
      activeImgs.delete(first);
      loadStillFallback();
    };
    first.src = turntableFrameSrc(turntable, 0);

    return () => {
      cancelled = true;
      activeImgs.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      activeImgs.clear();
    };
  }, [drawCurrent, item, totalFrames, turntable]);

  // Redraw when mode flips (e.g. turntable ready -> screen blend canvas)
  useEffect(() => {
    drawCurrent(true);
  }, [drawCurrent, hasTurntable, fallbackActive]);

  // Reset triggered from parent toolbar ("Reset view")
  useEffect(() => {
    if (resetNonce === 0) return;
    framePosRef.current = 0;
    velRef.current = 0;
    tiltRef.current = 0;
    setTiltX(0);
    lastInteractRef.current = performance.now();
    drawCurrent(true);
  }, [drawCurrent, resetNonce]);

  // Main animation loop: inertia + optional High auto-rotation (stops when dragging or tab hidden)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let changed = false;
      if (!draggingRef.current && !document.hidden) {
        if (Math.abs(velRef.current) > 0.01) {
          framePosRef.current += velRef.current * dt * 60;
          velRef.current *= Math.pow(0.91, dt * 60);
          changed = true;
        } else {
          velRef.current = 0;
          if (
            allowAutoRotate &&
            hasTurntable &&
            now - lastInteractRef.current > IDLE_RESUME_MS
          ) {
            framePosRef.current += AUTO_ROTATE_FPS * dt;
            changed = true;
          }
        }
      }

      if (changed) {
        drawCurrent(false);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [allowAutoRotate, drawCurrent, hasTurntable]);

  // Arrow keys to spin frames (and gentle ±10° vertical tilt)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        lastInteractRef.current = performance.now();
        velRef.current = 0;
        const step = e.shiftKey ? 6 : 1;
        framePosRef.current += e.key === 'ArrowRight' ? step : -step;
        drawCurrent(true);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        lastInteractRef.current = performance.now();
        const nextTilt = clamp(
          tiltRef.current + (e.key === 'ArrowUp' ? 2 : -2),
          -MAX_TILT_DEG,
          MAX_TILT_DEG,
        );
        tiltRef.current = nextTilt;
        setTiltX(nextTilt);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawCurrent]);

  // Wheel zoom
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      onZoomChange(clamp(zoomRef.current * factor, MIN_ZOOM, MAX_ZOOM));
    };
    el.addEventListener('wheel', onWheel, {passive: false});
    return () => el.removeEventListener('wheel', onWheel);
  }, [onZoomChange]);

  const handleResetAll = () => {
    framePosRef.current = 0;
    velRef.current = 0;
    tiltRef.current = 0;
    setTiltX(0);
    onZoomChange(1);
    lastInteractRef.current = performance.now();
    drawCurrent(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});
    lastInteractRef.current = performance.now();

    if (pointersRef.current.size === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        handleResetAll();
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;
      velRef.current = 0;
      draggingRef.current = true;
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartZoomRef.current = zoomRef.current;
      draggingRef.current = false;
      setIsDragging(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const prev = pointersRef.current.get(e.pointerId)!;
    pointersRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});
    lastInteractRef.current = performance.now();

    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (dist > 0) {
        onZoomChange(
          clamp(
            (pinchStartZoomRef.current * dist) / pinchStartDistRef.current,
            MIN_ZOOM,
            MAX_ZOOM,
          ),
        );
      }
      return;
    }

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;

    if (hasTurntable) {
      const frameDelta = -dx * 0.22;
      framePosRef.current += frameDelta;
      velRef.current = frameDelta * 0.55;
      drawCurrent(true);
    }

    const nextTilt = clamp(tiltRef.current - dy * 0.14, -MAX_TILT_DEG, MAX_TILT_DEG);
    tiltRef.current = nextTilt;
    setTiltX(nextTilt);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      draggingRef.current = false;
      setIsDragging(false);
      lastInteractRef.current = performance.now();
    }
  };

  const baseWidth = Math.round(Math.max(170, Math.min(objW * 1.18, stageSize.w * 0.72)));
  const showProgress = hasTurntable && loadProgress < 1;

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none touch-none ${
        isHigh ? 'holo-stage-bg' : 'holo-stage-bg-medium'
      } ${reducedMotion ? 'holo-reduced' : ''} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{perspective: '1200px'}}
      aria-label={`${item.title} hologram turntable view`}
    >
      {/* Subtle upward light beam */}
      <div
        aria-hidden="true"
        className="holo-projector-beam pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2"
        style={{
          width: `${Math.round(baseWidth * 1.05)}px`,
          height: `${Math.round(objH * 0.92)}px`,
        }}
      />

      {/* High-only subtle CSS light particles */}
      {allowParticles && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {MOTES.map((m, i) => (
            <span
              key={i}
              className="holo-mote"
              style={{
                left: m.left,
                bottom: m.bottom,
                width: `${m.size}px`,
                height: `${m.size}px`,
                animationDuration: m.dur,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Main object wrapper with zoom + ±10° vertical tilt */}
      <div
        className="relative z-10 flex flex-col items-center"
        style={{
          transform: `scale(${zoom}) rotateX(${tiltX.toFixed(2)}deg)`,
          transformOrigin: 'center 70%',
          transition: isDragging ? 'none' : 'transform 160ms ease-out',
        }}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${objW}px`,
            height: `${objH}px`,
            borderRadius: hasTurntable ? '0px' : '4px',
          }}
        >
          <canvas
            ref={mainCanvasRef}
            role="img"
            aria-label={item.alt}
            className="block h-full w-full"
            style={{
              // Screen blend disappears the black photo background when 360 frames are loaded;
              // keep normal blend for the existing light-background still photo fallback.
              mixBlendMode: hasTurntable ? 'screen' : 'normal',
            }}
          />

          {/* Thin drifting scanlines overlay */}
          <div
            aria-hidden="true"
            className="holo-scanlines pointer-events-none absolute inset-[-16px_0_0_0]"
          />

          {/* One-shot scan-in reveal sweeping UP the object */}
          <div
            key={item.id}
            aria-hidden="true"
            className="holo-scan-in-bar pointer-events-none absolute inset-0"
          />
        </div>

        {/* Faint flipped reflection (High only, anchored directly below object without pushing base down) */}
        {allowReflection && (
          <div
            aria-hidden="true"
            className="holo-reflection-wrap pointer-events-none overflow-hidden"
            style={{
              height: `${Math.round(objH * 0.24)}px`,
            }}
          >
            <canvas
              ref={reflCanvasRef}
              className="block w-full"
              style={{
                height: `${objH}px`,
                mixBlendMode: hasTurntable ? 'screen' : 'normal',
              }}
            />
          </div>
        )}
      </div>

      {/* Glowing circular projector base seated directly under the object */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-[5] -mt-4 flex items-center justify-center"
        style={{
          width: `${baseWidth}px`,
          height: `${Math.round(baseWidth * 0.22)}px`,
        }}
      >
        <div className="holo-projector-base h-full w-full" />
        <div className="holo-projector-ring holo-ring-outer absolute" />
        <div className="holo-projector-ring holo-ring-inner absolute" />
      </div>

      {/* Dev-only fallback notice while the 72 WebP frames haven't been provided yet */}
      {import.meta.env.DEV && fallbackActive && !hasTurntable && (
        <p className="holo-coming-soon pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 font-mono whitespace-nowrap">
          360 view coming soon
        </p>
      )}

      {/* Thin progressive loading bar */}
      {showProgress && (
        <div
          aria-hidden="true"
          className="holo-progress-track pointer-events-none absolute inset-x-0 bottom-0 z-20"
        >
          <div
            className="h-full bg-[#E5A243] transition-[width] duration-150 ease-out"
            style={{width: `${Math.round(loadProgress * 100)}%`}}
          />
        </div>
      )}
    </div>
  );
}

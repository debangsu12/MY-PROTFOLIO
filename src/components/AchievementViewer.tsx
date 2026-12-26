import {lazy, Suspense, useCallback, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  RotateCcw,
  Box,
  X,
} from 'lucide-react';
import {
  achievementHdSrc,
  achievementThumbSrc,
  achievementViewSrc,
  type AchievementItem,
} from '../data/achievements';
import {useQualityTier} from '../utils/quality';

const HologramTurntableViewer = lazy(() =>
  import('./HologramTurntableViewer').then((m) => ({default: m.HologramTurntableViewer})),
);

interface AchievementViewerProps {
  items: readonly AchievementItem[];
  index: number;
  onSelectIndex: (nextIndex: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const CARD_THICKNESS = 10; // px
const VIEW_LOAD_TIMEOUT_MS = 1500;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function supportsPreserve3d(): boolean {
  try {
    return (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('transform-style', 'preserve-3d')
    );
  } catch {
    return false;
  }
}

export function AchievementViewer({
  items,
  index,
  onSelectIndex,
  onClose,
}: AchievementViewerProps) {
  const qualityTier = useQualityTier();
  const isLow = qualityTier === 'low' || qualityTier === 'verylow';
  const isHigh = qualityTier === 'high';
  const has3dSupport = useRef<boolean>(supportsPreserve3d());

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Open in Flat view by default on Low quality, reduced motion, or if 3D is unsupported
  const [flatView, setFlatView] = useState<boolean>(() => {
    if (isLow || !has3dSupport.current) return true;
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isLow || reducedMotion || !has3dSupport.current) {
      setFlatView(true);
    }
  }, [isLow, reducedMotion]);

  const [turntableFlat, setTurntableFlat] = useState(false);
  const [turntableResetNonce, setTurntableResetNonce] = useState(0);

  const item = items[index] ?? items[0];
  const isTurntableItem = Boolean(item?.turntable);
  const useHologram = isTurntableItem && !isLow && !turntableFlat;

  const effectiveFlat = isTurntableItem
    ? isLow || turntableFlat
    : isLow || !has3dSupport.current || flatView;
  const allowInertia = isHigh && !reducedMotion && !effectiveFlat;
  const allowGlareAndShadow = isHigh && !effectiveFlat;

  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [stageSize, setStageSize] = useState<{w: number; h: number}>(() => {
    if (typeof window === 'undefined') return {w: 800, h: 480};
    return {
      w: Math.max(240, Math.min(window.innerWidth * 0.92, 1100)),
      h: Math.max(180, Math.min(window.innerHeight * 0.68, 760)),
    };
  });

  const [rotX, setRotX] = useState(0);
  const [rotY, setRotY] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const rotRef = useRef({x: 0, y: 0});
  const velRef = useRef({x: 0, y: 0});
  const inertiaRafRef = useRef<number>(0);
  const pointersRef = useRef<Map<number, {x: number; y: number}>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const lastTapTimeRef = useRef<number>(0);

  // Immediately show -thumb.webp; upgrade to -view.webp only if it loads cleanly within 1.5s
  const [displaySrc, setDisplaySrc] = useState<string>(() =>
    item ? achievementThumbSrc(item) : '',
  );

  useEffect(() => {
    if (!item) return;
    const thumb = achievementThumbSrc(item);
    const view = achievementViewSrc(item);
    setDisplaySrc(thumb);

    let cancelled = false;
    let timedOut = false;

    const timer = window.setTimeout(() => {
      timedOut = true;
    }, VIEW_LOAD_TIMEOUT_MS);

    const img = new Image();
    img.onload = () => {
      window.clearTimeout(timer);
      if (!cancelled && !timedOut && img.naturalWidth > 0) {
        setDisplaySrc(view);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      // Keep showing thumb silently on error
    };
    img.src = view;

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
    };
  }, [item]);

  // Measure actual stage box so the card always has a real non-zero size
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(200, Math.min(rect.width || window.innerWidth * 0.92, 1100));
      const h = Math.max(140, Math.min(rect.height || window.innerHeight * 0.68, 800));
      setStageSize({w, h});
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(stage);
      window.addEventListener('resize', measure);
      return () => {
        ro.disconnect();
        window.removeEventListener('resize', measure);
      };
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const stopInertia = useCallback(() => {
    if (inertiaRafRef.current) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = 0;
    }
  }, []);

  const resetView = useCallback(() => {
    stopInertia();
    velRef.current = {x: 0, y: 0};
    rotRef.current = {x: 0, y: 0};
    setRotX(0);
    setRotY(0);
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setTurntableResetNonce((n) => n + 1);
  }, [stopInertia]);

  // Reset transform when changing items
  useEffect(() => {
    resetView();
    setTurntableFlat(false);
  }, [index, resetView]);

  // Lock scroll cleanly without moving the page behind the overlay; restore exact scrollY & refresh ScrollTrigger only after closing
  useEffect(() => {
    const savedScrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarGap = Math.max(0, window.innerWidth - html.clientWidth);

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }

    closeBtnRef.current?.focus({preventScroll: true});

    return () => {
      stopInertia();
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      window.scrollTo({top: savedScrollY, behavior: 'instant'});

      window.requestAnimationFrame(() => {
        void import('gsap/ScrollTrigger')
          .then(({ScrollTrigger}) => {
            ScrollTrigger.refresh();
          })
          .catch(() => {
            // ScrollTrigger unavailable; ignore
          });
      });
    };
  }, [stopInertia]);

  // Focus trap + Escape + Arrow keys to rotate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialog.contains(document.activeElement)) {
            e.preventDefault();
            last.focus({preventScroll: true});
          }
        } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus({preventScroll: true});
        }
        return;
      }

      if (!effectiveFlat && !useHologram) {
        const step = 12;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stopInertia();
          rotRef.current.y -= step;
          setRotY(rotRef.current.y);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stopInertia();
          rotRef.current.y += step;
          setRotY(rotRef.current.y);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          stopInertia();
          rotRef.current.x += step;
          setRotX(rotRef.current.x);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          stopInertia();
          rotRef.current.x -= step;
          setRotX(rotRef.current.x);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [effectiveFlat, onClose, stopInertia, useHologram]);

  // Wheel zoom (non-passive so we can prevent page scrolling; HologramTurntableViewer manages its own wheel listener)
  useEffect(() => {
    if (useHologram) return;
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setZoom((prev) => {
        const next = clamp(prev * factor, MIN_ZOOM, MAX_ZOOM);
        if (next === 1) {
          setPanX(0);
          setPanY(0);
        }
        return next;
      });
    };
    stage.addEventListener('wheel', onWheel, {passive: false});
    return () => stage.removeEventListener('wheel', onWheel);
  }, [useHologram]);

  const startInertia = useCallback(() => {
    if (!allowInertia) return;
    stopInertia();
    const tick = () => {
      velRef.current.x *= 0.92;
      velRef.current.y *= 0.92;
      if (Math.abs(velRef.current.x) < 0.05 && Math.abs(velRef.current.y) < 0.05) {
        inertiaRafRef.current = 0;
        return;
      }
      rotRef.current.x += velRef.current.x;
      rotRef.current.y += velRef.current.y;
      setRotX(rotRef.current.x);
      setRotY(rotRef.current.y);
      inertiaRafRef.current = window.requestAnimationFrame(tick);
    };
    inertiaRafRef.current = window.requestAnimationFrame(tick);
  }, [allowInertia, stopInertia]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stopInertia();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});

    if (pointersRef.current.size === 1) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 280) {
        resetView();
        lastTapTimeRef.current = 0;
        return;
      }
      lastTapTimeRef.current = now;
      velRef.current = {x: 0, y: 0};
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartDistRef.current = dist;
      pinchStartZoomRef.current = zoom;
      setIsDragging(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    const prev = pointersRef.current.get(e.pointerId)!;
    pointersRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});

    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (dist > 0) {
        const nextZoom = clamp(
          (pinchStartZoomRef.current * dist) / pinchStartDistRef.current,
          MIN_ZOOM,
          MAX_ZOOM,
        );
        setZoom(nextZoom);
        if (nextZoom === 1) {
          setPanX(0);
          setPanY(0);
        }
      }
      return;
    }

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;

    if (effectiveFlat) {
      if (zoom > 1) {
        setPanX((x) => clamp(x + dx, -360 * zoom, 360 * zoom));
        setPanY((y) => clamp(y + dy, -360 * zoom, 360 * zoom));
      }
      return;
    }

    const rotDeltaY = dx * 0.48;
    const rotDeltaX = -dy * 0.48;
    rotRef.current.y += rotDeltaY;
    rotRef.current.x += rotDeltaX;
    setRotX(rotRef.current.x);
    setRotY(rotRef.current.y);

    if (allowInertia) {
      velRef.current = {x: rotDeltaX * 0.65, y: rotDeltaY * 0.65};
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      if (allowInertia) {
        startInertia();
      }
    }
  };

  const goPrev = () => {
    const next = (index - 1 + items.length) % items.length;
    onSelectIndex(next);
  };

  const goNext = () => {
    const next = (index + 1) % items.length;
    onSelectIndex(next);
  };

  if (!item || typeof document === 'undefined') return null;

  // Compute real pixel card dimensions matching image aspect ratio inside stage bounds
  const imgRatio = item.viewWidth / Math.max(1, item.viewHeight);
  const availW = Math.max(180, stageSize.w - 40);
  const availH = Math.max(140, stageSize.h - 44);
  let cardW = availW;
  let cardH = cardW / imgRatio;
  if (cardH > availH) {
    cardH = availH;
    cardW = cardH * imgRatio;
  }
  cardW = Math.max(140, Math.round(cardW));
  cardH = Math.max(110, Math.round(cardH));

  // Compute subtle glare angle based on card tilt (High quality only)
  const glareX = 50 + Math.sin((rotY * Math.PI) / 180) * 40;
  const glareY = 50 - Math.sin((rotX * Math.PI) / 180) * 40;
  const glareOpacity = Math.min(
    0.34,
    (Math.abs(Math.sin((rotY * Math.PI) / 180)) + Math.abs(Math.sin((rotX * Math.PI) / 180))) * 0.28,
  );

  // Dynamic drop shadow shift (High quality only)
  const shadowShiftX = Math.sin((rotY * Math.PI) / 180) * 28;
  const shadowShiftY = 24 + Math.abs(Math.sin((rotX * Math.PI) / 180)) * 16;

  // Determine whether front or back is facing viewer for extra safety against overlapping faces
  const normY = ((rotY % 360) + 360) % 360;
  const normX = ((rotX % 360) + 360) % 360;
  const flippedY = normY > 90 && normY < 270;
  const flippedX = normX > 90 && normX < 270;
  const showingBack = flippedY !== flippedX;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievement-viewer-title"
      className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col overflow-hidden overscroll-contain bg-[#0F1115]/96 text-[#F7F7F5]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top toolbar (always visible) */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#252A34] bg-[#0F1115] px-4 py-2.5 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E5A243]">
            {item.resultBadge} · {index + 1} / {items.length}
          </p>
          <h2
            id="achievement-viewer-title"
            className="truncate font-display text-sm font-semibold text-[#F7F7F5] sm:text-base"
          >
            {item.title}
          </h2>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#252A34] text-[#F7F7F5] transition-colors hover:border-[#E5A243] hover:text-[#E5A243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main interactive stage (guaranteed non-zero height inside 100dvh flex column) */}
      <div
        ref={stageRef}
        onPointerDown={useHologram ? undefined : handlePointerDown}
        onPointerMove={useHologram ? undefined : handlePointerMove}
        onPointerUp={useHologram ? undefined : handlePointerUp}
        onPointerCancel={useHologram ? undefined : handlePointerUp}
        onDoubleClick={useHologram ? undefined : resetView}
        className={`relative z-10 mx-auto flex min-h-0 flex-1 items-center justify-center overflow-hidden select-none touch-none ${
          useHologram
            ? 'p-0'
            : `p-3 sm:p-5 ${
                effectiveFlat
                  ? zoom > 1
                    ? 'cursor-grab active:cursor-grabbing'
                    : 'cursor-zoom-in'
                  : isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
              }`
        }`}
        style={{
          width: useHologram ? 'min(96vw, 1140px)' : 'min(92vw, 1100px)',
          perspective: effectiveFlat || useHologram ? undefined : '1400px',
        }}
      >
        {useHologram ? (
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <img
                  src={achievementThumbSrc(item)}
                  alt={item.alt}
                  width={item.thumbWidth}
                  height={item.thumbHeight}
                  draggable={false}
                  className="max-h-[78%] max-w-[82%] object-contain opacity-80"
                />
              </div>
            }
          >
            <HologramTurntableViewer
              item={item}
              isHigh={isHigh}
              reducedMotion={reducedMotion}
              zoom={zoom}
              resetNonce={turntableResetNonce}
              onZoomChange={setZoom}
              stageSize={stageSize}
            />
          </Suspense>
        ) : effectiveFlat ? (
          <div
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              transform: `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="flex shrink-0 items-center justify-center"
          >
            <img
              src={displaySrc}
              alt={item.alt}
              width={item.viewWidth}
              height={item.viewHeight}
              draggable={false}
              className="h-full w-full border border-[#252A34] bg-[#F7F7F5] object-contain"
            />
          </div>
        ) : (
          <div
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
              transformStyle: 'preserve-3d',
              transition: isDragging || allowInertia ? 'none' : 'transform 160ms ease-out',
            }}
            className="relative shrink-0"
          >
            {/* Front face (certificate image; starts facing viewer at rotateX(0) rotateY(0)) */}
            <div
              className="absolute inset-0 overflow-hidden border border-[#DEDED8]/70 bg-[#F7F7F5]"
              style={{
                transform: `translateZ(${CARD_THICKNESS / 2}px)`,
                zIndex: showingBack ? 1 : 2,
                boxShadow: allowGlareAndShadow
                  ? `${shadowShiftX.toFixed(1)}px ${shadowShiftY.toFixed(1)}px 56px -12px rgba(0, 0, 0, 0.72)`
                  : 'none',
              }}
            >
              <img
                src={displaySrc}
                alt={item.alt}
                width={item.viewWidth}
                height={item.viewHeight}
                draggable={false}
                className="block h-full w-full bg-[#F7F7F5] object-contain"
              />
              {allowGlareAndShadow && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,${glareOpacity.toFixed(
                      3,
                    )}), rgba(255,255,255,0) 58%)`,
                    mixBlendMode: 'screen',
                  }}
                />
              )}
            </div>

            {/* Back face (backface-visibility hidden ONLY on the back face so front is never covered) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center border border-[#DEDED8]/60 bg-[#EFEFE9] p-5 text-center text-[#0F1115]"
              style={{
                transform: `rotateY(180deg) translateZ(${CARD_THICKNESS / 2}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                zIndex: showingBack ? 2 : 1,
                pointerEvents: showingBack ? 'auto' : 'none',
              }}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#B86F18]">
                {item.resultBadge}
              </p>
              <h3 className="mt-2 max-w-[26ch] font-display text-base font-semibold leading-snug text-[#0F1115] sm:text-xl">
                {item.title}
              </h3>
              <p className="mt-1.5 max-w-[30ch] text-xs leading-relaxed text-[#525866] sm:text-sm">
                {item.organiser}
              </p>
              <p className="mt-3 border-t border-[#DEDED8] pt-2.5 font-mono text-[11px] text-[#525866]">
                {item.date}
              </p>
            </div>

            {/* Thin right edge */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 bg-[#C7C2B6]"
              style={{
                width: `${CARD_THICKNESS}px`,
                transformOrigin: 'right center',
                transform: `translateZ(${CARD_THICKNESS / 2}px) rotateY(90deg)`,
              }}
            />
            {/* Thin left edge */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-[#B6B0A4]"
              style={{
                width: `${CARD_THICKNESS}px`,
                transformOrigin: 'left center',
                transform: `translateZ(${CARD_THICKNESS / 2}px) rotateY(-90deg)`,
              }}
            />
            {/* Thin top edge */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bg-[#D7D2C6]"
              style={{
                height: `${CARD_THICKNESS}px`,
                transformOrigin: 'top center',
                transform: `translateZ(${CARD_THICKNESS / 2}px) rotateX(-90deg)`,
              }}
            />
            {/* Thin bottom edge */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 bg-[#A7A195]"
              style={{
                height: `${CARD_THICKNESS}px`,
                transformOrigin: 'bottom center',
                transform: `translateZ(${CARD_THICKNESS / 2}px) rotateX(90deg)`,
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom controls bar (always visible above stage even on short windows) */}
      <div className="relative z-20 shrink-0 border-t border-[#252A34] bg-[#0F1115] px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-2">
          <p className="line-clamp-2 text-xs leading-snug text-[#F7F7F5]/82 sm:text-[13px]">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex cursor-pointer items-center gap-1 border border-[#252A34] px-2.5 py-1.5 text-xs font-medium text-[#F7F7F5] transition-colors hover:border-[#E5A243] hover:text-[#E5A243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243] sm:px-3"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex cursor-pointer items-center gap-1 border border-[#252A34] px-2.5 py-1.5 text-xs font-medium text-[#F7F7F5] transition-colors hover:border-[#E5A243] hover:text-[#E5A243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243] sm:px-3"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={resetView}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#252A34] px-2.5 py-1.5 text-xs font-medium text-[#F7F7F5] transition-colors hover:border-[#E5A243] hover:text-[#E5A243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243] sm:px-3"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset view</span>
              </button>

              {!isLow && (isTurntableItem || has3dSupport.current) && (
                <button
                  type="button"
                  onClick={() => {
                    resetView();
                    if (isTurntableItem) {
                      setTurntableFlat((prev) => !prev);
                    } else {
                      setFlatView((prev) => !prev);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#252A34] px-2.5 py-1.5 text-xs font-medium text-[#F7F7F5] transition-colors hover:border-[#E5A243] hover:text-[#E5A243] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243] sm:px-3"
                >
                  {effectiveFlat ? (
                    <>
                      <Box className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isTurntableItem ? 'Hologram view' : '3D view'}</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Flat view</span>
                    </>
                  )}
                </button>
              )}

              <a
                href={achievementHdSrc(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#E5A243]/60 px-2.5 py-1.5 text-xs font-medium text-[#E5A243] transition-colors hover:bg-[#E5A243] hover:text-[#0F1115] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A243] sm:px-3"
              >
                <span>Open full image</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {createPortal} from 'react-dom';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  X,
} from 'lucide-react';
import {getQualityTier} from '../utils/quality';

export interface RetouchPair {
  id: string;
  title: string;
  shortLabel: string;
  category: string;
  description: string;
  beforeSrc: string;
  afterSrc: string;
  beforeThumbSrc: string;
  afterThumbSrc: string;
  aspectRatio: number;
  width: number;
  height: number;
  cardObjectPosition?: string;
}

export const RETOUCH_PAIRS: RetouchPair[] = [
  {
    id: 'retouch-portrait',
    title: 'Outdoor Portrait Grade',
    shortLabel: 'Portrait',
    category: 'Color Grade & Mood',
    description:
      'Original flat daylight photo transformed with deeper teal clothing tones, punchier red highlights, warm skin contrast, and a soft vignette.',
    beforeSrc: '/assets/retouch/portrait-before.webp',
    afterSrc: '/assets/retouch/portrait-after.webp',
    beforeThumbSrc: '/assets/retouch/portrait-before-thumb.webp',
    afterThumbSrc: '/assets/retouch/portrait-after-thumb.webp',
    aspectRatio: 899 / 1599,
    width: 899,
    height: 1599,
    cardObjectPosition: '50% 20%',
  },
  {
    id: 'retouch-waistcoat',
    title: 'Embroidered Waistcoat Grade',
    shortLabel: 'Attire',
    category: 'Contrast & Fabric Detail',
    description:
      'Original indoor shot enhanced with richer indigo fabric depth, brighter embroidery contrast, cleaner exposure, and focused framing vignette.',
    beforeSrc: '/assets/retouch/waistcoat-before.webp',
    afterSrc: '/assets/retouch/waistcoat-after.webp',
    beforeThumbSrc: '/assets/retouch/waistcoat-before-thumb.webp',
    afterThumbSrc: '/assets/retouch/waistcoat-after-thumb.webp',
    aspectRatio: 1600 / 1013,
    width: 1600,
    height: 1013,
    cardObjectPosition: '50% 45%',
  },
  {
    id: 'retouch-night',
    title: 'Night Fence Portrait Grade',
    shortLabel: 'Night',
    category: 'Warm Light & Vignette',
    description:
      'Flat cool night flash shot aligned to the square crop and transformed with warm golden light tones, richer foliage shadows, and dramatic vignette framing.',
    beforeSrc: '/assets/retouch/night-before.webp',
    afterSrc: '/assets/retouch/night-after.webp',
    beforeThumbSrc: '/assets/retouch/night-before-thumb.webp',
    afterThumbSrc: '/assets/retouch/night-after-thumb.webp',
    aspectRatio: 1,
    width: 1200,
    height: 1200,
    cardObjectPosition: '50% 25%',
  },
];

function formatNum(n: number): string {
  return String(n).padStart(2, '0');
}

function useBackgroundScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const html = document.documentElement;
    const body = document.body;

    const savedScrollX = window.scrollX;
    const savedScrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevHtmlScrollBehavior = html.style.scrollBehavior;

    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevBodyPaddingRight = body.style.paddingRight;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';

    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = `-${savedScrollX}px`;
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overscrollBehavior = 'none';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      html.style.scrollBehavior = 'auto';

      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      body.style.paddingRight = prevBodyPaddingRight;
      body.style.overscrollBehavior = prevBodyOverscroll;

      window.scrollTo({
        left: savedScrollX,
        top: savedScrollY,
        behavior: 'instant',
      });
      html.style.scrollBehavior = prevHtmlScrollBehavior;
    };
  }, [active]);
}

interface BeforeAfterSliderProps {
  pair: RetouchPair;
  position: number;
  onChange: (next: number) => void;
  compact?: boolean;
  onClickWithoutDrag?: () => void;
}

function BeforeAfterSlider({
  pair,
  position,
  onChange,
  compact = false,
  onClickWithoutDrag,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(0, Math.min(100, pct));
      onChange(clamped);
    },
    [onChange],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!compact) {
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (Math.abs(e.clientX - startXRef.current) > 4) {
      movedRef.current = true;
    }
    if (movedRef.current || !compact) {
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
    if (!movedRef.current && compact && onClickWithoutDrag) {
      onClickWithoutDrag();
    }
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(Math.max(0, position - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(Math.min(100, position + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(100);
    }
  };

  const objectPos = compact ? pair.cardObjectPosition ?? '50% 50%' : '50% 50%';
  const imgFitClass = compact ? 'h-full w-full object-cover' : 'h-full w-full object-contain';

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Before and after comparison for ${pair.title}. Slide left to reveal After, right to reveal Before.`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      aria-valuetext={`${Math.round(position)}% Before, ${Math.round(100 - position)}% After`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative select-none touch-none overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright ${
        compact ? 'h-full w-full cursor-ew-resize' : 'h-full w-full cursor-ew-resize'
      }`}
    >
      {/* Base Layer — RIGHT side: AFTER */}
      <img
        src={
          compact
            ? pair.afterThumbSrc
            : getQualityTier() === 'medium'
              ? pair.afterSrc.replace(/\.webp$/, '-mid.webp')
              : pair.afterSrc
        }
        alt={`${pair.title} — After retouch`}
        draggable={false}
        loading={compact ? 'lazy' : 'eager'}
        decoding="async"
        style={{objectPosition: objectPos}}
        className={`pointer-events-none block ${imgFitClass}`}
      />

      {/* Clipped Overlay — LEFT side: BEFORE */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{clipPath: `inset(0 ${100 - position}% 0 0)`}}
      >
        <img
          src={
            compact
              ? pair.beforeThumbSrc
              : getQualityTier() === 'medium'
                ? pair.beforeSrc.replace(/\.webp$/, '-mid.webp')
                : pair.beforeSrc
          }
          alt={`${pair.title} — Before retouch`}
          draggable={false}
          loading={compact ? 'lazy' : 'eager'}
          decoding="async"
          style={{objectPosition: objectPos}}
          className={`pointer-events-none block ${imgFitClass}`}
        />
      </div>

      {/* Labels: LEFT = BEFORE, RIGHT = AFTER */}
      <span
        style={{opacity: position < 12 ? 0 : 1}}
        className={`pointer-events-none absolute left-3 top-3 bg-ink/80 font-mono uppercase tracking-wider text-paper backdrop-blur-sm transition-opacity duration-150 ${
          compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'
        }`}
      >
        Before
      </span>

      <span
        style={{opacity: position > 88 ? 0 : 1}}
        className={`pointer-events-none absolute right-3 backdrop-blur-sm transition-opacity duration-150 bg-amber-accent text-ink font-semibold font-mono uppercase tracking-wider ${
          compact ? 'bottom-2.5 px-2 py-0.5 text-[9px]' : 'top-3 px-2.5 py-1 text-[10px]'
        }`}
      >
        After
      </span>

      {/* Vertical Split Divider & Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.65)]"
        style={{left: `${position}%`}}
      >
        <div
          className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-ink/90 text-amber-bright shadow-[0_6px_24px_rgba(0,0,0,0.55)] backdrop-blur-sm ${
            compact ? 'h-9 w-9' : 'h-11 w-11'
          }`}
        >
          <MoveHorizontal className={compact ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

interface PhotoRetouchCardProps {
  title: string;
  category: string;
  subtitle: string;
}

export function PhotoRetouchCard({
  title,
  category,
  subtitle,
}: PhotoRetouchCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialIndex, setInitialIndex] = useState(0);
  const [cardSplit, setCardSplit] = useState(50);

  const openAt = (index: number) => {
    setInitialIndex(index);
    setModalOpen(true);
  };

  const previewPair = RETOUCH_PAIRS[1]; // Landscape 16:10 natural match on the card

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden border border-rule bg-paper transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-accent">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
          <BeforeAfterSlider
            pair={previewPair}
            position={cardSplit}
            onChange={setCardSplit}
            compact
            onClickWithoutDrag={() => openAt(1)}
          />

          <span className="pointer-events-none absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 bg-ink/85 px-2.5 py-1 font-mono text-[10px] tracking-wide text-amber-bright backdrop-blur-sm">
            <Camera className="h-3 w-3" aria-hidden="true" />
            <span>{RETOUCH_PAIRS.length} pairs</span>
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <p className="font-mono text-[11px] text-amber-accent">{category}</p>
            <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
              {subtitle}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 text-xs">
            <button
              type="button"
              onClick={() => openAt(0)}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-ink transition-colors hover:text-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              <span>Compare all ({RETOUCH_PAIRS.length})</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5">
              {RETOUCH_PAIRS.map((pair, idx) => (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => openAt(idx)}
                  className="cursor-pointer border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[10px] text-slate-muted transition-colors hover:border-amber-accent hover:text-ink"
                >
                  {pair.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </article>

      {modalOpen &&
        createPortal(
          <PhotoRetouchModal
            initialIndex={initialIndex}
            onClose={() => setModalOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}

interface PhotoRetouchModalProps {
  initialIndex: number;
  onClose: () => void;
}

function PhotoRetouchModal({initialIndex, onClose}: PhotoRetouchModalProps) {
  useBackgroundScrollLock(true);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [sliderPos, setSliderPos] = useState(50);
  const [closing, setClosing] = useState(false);

  const handleClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 220);
  }, [closing, onClose]);

  const selectPair = useCallback((idx: number) => {
    setActiveIndex(idx);
    setSliderPos(50);
  }, []);

  const stepPair = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => (prev + delta + RETOUCH_PAIRS.length) % RETOUCH_PAIRS.length);
      setSliderPos(50);
    },
    [],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  const active = RETOUCH_PAIRS[activeIndex];
  const isPortrait = active.aspectRatio < 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo Retouching Before and After Comparison"
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[#0B0D12]/97 text-paper backdrop-blur-md ${
        closing ? 'gallery-backdrop-out' : 'gallery-backdrop-in'
      }`}
    >
      {/* Pinned Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0B0D12]/95 px-5 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-bright">
            Photo Retouching · Before / After
          </p>
          <h2 className="mt-0.5 truncate font-display text-base font-semibold tracking-tight text-paper sm:text-xl">
            {active.title}
          </h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <span className="whitespace-nowrap font-mono text-xs text-paper/75">
            {formatNum(activeIndex + 1)} / {formatNum(RETOUCH_PAIRS.length)}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close photo retouch gallery"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 text-paper/80 transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Independent Vertical Scroll Area */}
      <div className="gallery-scroll-area flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-6 sm:px-8 sm:py-8">
          {/* Interactive Stage */}
          <div className="relative flex w-full items-center justify-center">
            <button
              type="button"
              onClick={() => stepPair(-1)}
              aria-label="Previous comparison"
              className="absolute left-0 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:-translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mx-12 flex w-full justify-center sm:mx-16">
              <div
                className={`overflow-hidden border border-white/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.65)] ${
                  isPortrait
                    ? 'h-[66dvh] max-h-[680px] max-w-full w-auto'
                    : active.aspectRatio === 1
                      ? 'h-[64dvh] max-h-[620px] max-w-full w-auto'
                      : 'w-full max-w-3xl'
                }`}
                style={{aspectRatio: `${active.width} / ${active.height}`}}
              >
                <BeforeAfterSlider
                  key={active.id}
                  pair={active}
                  position={sliderPos}
                  onChange={setSliderPos}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => stepPair(1)}
              aria-label="Next comparison"
              className="absolute right-0 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Quick Split Presets & Hint */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSliderPos(100)}
              className={`cursor-pointer border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                sliderPos >= 98
                  ? 'border-amber-bright bg-amber-accent text-ink font-semibold'
                  : 'border-white/20 bg-white/5 text-paper/80 hover:border-amber-bright hover:text-amber-bright'
              }`}
            >
              Full Before
            </button>
            <button
              type="button"
              onClick={() => setSliderPos(50)}
              className={`cursor-pointer border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                sliderPos > 45 && sliderPos < 55
                  ? 'border-amber-bright bg-amber-accent text-ink font-semibold'
                  : 'border-white/20 bg-white/5 text-paper/80 hover:border-amber-bright hover:text-amber-bright'
              }`}
            >
              50 / 50
            </button>
            <button
              type="button"
              onClick={() => setSliderPos(0)}
              className={`cursor-pointer border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                sliderPos <= 2
                  ? 'border-amber-bright bg-amber-accent text-ink font-semibold'
                  : 'border-white/20 bg-white/5 text-paper/80 hover:border-amber-bright hover:text-amber-bright'
              }`}
            >
              Full After
            </button>
          </div>

          <p className="mt-3 max-w-lg text-center text-xs leading-relaxed text-paper/65">
            Drag the handle left to reveal <strong className="text-amber-bright">After</strong>, or
            right to reveal <strong className="text-paper">Before</strong>. {active.description}
          </p>

          {/* Pair Selector */}
          <div className="mt-8 w-full border-t border-white/10 pt-6">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-paper/55">
              All {RETOUCH_PAIRS.length} Before / After Comparisons
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {RETOUCH_PAIRS.map((pair, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => selectPair(idx)}
                    className={`flex cursor-pointer items-center gap-4 border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright ${
                      isSelected
                        ? 'border-amber-bright bg-amber-accent/15 text-paper'
                        : 'border-white/12 bg-[#131720] text-paper/75 hover:border-white/35 hover:text-paper'
                    }`}
                  >
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-black">
                      <img
                        src={pair.afterThumbSrc}
                        alt=""
                        style={{objectPosition: pair.cardObjectPosition ?? '50% 50%'}}
                        className="h-full w-full object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{clipPath: 'inset(0 50% 0 0)'}}
                      >
                        <img
                          src={pair.beforeThumbSrc}
                          alt=""
                          style={{objectPosition: pair.cardObjectPosition ?? '50% 50%'}}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute inset-y-0 left-1/2 w-px bg-white/90" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-amber-bright/85">
                        {formatNum(idx + 1)} · {pair.category}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium">{pair.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {createPortal} from 'react-dom';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  Maximize2,
  Play,
  X,
} from 'lucide-react';

export interface GalleryPhoto {
  id: string;
  title: string;
  series: string;
  thumbSrc: string;
  fullSrc: string;
  origSrc: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'scale-01',
    title: 'Golden Balance Scale — Front',
    series: '3D Study',
    thumbSrc: '/assets/renders/thumb/scale-01.webp',
    fullSrc: '/assets/renders/full/scale-01.webp',
    origSrc: '/assets/renders/full/scale-01.webp',
  },
  {
    id: 'scale-02',
    title: 'Golden Balance Scale — Three-Quarter',
    series: '3D Study',
    thumbSrc: '/assets/renders/thumb/scale-02.webp',
    fullSrc: '/assets/renders/full/scale-02.webp',
    origSrc: '/assets/renders/full/scale-02.webp',
  },
  {
    id: 'scale-03',
    title: 'Golden Balance Scale — Left Angle',
    series: '3D Study',
    thumbSrc: '/assets/renders/thumb/scale-03.webp',
    fullSrc: '/assets/renders/full/scale-03.webp',
    origSrc: '/assets/renders/full/scale-03.webp',
  },
  {
    id: 'scale-04',
    title: 'Golden Balance Scale — Right Angle',
    series: '3D Study',
    thumbSrc: '/assets/renders/thumb/scale-04.webp',
    fullSrc: '/assets/renders/full/scale-04.webp',
    origSrc: '/assets/renders/full/scale-04.webp',
  },
  {
    id: 'voxel-01',
    title: 'Voxel Character — Walking Pose',
    series: 'Character Render',
    thumbSrc: '/assets/renders/thumb/voxel-01.webp',
    fullSrc: '/assets/renders/full/voxel-01.webp',
    origSrc: '/assets/renders/full/voxel-01.webp',
  },
  {
    id: 'voxel-02',
    title: 'Voxel Character — Front Studio',
    series: 'Character Render',
    thumbSrc: '/assets/renders/thumb/voxel-02.webp',
    fullSrc: '/assets/renders/full/voxel-02.webp',
    origSrc: '/assets/renders/full/voxel-02.webp',
  },
  {
    id: 'farm-01',
    title: 'Farm Diorama — Overview',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-01.webp',
    fullSrc: '/assets/renders/full/farm-01.webp',
    origSrc: '/assets/renders/full/farm-01.webp',
  },
  {
    id: 'farm-02',
    title: 'Farm Diorama — Angled View',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-02.webp',
    fullSrc: '/assets/renders/full/farm-02.webp',
    origSrc: '/assets/renders/full/farm-02.webp',
  },
  {
    id: 'farm-03',
    title: 'Farm Diorama — Canal Side',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-03.webp',
    fullSrc: '/assets/renders/full/farm-03.webp',
    origSrc: '/assets/renders/full/farm-03.webp',
  },
  {
    id: 'farm-04',
    title: 'Farm Diorama — Top Down',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-04.webp',
    fullSrc: '/assets/renders/full/farm-04.webp',
    origSrc: '/assets/renders/full/farm-04.webp',
  },
  {
    id: 'farm-05',
    title: 'Farm Diorama — Barn & Livestock',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-05.webp',
    fullSrc: '/assets/renders/full/farm-05.webp',
    origSrc: '/assets/renders/full/farm-05.webp',
  },
  {
    id: 'farm-06',
    title: 'Farm Layout — White Studio',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-06.webp',
    fullSrc: '/assets/renders/full/farm-06.webp',
    origSrc: '/assets/renders/full/farm-06.webp',
  },
  {
    id: 'farm-07',
    title: 'Farm Layout — Slate View',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-07.webp',
    fullSrc: '/assets/renders/full/farm-07.webp',
    origSrc: '/assets/renders/full/farm-07.webp',
  },
  {
    id: 'farm-08',
    title: 'Farm Layout — Exploded Platform',
    series: 'Environment',
    thumbSrc: '/assets/renders/thumb/farm-08.webp',
    fullSrc: '/assets/renders/full/farm-08.webp',
    origSrc: '/assets/renders/full/farm-08.webp',
  },
  {
    id: 'squad-01',
    title: 'Camera-Head Squad — Low Angle',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-01.webp',
    fullSrc: '/assets/renders/full/squad-01.webp',
    origSrc: '/assets/renders/full/squad-01.webp',
  },
  {
    id: 'squad-02',
    title: 'Camera-Head Squad — Street Block',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-02.webp',
    fullSrc: '/assets/renders/full/squad-02.webp',
    origSrc: '/assets/renders/full/squad-02.webp',
  },
  {
    id: 'squad-03',
    title: 'Camera-Head Squad — Front Pass',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-03.webp',
    fullSrc: '/assets/renders/full/squad-03.webp',
    origSrc: '/assets/renders/full/squad-03.webp',
  },
  {
    id: 'squad-04',
    title: 'Camera-Head Squad — Tilted Shot',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-04.webp',
    fullSrc: '/assets/renders/full/squad-04.webp',
    origSrc: '/assets/renders/full/squad-04.webp',
  },
  {
    id: 'squad-05',
    title: 'Camera-Head Squad — Close-Up',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-05.webp',
    fullSrc: '/assets/renders/full/squad-05.webp',
    origSrc: '/assets/renders/full/squad-05.webp',
  },
  {
    id: 'squad-06',
    title: 'Camera-Head Squad — Rear View',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/squad-06.webp',
    fullSrc: '/assets/renders/full/squad-06.webp',
    origSrc: '/assets/renders/full/squad-06.webp',
  },
  {
    id: 'shed-01',
    title: 'Weathered Shed — Daylight Pass',
    series: 'Lighting Study',
    thumbSrc: '/assets/renders/thumb/shed-01.webp',
    fullSrc: '/assets/renders/full/shed-01.webp',
    origSrc: '/assets/renders/full/shed-01.webp',
  },
  {
    id: 'shed-02',
    title: 'Weathered Shed — Warm Lighting',
    series: 'Lighting Study',
    thumbSrc: '/assets/renders/thumb/shed-02.webp',
    fullSrc: '/assets/renders/full/shed-02.webp',
    origSrc: '/assets/renders/full/shed-02.webp',
  },
  {
    id: 'scene-01',
    title: 'Street Scene — Spotlight Pass',
    series: 'Lighting Study',
    thumbSrc: '/assets/renders/thumb/scene-01.webp',
    fullSrc: '/assets/renders/full/scene-01.webp',
    origSrc: '/assets/renders/full/scene-01.webp',
  },
  {
    id: 'bench-01',
    title: 'Character Bench — Red Outfit',
    series: 'Character Render',
    thumbSrc: '/assets/renders/thumb/bench-01.webp',
    fullSrc: '/assets/renders/full/bench-01.webp',
    origSrc: '/assets/renders/full/bench-01.webp',
  },
  {
    id: 'bench-02',
    title: 'Character Bench — Pose Study',
    series: 'Character Render',
    thumbSrc: '/assets/renders/thumb/bench-02.webp',
    fullSrc: '/assets/renders/full/bench-02.webp',
    origSrc: '/assets/renders/full/bench-02.webp',
  },
  {
    id: 'bench-03',
    title: 'Market Stall — Wide Angle',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/bench-03.webp',
    fullSrc: '/assets/renders/full/bench-03.webp',
    origSrc: '/assets/renders/full/bench-03.webp',
  },
  {
    id: 'bench-04',
    title: 'Character Bench — Side Angle',
    series: 'Character Render',
    thumbSrc: '/assets/renders/thumb/bench-04.webp',
    fullSrc: '/assets/renders/full/bench-04.webp',
    origSrc: '/assets/renders/full/bench-04.webp',
  },
  {
    id: 'bench-05',
    title: 'Market Stall — Vendor Interaction',
    series: 'Scene Render',
    thumbSrc: '/assets/renders/thumb/bench-05.webp',
    fullSrc: '/assets/renders/full/bench-05.webp',
    origSrc: '/assets/renders/full/bench-05.webp',
  },
];

export interface GalleryFeaturedVideo {
  youtubeId: string;
  title: string;
  url: string;
}

function formatNumber(n: number): string {
  return String(n).padStart(2, '0');
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}

/**
 * Bulletproof background page scroll lock.
 * Locks both <html> and <body> with fixed positioning and scrollbar-width
 * compensation so wheel/touch/trackpad scrolling never moves or jumps the
 * main portfolio page while the gallery is open.
 */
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

const CIRCLE_SLIDE_CLASSES = [
  'circle-slide-iris',
  'circle-slide-sweep-bl',
  'circle-slide-spin',
  'circle-slide-sweep-tr',
  'circle-slide-medallion',
] as const;

interface RenderCarouselCardProps {
  title: string;
  category: string;
  subtitle: string;
  photos?: GalleryPhoto[];
  galleryEyebrow?: string;
  galleryHeading?: string;
  itemNoun?: string;
  animationMode?: 'slide' | 'circle';
  featuredVideo?: GalleryFeaturedVideo;
}

export function RenderCarouselCard({
  title,
  category,
  subtitle,
  photos = GALLERY_PHOTOS,
  galleryEyebrow = '3D Modelling Gallery',
  galleryHeading = 'Selected 3D Renders',
  itemNoun = 'Renders',
  animationMode = 'slide',
  featuredVideo,
}: RenderCarouselCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [previewIndex, setPreviewIndex] = useState(0);
  const [prevPreviewIndex, setPrevPreviewIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const isCircle = animationMode === 'circle';

  useEffect(() => {
    if (reducedMotion || hovered || galleryOpen) return;
    const timer = window.setInterval(() => {
      setPreviewIndex((prev) => {
        setPrevPreviewIndex(prev);
        return (prev + 1) % photos.length;
      });
    }, isCircle ? 2900 : 3400);
    return () => window.clearInterval(timer);
  }, [reducedMotion, hovered, galleryOpen, photos.length, isCircle]);

  const currentPhoto = photos[previewIndex];
  const prevPhoto = prevPreviewIndex !== null ? photos[prevPreviewIndex] : null;
  const previewAnimClass = reducedMotion
    ? ''
    : isCircle
      ? CIRCLE_SLIDE_CLASSES[previewIndex % CIRCLE_SLIDE_CLASSES.length]
      : 'viewer-slide-next';

  return (
    <>
      <button
        type="button"
        onClick={() => setGalleryOpen(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={`Open ${isCircle ? 'circle-animated ' : 'sliding '}gallery of ${photos.length} ${itemNoun.toLowerCase()}`}
        className="group flex h-full flex-col overflow-hidden border border-rule bg-paper text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
          {/* Keep previous frame underneath during circular wipes to prevent flashes */}
          {isCircle && prevPhoto && (
            <picture className="pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center opacity-90">
              <source srcSet={prevPhoto.thumbSrc} type="image/webp" />
              <img
                src={prevPhoto.origSrc}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
              />
            </picture>
          )}

          <div
            key={`${currentPhoto.id}-${previewIndex}`}
            className={`absolute inset-0 flex h-full w-full items-center justify-center ${previewAnimClass}`}
          >
            <picture className="flex h-full w-full items-center justify-center">
              <source srcSet={currentPhoto.thumbSrc} type="image/webp" />
              <img
                src={currentPhoto.origSrc}
                alt={currentPhoto.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </picture>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20"
          />

          {/* Subtle circular aperture frame rings on circle-animated gallery card */}
          {isCircle && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:border-amber-bright/70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-amber-bright/30 transition-transform duration-700 ease-out group-hover:rotate-45 group-hover:scale-105"
              />
            </>
          )}

          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 bg-ink/82 px-2.5 py-1 font-mono text-[10px] tracking-wide text-amber-bright backdrop-blur-sm">
            <Images className="h-3 w-3" aria-hidden="true" />
            <span>
              {formatNumber(previewIndex + 1)} / {formatNumber(photos.length)}
            </span>
          </span>

          <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[11px] text-paper/90">
            <span className="truncate font-medium drop-shadow">{currentPhoto.title}</span>
            <Maximize2
              className="h-3.5 w-3.5 shrink-0 text-amber-bright opacity-80 transition-transform duration-300 group-hover:scale-110 group-hover:opacity-100"
              aria-hidden="true"
            />
          </div>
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
          <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 text-xs font-medium text-ink/70 group-hover:text-amber-accent">
            <span>Open gallery</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
              <span>
                {photos.length} images{featuredVideo ? ' · 1 video' : ''}
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </button>

      {galleryOpen &&
        createPortal(
          <SlidingGalleryModal
            photos={photos}
            galleryEyebrow={galleryEyebrow}
            galleryHeading={galleryHeading}
            itemNoun={itemNoun}
            animationMode={animationMode}
            featuredVideo={featuredVideo}
            initialIndex={previewIndex}
            onClose={() => setGalleryOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}

interface SlidingGalleryModalProps {
  photos: GalleryPhoto[];
  galleryEyebrow: string;
  galleryHeading: string;
  itemNoun: string;
  animationMode: 'slide' | 'circle';
  featuredVideo?: GalleryFeaturedVideo;
  initialIndex: number;
  onClose: () => void;
}

function getVisibleCount(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

const SLIDE_GAP = 18;

function SlidingGalleryModal({
  photos,
  galleryEyebrow,
  galleryHeading,
  itemNoun,
  animationMode,
  featuredVideo,
  initialIndex,
  onClose,
}: SlidingGalleryModalProps) {
  const reducedMotion = usePrefersReducedMotion();
  useBackgroundScrollLock(true);
  const isCircle = animationMode === 'circle';

  const [visibleCount, setVisibleCount] = useState<number>(() =>
    getVisibleCount(window.innerWidth),
  );
  const maxStartIndex = Math.max(0, photos.length - visibleCount);

  const [carouselIndex, setCarouselIndex] = useState<number>(() =>
    Math.min(
      initialIndex,
      Math.max(0, photos.length - getVisibleCount(window.innerWidth)),
    ),
  );
  const [viewportWidth, setViewportWidth] = useState(0);

  // Expanded viewer state
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [viewerClosing, setViewerClosing] = useState(false);
  const [viewerDirection, setViewerDirection] = useState<'next' | 'prev' | 'open'>('open');
  const [fullImageLoaded, setFullImageLoaded] = useState(false);
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => new Set());
  const [videoActivated, setVideoActivated] = useState(false);
  const [galleryClosing, setGalleryClosing] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const savedGalleryScrollTopRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  const swipeStartXRef = useRef<number | null>(null);
  const swipeDeltaRef = useRef(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const didSwipeRef = useRef(false);
  const viewerSwipeStartXRef = useRef<number | null>(null);

  // Measure carousel track width responsively via ResizeObserver + window resize
  useEffect(() => {
    const updateLayout = () => {
      const nextVisible = getVisibleCount(window.innerWidth);
      setVisibleCount(nextVisible);
      const nextMax = Math.max(0, photos.length - nextVisible);
      setCarouselIndex((prev) => Math.min(prev, nextMax));
      const el = viewportRef.current;
      if (el) {
        setViewportWidth(el.clientWidth);
      }
    };

    updateLayout();

    const el = viewportRef.current;
    const ro = el && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          setViewportWidth(el.clientWidth);
        })
      : null;

    if (ro && el) {
      ro.observe(el);
    }

    window.addEventListener('resize', updateLayout);
    return () => {
      window.removeEventListener('resize', updateLayout);
      if (ro) ro.disconnect();
    };
  }, []);

  const markViewed = useCallback((index: number) => {
    const item = photos[index];
    if (!item) return;
    setViewedIds((prev) => {
      if (prev.has(item.id)) return prev;
      const next = new Set(prev);
      next.add(item.id);
      return next;
    });
  }, [photos]);

  const ensureSlideVisible = useCallback(
    (index: number) => {
      setCarouselIndex((prev) => {
        if (index < prev) return index;
        if (index >= prev + visibleCount) {
          return Math.min(
            Math.max(0, photos.length - visibleCount),
            index - visibleCount + 1,
          );
        }
        return prev;
      });
    },
    [visibleCount, photos.length],
  );

  const openExpanded = useCallback(
    (index: number) => {
      if (didSwipeRef.current) return;
      if (scrollAreaRef.current) {
        savedGalleryScrollTopRef.current = scrollAreaRef.current.scrollTop;
      }
      setViewerClosing(false);
      setViewerDirection('open');
      setFullImageLoaded(false);
      setExpandedIndex(index);
      markViewed(index);
    },
    [markViewed],
  );

  const closeExpandedToCarousel = useCallback(() => {
    if (expandedIndex === null || viewerClosing) return;
    ensureSlideVisible(expandedIndex);

    const finalize = () => {
      setExpandedIndex(null);
      setViewerClosing(false);
      window.requestAnimationFrame(() => {
        if (scrollAreaRef.current) {
          scrollAreaRef.current.scrollTop = savedGalleryScrollTopRef.current;
        }
      });
    };

    if (reducedMotion) {
      finalize();
      return;
    }

    setViewerClosing(true);
    window.setTimeout(finalize, 230);
  }, [expandedIndex, viewerClosing, ensureSlideVisible, reducedMotion]);

  const closeGalleryToMain = useCallback(() => {
    if (galleryClosing) return;
    if (reducedMotion) {
      onClose();
      return;
    }
    setGalleryClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 230);
  }, [galleryClosing, reducedMotion, onClose]);

  const slideCarousel = useCallback(
    (delta: number) => {
      setCarouselIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return 0;
        if (next > maxStartIndex) return maxStartIndex;
        return next;
      });
    },
    [maxStartIndex],
  );

  const stepExpanded = useCallback(
    (delta: number) => {
      setExpandedIndex((current) => {
        if (current === null) return null;
        const nextIndex = (current + delta + photos.length) % photos.length;
        setViewerDirection(delta > 0 ? 'next' : 'prev');
        setFullImageLoaded(false);
        markViewed(nextIndex);
        ensureSlideVisible(nextIndex);
        return nextIndex;
      });
    },
    [markViewed, ensureSlideVisible, photos.length],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (expandedIndex !== null) {
          closeExpandedToCarousel();
        } else {
          closeGalleryToMain();
        }
      } else if (event.key === 'ArrowRight') {
        if (expandedIndex !== null) {
          stepExpanded(1);
        } else {
          slideCarousel(1);
        }
      } else if (event.key === 'ArrowLeft') {
        if (expandedIndex !== null) {
          stepExpanded(-1);
        } else {
          slideCarousel(-1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expandedIndex, closeExpandedToCarousel, closeGalleryToMain, stepExpanded, slideCarousel]);

  // Carousel swipe / pointer drag handlers
  const onCarouselPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (expandedIndex !== null) return;
    swipeStartXRef.current = e.clientX;
    swipeDeltaRef.current = 0;
    didSwipeRef.current = false;
    setIsDragging(true);
  };

  const onCarouselPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || swipeStartXRef.current === null) return;
    const dx = e.clientX - swipeStartXRef.current;
    swipeDeltaRef.current = dx;
    if (Math.abs(dx) > 6) {
      didSwipeRef.current = true;
    }
    setDragOffsetPx(dx);
  };

  const onCarouselPointerUp = () => {
    if (!isDragging) return;
    const dx = swipeDeltaRef.current;
    setIsDragging(false);
    setDragOffsetPx(0);
    swipeStartXRef.current = null;
    swipeDeltaRef.current = 0;

    if (dx < -48) {
      slideCarousel(1);
    } else if (dx > 48) {
      slideCarousel(-1);
    }

    if (didSwipeRef.current) {
      window.setTimeout(() => {
        didSwipeRef.current = false;
      }, 80);
    }
  };

  // Expanded viewer horizontal swipe handlers
  const onViewerPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    viewerSwipeStartXRef.current = e.clientX;
  };

  const onViewerPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (viewerSwipeStartXRef.current === null) return;
    const dx = e.clientX - viewerSwipeStartXRef.current;
    viewerSwipeStartXRef.current = null;
    if (dx < -55) {
      stepExpanded(1);
    } else if (dx > 55) {
      stepExpanded(-1);
    }
  };

  const cardWidth =
    viewportWidth > 0
      ? (viewportWidth - SLIDE_GAP * (visibleCount - 1)) / visibleCount
      : 0;
  const stepPx = cardWidth + SLIDE_GAP;
  const translateX = -(carouselIndex * stepPx) + dragOffsetPx;

  const progressPct = maxStartIndex > 0 ? (carouselIndex / maxStartIndex) * 100 : 100;

  const rangeStart = formatNumber(carouselIndex + 1);
  const rangeEnd = formatNumber(
    Math.min(photos.length, carouselIndex + visibleCount),
  );
  const totalFormatted = formatNumber(photos.length);

  const hasViewedAny = viewedIds.size > 0;
  const activePhoto = expandedIndex !== null ? photos[expandedIndex] : null;

  const viewerAnimClass = reducedMotion
    ? ''
    : isCircle
      ? viewerClosing
        ? 'viewer-circle-close'
        : viewerDirection === 'next'
          ? 'viewer-circle-next'
          : viewerDirection === 'prev'
            ? 'viewer-circle-prev'
            : 'viewer-circle-open'
      : viewerClosing
        ? 'viewer-zoom-out'
        : viewerDirection === 'next'
          ? 'viewer-slide-next'
          : viewerDirection === 'prev'
            ? 'viewer-slide-prev'
            : 'viewer-zoom-in';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${galleryHeading} Sliding Photo Gallery`}
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[#0B0D12]/97 text-paper backdrop-blur-md ${
        reducedMotion
          ? ''
          : galleryClosing
            ? 'gallery-backdrop-out'
            : 'gallery-backdrop-in'
      }`}
    >
      {/* Pinned Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0B0D12]/95 px-5 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-bright">
            {galleryEyebrow}
          </p>
          <h2 className="mt-0.5 truncate font-display text-base font-semibold tracking-tight text-paper sm:text-xl">
            {galleryHeading}
          </h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <span className="font-mono text-xs text-paper/75 whitespace-nowrap">
            {visibleCount > 1 ? `${rangeStart}–${rangeEnd}` : rangeStart} / {totalFormatted}
          </span>
          <button
            type="button"
            onClick={closeGalleryToMain}
            aria-label="Close gallery and return to main page"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 text-paper/80 transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Dedicated Independent Vertical Scroll Area */}
      <div
        ref={scrollAreaRef}
        tabIndex={0}
        aria-label="Scrollable gallery content"
        className="gallery-scroll-area flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain focus:outline-none"
      >
        <div className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-8 sm:py-8 lg:px-12">
          {/* 1. Horizontal Sliding Carousel */}
          <section aria-label="Featured horizontal sliding carousel">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-paper/60">
                Slide Carousel · Swipe or use arrows
              </p>
              <span className="font-mono text-[11px] text-paper/55 whitespace-nowrap">
                {viewedIds.size} of {photos.length} viewed
              </span>
            </div>

            <div
              ref={viewportRef}
              onPointerDown={onCarouselPointerDown}
              onPointerMove={onCarouselPointerMove}
              onPointerUp={onCarouselPointerUp}
              onPointerCancel={onCarouselPointerUp}
              onPointerLeave={onCarouselPointerUp}
              className="touch-pan-y overflow-hidden select-none"
            >
              <div
                className="flex items-stretch"
                style={{
                  gap: `${SLIDE_GAP}px`,
                  transform: `translate3d(${translateX}px, 0, 0)`,
                  transition:
                    isDragging || reducedMotion
                      ? 'none'
                      : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {photos.map((photo, index) => {
                  const isViewed = viewedIds.has(photo.id);
                  const isNearViewport =
                    index >= carouselIndex - 1 &&
                    index <= carouselIndex + visibleCount + 1;

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => openExpanded(index)}
                      aria-label={`View ${photo.title} (${formatNumber(index + 1)} of ${totalFormatted})`}
                      style={
                        cardWidth > 0
                          ? {width: `${cardWidth}px`, flex: `0 0 ${cardWidth}px`}
                          : {flex: `0 0 ${100 / visibleCount}%`}
                      }
                      className={`group/card flex cursor-pointer flex-col overflow-hidden border bg-[#131720] text-left transition-all duration-300 hover:border-amber-bright/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright ${
                        isViewed ? 'border-amber-accent/65' : 'border-white/12'
                      }`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                        <picture className="flex h-full w-full items-center justify-center">
                          <source srcSet={photo.thumbSrc} type="image/webp" />
                          <img
                            src={photo.origSrc}
                            alt={photo.title}
                            draggable={false}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
                          />
                        </picture>

                        <span className="absolute left-3 top-3 bg-ink/82 px-2 py-0.5 font-mono text-[10px] tracking-wide text-paper/90 backdrop-blur-sm">
                          {formatNumber(index + 1)}
                        </span>

                        {isViewed && (
                          <span
                            aria-hidden="true"
                            className="absolute right-3 top-3 inline-flex items-center gap-1 bg-amber-accent px-2 py-0.5 font-mono text-[10px] font-medium text-ink"
                          >
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                            <span>Viewed</span>
                          </span>
                        )}

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover/card:bg-black/25"
                        >
                          <span
                            className={`flex h-10 w-10 items-center justify-center bg-ink/85 text-amber-bright opacity-0 backdrop-blur-sm transition-all duration-300 group-hover/card:opacity-100 ${
                              isCircle ? 'rounded-full border border-amber-bright/60 group-hover/card:scale-110' : ''
                            }`}
                          >
                            <Maximize2 className="h-4 w-4" />
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3.5">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-amber-bright/85">
                            {photo.series}
                          </p>
                          <h3 className="mt-0.5 truncate font-display text-sm font-medium text-paper">
                            {photo.title}
                          </h3>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-paper/35 transition-all duration-200 group-hover/card:translate-x-0.5 group-hover/card:text-amber-bright"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Carousel Controls & Progress Indicator */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => slideCarousel(-1)}
                  disabled={carouselIndex === 0}
                  aria-label="Previous slide"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-paper transition-all duration-200 hover:-translate-x-0.5 hover:border-amber-bright hover:text-amber-bright disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-x-0 disabled:hover:border-white/20 disabled:hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => slideCarousel(1)}
                  disabled={carouselIndex >= maxStartIndex}
                  aria-label="Next slide"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-paper transition-all duration-200 hover:translate-x-0.5 hover:border-amber-bright hover:text-amber-bright disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-x-0 disabled:hover:border-white/20 disabled:hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative h-px flex-1 max-w-md bg-white/15" aria-hidden="true">
                <div
                  className="absolute inset-y-0 bg-amber-bright transition-all duration-300 ease-out"
                  style={{
                    width: `${Math.max(12, (visibleCount / photos.length) * 100)}%`,
                    left: `${progressPct * (1 - visibleCount / photos.length)}%`,
                  }}
                />
              </div>

              <span className="font-mono text-[11px] text-paper/60 whitespace-nowrap">
                {visibleCount > 1 ? `${rangeStart}–${rangeEnd}` : rangeStart} / {totalFormatted}
              </span>
            </div>
          </section>

          {featuredVideo && (
            <section
              aria-label={featuredVideo.title}
              className="mt-10 border-t border-white/10 pt-8 sm:mt-12"
            >
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-bright">
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Featured 3D Video</span>
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-paper sm:text-lg">
                    {featuredVideo.title}
                  </h3>
                </div>
                <a
                  href={featuredVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-amber-accent/60 bg-amber-accent/15 px-3 py-1.5 text-xs font-semibold text-amber-bright transition-colors hover:bg-amber-accent hover:text-ink"
                >
                  <span>Watch on YouTube</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="w-full max-w-3xl overflow-hidden border border-white/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                <div className="relative aspect-[16/9] w-full">
                  {videoActivated ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${featuredVideo.youtubeId}?autoplay=1&rel=0`}
                      title={featuredVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setVideoActivated(true)}
                      aria-label={`Play ${featuredVideo.title}`}
                      className="group/vid relative block h-full w-full cursor-pointer bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-bright"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${featuredVideo.youtubeId}/hqdefault.jpg`}
                        alt={featuredVideo.title}
                        width={480}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover opacity-90 transition-transform duration-500 ease-out group-hover/vid:scale-[1.03]"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover/vid:bg-black/20">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-accent text-ink shadow-lg transition-transform duration-300 group-hover/vid:scale-110">
                          <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 2. Scrollable All-Renders Grid (independent vertical browsing inside the gallery) */}
          <section
            aria-label="Complete collection grid"
            className="mt-10 border-t border-white/10 pt-8 sm:mt-12"
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-paper sm:text-lg">
                  All {photos.length} {itemNoun}
                </h3>
                <p className="mt-1 text-xs text-paper/60">
                  Scroll inside this gallery to browse the full collection without moving the page behind it.
                </p>
              </div>
              <span className="font-mono text-[11px] text-amber-bright/85">
                {isCircle ? 'Circle reveal · Aspect preserved' : 'Aspect ratio preserved'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {photos.map((photo, index) => {
                const isViewed = viewedIds.has(photo.id);
                const isInCarousel =
                  index >= carouselIndex && index < carouselIndex + visibleCount;

                return (
                  <button
                    key={`grid-${photo.id}`}
                    type="button"
                    onClick={() => openExpanded(index)}
                    aria-label={`Open ${photo.title} (${formatNumber(index + 1)} of ${totalFormatted})`}
                    className={`group/tile flex cursor-pointer flex-col overflow-hidden border bg-[#11151E] text-left transition-all duration-200 hover:border-amber-bright/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright ${
                      isInCarousel
                        ? 'border-amber-bright/50'
                        : isViewed
                          ? 'border-amber-accent/45'
                          : 'border-white/10'
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                      <picture className="flex h-full w-full items-center justify-center">
                        <source srcSet={photo.thumbSrc} type="image/webp" />
                        <img
                          src={photo.origSrc}
                          alt={photo.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover/tile:scale-[1.03]"
                        />
                      </picture>
                      <span className="absolute left-2 top-2 bg-ink/82 px-1.5 py-0.5 font-mono text-[9px] text-paper/90">
                        {formatNumber(index + 1)}
                      </span>
                      {isViewed && (
                        <span
                          aria-hidden="true"
                          className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center bg-amber-accent text-ink"
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="truncate text-xs font-medium text-paper/90">
                        {photo.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-paper/50">
                        {photo.series}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Pinned Bottom Bar — "I've Viewed Everything" appears ONLY after opening at least one photo */}
      <footer className="flex min-h-[64px] shrink-0 items-center justify-between gap-4 border-t border-white/10 bg-[#0B0D12]/95 px-5 py-3 sm:px-8 lg:px-12">
        <p className="text-xs text-paper/55">
          {hasViewedAny
            ? 'Continue browsing above or finish and return to the portfolio.'
            : 'Click any render to open the high-resolution expanded viewer.'}
        </p>

        {hasViewedAny && (
          <button
            type="button"
            onClick={closeGalleryToMain}
            className="gallery-cta-rise inline-flex cursor-pointer items-center gap-2 bg-amber-accent px-5 py-2.5 text-xs font-semibold tracking-wide text-ink whitespace-nowrap transition-colors hover:bg-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright sm:text-sm"
          >
            <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>I&apos;ve Viewed Everything</span>
          </button>
        )}
      </footer>

      {/* EXPANDED HIGH-QUALITY IMAGE VIEWER (self-contained, strictly bounded to viewport) */}
      {activePhoto && expandedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded view: ${activePhoto.title}`}
          className={`fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[#07090D]/96 backdrop-blur-lg ${
            reducedMotion
              ? ''
              : viewerClosing
                ? 'gallery-backdrop-out'
                : 'gallery-backdrop-in'
          }`}
        >
          {/* Pinned Viewer Top Bar with accessible upper-right Cross (×) button */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-7 sm:py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-mono text-xs text-amber-bright whitespace-nowrap">
                {formatNumber(expandedIndex + 1)} / {totalFormatted}
              </span>
              <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
              <p className="truncate text-xs font-medium text-paper sm:text-sm">
                {activePhoto.title}
              </p>
            </div>
            <button
              type="button"
              onClick={closeExpandedToCarousel}
              aria-label="Close expanded image and return to carousel"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/25 bg-ink/85 text-paper transition-all duration-200 hover:scale-105 hover:border-amber-bright hover:bg-amber-accent hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Centered Responsive Display Area (scrolls vertically ONLY if viewport genuinely requires it) */}
          <div className="relative flex flex-1 min-h-0 w-full">
            {/* Left / Right Navigation Arrows pinned outside the scroll region */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepExpanded(-1);
              }}
              aria-label="Previous photograph"
              className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:-translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright sm:left-6 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepExpanded(1);
              }}
              aria-label="Next photograph"
              className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright sm:right-6 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              onClick={closeExpandedToCarousel}
              onPointerDown={onViewerPointerDown}
              onPointerUp={onViewerPointerUp}
              className="gallery-scroll-area flex flex-1 min-h-0 w-full flex-col items-center justify-center overflow-y-auto overflow-x-hidden overscroll-contain p-4 sm:p-8"
            >
              <div
                key={activePhoto.id}
                onClick={(e) => e.stopPropagation()}
                className={`relative mx-auto flex max-h-full max-w-full min-h-0 flex-col items-center justify-center px-10 sm:px-14 ${viewerAnimClass}`}
              >
                {!fullImageLoaded && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-widest text-paper/50">
                      Loading high-res...
                    </span>
                  </div>
                )}
                <picture className="flex max-h-[calc(100dvh-10.5rem)] max-w-full items-center justify-center">
                  <source srcSet={activePhoto.fullSrc} type="image/webp" />
                  <img
                    src={activePhoto.origSrc}
                    alt={activePhoto.title}
                    onLoad={() => setFullImageLoaded(true)}
                    className={`max-h-[calc(100dvh-10.5rem)] max-w-[min(86vw,1280px)] border border-white/12 bg-black object-contain shadow-[0_28px_80px_rgba(0,0,0,0.75)] transition-opacity duration-300 ${
                      fullImageLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </picture>
                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-wider text-paper/55">
                  {activePhoto.series}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

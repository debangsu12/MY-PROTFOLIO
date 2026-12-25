import {useCallback, useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Play,
  PlaySquare,
  X,
} from 'lucide-react';

export interface VideoEntry {
  id: string;
  title: string;
  platform: 'YouTube' | 'YouTube Short' | 'Instagram Reel';
  url: string;
  youtubeId?: string;
  instagramCode?: string;
}

export const VIDEO_COLLECTION: VideoEntry[] = [
  {
    id: 'yt-featured',
    title: 'Featured Video Edit',
    platform: 'YouTube',
    url: 'https://youtu.be/805-kFfgz_c',
    youtubeId: '805-kFfgz_c',
  },
  {
    id: 'yt-live-01',
    title: 'YouTube Live Stream',
    platform: 'YouTube',
    url: 'https://www.youtube.com/live/sL0A6Aw29SY',
    youtubeId: 'sL0A6Aw29SY',
  },
  {
    id: 'yt-short-01',
    title: 'YouTube Short 01',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/2sTok2FrEhs',
    youtubeId: '2sTok2FrEhs',
  },
  {
    id: 'yt-short-02',
    title: 'YouTube Short 02',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/A0AVxDmugxg',
    youtubeId: 'A0AVxDmugxg',
  },
  {
    id: 'yt-short-03',
    title: 'YouTube Short 03',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/gB_whR9OQOk',
    youtubeId: 'gB_whR9OQOk',
  },
  {
    id: 'yt-short-04',
    title: 'YouTube Short 04',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/dJaDupwQ5zY',
    youtubeId: 'dJaDupwQ5zY',
  },
  {
    id: 'yt-short-05',
    title: 'YouTube Short 05',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/dBxxlHAYkbg',
    youtubeId: 'dBxxlHAYkbg',
  },
  {
    id: 'yt-short-06',
    title: 'YouTube Short 06',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/fkfdPkoubtw',
    youtubeId: 'fkfdPkoubtw',
  },
  {
    id: 'yt-short-07',
    title: 'YouTube Short 07',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/S8jA8Dlb9tU',
    youtubeId: 'S8jA8Dlb9tU',
  },
  {
    id: 'yt-short-08',
    title: 'YouTube Short 08',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/fehXqfYKkIo',
    youtubeId: 'fehXqfYKkIo',
  },
  {
    id: 'yt-short-09',
    title: 'YouTube Short 09',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/L89cCh3tACQ',
    youtubeId: 'L89cCh3tACQ',
  },
  {
    id: 'yt-short-10',
    title: 'YouTube Short 10',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/akGls07iuaA',
    youtubeId: 'akGls07iuaA',
  },
  {
    id: 'yt-short-11',
    title: 'YouTube Short 11',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/52r6ySMKP2o',
    youtubeId: '52r6ySMKP2o',
  },
  {
    id: 'yt-short-12',
    title: 'YouTube Short 12',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/qc2lQaVaJW0',
    youtubeId: 'qc2lQaVaJW0',
  },
  {
    id: 'yt-short-13',
    title: 'YouTube Short 13',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/80SSry14sE0',
    youtubeId: '80SSry14sE0',
  },
  {
    id: 'yt-short-14',
    title: 'YouTube Short 14',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/gyB6Gb4GmFw',
    youtubeId: 'gyB6Gb4GmFw',
  },
  {
    id: 'ig-reel-01',
    title: 'Instagram Reel 01',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVs3OL_k4y7/',
    instagramCode: 'DVs3OL_k4y7',
  },
  {
    id: 'ig-reel-02',
    title: 'Instagram Reel 02',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVs2K9BDNCy/',
    instagramCode: 'DVs2K9BDNCy',
  },
  {
    id: 'ig-reel-03',
    title: 'Instagram Reel 03',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVuyx6ajA0A/',
    instagramCode: 'DVuyx6ajA0A',
  },
  {
    id: 'ig-reel-04',
    title: 'Instagram Reel 04',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVxXBGSjDW0/',
    instagramCode: 'DVxXBGSjDW0',
  },
  {
    id: 'ig-reel-05',
    title: 'Instagram Reel 05',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXEJxQHzifi/',
    instagramCode: 'DXEJxQHzifi',
  },
  {
    id: 'ig-reel-06',
    title: 'Instagram Reel 06',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXICUcrtQ_f/',
    instagramCode: 'DXICUcrtQ_f',
  },
  {
    id: 'ig-reel-07',
    title: 'Instagram Reel 07',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXa6PVCzTeC/',
    instagramCode: 'DXa6PVCzTeC',
  },
  {
    id: 'ig-reel-08',
    title: 'Instagram Reel 08',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXdfmTtNCpP/',
    instagramCode: 'DXdfmTtNCpP',
  },
];

export const YOUTUBE_STRATEGY_VIDEOS: VideoEntry[] = [
  {
    id: 'yt-strat-01',
    title: 'YouTube Strategy 01',
    platform: 'YouTube',
    url: 'https://youtu.be/XJzsr8Rsn-A',
    youtubeId: 'XJzsr8Rsn-A',
  },
  {
    id: 'yt-strat-02',
    title: 'YouTube Strategy 02',
    platform: 'YouTube',
    url: 'https://youtu.be/nlobtD8TGRk',
    youtubeId: 'nlobtD8TGRk',
  },
  {
    id: 'yt-strat-03',
    title: 'YouTube Strategy 03',
    platform: 'YouTube',
    url: 'https://youtu.be/BKy28bOZMcI',
    youtubeId: 'BKy28bOZMcI',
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

function VideoSlotFallback() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
      <rect width="320" height="200" fill="#141820" />
      <line x1="24" y1="68" x2="296" y2="68" stroke="rgba(255,255,255,0.08)" />
      <line x1="24" y1="100" x2="296" y2="100" stroke="rgba(255,255,255,0.08)" />
      <line x1="24" y1="132" x2="296" y2="132" stroke="rgba(255,255,255,0.08)" />
      <rect x="38" y="56" width="110" height="24" fill="rgba(229,162,67,0.22)" stroke="#E5A243" strokeWidth="1" />
      <rect x="158" y="56" width="84" height="24" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.2)" />
      <rect x="86" y="88" width="174" height="24" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" />
      <rect x="38" y="120" width="92" height="24" fill="rgba(229,162,67,0.14)" stroke="rgba(229,162,67,0.6)" />
      <line x1="176" y1="30" x2="176" y2="172" stroke="#E5A243" strokeWidth="1.2" strokeDasharray="3 4" />
      <polygon points="171,30 181,30 176,38" fill="#E5A243" />
    </svg>
  );
}

interface VideoCollectionCardProps {
  title: string;
  category: string;
  subtitle: string;
  videos?: VideoEntry[];
  collectionEyebrow?: string;
}

export function VideoCollectionCard({
  title,
  category,
  subtitle,
  videos = VIDEO_COLLECTION,
  collectionEyebrow = 'Video Editing Collection',
}: VideoCollectionCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialVideoIndex, setInitialVideoIndex] = useState(0);

  const featured = videos[0];
  const youtubeCount = videos.filter((v) => v.platform === 'YouTube').length;
  const shortsCount = videos.filter((v) => v.platform === 'YouTube Short').length;
  const reelsCount = videos.filter((v) => v.platform === 'Instagram Reel').length;
  const firstShortIndex = videos.findIndex((v) => v.platform === 'YouTube Short');
  const firstReelIndex = videos.findIndex((v) => v.platform === 'Instagram Reel');
  const summaryParts = [
    youtubeCount > 0 ? `${youtubeCount} YouTube` : null,
    shortsCount > 0 ? `${shortsCount} Shorts` : null,
    reelsCount > 0 ? `${reelsCount} Reels` : null,
  ].filter(Boolean);

  const openAt = (index: number) => {
    setInitialVideoIndex(index);
    setModalOpen(true);
  };

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden border border-rule bg-paper transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-accent">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
          <button
            type="button"
            onClick={() => openAt(0)}
            aria-label={`Open ${title} collection (${videos.length} videos)`}
            className="group/play relative block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-bright"
          >
            {thumbFailed || !featured.youtubeId ? (
              <div className="h-full w-full transition-transform duration-500 ease-out group-hover/play:scale-[1.04]">
                <VideoSlotFallback />
              </div>
            ) : (
              <img
                src={`https://img.youtube.com/vi/${featured.youtubeId}/hqdefault.jpg`}
                alt={featured.title}
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth <= 120 && img.naturalHeight <= 90) {
                    setThumbFailed(true);
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/play:scale-[1.04]"
              />
            )}

            <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors duration-300 group-hover/play:bg-black/20">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-accent text-ink shadow-lg transition-transform duration-300 group-hover/play:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
              </span>
            </div>

            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 bg-ink/85 px-2.5 py-1 font-mono text-[10px] tracking-wide text-amber-bright backdrop-blur-sm">
              <Film className="h-3 w-3" aria-hidden="true" />
              <span>{videos.length} videos</span>
            </span>

            <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[11px] text-paper/90">
              <span className="truncate font-medium drop-shadow">
                {summaryParts.join(' · ')}
              </span>
            </div>
          </button>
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
              <span>Watch all ({videos.length})</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5">
              {firstShortIndex >= 0 && (
                <button
                  type="button"
                  onClick={() => openAt(firstShortIndex)}
                  className="cursor-pointer border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[10px] text-slate-muted transition-colors hover:border-amber-accent hover:text-ink"
                >
                  {shortsCount} Shorts
                </button>
              )}
              {firstReelIndex >= 0 && (
                <button
                  type="button"
                  onClick={() => openAt(firstReelIndex)}
                  className="cursor-pointer border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[10px] text-slate-muted transition-colors hover:border-amber-accent hover:text-ink"
                >
                  {reelsCount} Reels
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      {modalOpen &&
        createPortal(
          <VideoCollectionModal
            videos={videos}
            collectionEyebrow={collectionEyebrow}
            initialIndex={initialVideoIndex}
            onClose={() => setModalOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}

interface VideoCollectionModalProps {
  videos: VideoEntry[];
  collectionEyebrow: string;
  initialIndex: number;
  onClose: () => void;
}

function VideoCollectionModal({
  videos,
  collectionEyebrow,
  initialIndex,
  onClose,
}: VideoCollectionModalProps) {
  useBackgroundScrollLock(true);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [closing, setClosing] = useState(false);

  const handleClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 220);
  }, [closing, onClose]);

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => (prev + delta + videos.length) % videos.length);
    },
    [videos.length],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
      else if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose, step]);

  const active = videos[activeIndex];
  const isShort = active.platform === 'YouTube Short';
  const isReel = active.platform === 'Instagram Reel';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={collectionEyebrow}
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[#0B0D12]/97 text-paper backdrop-blur-md ${
        closing ? 'gallery-backdrop-out' : 'gallery-backdrop-in'
      }`}
    >
      {/* Pinned Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0B0D12]/95 px-5 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-bright">
            {collectionEyebrow}
          </p>
          <h2 className="mt-0.5 truncate font-display text-base font-semibold tracking-tight text-paper sm:text-xl">
            {active.title}
          </h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <span className="font-mono text-xs text-paper/75 whitespace-nowrap">
            {formatNum(activeIndex + 1)} / {formatNum(videos.length)}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close video collection"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 text-paper/80 transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Independent Vertical Scroll Area */}
      <div className="gallery-scroll-area flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-6 sm:px-8 sm:py-8">
          {/* Active Video Stage */}
          <div className="relative flex w-full items-center justify-center">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous video"
              className="absolute left-0 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:-translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mx-12 flex w-full justify-center sm:mx-16">
              {active.youtubeId ? (
                <div
                  className={`w-full overflow-hidden border border-white/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.65)] ${
                    isShort ? 'max-w-[360px]' : 'max-w-3xl'
                  }`}
                >
                  <div
                    className={`relative w-full ${
                      isShort ? 'aspect-[9/16] max-h-[70dvh]' : 'aspect-[16/9]'
                    }`}
                  >
                    <iframe
                      key={active.id}
                      src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?rel=0`}
                      title={active.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              ) : active.instagramCode ? (
                <div className="w-full max-w-[380px] overflow-hidden border border-white/15 bg-white shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
                  <div className="relative aspect-[9/14] w-full min-h-[480px] max-h-[70dvh]">
                    <iframe
                      key={active.id}
                      src={`https://www.instagram.com/reel/${active.instagramCode}/embed/`}
                      title={active.title}
                      allow="encrypted-media"
                      allowFullScreen
                      className="h-full w-full border-0 bg-white"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next video"
              className="absolute right-0 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-ink/85 text-paper backdrop-blur-sm transition-all duration-200 hover:translate-x-0.5 hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Active Video Meta & Direct Platform Link */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-center">
            <span className="font-mono text-[11px] uppercase tracking-wider text-amber-bright">
              {active.platform}
            </span>
            <span className="h-3 w-px bg-white/20" aria-hidden="true" />
            <a
              href={active.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-amber-accent/60 bg-amber-accent/15 px-3.5 py-1.5 text-xs font-semibold text-amber-bright transition-colors hover:bg-amber-accent hover:text-ink"
            >
              <span>{isReel ? 'Open on Instagram' : 'Watch on YouTube'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {isReel && (
            <p className="mt-2.5 max-w-md text-center text-[11px] text-paper/50">
              If an embedded Reel asks you to sign in or fails to load in your browser, use &ldquo;Open on Instagram&rdquo; above.
            </p>
          )}

          {/* Collection Selector Grid */}
          <div className="mt-8 w-full border-t border-white/10 pt-6">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-paper/55">
              All {videos.length} Videos
            </p>
            <div
              className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
                videos.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {videos.map((entry, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex cursor-pointer items-center gap-3 border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright ${
                      isSelected
                        ? 'border-amber-bright bg-amber-accent/15 text-paper'
                        : 'border-white/12 bg-[#131720] text-paper/75 hover:border-white/35 hover:text-paper'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                        isSelected
                          ? 'bg-amber-accent text-ink'
                          : 'bg-white/8 text-amber-bright'
                      }`}
                    >
                      {entry.platform === 'YouTube' ? (
                        <Film className="h-4 w-4" aria-hidden="true" />
                      ) : entry.platform === 'YouTube Short' ? (
                        <PlaySquare className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Clapperboard className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-amber-bright/85">
                        {formatNum(idx + 1)} ·{' '}
                        {entry.platform === 'YouTube'
                          ? 'YouTube'
                          : entry.platform === 'YouTube Short'
                            ? 'Short'
                            : 'Reel'}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium">{entry.title}</p>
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

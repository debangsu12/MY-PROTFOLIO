import {useEffect, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  ArrowUpRight,
  Box,
  Camera,
  Film,
  Layers,
  Play,
  PlaySquare,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {DESIGN_GALLERY_PHOTOS} from '../data/designGalleryPhotos';
import type {StoryMedia} from '../data/portfolioContent';
import {PhotoRetouchCard} from './PhotoRetouchGallery';
import {RenderCarouselCard} from './RenderCarouselGallery';
import {Reveal} from './Reveal';
import {
  VideoCollectionCard,
  YOUTUBE_STRATEGY_VIDEOS,
} from './VideoCollectionGallery';

export type WorkCategory =
  | 'All'
  | 'Video Editing'
  | 'Graphic Design'
  | 'Photo Retouching'
  | '3D Modelling'
  | 'YouTube Strategy';

interface WorkItem {
  id: string;
  title: string;
  category: Exclude<WorkCategory, 'All'>;
  subtitle: string;
  imageDataUrl?: string;
  externalUrl?: string;
  youtubeId?: string;
  isCarouselGallery?: boolean;
  isDesignGallery?: boolean;
  isRetouchGallery?: boolean;
  isVideoCollection?: boolean;
  isYoutubeStrategy?: boolean;
  isCustom?: boolean;
  isSlotTemplate?: boolean;
}

const CATEGORIES: WorkCategory[] = [
  'All',
  'Video Editing',
  'Graphic Design',
  'Photo Retouching',
  '3D Modelling',
  'YouTube Strategy',
];

const STORAGE_KEY = 'debangsu_portfolio_works_v1';

const DEFAULT_SLOTS: WorkItem[] = [
  {
    id: 'slot-video',
    title: 'Video Edits & Reels',
    category: 'Video Editing',
    subtitle: '2 YouTube videos, 14 Shorts, and 8 Instagram Reels in one player',
    isVideoCollection: true,
  },
  {
    id: 'slot-design',
    title: 'Branding & Design Gallery',
    category: 'Graphic Design',
    subtitle: 'Thumbnails and designs with circular reveal animations',
    isDesignGallery: true,
  },
  {
    id: 'slot-photo',
    title: 'Before / After Photo Retouch',
    category: 'Photo Retouching',
    subtitle: 'Interactive slider comparing original photos with final retouched grades',
    isRetouchGallery: true,
  },
  {
    id: 'slot-3d',
    title: '3D Renders Gallery',
    category: '3D Modelling',
    subtitle: '28 renders in a sliding carousel plus a featured 3D video showcase',
    isCarouselGallery: true,
  },
  {
    id: 'slot-youtube',
    title: 'YouTube Strategy & Videos',
    category: 'YouTube Strategy',
    subtitle: '3 YouTube videos playable inside one collection viewer',
    isYoutubeStrategy: true,
  },
];

function CategoryGlyph({category}: {category: Exclude<WorkCategory, 'All'>}) {
  switch (category) {
    case 'Video Editing':
      return <Film className="h-5 w-5 text-amber-bright" aria-hidden="true" />;
    case 'Graphic Design':
      return <Layers className="h-5 w-5 text-amber-bright" aria-hidden="true" />;
    case 'Photo Retouching':
      return <Camera className="h-5 w-5 text-amber-bright" aria-hidden="true" />;
    case '3D Modelling':
      return <Box className="h-5 w-5 text-amber-bright" aria-hidden="true" />;
    case 'YouTube Strategy':
      return <PlaySquare className="h-5 w-5 text-amber-bright" aria-hidden="true" />;
  }
}

function SlotPattern({category}: {category: Exclude<WorkCategory, 'All'>}) {
  if (category === 'Video Editing') {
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
  if (category === 'Graphic Design') {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="200" fill="#141820" />
        <rect x="64" y="34" width="192" height="132" fill="none" stroke="rgba(255,255,255,0.16)" />
        <line x1="64" y1="34" x2="256" y2="166" stroke="rgba(255,255,255,0.09)" />
        <line x1="256" y1="34" x2="64" y2="166" stroke="rgba(255,255,255,0.09)" />
        <circle cx="160" cy="100" r="44" fill="none" stroke="#E5A243" strokeWidth="1.25" />
        <rect x="132" y="72" width="56" height="56" fill="rgba(229,162,67,0.1)" stroke="rgba(229,162,67,0.6)" />
      </svg>
    );
  }
  if (category === 'Photo Retouching') {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="200" fill="#141820" />
        <line x1="160" y1="24" x2="160" y2="176" stroke="#E5A243" strokeWidth="1.2" />
        <circle cx="160" cy="100" r="56" fill="none" stroke="rgba(255,255,255,0.18)" />
        <path d="M 160 44 A 56 56 0 0 1 160 156 Z" fill="rgba(229,162,67,0.12)" />
        <circle cx="160" cy="100" r="22" fill="none" stroke="rgba(255,255,255,0.3)" strokeDasharray="3 4" />
        <circle cx="160" cy="100" r="4" fill="#E5A243" />
      </svg>
    );
  }
  if (category === '3D Modelling') {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="200" fill="#141820" />
        <polygon points="160,34 222,70 222,130 160,166 98,130 98,70" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        <polygon points="160,34 222,70 160,104 98,70" fill="rgba(229,162,67,0.14)" stroke="#E5A243" strokeWidth="1.2" />
        <line x1="160" y1="104" x2="160" y2="166" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
        <line x1="98" y1="130" x2="160" y2="104" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
        <line x1="222" y1="130" x2="160" y2="104" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
      <rect width="320" height="200" fill="#141820" />
      <rect x="74" y="46" width="172" height="108" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <polygon points="146,78 146,122 184,100" fill="rgba(229,162,67,0.24)" stroke="#E5A243" strokeWidth="1.2" />
      <line x1="74" y1="142" x2="246" y2="142" stroke="rgba(255,255,255,0.12)" />
      <line x1="74" y1="142" x2="152" y2="142" stroke="#E5A243" strokeWidth="2" />
    </svg>
  );
}

interface SelectedWorksProps {
  onInspectMedia: (media: StoryMedia) => void;
}

export function SelectedWorks({onInspectMedia}: SelectedWorksProps) {
  const [filter, setFilter] = useState<WorkCategory>('All');
  const [customWorks, setCustomWorks] = useState<WorkItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  // Form state for adding a local file or link
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<WorkCategory, 'All'>>('Video Editing');
  const [subtitle, setSubtitle] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkItem[];
        if (Array.isArray(parsed)) setCustomWorks(parsed);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistWorks = (next: WorkItem[]) => {
    setCustomWorks(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setUploadError('Storage limit reached in this browser. Try a smaller image or use a link.');
    }
  };

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setModalOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  const openAddModalFor = (defaultCat?: Exclude<WorkCategory, 'All'>) => {
    setUploadError('');
    setTitle('');
    setSubtitle('');
    setExternalUrl('');
    setImageDataUrl('');
    if (defaultCat) setCategory(defaultCat);
    setModalOpen(true);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setUploadError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, or WebP). For video cuts, paste a link below.');
      return;
    }

    if (file.size > 1.8 * 1024 * 1024) {
      setUploadError('Image exceeds 1.8 MB. Compress it slightly for local browser storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const newItem: WorkItem = {
      id: `work-${Date.now()}`,
      title: trimmedTitle,
      category,
      subtitle: subtitle.trim() || category,
      imageDataUrl: imageDataUrl || undefined,
      externalUrl: externalUrl.trim() || undefined,
      isCustom: true,
    };

    persistWorks([newItem, ...customWorks]);
    setFilter('All');
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    persistWorks(customWorks.filter((item) => item.id !== id));
  };

  // Show custom uploaded works first, followed by ready slots for categories without custom work yet
  const customCategories = new Set(customWorks.map((w) => w.category));
  const combinedItems: WorkItem[] = [
    ...customWorks,
    ...DEFAULT_SLOTS.filter((slot) => !customCategories.has(slot.category)),
  ];

  const visibleItems =
    filter === 'All' ? combinedItems : combinedItems.filter((item) => item.category === filter);

  return (
    <section id="works" className="border-b border-rule bg-paper-warm scroll-mt-16">
      <Reveal className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-rule pb-8">
          <div>
            <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Selected Works
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-muted">
              A filterable gallery ready for your videos, thumbnails, retouched photos, and 3D renders.
              Added items save locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAddModalFor(filter === 'All' ? 'Video Editing' : filter)}
            className="inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-xs font-semibold tracking-wide text-paper whitespace-nowrap shrink-0 transition-colors hover:bg-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Work</span>
          </button>
        </div>

        {/* Interactive filter bar (functional segmented buttons) */}
        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((cat) => {
            const isActive = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent ${
                  isActive
                    ? 'bg-ink text-paper'
                    : 'bg-paper text-slate-muted border border-rule hover:border-ink/40 hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Responsive editorial showcase grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            if (item.isVideoCollection) {
              return (
                <VideoCollectionCard
                  key={item.id}
                  title={item.title}
                  category={item.category}
                  subtitle={item.subtitle}
                />
              );
            }

            if (item.isYoutubeStrategy) {
              return (
                <VideoCollectionCard
                  key={item.id}
                  title={item.title}
                  category={item.category}
                  subtitle={item.subtitle}
                  videos={YOUTUBE_STRATEGY_VIDEOS}
                  collectionEyebrow="YouTube Strategy Collection"
                />
              );
            }

            if (item.isDesignGallery) {
              return (
                <RenderCarouselCard
                  key={item.id}
                  title={item.title}
                  category={item.category}
                  subtitle={item.subtitle}
                  photos={DESIGN_GALLERY_PHOTOS}
                  galleryEyebrow="Graphic Design Gallery"
                  galleryHeading="Thumbnails & Design Work"
                  itemNoun="Designs"
                  animationMode="circle"
                />
              );
            }

            if (item.isRetouchGallery) {
              return (
                <PhotoRetouchCard
                  key={item.id}
                  title={item.title}
                  category={item.category}
                  subtitle={item.subtitle}
                />
              );
            }

            if (item.isCarouselGallery) {
              return (
                <RenderCarouselCard
                  key={item.id}
                  title={item.title}
                  category={item.category}
                  subtitle={item.subtitle}
                  featuredVideo={{
                    youtubeId: 'mkPJyiY1OTo',
                    title: '3D Showcase Video',
                    url: 'https://youtu.be/mkPJyiY1OTo',
                  }}
                />
              );
            }

            if (item.isSlotTemplate) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openAddModalFor(item.category)}
                  className="group flex h-full flex-col overflow-hidden border border-rule bg-paper text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
                    <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                      <SlotPattern category={item.category} />
                    </div>
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 bg-ink/85 px-2.5 py-1 font-mono text-[10px] tracking-wide text-amber-bright backdrop-blur-sm">
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>Ready</span>
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[11px] text-amber-accent">{item.category}</p>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 text-xs font-medium text-ink/70 group-hover:text-amber-accent">
                      <span>Add file or link</span>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              );
            }

            return (
              <article
                key={item.id}
                className="group flex h-full flex-col overflow-hidden border border-rule bg-paper transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/40"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
                  {item.youtubeId ? (
                    playingId === item.id ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0`}
                        title={item.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPlayingId(item.id)}
                        aria-label={`Play ${item.title}`}
                        className="group/play relative block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-bright"
                      >
                        {thumbErrors[item.id] ? (
                          <div className="h-full w-full transition-transform duration-500 ease-out group-hover/play:scale-[1.04]">
                            <SlotPattern category={item.category} />
                          </div>
                        ) : (
                          <img
                            src={`https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg`}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setThumbErrors((prev) => ({...prev, [item.id]: true}))
                            }
                            onLoad={(e) => {
                              const img = e.currentTarget;
                              if (img.naturalWidth <= 120 && img.naturalHeight <= 90) {
                                setThumbErrors((prev) => ({...prev, [item.id]: true}));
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
                      </button>
                    )
                  ) : item.imageDataUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        onInspectMedia({
                          id: item.id,
                          src: item.imageDataUrl!,
                          alt: item.title,
                          chapterLabel: `${item.category} · ${item.title}`,
                          storyNote: item.subtitle,
                          aspectClass: 'aspect-[16/10]',
                        })
                      }
                      aria-label={`Preview ${item.title}`}
                      className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-bright"
                    >
                      <img
                        src={item.imageDataUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </button>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-ink-soft">
                      <CategoryGlyph category={item.category} />
                      <span className="font-mono text-[11px] text-paper/65">{item.category}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] text-amber-accent">{item.category}</p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 text-xs">
                    {item.externalUrl ? (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-ink transition-colors hover:text-amber-accent"
                      >
                        <span>{item.youtubeId ? 'Watch on YouTube' : 'Open Link'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] text-slate-muted">Saved locally</span>
                    )}
                    {item.isCustom ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="inline-flex items-center gap-1 text-slate-muted transition-colors hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      item.youtubeId && (
                        <span className="font-mono text-[11px] text-slate-muted">YouTube</span>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Reveal>

      {/* Add Work Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add project to Selected Works"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
        >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-rule bg-paper p-6 sm:p-8 text-ink"
          >
            <div className="mb-5 flex items-center justify-between border-b border-rule pb-4">
              <h3 className="font-display text-xl font-semibold tracking-tight">Add Work</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center text-slate-muted transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="work-title" className="mb-1.5 block font-mono text-[11px] text-slate-muted">
                  Project Title
                </label>
                <input
                  id="work-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cinematic Travel Cut"
                  className="w-full border border-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-muted/50 focus:border-amber-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="work-category" className="mb-1.5 block font-mono text-[11px] text-slate-muted">
                  Discipline
                </label>
                <select
                  id="work-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Exclude<WorkCategory, 'All'>)}
                  className="w-full border border-rule bg-white px-3.5 py-2.5 text-sm text-ink focus:border-amber-accent focus:outline-none"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="work-subtitle" className="mb-1.5 block font-mono text-[11px] text-slate-muted">
                  Short Description
                </label>
                <input
                  id="work-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Tools used or brief note"
                  className="w-full border border-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-muted/50 focus:border-amber-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="work-url" className="mb-1.5 block font-mono text-[11px] text-slate-muted">
                  Project Link (optional — YouTube, Drive, Instagram)
                </label>
                <input
                  id="work-url"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-muted/50 focus:border-amber-accent focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-mono text-[11px] text-slate-muted">
                  Upload Preview Image (optional, max 1.8 MB)
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 border border-rule bg-white px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-amber-accent"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{imageDataUrl ? 'Change Image' : 'Choose Image'}</span>
                  </button>
                  {imageDataUrl && (
                    <span className="font-mono text-[11px] text-amber-accent">Image ready</span>
                  )}
                </div>
                {uploadError && (
                  <p className="mt-2 text-xs text-red-700" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-rule pt-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-muted transition-colors hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-ink px-5 py-2.5 text-xs font-semibold text-paper transition-colors hover:bg-amber-accent"
              >
                Save to Gallery
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

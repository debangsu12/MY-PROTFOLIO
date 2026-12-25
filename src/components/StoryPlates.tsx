import {useEffect, useRef, useState} from 'react';
import {Expand, Compass} from 'lucide-react';
import type {StoryMedia} from '../data/portfolioContent';
import {getQualityTier} from '../utils/quality';

/**
 * Smooth, subtle vertical parallax tied to scroll progress.
 * Strictly compositor-only (transform: translate3d) and disabled under prefers-reduced-motion or lite tier.
 */
export function useParallax(rangePx = 22) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tier = getQualityTier();
    if (prefersReduced || tier === 'low' || tier === 'verylow' || rangePx === 0) return;

    let rafId = 0;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - viewportH / 2) / viewportH));
      setOffset(Number((normalized * rangePx).toFixed(2)));
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [rangePx]);

  return {ref, offset};
}

interface StoryImageProps {
  media: StoryMedia;
  onInspect: (media: StoryMedia) => void;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  parallax?: boolean;
}

export function StoryImage({
  media,
  onInspect,
  className = '',
  imageClassName = '',
  priority = false,
  parallax = true,
}: StoryImageProps) {
  const [failed, setFailed] = useState(false);
  const {ref, offset} = useParallax(parallax ? 20 : 0);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={() => onInspect(media)}
        aria-label={`Inspect visual: ${media.chapterLabel}`}
        className="group relative block h-full w-full overflow-hidden bg-ink-soft text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        {failed ? (
          <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br from-ink to-ink-soft p-8 text-center text-paper">
            <Compass className="mb-3 h-8 w-8 text-amber-bright" aria-hidden="true" />
            <p className="font-mono text-xs tracking-wide text-paper/80">{media.chapterLabel}</p>
          </div>
        ) : (
          <div
            style={
              parallax
                ? {transform: `translate3d(0, ${offset}px, 0) scale(1.08)`}
                : undefined
            }
            className="h-full w-full will-change-transform"
          >
            <img
              src={media.src}
              alt={media.alt}
              width={800}
              height={600}
              referrerPolicy="no-referrer"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setFailed(true)}
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${imageClassName}`}
            />
          </div>
        )}

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 bg-ink/85 px-2.5 py-1.5 font-mono text-[11px] tracking-wide text-paper opacity-0 translate-y-1 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Expand className="h-3.5 w-3.5 text-amber-bright" aria-hidden="true" />
          <span>View</span>
        </span>
      </button>
    </div>
  );
}

/**
 * Architectural editorial plate illustrating Physics, Chemistry, Mathematics & Computer Science (PCMC).
 * Pure geometric linework — adds cohesive visual storytelling without unrelated stock photos.
 */
export function AcademicSciencePlate() {
  return (
    <figure className="relative overflow-hidden border border-rule bg-ink p-6 sm:p-8 lg:p-10 text-paper">
      <div className="mb-6 flex items-center justify-between border-b border-rule-dark pb-3 font-mono text-[11px] tracking-wide text-paper/65">
        <span>Plate 01 · PCMC</span>
        <span className="text-amber-bright">Class 11 (2026–27) · JEE Main</span>
      </div>

      <svg
        viewBox="0 0 640 420"
        className="h-auto w-full"
        role="img"
        aria-label="Geometric drafting illustration representing Physics vectors, Chemistry orbital geometry, and Mathematics coordinate curves"
      >
        <defs>
          <pattern id="pcm-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.055)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="420" fill="url(#pcm-grid)" />

        {/* Subtle frame rules */}
        <line x1="214" y1="24" x2="214" y2="396" stroke="rgba(255,255,255,0.09)" strokeDasharray="3 5" />
        <line x1="426" y1="24" x2="426" y2="396" stroke="rgba(255,255,255,0.09)" strokeDasharray="3 5" />

        {/* Column 1: Physics — Inclined vector resolution & wave */}
        <g transform="translate(24, 58)">
          <line x1="16" y1="210" x2="162" y2="210" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <line x1="16" y1="210" x2="148" y2="112" stroke="#E5A243" strokeWidth="1.8" />
          <line x1="148" y1="112" x2="148" y2="210" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M 52 210 A 36 36 0 0 0 45 188" fill="none" stroke="#E5A243" strokeWidth="1.2" />
          <polygon points="148,112 138,113 144,122" fill="#E5A243" />
          <circle cx="82" cy="161" r="4" fill="#F7F7F5" />
          <path
            d="M 18 82 Q 42 48, 66 82 T 114 82 T 162 82"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.2"
          />
          <text x="16" y="268" fill="#F7F7F5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="0.08em">
            01 · PHYSICS
          </text>
          <text x="16" y="288" fill="rgba(255,255,255,0.55)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            F = ma · Vectors · Motion
          </text>
        </g>

        {/* Column 2: Chemistry — Atomic orbitals & hexagonal ring */}
        <g transform="translate(238, 58)">
          <g transform="translate(82, 134)">
            <ellipse rx="68" ry="26" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.1" transform="rotate(0)" />
            <ellipse rx="68" ry="26" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.1" transform="rotate(60)" />
            <ellipse rx="68" ry="26" fill="none" stroke="#E5A243" strokeWidth="1.3" transform="rotate(120)" />
            <circle r="7" fill="#E5A243" />
            <circle cx="68" cy="0" r="3" fill="#F7F7F5" />
            <circle cx="-34" cy="59" r="3" fill="#F7F7F5" />
            <circle cx="-34" cy="-59" r="3" fill="#F7F7F5" />
          </g>
          <polygon
            points="82,216 106,230 106,256 82,270 58,256 58,230"
            fill="none"
            stroke="rgba(255,255,255,0.32)"
            strokeWidth="1.1"
          />
          <text x="16" y="268" fill="#F7F7F5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="0.08em">
            02 · CHEMISTRY
          </text>
          <text x="16" y="288" fill="rgba(255,255,255,0.55)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            Structure · Patterns · Bonds
          </text>
        </g>

        {/* Column 3: Mathematics — Coordinate axes, curve & tangent */}
        <g transform="translate(450, 58)">
          <line x1="16" y1="196" x2="162" y2="196" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <line x1="28" y1="42" x2="28" y2="216" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <path
            d="M 28 196 C 68 196, 86 156, 108 108 C 128 64, 142 52, 160 48"
            fill="none"
            stroke="#F7F7F5"
            strokeWidth="1.6"
          />
          <line x1="68" y1="192" x2="152" y2="44" stroke="#E5A243" strokeWidth="1.3" strokeDasharray="5 4" />
          <circle cx="108" cy="108" r="4.2" fill="#E5A243" />
          <rect x="34" y="128" width="12" height="12" fill="none" stroke="rgba(255,255,255,0.18)" />
          <circle cx="108" cy="108" r="28" fill="none" stroke="rgba(255,255,255,0.14)" strokeDasharray="2 4" />
          <text x="16" y="268" fill="#F7F7F5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="0.08em">
            03 · MATHEMATICS
          </text>
          <text x="16" y="288" fill="rgba(255,255,255,0.55)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            Logic · Calculus · Precision
          </text>
        </g>

        {/* Bottom connecting horizon baseline */}
        <line x1="24" y1="382" x2="616" y2="382" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <circle cx="110" cy="382" r="2.5" fill="#E5A243" />
        <circle cx="320" cy="382" r="2.5" fill="#E5A243" />
        <circle cx="530" cy="382" r="2.5" fill="#E5A243" />
      </svg>

      <figcaption className="mt-5 border-t border-rule-dark pt-3 font-mono text-[11px] text-paper/60">
        Jamshedpur · Valley View School · Science Stream (PCMC)
      </figcaption>
    </figure>
  );
}

/**
 * Clean geometric linework emblem echoing the five-stage workflow described in Q5.
 */
export function MindsetGeometryPlate() {
  const nodes = [
    {cx: 72, cy: 112, label: '01'},
    {cx: 176, cy: 76, label: '02'},
    {cx: 280, cy: 126, label: '03'},
    {cx: 384, cy: 78, label: '04'},
    {cx: 488, cy: 110, label: '05'},
  ];

  return (
    <div className="border-t border-rule pt-8">
      <svg
        viewBox="0 0 560 190"
        className="h-auto w-full"
        role="img"
        aria-label="Geometric diagram illustrating breaking complex creative and technical challenges into connected iterative steps"
      >
        <path
          d="M 72 112 C 124 112, 124 76, 176 76 C 228 76, 228 126, 280 126 C 332 126, 332 78, 384 78 C 436 78, 436 110, 488 110"
          fill="none"
          stroke="#B86F18"
          strokeWidth="1.75"
        />
        <line x1="32" y1="158" x2="528" y2="158" stroke="#DEDED8" strokeWidth="1" />
        {nodes.map((node) => (
          <g key={node.label}>
            <line
              x1={node.cx}
              y1={node.cy}
              x2={node.cx}
              y2="158"
              stroke="#DEDED8"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle cx={node.cx} cy={node.cy} r="13" fill="#F7F7F5" stroke="#0F1115" strokeWidth="1.4" />
            <circle cx={node.cx} cy={node.cy} r="3.2" fill="#B86F18" />
            <text
              x={node.cx}
              y="178"
              textAnchor="middle"
              fill="#525866"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="11"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

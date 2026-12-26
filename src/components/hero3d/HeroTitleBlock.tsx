import {useEffect, useRef, useState} from 'react';
import {useQualityTier} from '../../utils/quality';

const GREETING_STEPS = [
  'Welcome',
  'স্বাগতম',
  'स्वागत है',
  'Welcome to my world',
] as const;

const ROLE_LINE =
  'Video Editor, Graphic Designer, Photo Retoucher, 3D Artist, YouTube Content Strategist.';

const HEADLINE_FULL = 'THE WORLD BEHIND MY CREATIVE MIND';
const FULL_NAME = 'Debangsu Chakraborty';

const OPENING_FALLBACK_MS = 5000;
const WORLD_PULSE_MS = 960;

function useHeroReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

type WordKind = 'the' | 'world' | 'behind' | 'my' | 'creative' | 'mind';

interface HeadlineWordProps {
  text: string;
  kind: WordKind;
  mode: 'high' | 'medium' | 'low';
  baseDelayMs: number;
  className?: string;
}

function delayStyle(targetMs: number) {
  return {animationDelay: `${targetMs}ms`};
}

function HeadlineWord({
  text,
  kind,
  mode,
  baseDelayMs,
  className = '',
}: HeadlineWordProps) {
  const isCreative = kind === 'creative';
  const wordAnimClass = mode === 'low' ? '' : `hero-hw-${kind}`;

  if (mode === 'high') {
    const chars = text.split('');
    const mid = (chars.length - 1) / 2;
    return (
      <span
        className={`inline-block whitespace-nowrap ${wordAnimClass} ${className}`}
        style={delayStyle(baseDelayMs)}
        data-hero-word={kind}
      >
        {chars.map((char, idx) => {
          const driftX = (idx - mid) * 14;
          const driftY = (idx % 2 === 0 ? -1 : 1) * (10 + Math.abs(idx - mid) * 3.5);
          const driftRot = (idx - mid) * 2.4;
          return (
            <span
              key={`${kind}-${idx}`}
              aria-hidden="true"
              data-hero-drift=""
              data-drift-x={driftX.toFixed(1)}
              data-drift-y={driftY.toFixed(1)}
              data-drift-rot={driftRot.toFixed(1)}
              data-char={isCreative ? char : undefined}
              className={`hero-hw-char inline-block ${
                isCreative ? 'hero-creative-char' : ''
              }`}
            >
              {char}
            </span>
          );
        })}
      </span>
    );
  }

  return (
    <span
      className={`inline-block whitespace-nowrap ${wordAnimClass} ${
        isCreative ? 'hero-creative-word' : ''
      } ${className}`}
      data-text={isCreative ? text : undefined}
      style={mode === 'medium' ? delayStyle(baseDelayMs) : undefined}
    >
      {text}
    </span>
  );
}

interface NameLineProps {
  word: string;
  mode: 'high' | 'medium' | 'low';
  baseDelayMs: number;
}

function NameLine({word, mode, baseDelayMs}: NameLineProps) {
  if (mode === 'high') {
    return (
      <span className="hero-name-mask block overflow-hidden pb-[0.1em] -mb-[0.1em]">
        {word.split('').map((char, idx) => (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            data-char={char}
            className="hero-name-char inline-block"
            style={delayStyle(baseDelayMs + idx * 30)}
          >
            {char}
          </span>
        ))}
      </span>
    );
  }

  if (mode === 'medium') {
    return (
      <span className="hero-name-mask block overflow-hidden pb-[0.1em] -mb-[0.1em]">
        <span
          className="hero-name-word inline-block"
          data-text={word}
          style={delayStyle(baseDelayMs)}
        >
          {word}
        </span>
      </span>
    );
  }

  return (
    <span className="block">
      <span className="inline-block">{word}</span>
    </span>
  );
}

export function HeroTitleBlock() {
  const tier = useQualityTier();
  const reducedMotion = useHeroReducedMotion();

  const isLow = tier === 'low' || tier === 'verylow';
  const mode: 'high' | 'medium' | 'low' =
    isLow || reducedMotion ? 'low' : tier === 'high' ? 'high' : 'medium';

  const rootRef = useRef<HTMLDivElement>(null);
  const nameLayerRef = useRef<HTMLDivElement>(null);
  const headlineLayerRef = useRef<HTMLDivElement>(null);
  const [sequenceDone, setSequenceDone] = useState<boolean>(mode === 'low');
  const [paused, setPaused] = useState<boolean>(false);

  // Opening completion (clears will-change) + synchronized WORLD pulse event.
  useEffect(() => {
    if (mode === 'low') {
      setSequenceDone(true);
      return;
    }

    setSequenceDone(false);
    const pulseTimer = window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('hero-world-pulse'));
    }, WORLD_PULSE_MS);

    const fallbackTimer = window.setTimeout(() => {
      setSequenceDone(true);
    }, OPENING_FALLBACK_MS);

    return () => {
      window.clearTimeout(pulseTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [mode]);

  // Pause loops when the hero scrolls off-screen or when the tab is hidden.
  useEffect(() => {
    if (mode !== 'high') {
      setPaused(false);
      return;
    }
    const el = rootRef.current;
    const heroSection = el?.closest('#top') ?? el;
    let inView = true;
    let tabHidden = document.hidden;

    const sync = () => setPaused(!inView || tabHidden);

    const observer =
      typeof IntersectionObserver === 'function' && heroSection
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              sync();
            },
            {threshold: 0.02},
          )
        : null;

    if (observer && heroSection) {
      observer.observe(heroSection);
    }

    const onVis = () => {
      tabHidden = document.hidden;
      sync();
    };
    document.addEventListener('visibilitychange', onVis, {passive: true});

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode]);

  // High-only subtle mouse parallax on name & headline (different depths).
  useEffect(() => {
    if (mode !== 'high') return;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;

    const nameEl = nameLayerRef.current;
    const headlineEl = headlineLayerRef.current;
    if (!nameEl && !headlineEl) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let active = true;

    const step = () => {
      if (!active) return;
      currX += (targetX - currX) * 0.085;
      currY += (targetY - currY) * 0.085;

      if (nameEl) {
        nameEl.style.transform = `translate3d(${(currX * -6).toFixed(2)}px, ${(currY * -4).toFixed(2)}px, 0)`;
      }
      if (headlineEl) {
        headlineEl.style.transform = `translate3d(${(currX * -12).toFixed(2)}px, ${(currY * -7).toFixed(2)}px, 0)`;
      }

      if (Math.abs(targetX - currX) > 0.002 || Math.abs(targetY - currY) > 0.002) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (document.hidden || paused) return;
      targetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    window.addEventListener('pointermove', onMove, {passive: true});
    return () => {
      active = false;
      window.removeEventListener('pointermove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (nameEl) nameEl.style.transform = '';
      if (headlineEl) headlineEl.style.transform = '';
    };
  }, [mode, paused]);

  const rootClasses = [
    'space-y-3 sm:space-y-5',
    `hero-mode-${mode}`,
    sequenceDone ? 'hero-seq-done' : 'hero-seq-active',
  ].join(' ');

  return (
    <div
      ref={rootRef}
      className={rootClasses}
      data-hero-paused={paused ? 'true' : undefined}
    >
      {/* Multilingual welcome morph — zero flashing, real final text always present */}
      <p className="hero-greeting-stack font-mono text-[11px] tracking-[0.14em] text-amber-bright uppercase sm:text-[13px]">
        {mode !== 'low' && (
          <>
            <span
              aria-hidden="true"
              className="hero-greet-slot hero-greet-step-0 select-none pointer-events-none"
              style={delayStyle(0)}
            >
              {GREETING_STEPS[0]}
            </span>
            <span
              aria-hidden="true"
              className="hero-greet-slot hero-greet-step-1 select-none pointer-events-none"
              style={delayStyle(420)}
            >
              {GREETING_STEPS[1]}
            </span>
            <span
              aria-hidden="true"
              className="hero-greet-slot hero-greet-step-2 select-none pointer-events-none"
              style={delayStyle(860)}
            >
              {GREETING_STEPS[2]}
            </span>
          </>
        )}
        <span
          className={
            mode === 'low'
              ? 'hero-greet-slot inline-block'
              : 'hero-greet-slot hero-greet-final'
          }
          style={mode === 'low' ? undefined : delayStyle(1300)}
        >
          {GREETING_STEPS[3]}
        </span>
      </p>

      {/* Single H1 on the page: Debangsu Chakraborty */}
      <div ref={nameLayerRef} className="hero-parallax-layer">
        <h1
          aria-label={FULL_NAME}
          className="hero-name-heading font-display font-bold leading-[0.94] tracking-[-0.03em] text-paper [font-size:clamp(2.45rem,10.8vw,5.4rem)] sm:[font-size:clamp(3.2rem,8.5vw,5.4rem)] lg:[font-size:clamp(3.2rem,5.2vw,5.25rem)]"
        >
          <NameLine word="Debangsu" mode={mode} baseDelayMs={180} />{' '}
          <NameLine word="Chakraborty" mode={mode} baseDelayMs={380} />
        </h1>
      </div>

      {/* Block lines + inline-block words + real space nodes so copy-paste keeps every space */}
      <div ref={headlineLayerRef} className="hero-parallax-layer">
        <h2
          aria-label={HEADLINE_FULL}
          className="hero-headline-root max-w-[35rem] pt-1 font-display uppercase leading-[1.06] tracking-[-0.02em] text-paper select-text"
        >
          <span className="block">
            <HeadlineWord
              text="THE"
              kind="the"
              mode={mode}
              baseDelayMs={760}
              className="mr-2.5 sm:mr-3 font-mono text-sm font-medium tracking-[0.18em] text-paper/75 sm:text-base"
            />
            {' '}
            <HeadlineWord
              text="WORLD"
              kind="world"
              mode={mode}
              baseDelayMs={900}
              className="text-[clamp(1.65rem,7vw,3.15rem)] font-bold tracking-[-0.025em] text-paper"
            />
          </span>
          {' '}
          <span className="mt-0.5 block pl-4 sm:pl-10">
            <HeadlineWord
              text="BEHIND"
              kind="behind"
              mode={mode}
              baseDelayMs={1200}
              className="mr-2.5 sm:mr-3 hero-outline-text text-[clamp(1.4rem,5.8vw,2.65rem)] font-bold tracking-[0.04em]"
            />
            {' '}
            <HeadlineWord
              text="MY"
              kind="my"
              mode={mode}
              baseDelayMs={1500}
              className="font-serif text-[clamp(1.4rem,5.4vw,2.45rem)] font-semibold italic tracking-[0.04em] text-paper/90"
            />
          </span>
          {' '}
          <span className="mt-0.5 block pl-1 sm:pl-3">
            <HeadlineWord
              text="CREATIVE"
              kind="creative"
              mode={mode}
              baseDelayMs={1700}
              className="text-[clamp(1.62rem,7.2vw,3.35rem)] font-bold tracking-[0.015em]"
            />
          </span>
          {' '}
          <span className="mt-0.5 block pl-8 sm:pl-16">
            <HeadlineWord
              text="MIND"
              kind="mind"
              mode={mode}
              baseDelayMs={2160}
              className="text-[clamp(1.52rem,6.4vw,2.9rem)] font-semibold tracking-[0.16em] text-paper/95"
            />
          </span>
        </h2>
      </div>

      {/* Concise role line fades up last */}
      <p
        className={`max-w-lg pt-1 text-xs leading-relaxed text-paper/78 sm:text-sm ${
          mode === 'low' ? '' : 'hero-role-in'
        }`}
        style={mode === 'low' ? undefined : delayStyle(2500)}
        onAnimationEnd={mode === 'low' ? undefined : () => setSequenceDone(true)}
      >
        {ROLE_LINE}
      </p>
    </div>
  );
}

import {ArrowDown, ArrowDownRight, ArrowUpRight} from 'lucide-react';
import {PORTFOLIO_TEXT} from '../../data/portfolioContent';

/**
 * Lightweight, zero-WebGL Hero rendered immediately on first paint and kept
 * permanently on the "lite" quality tier (identical copy, colors, and layout).
 */
export function HeroStaticShell() {
  return (
    <section
      id="top"
      aria-label="Hero — The World Behind My Creative Mind"
      className="relative flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden bg-[#0b0b0b] text-paper"
    >
      {/* Subtle geometric crystal centerpiece (pure CSS + crisp vector, zero JS loop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-1/2 h-[340px] w-[340px] -translate-y-1/2 sm:h-[460px] sm:w-[460px] lg:right-[6%] lg:h-[520px] lg:w-[520px]"
      >
        <div
          className="h-full w-full rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(circle at 42% 38%, rgba(229,162,67,0.34), rgba(184,111,24,0.12) 42%, rgba(11,11,11,0) 70%)',
          }}
        />
        <svg
          viewBox="0 0 240 240"
          className="absolute inset-0 h-full w-full opacity-35"
          fill="none"
        >
          <polygon
            points="120,24 196,68 196,172 120,216 44,172 44,68"
            stroke="#E5A243"
            strokeWidth="1"
          />
          <polygon
            points="120,24 196,68 120,120 44,68"
            fill="rgba(229,162,67,0.08)"
            stroke="#E5A243"
            strokeWidth="0.9"
          />
          <polygon
            points="120,120 196,172 120,216 44,172"
            stroke="rgba(220,231,255,0.45)"
            strokeWidth="0.8"
          />
          <line x1="120" y1="24" x2="120" y2="216" stroke="rgba(255,240,208,0.28)" strokeWidth="0.7" />
          <line x1="44" y1="68" x2="196" y2="172" stroke="rgba(255,240,208,0.22)" strokeWidth="0.7" />
          <line x1="196" y1="68" x2="44" y2="172" stroke="rgba(255,240,208,0.22)" strokeWidth="0.7" />
        </svg>
      </div>

      {/* Subtle warm vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 25%, rgba(229,162,67,0.07), transparent 55%), linear-gradient(90deg, rgba(11,11,11,0.92) 0%, rgba(11,11,11,0.62) 55%, rgba(11,11,11,0.35) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-16 lg:px-10 lg:py-24">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.14em] text-amber-bright uppercase">
            Debangsu Chakraborty · Jamshedpur
          </p>
          <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[1.06] tracking-[-0.025em] text-paper sm:text-5xl lg:text-[3.65rem]">
            {PORTFOLIO_TEXT.hero.title}
          </h1>
          <p className="mt-4 font-serif text-xl italic text-paper/82 sm:text-2xl">
            {PORTFOLIO_TEXT.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#works"
              className="inline-flex items-center gap-2 bg-amber-accent px-5 py-3 text-xs font-semibold tracking-wide text-ink transition-colors hover:bg-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <span>Explore Works</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-paper/30 px-5 py-3 text-xs font-semibold tracking-wide text-paper transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Intro block matching the full hero's reveal statement */}
        <div className="mt-16 border-t border-white/12 pt-10 max-w-2xl">
          <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-paper sm:text-3xl">
            {PORTFOLIO_TEXT.intro.heading}
          </h2>
          <p className="mt-2 font-mono text-xs tracking-[0.1em] text-amber-bright">
            {PORTFOLIO_TEXT.intro.subtitle}
          </p>
          <p className="mt-4 max-w-[60ch] text-sm leading-[1.82] text-paper/78 sm:text-base">
            {PORTFOLIO_TEXT.intro.paragraph}
          </p>
        </div>

        <div className="mt-12 flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-paper/55">
          <ArrowDown className="h-3.5 w-3.5 text-amber-bright" aria-hidden="true" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}

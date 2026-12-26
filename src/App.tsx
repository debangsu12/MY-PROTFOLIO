/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {lazy, Suspense, useEffect, useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {Header} from './components/Header';
import {ChapterNav} from './components/ChapterNav';
import {Reveal} from './components/Reveal';
import {LazySection} from './components/LazySection';
import {HeroStaticShell} from './components/hero3d/HeroStaticShell';
import {QualityControl} from './components/QualityControl';
import {VideoLinksList} from './components/VideoLinksList';
import {
  LiteAcademicJourneyExperience,
  LiteBrainThoughtJourney,
  LiteExpertiseDisciplines,
  LiteFaqThinkingFinale,
  LiteFindMeSpaceZoom,
  LitePortraitWordReveal,
} from './components/LiteSections';
import {
  MindsetGeometryPlate,
  useParallax,
} from './components/StoryPlates';
import {ContactForm, CopyEmailButton, ImageLightbox, LegalModal} from './components/Overlays';
import {LAST_UPDATED, PORTFOLIO_TEXT, STORY_MEDIA, type StoryMedia} from './data/portfolioContent';
import {pickStoryImageSrc, startQualityWatchdog, useQualityTier} from './utils/quality';

// Heavy interactive sections are strictly code-split and downloaded only when needed
const Hero3DExperience = lazy(() =>
  import('./components/hero3d/Hero3DExperience').then((m) => ({default: m.Hero3DExperience})),
);
const ExpertiseDisciplines = lazy(() =>
  import('./components/ExpertiseDisciplines').then((m) => ({default: m.ExpertiseDisciplines})),
);
const SelectedWorks = lazy(() =>
  import('./components/SelectedWorks').then((m) => ({default: m.SelectedWorks})),
);
const PortraitWordReveal = lazy(() =>
  import('./components/PortraitWordReveal').then((m) => ({default: m.PortraitWordReveal})),
);
const BrainThoughtJourney = lazy(() =>
  import('./components/BrainThoughtJourney').then((m) => ({default: m.BrainThoughtJourney})),
);
const AcademicJourneyExperience = lazy(() =>
  import('./components/AcademicJourneyExperience').then((m) => ({
    default: m.AcademicJourneyExperience,
  })),
);
const AchievementsSection = lazy(() =>
  import('./components/AchievementsSection').then((m) => ({default: m.AchievementsSection})),
);
const FindMeSpaceZoom = lazy(() =>
  import('./components/FindMeSpaceZoom').then((m) => ({default: m.FindMeSpaceZoom})),
);
const FaqThinkingFinale = lazy(() =>
  import('./components/FaqThinkingFinale').then((m) => ({default: m.FaqThinkingFinale})),
);

export default function App() {
  const qualityTier = useQualityTier();
  const isLow = qualityTier === 'low' || qualityTier === 'verylow';
  const isHigh = qualityTier === 'high';
  const [hero3dReady, setHero3dReady] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<StoryMedia | null>(null);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const {ref: horizonParallaxRef, offset: horizonOffset} = useParallax(isHigh ? 28 : 0);

  useEffect(() => {
    startQualityWatchdog();
  }, []);

  // Load Three.js / Hero3D ONLY on High quality after first paint
  useEffect(() => {
    if (!isHigh) {
      setHero3dReady(false);
      return;
    }
    let cancelled = false;
    const enable = () => {
      if (!cancelled) setHero3dReady(true);
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(enable, {timeout: 350});
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = win.setTimeout(enable, 60);
    return () => {
      cancelled = true;
      win.clearTimeout(timer);
    };
  }, [isHigh]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header />
      <ChapterNav />

      <main>
        {/* Interactive 3D Geodesic Crystal Hero ONLY on High; static shell on first paint, Medium & Low */}
        {isHigh && hero3dReady ? (
          <Suspense fallback={<HeroStaticShell />}>
            <Hero3DExperience />
          </Suspense>
        ) : (
          <HeroStaticShell />
        )}

        {/* Subtle editorial marquee divider using the exact Page 6 spectrum line */}
        <div
          className="overflow-hidden border-b border-rule bg-paper-warm py-3.5 text-ink/60 select-none"
          aria-hidden="true"
        >
          <div className="animate-marquee font-serif text-lg italic tracking-wide">
            {[0, 1, 2, 3].map((copy) => (
              <span key={copy} className="mr-12 whitespace-nowrap">
                {PORTFOLIO_TEXT.spectrum.line}
                <span className="ml-12 text-amber-accent">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* Chapter 2: The Creative Identity (Pages 2–3) */}
        <section id="identity" className="cv-auto border-b border-rule bg-paper-warm scroll-mt-16">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <Reveal className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <p className="font-mono text-xs tabular-nums text-amber-accent">01.</p>
                  <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
                    {PORTFOLIO_TEXT.identity.heading}
                  </h2>
                  <p className="mt-3 font-mono text-xs tracking-[0.06em] text-slate-muted">
                    {PORTFOLIO_TEXT.identity.subtitle}
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={100} className="space-y-6 lg:col-span-8">
                {PORTFOLIO_TEXT.identity.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="max-w-[68ch] text-[1rem] leading-[1.82] text-ink/85"
                  >
                    {paragraph}
                  </p>
                ))}
              </Reveal>
            </div>
          </div>
        </section>

        {/* Chapter 3: My Expertise & Responsibilities */}
        {isLow ? (
          <div className="cv-auto">
            <LiteExpertiseDisciplines />
          </div>
        ) : (
          <LazySection fallback={<LiteExpertiseDisciplines />} minHeight="480px" className="cv-auto">
            <ExpertiseDisciplines />
          </LazySection>
        )}

        {/* Chapter 4: The Creative Spectrum (Page 6) */}
        <section className="cv-auto bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
            <Reveal>
              <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-paper sm:text-4xl">
                    {PORTFOLIO_TEXT.spectrum.heading}
                  </h2>
                  <p className="mt-3 font-mono text-xs tracking-[0.06em] text-amber-bright">
                    {PORTFOLIO_TEXT.spectrum.subtitle}
                  </p>
                </div>
                <div className="space-y-5 lg:col-span-6">
                  <p className="max-w-[58ch] text-base leading-[1.78] text-paper/80">
                    {PORTFOLIO_TEXT.spectrum.paragraph}
                  </p>
                  <p className="border-t border-rule-dark pt-5 font-serif text-xl italic text-paper/90">
                    {PORTFOLIO_TEXT.spectrum.line}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Chapter 4b: Selected Works — video links only on Low; full galleries on Medium/High */}
        {isLow ? (
          <div className="cv-auto">
            <VideoLinksList />
          </div>
        ) : (
          <LazySection
            minHeight="520px"
            className="cv-auto"
            fallback={
              <section id="works" className="border-b border-rule bg-paper-warm scroll-mt-16">
                <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                    Selected Works
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-muted">
                    A filterable gallery ready for your videos, thumbnails, retouched photos, and 3D renders.
                  </p>
                </div>
              </section>
            }
          >
            <SelectedWorks onInspectMedia={setLightboxMedia} />
          </LazySection>
        )}

        {/* Chapter 5: My Creative Workflow & Concept & Discovery (Pages 7–8) */}
        <section id="workflow" className="cv-auto border-b border-rule bg-paper scroll-mt-16">
          {isLow ? (
            <LitePortraitWordReveal />
          ) : (
            <LazySection fallback={<LitePortraitWordReveal />} minHeight="420px">
              <PortraitWordReveal />
            </LazySection>
          )}

          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className="lg:col-span-5">
                <p className="font-mono text-xs tabular-nums text-amber-accent">03.</p>
                <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                  {PORTFOLIO_TEXT.workflow.heading}
                </h2>
                <p className="mt-2 font-mono text-xs tracking-[0.06em] text-slate-muted">
                  {PORTFOLIO_TEXT.workflow.subtitle}
                </p>
                <p className="mt-6 border-l-2 border-amber-accent pl-4 font-serif text-xl italic leading-snug text-ink sm:text-2xl">
                  {PORTFOLIO_TEXT.workflow.question}
                </p>
              </Reveal>

              <Reveal delayMs={110} className="space-y-4 lg:col-span-7">
                <div className="border-t border-rule pt-6 lg:border-t-0 lg:pt-0">
                  <h3 className="font-display text-lg font-semibold tracking-wide text-ink">
                    {PORTFOLIO_TEXT.workflow.stageHeading}
                  </h3>
                  <p className="mt-4 max-w-[66ch] text-[0.985rem] leading-[1.82] text-slate-muted">
                    {PORTFOLIO_TEXT.workflow.paragraph}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          {isLow ? (
            <LiteBrainThoughtJourney />
          ) : (
            <LazySection fallback={<LiteBrainThoughtJourney />} minHeight="380px">
              <BrainThoughtJourney />
            </LazySection>
          )}
        </section>

        {/* Chapter 6: My Academic Journey (Pages 10–11) + My Achievements */}
        <section id="academics" className="cv-auto border-b border-rule bg-[#faf5ec] scroll-mt-16">
          {isLow ? (
            <LiteAcademicJourneyExperience />
          ) : (
            <LazySection fallback={<LiteAcademicJourneyExperience />} minHeight="480px">
              <AcademicJourneyExperience />
            </LazySection>
          )}
          <LazySection
            minHeight="360px"
            fallback={
              <div id="achievements" className="border-t border-[#2a201a]/12 bg-[#faf5ec] px-6 py-20 lg:px-10">
                <div className="mx-auto max-w-6xl">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#2a201a]">
                    My Achievements
                  </h3>
                </div>
              </div>
            }
          >
            <AchievementsSection />
          </LazySection>
        </section>

        {/* Chapter 7: The Mindset Behind My Work (Page 12) */}
        <section id="mindset" className="cv-auto border-b border-rule bg-paper scroll-mt-16">
          <div className="mx-auto max-w-5xl px-6 py-20 lg:px-10 lg:py-28">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <Reveal className="lg:col-span-5">
                <p className="font-mono text-xs tabular-nums text-amber-accent">05.</p>
                <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                  {PORTFOLIO_TEXT.mindset.heading}
                </h2>
                <p className="mt-3 font-mono text-xs tracking-[0.06em] text-slate-muted">
                  {PORTFOLIO_TEXT.mindset.subtitle}
                </p>
              </Reveal>
              <Reveal delayMs={100} className="space-y-8 lg:col-span-7">
                <p className="max-w-[64ch] text-[1.02rem] leading-[1.82] text-ink/85">
                  {PORTFOLIO_TEXT.mindset.paragraph}
                </p>
                <MindsetGeometryPlate />
              </Reveal>
            </div>
          </div>
        </section>

        {/* Chapter 8: The Road Ahead (Page 13 — full-bleed horizon photo with responsive WebP) */}
        <section id="road-ahead" className="cv-auto relative overflow-hidden bg-ink text-paper scroll-mt-16">
          <div ref={horizonParallaxRef} className="absolute inset-0">
            <button
              type="button"
              onClick={() => setLightboxMedia(STORY_MEDIA.roadAheadHorizon)}
              aria-label={`Inspect visual: ${STORY_MEDIA.roadAheadHorizon.chapterLabel}`}
              className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-bright"
            >
              <div
                style={
                  isHigh
                    ? {transform: `translate3d(0, ${horizonOffset}px, 0) scale(1.12)`}
                    : undefined
                }
                className="h-full w-full will-change-transform"
              >
                <img
                  src={pickStoryImageSrc('/assets/story/road-ahead-horizon', qualityTier)}
                  srcSet={
                    isLow
                      ? undefined
                      : '/assets/story/road-ahead-horizon-400.webp 400w, /assets/story/road-ahead-horizon-800.webp 800w, /assets/story/road-ahead-horizon-1600.webp 1376w'
                  }
                  sizes={isLow ? undefined : '100vw'}
                  width={1600}
                  height={900}
                  alt={STORY_MEDIA.roadAheadHorizon.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <span className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/70 to-black/85" />
            </button>
          </div>

          <Reveal className="pointer-events-none relative z-10 mx-auto max-w-4xl px-6 py-24 text-center sm:py-32 lg:px-10">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-paper sm:text-4xl">
              {PORTFOLIO_TEXT.roadAhead.heading}
            </h2>
            <p className="mt-3 font-mono text-xs tracking-[0.1em] text-amber-bright">
              {PORTFOLIO_TEXT.roadAhead.subtitle}
            </p>
            <p className="mx-auto mt-8 max-w-3xl text-sm font-medium leading-[1.95] tracking-[0.03em] text-paper/92 sm:text-[0.95rem]">
              {PORTFOLIO_TEXT.roadAhead.paragraph}
            </p>
          </Reveal>
        </section>

        {/* Chapter 9: The Numbers Behind My Journey (Page 14 bottom) */}
        <section id="journey-numbers" className="cv-auto border-b border-rule bg-paper scroll-mt-16">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="space-y-6 lg:col-span-5">
                <div>
                  <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                    {PORTFOLIO_TEXT.numbers.heading}
                  </h2>
                  <p className="mt-3 font-mono text-xs tracking-[0.06em] text-slate-muted">
                    {PORTFOLIO_TEXT.numbers.subtitle}
                  </p>
                </div>
                <p className="border-t border-rule pt-6 font-serif text-2xl italic leading-snug text-ink">
                  {PORTFOLIO_TEXT.numbers.statement}
                </p>
              </Reveal>

              <Reveal delayMs={100} className="lg:col-span-7">
                <h3 className="font-mono text-xs tracking-[0.08em] text-amber-accent">
                  {PORTFOLIO_TEXT.numbers.subheading}
                </h3>
                <ul className="mt-5 divide-y divide-rule border-y border-rule" role="list">
                  {PORTFOLIO_TEXT.numbers.bullets.map((bullet, idx) => (
                    <li
                      key={bullet}
                      className="flex items-baseline gap-5 py-4 text-[0.985rem] leading-relaxed text-ink"
                    >
                      <span className="font-mono text-xs tabular-nums text-slate-muted">
                        0{idx + 1}
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* Footer — Find Me scroll-driven deep-space zoom, followed by Contact & FAQs */}
      <footer className="bg-[#f7f7f5] text-ink">
        {isLow ? (
          <div className="cv-auto">
            <LiteFindMeSpaceZoom />
          </div>
        ) : (
          <LazySection fallback={<LiteFindMeSpaceZoom />} minHeight="420px" className="cv-auto">
            <FindMeSpaceZoom />
          </LazySection>
        )}

        <div className="bg-gradient-to-b from-[#090d1f] to-[#0f1115] h-20 w-full" aria-hidden="true" />

        {/* Chapter 10: Contact Section (Page 14 top + Q10 contact form) */}
        <section id="contact" className="cv-auto bg-ink text-paper scroll-mt-16">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <Reveal className="flex flex-col justify-between gap-10 lg:col-span-6">
                <div className="space-y-5">
                  <h2 className="text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-paper sm:text-[2.35rem] leading-[1.12]">
                    {PORTFOLIO_TEXT.contact.heading}
                  </h2>
                  <p className="font-mono text-xs tracking-[0.06em] text-amber-bright">
                    {PORTFOLIO_TEXT.contact.subtitle}
                  </p>
                  <p className="max-w-[54ch] text-base leading-[1.78] text-paper/80">
                    {PORTFOLIO_TEXT.contact.paragraph}
                  </p>
                  <p className="pt-2 text-sm leading-relaxed text-paper/85">
                    {PORTFOLIO_TEXT.contact.contactLine}
                  </p>
                </div>

                <div className="space-y-6 border-t border-rule-dark pt-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${PORTFOLIO_TEXT.contact.email}`}
                      className="inline-flex items-center gap-2 border border-paper/30 px-5 py-2.5 text-xs font-semibold tracking-wide text-paper whitespace-nowrap shrink-0 transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
                    >
                      <span>{PORTFOLIO_TEXT.contact.email}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <CopyEmailButton email={PORTFOLIO_TEXT.contact.email} />
                  </div>
                </div>
              </Reveal>

              <Reveal delayMs={120} className="lg:col-span-6">
                <ContactForm />
              </Reveal>
            </div>
          </div>
        </section>

        {/* Chapter 11: Animated FAQ Thinking Map & Thank You Fireworks Finale */}
        <section id="faqs" className="cv-auto border-b border-rule bg-[#faf3e6] scroll-mt-16">
          {isLow ? (
            <LiteFaqThinkingFinale />
          ) : (
            <LazySection fallback={<LiteFaqThinkingFinale />} minHeight="520px">
              <FaqThinkingFinale />
            </LazySection>
          )}
        </section>

        <div className="mx-auto max-w-6xl px-6 py-10 text-center lg:px-10">
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-muted">
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              {PORTFOLIO_TEXT.legalLinks.terms}
            </button>
            <span aria-hidden="true" className="text-ink/25">
              ·
            </span>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              {PORTFOLIO_TEXT.legalLinks.privacy}
            </button>
            <span aria-hidden="true" className="text-ink/25">
              ·
            </span>
            <QualityControl id="quality-select-footer" />
          </div>
          <p className="mt-4 font-mono text-[11px] text-slate-muted">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </footer>

      {/* Fullscreen Image Lightbox */}
      <ImageLightbox media={lightboxMedia} onClose={() => setLightboxMedia(null)} />

      {/* Legal Modals */}
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

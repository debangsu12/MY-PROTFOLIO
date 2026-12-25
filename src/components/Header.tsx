import {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';

const NAV_LINKS = [
  {href: '#identity', label: 'Identity'},
  {href: '#works', label: 'Works'},
  {href: '#workflow', label: 'Workflow'},
  {href: '#academics', label: 'Academics'},
  {href: '#faqs', label: 'FAQs'},
];

export function Header() {
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(0);
      } else {
        setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
      }
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 lg:gap-8 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-base font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
        >
          Debangsu Chakraborty
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-muted">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Light version link + primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/lite.html"
            className="hidden sm:inline-flex items-center text-[11px] font-mono tracking-wide text-slate-muted underline decoration-rule underline-offset-4 whitespace-nowrap shrink-0 transition-colors hover:text-ink hover:decoration-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            Light version
          </a>
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper whitespace-nowrap shrink-0 transition-colors hover:bg-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            Get in Touch
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center text-ink md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Reading progress hairline */}
      <div className="h-[2px] w-full bg-transparent" aria-hidden="true">
        <div
          className="h-full bg-amber-accent transition-transform duration-150 ease-out origin-left"
          style={{transform: `scaleX(${progress / 100})`}}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-rule bg-paper px-6 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-rule/70">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-ink transition-colors hover:text-amber-accent"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/lite.html"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-medium text-slate-muted transition-colors hover:text-amber-accent"
            >
              Light version
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center bg-ink px-4 py-3 text-sm font-medium text-paper transition-colors hover:bg-amber-accent"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

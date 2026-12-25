import {useEffect, useState} from 'react';

export interface ChapterItem {
  id: string;
  num: string;
  label: string;
}

export const PORTFOLIO_CHAPTERS: ChapterItem[] = [
  {id: 'top', num: '00', label: 'Cover'},
  {id: 'identity', num: '01', label: 'Identity'},
  {id: 'expertise', num: '02', label: 'Expertise'},
  {id: 'works', num: '03', label: 'Works'},
  {id: 'workflow', num: '04', label: 'Workflow'},
  {id: 'academics', num: '05', label: 'Academics'},
  {id: 'mindset', num: '06', label: 'Mindset'},
  {id: 'road-ahead', num: '07', label: 'Road Ahead'},
  {id: 'journey-numbers', num: '08', label: 'Journey'},
  {id: 'contact', num: '09', label: 'Contact'},
  {id: 'faqs', num: '10', label: 'FAQs'},
];

export function ChapterNav() {
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    const sections = PORTFOLIO_CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        }

        if (visibleMap.size > 0) {
          let bestId = '';
          let bestRatio = -1;
          for (const [id, ratio] of visibleMap.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }
          if (bestId) setActiveId(bestId);
        }
      },
      {
        rootMargin: '-22% 0px -38% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const darkSections = new Set(['top', 'road-ahead', 'contact']);
  const onDark = darkSections.has(activeId);

  return (
    <nav
      aria-label="Chapter progress navigation"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2.5"
    >
      {PORTFOLIO_CHAPTERS.map((chapter) => {
        const isActive = activeId === chapter.id;
        return (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-none"
          >
            <span
              className={`font-mono text-[10px] tracking-[0.06em] whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? onDark
                    ? 'translate-x-0 text-amber-bright opacity-100'
                    : 'translate-x-0 text-amber-accent opacity-100'
                  : onDark
                    ? 'translate-x-1 text-paper/75 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                    : 'translate-x-1 text-ink/70 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
              }`}
            >
              {chapter.num} · {chapter.label}
            </span>
            <span
              className={`block h-[2px] transition-all duration-200 ${
                isActive
                  ? onDark
                    ? 'w-6 bg-amber-bright'
                    : 'w-6 bg-amber-accent'
                  : onDark
                    ? 'w-2.5 bg-paper/35 group-hover:w-4 group-hover:bg-paper/80'
                    : 'w-2.5 bg-ink/25 group-hover:w-4 group-hover:bg-ink/70'
              }`}
              aria-hidden="true"
            />
          </a>
        );
      })}
    </nav>
  );
}

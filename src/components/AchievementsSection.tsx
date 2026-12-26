import {useRef, useState} from 'react';
import {
  ACHIEVEMENTS,
  achievementThumbSrc,
} from '../data/achievements';
import {AchievementViewer} from './AchievementViewer';

export function AchievementsSection() {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const closeViewer = () => {
    setViewerIndex(null);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus({preventScroll: true});
    });
  };

  return (
    <div id="achievements" className="border-t border-[#2a201a]/12 bg-[#faf5ec] px-6 py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div>
          <p className="font-mono text-xs tabular-nums text-amber-accent">04B.</p>
          <h3 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-[#2a201a] sm:text-[2rem]">
            My Achievements
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5c5047]">
            Certificates, awards, and exams I have earned along the way. Select any card to inspect it up close.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setViewerIndex(idx);
              }}
              className="group flex h-full cursor-pointer flex-col border border-[#dfd5c7] bg-white text-left transition-colors hover:border-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#ece3d6] bg-[#f4eee4]">
                <img
                  src={achievementThumbSrc(item)}
                  alt={item.alt}
                  width={item.thumbWidth}
                  height={item.thumbHeight}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full ${
                    item.kind === 'certificate' ? 'object-cover object-center' : 'object-contain p-2'
                  }`}
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-amber-accent">
                    {item.resultBadge}
                  </span>
                  <span className="font-mono text-[11px] text-[#6f6258]">{item.date}</span>
                </div>

                <h4 className="mt-2 font-display text-base font-semibold leading-snug text-[#2a201a] transition-colors group-hover:text-amber-accent">
                  {item.title}
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-[#6f6258]">{item.organiser}</p>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#2a201a]/80">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {viewerIndex !== null && (
        <AchievementViewer
          items={ACHIEVEMENTS}
          index={viewerIndex}
          onSelectIndex={setViewerIndex}
          onClose={closeViewer}
        />
      )}
    </div>
  );
}

import {ArrowUpRight} from 'lucide-react';
import {VIDEO_COLLECTION, YOUTUBE_STRATEGY_VIDEOS, type VideoEntry} from '../data/videoLinks';

function VideoRows({entries}: {entries: VideoEntry[]}) {
  return (
    <ul className="divide-y divide-rule border-y border-rule bg-paper" role="list">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
        >
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-ink">{entry.title}</p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-muted">{entry.platform}</p>
          </div>
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${entry.title} on ${entry.platform} (opens in a new tab)`}
            className="inline-flex shrink-0 items-center gap-1.5 border border-ink px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-amber-accent hover:bg-amber-accent hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            <span>Watch</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Low-tier Selected Works: text-only video link list (zero thumbnails, zero galleries, zero embedded players).
 */
export function VideoLinksList() {
  return (
    <section id="works" className="border-b border-rule bg-paper-warm scroll-mt-16">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="border-b border-rule pb-8">
          <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
            Selected Works
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-muted">
            Showing video links only on Low quality to save data and memory. Nothing loads until you tap Watch.
          </p>
        </div>

        <div className="mt-8 space-y-10">
          <div>
            <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.1em] text-amber-accent">
              Video Edits &amp; Reels ({VIDEO_COLLECTION.length})
            </h3>
            <VideoRows entries={VIDEO_COLLECTION} />
          </div>

          <div>
            <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.1em] text-amber-accent">
              YouTube Strategy &amp; Videos ({YOUTUBE_STRATEGY_VIDEOS.length})
            </h3>
            <VideoRows entries={YOUTUBE_STRATEGY_VIDEOS} />
          </div>
        </div>
      </div>
    </section>
  );
}

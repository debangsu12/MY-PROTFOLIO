import {X} from 'lucide-react';
import {
  dismissSlowNotice,
  QUALITY_LABELS,
  QUALITY_OPTIONS,
  setQualityTier,
  useQualityTier,
  useSlowNotice,
  type QualityTier,
} from '../utils/quality';

interface QualityControlProps {
  id: string;
  compact?: boolean;
  className?: string;
}

export function QualityControl({id, compact = false, className = ''}: QualityControlProps) {
  const tier = useQualityTier();

  const handleChange = (value: string) => {
    setQualityTier(value as QualityTier);
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <label
        htmlFor={id}
        className={`font-mono tracking-wide text-slate-muted whitespace-nowrap ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        Quality
      </label>
      <select
        id={id}
        value={tier}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Quality level"
        className={`cursor-pointer border border-rule bg-paper font-mono text-ink transition-colors hover:border-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent ${
          compact ? 'min-w-[6.2rem] px-2 py-1 text-[11px]' : 'min-w-[6.8rem] px-2.5 py-1.5 text-xs'
        }`}
      >
        {QUALITY_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {QUALITY_LABELS[option]}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SlowPageNotice() {
  const visible = useSlowNotice();
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute right-4 top-full z-50 mt-2 max-w-[calc(100vw-2rem)] border border-rule bg-paper px-3.5 py-2.5 text-xs text-ink sm:right-6 sm:max-w-sm lg:right-10"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="leading-snug text-ink">
          Page running slowly? Switch to a lighter version.
        </p>
        <button
          type="button"
          onClick={dismissSlowNotice}
          aria-label="Close notice"
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setQualityTier('low')}
          className="cursor-pointer border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:border-amber-accent hover:text-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
        >
          Low
        </button>
        <button
          type="button"
          onClick={() => setQualityTier('verylow')}
          className="cursor-pointer border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:border-amber-accent hover:text-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
        >
          Very low
        </button>
      </div>
    </div>
  );
}

import {useEffect, useState} from 'react';

export type QualityTier = 'high' | 'medium' | 'low' | 'verylow';

export const QUALITY_LABELS: Record<QualityTier, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  verylow: 'Very low',
};

export const QUALITY_OPTIONS: QualityTier[] = ['high', 'medium', 'low', 'verylow'];

/** Toggle automatic safety nets (ES-module redirect, FPS watchdog step-down, slow-page notice). */
export const ENABLE_SAFETY_NETS = true;

const DEFAULT_TIER: QualityTier = 'medium';
const STORAGE_KEY = 'portfolio_quality_tier_v1';
const SLOW_LOAD_MS = 6000;

let currentTier: QualityTier | null = null;
let tierLockedByUserOrQuery = false;
let watchdogStarted = false;
let slowNoticeVisible = false;
let slowNoticeDismissed = false;
let slowLoadTimer: number | null = null;
const listeners = new Set<(tier: QualityTier) => void>();
const noticeListeners = new Set<(visible: boolean) => void>();

function isValidTier(value: string | null): value is QualityTier {
  return value === 'high' || value === 'medium' || value === 'low' || value === 'verylow';
}

function supportsEsModules(): boolean {
  try {
    return 'noModule' in document.createElement('script');
  } catch {
    return true;
  }
}

function getQueryOverride(): QualityTier | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('quality')?.toLowerCase() ?? null;
    if (isValidTier(raw)) {
      return raw;
    }
  } catch {
    // Ignore malformed query string
  }
  return null;
}

function getSavedTier(): QualityTier | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (isValidTier(raw)) {
      return raw;
    }
  } catch {
    // localStorage may be blocked
  }
  return null;
}

function saveTier(tier: QualityTier) {
  try {
    window.localStorage.setItem(STORAGE_KEY, tier);
  } catch {
    // localStorage may be blocked
  }
}

function applyTierToDom(tier: QualityTier) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.quality = tier;
  }
}

function emitNotice(visible: boolean) {
  slowNoticeVisible = visible;
  noticeListeners.forEach((fn) => fn(visible));
}

function triggerSlowNotice() {
  if (!ENABLE_SAFETY_NETS || slowNoticeDismissed || slowNoticeVisible) return;
  emitNotice(true);
}

export function dismissSlowNotice() {
  slowNoticeDismissed = true;
  if (slowLoadTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(slowLoadTimer);
    slowLoadTimer = null;
  }
  if (slowNoticeVisible) {
    emitNotice(false);
  }
}

export function subscribeSlowNotice(listener: (visible: boolean) => void): () => void {
  noticeListeners.add(listener);
  return () => {
    noticeListeners.delete(listener);
  };
}

export function useSlowNotice(): boolean {
  const [visible, setVisible] = useState<boolean>(() => slowNoticeVisible);

  useEffect(() => {
    setVisible(slowNoticeVisible);
    return subscribeSlowNotice(setVisible);
  }, []);

  return visible;
}

function redirectToVeryLow() {
  if (typeof window === 'undefined') return;
  try {
    const path = window.location.pathname || '';
    if (!path.endsWith('/lite.html')) {
      window.location.replace('/lite.html');
    }
  } catch {
    window.location.href = '/lite.html';
  }
}

function detectInitialTier(): QualityTier {
  if (typeof window === 'undefined') return DEFAULT_TIER;

  // Browsers without ES module support cannot run the main app at all.
  if (ENABLE_SAFETY_NETS && !supportsEsModules()) {
    redirectToVeryLow();
    return 'verylow';
  }

  // Explicit URL parameter takes precedence so links from /lite.html (/?quality=medium)
  // and test overrides are never trapped by an older saved choice (e.g. saved "verylow").
  const queryOverride = getQueryOverride();
  if (queryOverride) {
    tierLockedByUserOrQuery = true;
    if (queryOverride === 'verylow') {
      redirectToVeryLow();
    }
    return queryOverride;
  }

  // Saved choice made via the Quality selector.
  const saved = getSavedTier();
  if (saved) {
    tierLockedByUserOrQuery = true;
    if (saved === 'verylow') {
      redirectToVeryLow();
    }
    return saved;
  }

  // Accessibility rule (always active, independent of ENABLE_SAFETY_NETS):
  // start at Low if the visitor prefers reduced motion. Checked once on load, never saved.
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'low';
    }
  } catch {
    // Ignore matchMedia errors
  }

  // Default for all first-time visitors: fixed Medium (no device detection).
  return DEFAULT_TIER;
}

export function getQualityTier(): QualityTier {
  if (currentTier === null) {
    currentTier = detectInitialTier();
    applyTierToDom(currentTier);
  }
  return currentTier;
}

export function setQualityTier(tier: QualityTier): QualityTier {
  tierLockedByUserOrQuery = true;
  saveTier(tier);
  currentTier = tier;
  applyTierToDom(tier);
  if (tier === 'low' || tier === 'verylow') {
    dismissSlowNotice();
  }
  listeners.forEach((fn) => fn(tier));
  if (tier === 'verylow') {
    redirectToVeryLow();
  }
  return tier;
}

export function stepDownQualityTier(): QualityTier {
  const prev = getQualityTier();
  if (tierLockedByUserOrQuery || prev === 'low' || prev === 'verylow') return prev;
  const next: QualityTier = prev === 'high' ? 'medium' : 'low';
  currentTier = next;
  applyTierToDom(next);
  listeners.forEach((fn) => fn(next));
  return next;
}

export function subscribeQualityTier(listener: (tier: QualityTier) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Safety nets (controlled by ENABLE_SAFETY_NETS):
 * - 6-second slow-load detector shows a closable notice near the Quality selector.
 * - Lightweight FPS watchdog steps down one level (high -> medium -> low) if FPS < 40,
 *   never steps up, never saves to localStorage, and shows the closable notice.
 */
export function startQualityWatchdog() {
  if (typeof window === 'undefined' || watchdogStarted) return;
  if (!ENABLE_SAFETY_NETS) return;
  watchdogStarted = true;

  const tier = getQualityTier();

  // Slow-load check: if still loading after 6s (or finished after 6s), offer lighter modes.
  if (!slowNoticeDismissed && tier !== 'verylow') {
    const checkSlowLoad = () => {
      if (slowNoticeDismissed || getQualityTier() === 'verylow') return;
      if (document.readyState !== 'complete' || performance.now() > SLOW_LOAD_MS) {
        triggerSlowNotice();
      }
    };
    if (document.readyState !== 'complete') {
      slowLoadTimer = window.setTimeout(() => {
        slowLoadTimer = null;
        if (document.readyState !== 'complete' && getQualityTier() !== 'verylow') {
          triggerSlowNotice();
        }
      }, SLOW_LOAD_MS);
      window.addEventListener(
        'load',
        () => {
          if (slowLoadTimer !== null) {
            window.clearTimeout(slowLoadTimer);
            slowLoadTimer = null;
          }
          checkSlowLoad();
        },
        {once: true},
      );
    } else if (performance.now() > SLOW_LOAD_MS) {
      triggerSlowNotice();
    }
  }

  if (tierLockedByUserOrQuery || tier === 'low' || tier === 'verylow') return;

  let rafId = 0;
  let frameCount = 0;
  let windowStart = performance.now();
  let checkCount = 0;
  const MAX_AUTO_CHECKS = 8;

  const tick = (now: number) => {
    const activeTier = getQualityTier();
    if (document.hidden || activeTier === 'low' || activeTier === 'verylow' || tierLockedByUserOrQuery) {
      windowStart = now;
      frameCount = 0;
      return;
    }

    frameCount += 1;
    const elapsed = now - windowStart;
    const targetWindow = checkCount === 0 ? 1100 : 2500;

    if (elapsed >= targetWindow) {
      const fps = (frameCount * 1000) / elapsed;
      checkCount += 1;
      frameCount = 0;
      windowStart = now;

      if (fps < 40) {
        stepDownQualityTier();
        triggerSlowNotice();
      }

      const nextTier = getQualityTier();
      if (nextTier === 'low' || nextTier === 'verylow' || checkCount >= MAX_AUTO_CHECKS) {
        return;
      }
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  const onVisibility = () => {
    const activeTier = getQualityTier();
    if (
      !document.hidden &&
      !tierLockedByUserOrQuery &&
      activeTier !== 'low' &&
      activeTier !== 'verylow' &&
      checkCount < MAX_AUTO_CHECKS
    ) {
      windowStart = performance.now();
      frameCount = 0;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility, {passive: true});
}

export function useQualityTier(): QualityTier {
  const [tier, setTier] = useState<QualityTier>(() => getQualityTier());

  useEffect(() => {
    setTier(getQualityTier());
    return subscribeQualityTier(setTier);
  }, []);

  return tier;
}

export function getCappedDpr(tier: QualityTier): number {
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (tier === 'low' || tier === 'verylow') return 1;
  if (tier === 'medium') return Math.min(raw, 1.25);
  return Math.min(raw, 2);
}

export function pickStoryImageSrc(basePath: string, tier: QualityTier): string {
  const width = tier === 'high' ? 1600 : tier === 'medium' ? 800 : 400;
  return `${basePath}-${width}.webp`;
}

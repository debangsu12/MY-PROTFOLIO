import {useEffect, useState} from 'react';

export type QualityTier = 'high' | 'medium' | 'lite';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
};

let currentTier: QualityTier | null = null;
let tierLockedByQuery = false;
let watchdogStarted = false;
const listeners = new Set<(tier: QualityTier) => void>();

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function getQueryOverride(): QualityTier | null {
  try {
    const param = new URLSearchParams(window.location.search).get('quality');
    if (param === 'high' || param === 'medium' || param === 'lite') {
      return param;
    }
  } catch {
    // Ignore malformed query
  }
  return null;
}

function applyTierToDom(tier: QualityTier) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.quality = tier;
  }
}

function detectInitialTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';

  const override = getQueryOverride();
  if (override) {
    tierLockedByQuery = true;
    return override;
  }

  const nav = navigator as NavigatorWithHints;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;

  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const cores =
    typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
  const saveData = Boolean(conn?.saveData);
  const effType = conn?.effectiveType;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Force lite on any weak-device, slow-network, data-saver, reduced-motion, or no-WebGL signal
  if (
    (memory !== undefined && memory <= 2) ||
    (cores !== undefined && cores <= 4) ||
    saveData ||
    effType === 'slow-2g' ||
    effType === '2g' ||
    effType === '3g' ||
    reducedMotion ||
    !hasWebGL()
  ) {
    return 'lite';
  }

  // Medium for in-between devices or missing memory/core hints
  if (
    (memory !== undefined && memory <= 4) ||
    (cores !== undefined && cores <= 6) ||
    (memory === undefined && cores === undefined)
  ) {
    return 'medium';
  }

  return 'high';
}

export function getQualityTier(): QualityTier {
  if (currentTier === null) {
    currentTier = detectInitialTier();
    applyTierToDom(currentTier);
  }
  return currentTier;
}

export function stepDownQualityTier(): QualityTier {
  const prev = getQualityTier();
  if (tierLockedByQuery || prev === 'lite') return prev;
  const next: QualityTier = prev === 'high' ? 'medium' : 'lite';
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
 * Starts a lightweight frame-rate watchdog:
 * - Probes FPS during the first ~1 second of active frames.
 * - Keeps watching periodically during active interaction/visible tab.
 * - Steps tier down if FPS drops below 40. Never steps back up in the same visit.
 */
export function startQualityWatchdog() {
  if (typeof window === 'undefined' || watchdogStarted) return;
  watchdogStarted = true;

  const tier = getQualityTier();
  if (tierLockedByQuery || tier === 'lite') return;

  let rafId = 0;
  let frameCount = 0;
  let windowStart = performance.now();
  let checkCount = 0;
  const MAX_AUTO_CHECKS = 8;

  const tick = (now: number) => {
    if (document.hidden || getQualityTier() === 'lite') {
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
      }

      if (getQualityTier() === 'lite' || checkCount >= MAX_AUTO_CHECKS) {
        return;
      }
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  const onVisibility = () => {
    if (!document.hidden && getQualityTier() !== 'lite' && checkCount < MAX_AUTO_CHECKS) {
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
  if (tier === 'lite') return 1;
  if (tier === 'medium') return Math.min(raw, 1.25);
  return Math.min(raw, 2);
}

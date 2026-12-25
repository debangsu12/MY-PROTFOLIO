import {useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {getCappedDpr, getQualityTier} from '../utils/quality';

gsap.registerPlugin(ScrollTrigger);

const PORTRAIT_SRC = '/assets/story/portrait-halo-800.webp';
const PORTRAIT_ALT = 'Portrait of Debangsu Chakraborty';
const DISPLAY_NAME = 'Debangsu Chakraborty';
const DISPLAY_LINE = 'Curiosity first. Craft always.';

// Exact approved word list (no extra words, claims, or awards)
const WORDS = [
  'Creator',
  'Editor',
  'Designer',
  'Retoucher',
  '3D Artist',
  'Storyteller',
  'Strategist',
  'Student',
  'Curious',
  'Builder',
  'Imagination',
  'Detail',
  'Craft',
  'Innovation',
  'Explorer',
  'Learner',
  'Problem Solver',
  'Visual Thinker',
  'Technology',
  'Future',
] as const;

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ012345678901';
const SCRAMBLE_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// Warm editorial ink + accent palette on bright cream background
const INK_BROWN = '#2b211a';
const ACCENTS = ['#c94a38', '#c27612', '#4349a8', '#0f8375'] as const;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TextParticle {
  text: string;
  isWord: boolean;
  // Normalized free-floating start coordinates (-0.5..0.5 relative to viewport)
  sx: number;
  sy: number;
  // Curved Bezier control offset for magnetic convergence
  ctrlX: number;
  ctrlY: number;
  // Target normalized coordinates inside portrait box (-0.5..0.5)
  tx: number;
  ty: number;
  // Visual attributes
  depth: number; // 0.25..1.0
  driftAmpX: number;
  driftAmpY: number;
  driftSpeed: number;
  phase: number;
  startSize: number;
  targetSize: number;
  color: string;
  sampleTint: string;
  lum: number;
  delay: number;
  meltDirX: number;
  meltDirY: number;
}

interface SampledPoint {
  nx: number;
  ny: number;
  lum: number;
  r: number;
  g: number;
  b: number;
}

function samplePortrait(img: HTMLImageElement, cols: number, rows: number): SampledPoint[] {
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const octx = off.getContext('2d', {willReadFrequently: true});
  if (!octx) return [];

  // Crop square from top-center so face & shoulders align nicely
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const side = Math.min(iw, ih);
  const sx = (iw - side) * 0.5;
  const sy = 0;

  octx.clearRect(0, 0, cols, rows);
  octx.drawImage(img, sx, sy, side, side, 0, 0, cols, rows);
  const imgData = octx.getImageData(0, 0, cols, rows).data;

  const points: SampledPoint[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      const a = imgData[idx + 3];
      if (a < 40) continue;

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      // Include subject & subtle red halo, exclude pure flat black edges
      const isForeground = r + g + b > 24 || lum > 0.04;
      if (!isForeground) continue;

      points.push({
        nx: (x + 0.5) / cols - 0.5,
        ny: (y + 0.5) / rows - 0.5,
        lum,
        r,
        g,
        b,
      });
    }
  }
  return points;
}

function buildParticlesFromPoints(
  points: SampledPoint[],
  isCompact: boolean
): TextParticle[] {
  const rng = mulberry32(902104);
  const maxCount =
    getQualityTier() === 'medium'
      ? isCompact ? 75 : 180
      : isCompact ? 135 : 360;

  // Shuffle deterministically before sub-sampling so coverage stays even
  const pool = points.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  // Fallback synthetic oval points if image pixels couldn't be sampled
  const usable: SampledPoint[] =
    pool.length > 24
      ? pool.slice(0, maxCount)
      : Array.from({length: isCompact ? 110 : 240}, () => {
          const ang = rng() * Math.PI * 2;
          const rad = Math.sqrt(rng()) * 0.42;
          return {
            nx: Math.cos(ang) * rad * 0.85,
            ny: Math.sin(ang) * rad,
            lum: Math.max(0.15, 0.85 - rad * 1.4),
            r: 80,
            g: 56,
            b: 42,
          };
        });

  const particles: TextParticle[] = [];
  let wordCursor = 0;

  for (let i = 0; i < usable.length; i++) {
    const pt = usable[i];
    // Bright areas of the portrait get LARGE words; dark areas get small dense letters/digits
    const isBright = pt.lum >= 0.42;
    const isWord = isBright && (i % (isCompact ? 3 : 2) === 0 || rng() > 0.48);

    const text = isWord
      ? WORDS[wordCursor++ % WORDS.length]
      : GLYPHS[Math.floor(rng() * GLYPHS.length)];

    // Blend sampled portrait hue softly with warm editorial dark brown so text stays readable on cream
    const isAccent = rng() < 0.24;
    const baseColor = isAccent ? ACCENTS[Math.floor(rng() * ACCENTS.length)] : INK_BROWN;
    const mixR = Math.round(lerp(43, pt.r, 0.34));
    const mixG = Math.round(lerp(33, pt.g, 0.34));
    const mixB = Math.round(lerp(26, pt.b, 0.34));
    const sampleTint = isAccent ? baseColor : `rgb(${mixR},${mixG},${mixB})`;

    const depth = 0.28 + rng() * 0.72;
    const mag = Math.hypot(pt.nx, pt.ny) || 0.25;
    const sx = (rng() - 0.5) * 1.12;
    const sy = (rng() - 0.5) * 1.06;

    // Perpendicular swirl for curved magnetic convergence paths
    const dx = pt.nx - sx;
    const dy = pt.ny - sy;
    const curveSide = rng() > 0.5 ? 1 : -1;
    const curveAmt = 0.14 + rng() * 0.26;
    const ctrlX = (sx + pt.nx) * 0.5 - dy * curveAmt * curveSide;
    const ctrlY = (sy + pt.ny) * 0.5 + dx * curveAmt * curveSide;

    const startSize = isWord
      ? (isCompact ? 11 : 13) + depth * (isCompact ? 12 : 22)
      : (isCompact ? 9 : 10) + depth * (isCompact ? 7 : 10);

    // Bright areas = bold larger words; dark areas = crisp smaller characters
    const targetSize = isWord
      ? (isCompact ? 9.5 : 10.5) + pt.lum * (isCompact ? 5.5 : 8.5)
      : (isCompact ? 8.5 : 9) + (1 - pt.lum) * (isCompact ? 2 : 3);

    particles.push({
      text,
      isWord,
      sx,
      sy,
      ctrlX,
      ctrlY,
      tx: pt.nx,
      ty: pt.ny,
      depth,
      driftAmpX: 12 + depth * 28,
      driftAmpY: 10 + depth * 22,
      driftSpeed: 0.35 + rng() * 0.45,
      phase: rng() * Math.PI * 2,
      startSize,
      targetSize,
      color: baseColor,
      sampleTint,
      lum: pt.lum,
      delay: rng() * 0.14,
      meltDirX: pt.nx / mag,
      meltDirY: pt.ny / mag,
    });
  }

  return particles;
}

export function PortraitWordReveal() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [imgStatus, setImgStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (prefersReduced) return;
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    // Offscreen caches for silky-smooth 60fps portrait slice glitch & RGB split
    const photoCache = document.createElement('canvas');
    const photoCtx = photoCache.getContext('2d');
    const coralCache = document.createElement('canvas');
    const coralCtx = coralCache.getContext('2d');
    const tealCache = document.createElement('canvas');
    const tealCtx = tealCache.getContext('2d');

    let W = stage.clientWidth || window.innerWidth;
    let H = stage.clientHeight || 540;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 768;
    let boxSize = Math.min(W * 0.72, H * 0.56, 440);
    let boxX = (W - boxSize) * 0.5;
    let boxY = (H - boxSize) * 0.5 - 24;

    let loadedImg: HTMLImageElement | null = null;
    let particles: TextParticle[] = [];

    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
      smoothX: -9999,
      smoothY: -9999,
    };

    const rebuildPhotoCaches = () => {
      if (!loadedImg || !photoCtx || !coralCtx || !tealCtx) return;
      const cacheSize = Math.max(120, Math.round(boxSize * Math.min(dpr, 1.5)));
      photoCache.width = cacheSize;
      photoCache.height = cacheSize;
      coralCache.width = cacheSize;
      coralCache.height = cacheSize;
      tealCache.width = cacheSize;
      tealCache.height = cacheSize;

      const iw = loadedImg.naturalWidth || loadedImg.width;
      const ih = loadedImg.naturalHeight || loadedImg.height;
      const side = Math.min(iw, ih);
      const sx = (iw - side) * 0.5;
      const sy = 0;

      photoCtx.clearRect(0, 0, cacheSize, cacheSize);
      photoCtx.drawImage(loadedImg, sx, sy, side, side, 0, 0, cacheSize, cacheSize);

      // Pre-tinted coral & teal offset layers for crisp light-background RGB glitch splits
      coralCtx.clearRect(0, 0, cacheSize, cacheSize);
      coralCtx.drawImage(photoCache, 0, 0);
      coralCtx.globalCompositeOperation = 'source-atop';
      coralCtx.fillStyle = 'rgba(216, 75, 62, 0.52)';
      coralCtx.fillRect(0, 0, cacheSize, cacheSize);
      coralCtx.globalCompositeOperation = 'source-over';

      tealCtx.clearRect(0, 0, cacheSize, cacheSize);
      tealCtx.drawImage(photoCache, 0, 0);
      tealCtx.globalCompositeOperation = 'source-atop';
      tealCtx.fillStyle = 'rgba(13, 141, 128, 0.52)';
      tealCtx.fillRect(0, 0, cacheSize, cacheSize);
      tealCtx.globalCompositeOperation = 'source-over';
    };

    const rebuildParticles = () => {
      const cols = isCompact ? 26 : 44;
      const rows = isCompact ? 26 : 44;
      const pts = loadedImg ? samplePortrait(loadedImg, cols, rows) : [];
      particles = buildParticlesFromPoints(pts, isCompact);
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = getCappedDpr(getQualityTier());
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCompact = W < 768;
      boxSize = Math.min(W * (nextCompact ? 0.8 : 0.62), H * 0.6, 440);
      boxX = (W - boxSize) * 0.5;
      boxY = Math.max(24, (H - boxSize) * 0.44 - (nextCompact ? 10 : 18));

      if (nextCompact !== isCompact || particles.length === 0) {
        isCompact = nextCompact;
        rebuildParticles();
      }
      rebuildPhotoCaches();
    };

    // Load Debangsu's exact portrait to sample pixel luminance & build RGB glitch caches
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loadedImg = img;
      setImgStatus('ready');
      rebuildParticles();
      rebuildPhotoCaches();
    };
    img.onerror = () => {
      setImgStatus('error');
      rebuildParticles();
    };
    img.src = PORTRAIT_SRC;

    const drawGlitchPhotoSlices = (
      p: number,
      t: number,
      revealAlpha: number,
      glitchAmt: number
    ) => {
      if (!loadedImg || revealAlpha <= 0.005) return;
      const cacheSize = photoCache.width;
      if (cacheSize < 4) return;

      ctx.save();
      // Rounded portrait frame clip
      const r = 16;
      ctx.beginPath();
      ctx.moveTo(boxX + r, boxY);
      ctx.lineTo(boxX + boxSize - r, boxY);
      ctx.quadraticCurveTo(boxX + boxSize, boxY, boxX + boxSize, boxY + r);
      ctx.lineTo(boxX + boxSize, boxY + boxSize - r);
      ctx.quadraticCurveTo(boxX + boxSize, boxY + boxSize, boxX + boxSize - r, boxY + boxSize);
      ctx.lineTo(boxX + r, boxY + boxSize);
      ctx.quadraticCurveTo(boxX, boxY + boxSize, boxX, boxY + boxSize - r);
      ctx.lineTo(boxX, boxY + r);
      ctx.quadraticCurveTo(boxX, boxY, boxX + r, boxY);
      ctx.closePath();
      ctx.clip();

      if (glitchAmt < 0.03) {
        // Calm sharp final photo
        ctx.globalAlpha = revealAlpha;
        ctx.drawImage(photoCache, boxX, boxY, boxSize, boxSize);
      } else {
        const slices = isCompact ? 10 : 16;
        const srcSliceH = cacheSize / slices;
        const dstSliceH = boxSize / slices;

        // Horizontal slice shifts + RGB coral/teal split offsets
        for (let s = 0; s < slices; s++) {
          const wave = Math.sin(s * 3.17 + Math.floor(t * 24) * 1.7 + p * 60);
          const strongShift = Math.abs(wave) > 0.45 ? wave : wave * 0.25;
          const shiftX = strongShift * glitchAmt * (isCompact ? 22 : 34);
          const rgbSplit = glitchAmt * (isCompact ? 8 : 13);
          const sy = s * srcSliceH;
          const dy = boxY + s * dstSliceH;

          // Coral offset left
          ctx.globalAlpha = revealAlpha * Math.min(0.65, glitchAmt * 0.72);
          ctx.drawImage(
            coralCache,
            0,
            sy,
            cacheSize,
            srcSliceH + 1,
            boxX + shiftX - rgbSplit,
            dy,
            boxSize,
            dstSliceH + 1
          );
          // Teal offset right
          ctx.drawImage(
            tealCache,
            0,
            sy,
            cacheSize,
            srcSliceH + 1,
            boxX + shiftX + rgbSplit,
            dy,
            boxSize,
            dstSliceH + 1
          );
          // Main shifted photo slice
          ctx.globalAlpha = revealAlpha;
          ctx.drawImage(
            photoCache,
            0,
            sy,
            cacheSize,
            srcSliceH + 1,
            boxX + shiftX,
            dy,
            boxSize,
            dstSliceH + 1
          );
        }

        // Crisp dark warm-brown scan lines visible on the light cream frame
        ctx.globalAlpha = glitchAmt * 0.26;
        ctx.fillStyle = '#241914';
        const lineGap = 6;
        const scrollOff = Math.floor(t * 60) % lineGap;
        for (let ly = boxY + scrollOff; ly < boxY + boxSize; ly += lineGap) {
          ctx.fillRect(boxX, ly, boxSize, 1.5);
        }
      }

      ctx.restore();
    };

    const drawScene = (p: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Bright, cozy warm cream background (never dark)
      const bg = ctx.createRadialGradient(
        W * 0.5,
        H * 0.45,
        Math.min(W, H) * 0.08,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.76
      );
      bg.addColorStop(0, '#fffaf2');
      bg.addColorStop(0.55, '#faf3e8');
      bg.addColorStop(1, '#f3e7d5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Stage timing
      // Stage 1: 0.00 - 0.30 (Words floating across whole screen + pointer repulsion)
      // Stage 2: 0.30 - 0.65 (Collecting magnetically along curved paths into text portrait)
      // Stage 3: 0.65 - 0.85 (Two RGB coral/teal glitch bursts snapping closer to real photo)
      // Stage 4: 0.85 - 1.00 (Real sharp photo cuts in, characters melt away, name & line rest)
      const collectGlobal = smoothstep(0.28, 0.65, p);

      // Two distinct glitch pulses in Stage 3
      const pulse1 = Math.sin(clamp01((p - 0.66) / 0.085) * Math.PI);
      const pulse2 = Math.sin(clamp01((p - 0.76) / 0.085) * Math.PI);
      const glitchAmt = Math.max(pulse1 * 0.95, pulse2 * 1.15);

      // Photo fades in progressively across the two glitch snaps, then cuts in sharply at 0.85
      const photoBaseAlpha =
        p < 0.66
          ? 0
          : p < 0.75
            ? smoothstep(0.67, 0.74, p) * 0.38
            : p < 0.85
              ? lerp(0.38, 0.76, smoothstep(0.75, 0.84, p))
              : smoothstep(0.84, 0.88, p);

      const meltOut = smoothstep(0.84, 0.95, p);
      const flicker = glitchAmt > 0.2 && Math.sin(t * 95 + p * 180) > 0.72 ? 0.82 : 1;

      // Soft border backing during Stage 2–4 so portrait frame feels refined & crisp on cream
      if (photoBaseAlpha > 0.01) {
        ctx.save();
        ctx.shadowColor = 'rgba(43, 33, 26, 0.16)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 14;
        ctx.fillStyle = '#100c0b';
        ctx.globalAlpha = photoBaseAlpha;
        const r = 16;
        ctx.beginPath();
        ctx.moveTo(boxX + r, boxY);
        ctx.lineTo(boxX + boxSize - r, boxY);
        ctx.quadraticCurveTo(boxX + boxSize, boxY, boxX + boxSize, boxY + r);
        ctx.lineTo(boxX + boxSize, boxY + boxSize - r);
        ctx.quadraticCurveTo(boxX + boxSize, boxY + boxSize, boxX + boxSize - r, boxY + boxSize);
        ctx.lineTo(boxX + r, boxY + boxSize);
        ctx.quadraticCurveTo(boxX, boxY + boxSize, boxX, boxY + boxSize - r);
        ctx.lineTo(boxX, boxY + r);
        ctx.quadraticCurveTo(boxX, boxY, boxX + r, boxY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw photo with glitch splits/slices underneath melting text
      drawGlitchPhotoSlices(p, t, photoBaseAlpha * flicker, glitchAmt);

      // Draw subtle global light-background scanline flash during glitch pulses
      if (glitchAmt > 0.1) {
        ctx.save();
        ctx.fillStyle = '#2b211a';
        ctx.globalAlpha = glitchAmt * 0.07;
        const bandY = ((t * 240) % H);
        ctx.fillRect(0, bandY, W, 18);
        ctx.fillStyle = '#d84b3e';
        ctx.globalAlpha = glitchAmt * 0.06;
        ctx.fillRect(0, (bandY + H * 0.42) % H, W, 5);
        ctx.restore();
      }

      // Draw floating / collecting / glitching / melting typography particles
      const textGlobalAlpha = (1 - meltOut) * flicker;
      if (textGlobalAlpha > 0.01) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const scrambleStep = Math.floor(t * 22);
        const repulseRadius = isCompact ? 85 : 140;

        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const localCollect = easeInOutCubic(
            clamp01((collectGlobal - pt.delay * 0.65) / Math.max(0.2, 1 - pt.delay * 0.65))
          );

          // Free-floating Stage 1 position with slow organic drift
          let freeX = W * 0.5 + pt.sx * W + Math.sin(t * pt.driftSpeed + pt.phase) * pt.driftAmpX;
          let freeY = H * 0.5 + pt.sy * H + Math.cos(t * pt.driftSpeed * 0.85 + pt.phase) * pt.driftAmpY;

          // Gentle pointer / touch repulsion during Stage 1
          if (pointer.active && localCollect < 0.75) {
            const dx = freeX - pointer.smoothX;
            const dy = freeY - pointer.smoothY;
            const dist = Math.hypot(dx, dy);
            if (dist < repulseRadius && dist > 1) {
              const force = (1 - dist / repulseRadius) * (1 - localCollect) * 44 * pt.depth;
              freeX += (dx / dist) * force;
              freeY += (dy / dist) * force;
            }
          }

          // Target portrait pixel coordinate
          const targX = boxX + (pt.tx + 0.5) * boxSize;
          const targY = boxY + (pt.ty + 0.5) * boxSize;

          // Quadratic Bezier curved magnetic path
          const cpX = W * 0.5 + pt.ctrlX * Math.min(W, H) * 1.15;
          const cpY = H * 0.5 + pt.ctrlY * Math.min(W, H) * 1.05;
          const mt = 1 - localCollect;
          let x = mt * mt * freeX + 2 * mt * localCollect * cpX + localCollect * localCollect * targX;
          let y = mt * mt * freeY + 2 * mt * localCollect * cpY + localCollect * localCollect * targY;

          // Melt outward gently around the sharp revealed portrait in Stage 4
          if (meltOut > 0.005) {
            const meltDist = meltOut * meltOut * (boxSize * 0.34 + pt.depth * 85);
            x += pt.meltDirX * meltDist;
            y += pt.meltDirY * meltDist;
          }

          // Stage 3 horizontal slice displacement on the text portrait
          let rowShift = 0;
          if (glitchAmt > 0.08) {
            const band = Math.floor((pt.ty + 0.5) * 14);
            rowShift = Math.sin(band * 2.7 + scrambleStep * 1.9) * glitchAmt * (isCompact ? 18 : 28);
            x += rowShift;
          }

          const size = lerp(pt.startSize, pt.targetSize, localCollect);
          const fontWeight = pt.isWord ? (localCollect > 0.5 ? 700 : 600) : 500;
          ctx.font = `${fontWeight} ${size.toFixed(1)}px ${
            pt.isWord ? '"Outfit", system-ui, sans-serif' : '"IBM Plex Mono", monospace'
          }`;

          // Stage 1 depth softness (far particles softer alpha), Stage 2 sharpens into portrait
          const depthAlpha = lerp(0.32 + pt.depth * 0.65, 0.8 + pt.lum * 0.18, localCollect);
          const alpha = depthAlpha * textGlobalAlpha;

          // Temporary character scrambling during Stage 3 glitch peaks
          let displayText = pt.text;
          if (glitchAmt > 0.42 && (i + scrambleStep) % 5 === 0) {
            const idx = (i * 7 + scrambleStep) % SCRAMBLE_POOL.length;
            displayText = SCRAMBLE_POOL[idx];
          }

          // RGB coral/teal glitch split copies visible on warm cream background
          if (glitchAmt > 0.16 && (pt.isWord || i % 2 === 0)) {
            const offX = glitchAmt * 5.5;
            ctx.globalAlpha = alpha * 0.42;
            ctx.fillStyle = '#d84b3e';
            ctx.fillText(displayText, x - offX, y);
            ctx.fillStyle = '#0d8d80';
            ctx.fillText(displayText, x + offX, y);
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = localCollect > 0.45 ? pt.sampleTint : pt.color;
          ctx.fillText(displayText, x, y);
        }
        ctx.globalAlpha = 1;
      }

      // Stage 4: reveal crisp HTML real name & line beneath the settled portrait
      if (captionRef.current) {
        const capA = smoothstep(0.86, 0.94, p);
        captionRef.current.style.opacity = capA.toFixed(3);
        captionRef.current.style.transform = `translate3d(0, ${((1 - capA) * 14).toFixed(1)}px, 0)`;
      }

      // Sync crisp native <img> accessibility & final ultra-sharp layer at rest
      if (imgRef.current) {
        const nativeA = smoothstep(0.92, 0.98, p);
        imgRef.current.style.opacity = nativeA.toFixed(3);
        imgRef.current.style.left = `${boxX}px`;
        imgRef.current.style.top = `${boxY}px`;
        imgRef.current.style.width = `${boxSize}px`;
        imgRef.current.style.height = `${boxSize}px`;
      }
      if (captionRef.current) {
        captionRef.current.style.top = `${boxY + boxSize + 24}px`;
      }
    };

    resize();

    const state = {
      targetP: 0,
      p: 0,
      visible: false,
      rafId: 0,
      lastTs: performance.now(),
      startTs: performance.now(),
    };

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top 64px',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.targetP = self.progress;
      },
    });
    state.targetP = trigger.progress;
    state.p = trigger.progress;

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.active = true;
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    stage.addEventListener('pointermove', onPointerMove, {passive: true});
    stage.addEventListener('pointerleave', onPointerLeave, {passive: true});

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[0]?.isIntersecting ?? false;
        if (nextVis && !state.visible) {
          state.lastTs = performance.now();
        }
        state.visible = nextVis;
      },
      {rootMargin: '140px 0px'}
    );
    io.observe(track);

    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize);
      ro.observe(stage);
    } else {
      globalThis.addEventListener('resize', resize);
    }

    const tick = (ts: number) => {
      state.rafId = requestAnimationFrame(tick);
      if (!state.visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - state.lastTs) / 1000));
      state.lastTs = ts;
      const t = (ts - state.startTs) / 1000;

      const damp = 1 - Math.exp(-9.5 * dt);
      state.p = lerp(state.p, state.targetP, damp);
      if (Math.abs(state.p - state.targetP) < 0.0004) state.p = state.targetP;

      if (pointer.active) {
        if (pointer.smoothX < -1000) {
          pointer.smoothX = pointer.x;
          pointer.smoothY = pointer.y;
        } else {
          pointer.smoothX = lerp(pointer.smoothX, pointer.x, 1 - Math.exp(-10 * dt));
          pointer.smoothY = lerp(pointer.smoothY, pointer.y, 1 - Math.exp(-10 * dt));
        }
      }

      drawScene(state.p, t);
    };

    drawScene(state.p, 0);
    state.rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(state.rafId);
      trigger.kill();
      io.disconnect();
      ro?.disconnect();
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      globalThis.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  // Accessible reduced-motion view: show final photo, name, and line immediately
  if (prefersReduced) {
    return (
      <div className="flex w-full flex-col items-center justify-center bg-[#faf3e8] px-6 py-16 text-center sm:py-24">
        <div className="h-[min(78vw,380px)] w-[min(78vw,380px)] overflow-hidden rounded-2xl border border-[#2b211a]/12 bg-black shadow-[0_18px_42px_-18px_rgba(43,33,26,0.28)]">
          <img
            src={PORTRAIT_SRC}
            alt={PORTRAIT_ALT}
            className="h-full w-full object-cover object-top"
          />
        </div>
        <h3 className="mt-7 font-display text-2xl font-bold tracking-[-0.02em] text-[#2b211a] sm:text-3xl">
          {DISPLAY_NAME}
        </h3>
        <p className="mt-2 text-sm font-medium tracking-[0.02em] text-[#2b211a]/72 sm:text-base">
          {DISPLAY_LINE}
        </p>
      </div>
    );
  }

  return (
    <div ref={trackRef} className="relative w-full min-h-[240svh] md:min-h-[300svh]">
      <div
        ref={stageRef}
        className="sticky top-16 h-[calc(100svh-4rem)] min-h-[500px] w-full overflow-hidden border-b border-rule"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full touch-pan-y"
        />

        {/* Ultra-sharp accessible native <img> fading in cleanly on Stage 4 */}
        {imgStatus !== 'error' ? (
          <img
            ref={imgRef}
            src={PORTRAIT_SRC}
            alt={PORTRAIT_ALT}
            style={{opacity: 0}}
            className="pointer-events-none absolute rounded-2xl object-cover object-top shadow-[0_20px_48px_-20px_rgba(43,33,26,0.3)]"
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="rounded-xl border border-dashed border-[#2b211a]/30 bg-[#fffaf2] px-6 py-4 text-center text-sm text-[#2b211a]">
              {PORTRAIT_ALT}
            </div>
          </div>
        )}

        {/* Stage 4 calm centered caption: exact name & line */}
        <div
          ref={captionRef}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-x-0 z-10 px-6 text-center will-change-transform"
        >
          <p className="font-display text-2xl font-bold tracking-[-0.02em] text-[#2b211a] sm:text-3xl">
            {DISPLAY_NAME}
          </p>
          <p className="mt-1.5 text-sm font-medium tracking-[0.02em] text-[#2b211a]/75 sm:text-base">
            {DISPLAY_LINE}
          </p>
        </div>
      </div>
    </div>
  );
}

import {useEffect, useMemo, useRef} from 'react';
import {getCappedDpr, getQualityTier} from '../utils/quality';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface BeatSegment {
  text: string;
  accentColor?: string;
}

interface BeatSpec {
  start: number;
  end: number;
  segments: BeatSegment[];
}

// Exact verbatim sentence split into four scroll-timed beats (concatenates character-for-character
// to the user's quote with zero extra words, labels, headings, or numbers).
const BEATS: BeatSpec[] = [
  {
    start: 0.65,
    end: 0.735,
    segments: [
      {text: 'IMAGINATION', accentColor: '#c94a38'},
      {text: ' MAY INTRODUCE AN IDEA,'},
    ],
  },
  {
    start: 0.735,
    end: 0.815,
    segments: [
      {text: ' BUT '},
      {text: 'RESEARCH', accentColor: '#167a69'},
      {text: ' GIVES IT PERSPECTIVE,'},
    ],
  },
  {
    start: 0.815,
    end: 0.895,
    segments: [
      {text: ' '},
      {text: 'PLANNING', accentColor: '#b86f14'},
      {text: ' GIVES IT DIRECTION,'},
    ],
  },
  {
    start: 0.895,
    end: 0.965,
    segments: [
      {text: ' AND THOUGHTFUL '},
      {text: 'EXECUTION', accentColor: '#b8325b'},
      {text: ' GIVES IT MEANING.'},
    ],
  },
];

const ACCENT_HEX = ['#d45242', '#c07a14', '#c43862', '#1a8a76'];
const INK_HEX = '#2a201a';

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

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

function mixRgb(a: [number, number, number], b: [number, number, number], t: number) {
  const c = clamp01(t);
  return `rgb(${Math.round(lerp(a[0], b[0], c))},${Math.round(lerp(a[1], b[1], c))},${Math.round(
    lerp(a[2], b[2], c)
  )})`;
}

// Stylized original brain side-silhouette polygon (normalized roughly within [-1.05..1.05, -0.78..0.82])
const BRAIN_OUTLINE: [number, number][] = [
  [-0.96, 0.08],
  [-0.98, -0.1],
  [-0.9, -0.29],
  [-0.75, -0.47],
  [-0.56, -0.62],
  [-0.31, -0.72],
  [-0.04, -0.76],
  [0.24, -0.73],
  [0.5, -0.64],
  [0.72, -0.48],
  [0.88, -0.27],
  [0.97, -0.04],
  [0.96, 0.16],
  [0.86, 0.31],
  [0.72, 0.37],
  [0.64, 0.43],
  [0.58, 0.56],
  [0.42, 0.65],
  [0.22, 0.63],
  [0.12, 0.52],
  [0.06, 0.72],
  [-0.08, 0.74],
  [-0.12, 0.48],
  [-0.25, 0.38],
  [-0.46, 0.39],
  [-0.68, 0.35],
  [-0.86, 0.24],
];

// Graceful stylized cortical fold curves (pure original vector linework)
const BRAIN_FOLDS: [number, number, number, number, number, number][] = [
  [-0.74, -0.28, -0.4, -0.52, -0.05, -0.34],
  [-0.6, 0.02, -0.24, -0.18, 0.12, 0.04],
  [-0.18, -0.58, 0.18, -0.46, 0.56, -0.48],
  [0.12, -0.2, 0.44, -0.28, 0.76, -0.06],
  [-0.52, 0.24, -0.14, 0.12, 0.24, 0.26],
  [0.22, 0.42, 0.44, 0.32, 0.64, 0.4],
  [-0.8, 0.08, -0.56, -0.08, -0.38, -0.22],
  [0.28, 0.1, 0.54, 0.08, 0.82, 0.2],
];

function pointInPolygon(px: number, py: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

interface NodeData {
  bx: number;
  by: number;
  depth: number; // 0.3..1.0 parallax layer depth
  phase: number;
  accentIdx: number;
  radius: number;
  outDirX: number;
  outDirY: number;
  streamLaneY: number;
  streamRankX: number;
}

interface EdgeData {
  a: number;
  b: number;
  curveOffset: number;
  accentIdx: number;
  isLong: boolean;
}

interface StreakData {
  angle: number;
  distSeed: number;
  speed: number;
  length: number;
  accentIdx: number;
  width: number;
}

interface SparkData {
  edgeIdx: number;
  offset: number;
  speed: number;
  accentIdx: number;
  size: number;
}

function generateBrainGraph(isCompact: boolean) {
  const rng = mulberry32(421987);
  const isMedium = getQualityTier() === 'medium';
  const baseNodes = isCompact ? 68 : 132;
  const targetNodes = isMedium ? Math.round(baseNodes * 0.5) : baseNodes;
  const minDist = isCompact ? 0.14 : 0.095;
  const nodes: NodeData[] = [];

  let attempts = 0;
  while (nodes.length < targetNodes && attempts < 4000) {
    attempts++;
    const x = rng() * 2.0 - 1.0;
    const y = rng() * 1.56 - 0.78;
    if (!pointInPolygon(x, y, BRAIN_OUTLINE)) continue;

    let tooClose = false;
    for (let i = 0; i < nodes.length; i++) {
      const dx = nodes[i].bx - x;
      const dy = nodes[i].by - y;
      if (dx * dx + dy * dy < minDist * minDist) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    const mag = Math.hypot(x, y) || 1;
    nodes.push({
      bx: x,
      by: y,
      depth: 0.3 + rng() * 0.7,
      phase: rng() * Math.PI * 2,
      accentIdx: Math.floor(rng() * ACCENT_HEX.length),
      radius: 2.1 + rng() * 2.4,
      outDirX: x / mag,
      outDirY: y / mag,
      streamLaneY: (rng() - 0.5) * 0.76,
      streamRankX: rng() * 1.9 - 0.95,
    });
  }

  // Connect nearby neurons with soft curved pathways
  const edges: EdgeData[] = [];
  const edgeThreshold = isCompact ? 0.38 : 0.285;
  for (let i = 0; i < nodes.length; i++) {
    let connections = 0;
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].bx - nodes[j].bx;
      const dy = nodes[i].by - nodes[j].by;
      const d = Math.hypot(dx, dy);
      if (d < edgeThreshold && connections < 4) {
        edges.push({
          a: i,
          b: j,
          curveOffset: (rng() - 0.5) * 0.24,
          accentIdx: (nodes[i].accentIdx + nodes[j].accentIdx) % ACCENT_HEX.length,
          isLong: d > edgeThreshold * 0.72,
        });
        connections++;
      }
    }
  }

  // Travelling sparks along pathways
  const sparkCount = isCompact ? 22 : 42;
  const sparks: SparkData[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparks.push({
      edgeIdx: Math.floor(rng() * Math.max(1, edges.length)),
      offset: rng(),
      speed: 0.22 + rng() * 0.34,
      accentIdx: Math.floor(rng() * ACCENT_HEX.length),
      size: 2.2 + rng() * 2.1,
    });
  }

  // Radial zoom streaks for Stage 3
  const streakCount = isCompact ? 34 : 68;
  const streaks: StreakData[] = [];
  for (let i = 0; i < streakCount; i++) {
    streaks.push({
      angle: rng() * Math.PI * 2,
      distSeed: rng(),
      speed: 0.65 + rng() * 0.85,
      length: 42 + rng() * 110,
      accentIdx: Math.floor(rng() * ACCENT_HEX.length),
      width: 1 + rng() * 1.8,
    });
  }

  return {nodes, edges, sparks, streaks};
}

function quadPoint(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
): [number, number] {
  const mt = 1 - t;
  return [mt * mt * x0 + 2 * mt * t * cx + t * t * x1, mt * mt * y0 + 2 * mt * t * cy + t * t * y1];
}

export function BrainThoughtJourney() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const centerSparkRef = useRef<HTMLDivElement>(null);

  // Pre-compute character list, word groups (so words never split mid-word on mobile),
  // and exact reveal windows so letter-by-letter animation updates imperatively at 60fps.
  const {charMeta, wordTokens} = useMemo(() => {
    const items: {
      char: string;
      accentColor?: string;
      tStart: number;
      tEnd: number;
    }[] = [];

    for (const beat of BEATS) {
      const fullBeatText = beat.segments.map((s) => s.text).join('');
      const total = Math.max(1, fullBeatText.length);
      let cursor = 0;
      for (const seg of beat.segments) {
        for (let i = 0; i < seg.text.length; i++) {
          const ch = seg.text[i];
          const frac = cursor / total;
          const span = Math.max(0.012, (beat.end - beat.start) * 0.24);
          const tStart = beat.start + frac * (beat.end - beat.start - span * 0.65);
          const tEnd = Math.min(beat.end, tStart + span);
          items.push({char: ch, accentColor: seg.accentColor, tStart, tEnd});
          cursor++;
        }
      }
    }

    const tokens: ({type: 'space'} | {type: 'word'; indices: number[]})[] = [];
    let currentWord: number[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].char === ' ') {
        if (currentWord.length > 0) {
          tokens.push({type: 'word', indices: currentWord});
          currentWord = [];
        }
        tokens.push({type: 'space'});
      } else {
        currentWord.push(i);
      }
    }
    if (currentWord.length > 0) {
      tokens.push({type: 'word', indices: currentWord});
    }

    return {charMeta: items, wordTokens: tokens};
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = stage.clientWidth || window.innerWidth;
    let H = stage.clientHeight || window.innerHeight;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 768;
    let graph = generateBrainGraph(isCompact);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const nextCompact = rect.width < 768;
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = getCappedDpr(getQualityTier());
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nextCompact !== isCompact) {
        isCompact = nextCompact;
        graph = generateBrainGraph(isCompact);
      }
      if (prefersReduced) {
        drawScene(0.99, 0, true);
        applyTypography(1);
      }
    };

    const applyTypography = (p: number) => {
      for (let i = 0; i < charMeta.length; i++) {
        const el = charRefs.current[i];
        if (!el) continue;
        const m = charMeta[i];
        if (m.char === ' ') {
          el.style.opacity = '1';
          el.style.transform = 'none';
          continue;
        }
        const raw = clamp01((p - m.tStart) / Math.max(0.005, m.tEnd - m.tStart));
        const eased = easeOutCubic(raw);
        el.style.opacity = eased.toFixed(3);
        const yOff = (1 - eased) * 14;
        el.style.transform = `translate3d(0, ${yOff.toFixed(2)}px, 0)`;
      }

      if (centerSparkRef.current) {
        const finalGlow = smoothstep(0.89, 0.96, p);
        centerSparkRef.current.style.opacity = (finalGlow * 0.52).toFixed(3);
        centerSparkRef.current.style.transform = `scale(${(0.65 + finalGlow * 0.45).toFixed(3)})`;
      }
    };

    const drawBrainOutline = (
      cx: number,
      cy: number,
      scale: number,
      alpha: number,
      lineWidth: number,
      blurAmount: number
    ) => {
      if (alpha <= 0.005) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      const traceOutline = () => {
        ctx.beginPath();
        const pts = BRAIN_OUTLINE;
        const last = pts[pts.length - 1];
        const first = pts[0];
        ctx.moveTo((last[0] + first[0]) * 0.5, (last[1] + first[1]) * 0.5);
        for (let i = 0; i < pts.length; i++) {
          const curr = pts[i];
          const next = pts[(i + 1) % pts.length];
          ctx.quadraticCurveTo(curr[0], curr[1], (curr[0] + next[0]) * 0.5, (curr[1] + next[1]) * 0.5);
        }
        ctx.closePath();
      };

      // Soft multi-pass glow instead of heavy per-frame canvas blur on mobile
      if (blurAmount > 0.15) {
        ctx.strokeStyle = `rgba(196, 122, 82, ${alpha * 0.22})`;
        ctx.lineWidth = (lineWidth * (3.2 + blurAmount * 2.5)) / scale;
        traceOutline();
        ctx.stroke();

        ctx.fillStyle = `rgba(246, 214, 184, ${alpha * 0.28})`;
        traceOutline();
        ctx.fill();
      }

      // Main crisp vector brain silhouette & inner organic folds
      ctx.fillStyle = `rgba(255, 245, 234, ${alpha * 0.42})`;
      traceOutline();
      ctx.fill();

      ctx.strokeStyle = `rgba(68, 48, 36, ${alpha * 0.62})`;
      ctx.lineWidth = lineWidth / scale;
      traceOutline();
      ctx.stroke();

      ctx.strokeStyle = `rgba(148, 96, 68, ${alpha * 0.36})`;
      ctx.lineWidth = (lineWidth * 0.85) / scale;
      for (let i = 0; i < BRAIN_FOLDS.length; i++) {
        const f = BRAIN_FOLDS[i];
        ctx.beginPath();
        ctx.moveTo(f[0], f[1]);
        ctx.quadraticCurveTo(f[2], f[3], f[4], f[5]);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawScene = (p: number, timeSec: number, showStaticBrain = false) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Background gradient: warm cream -> gentle peach/coral/soft gold inside the mind (never dark!)
      const insideMix = smoothstep(0.36, 0.72, p);
      const settleMix = smoothstep(0.88, 1.0, p);

      const topColor = mixRgb([250, 245, 237], [252, 224, 200], insideMix);
      const midColor = mixRgb([247, 238, 225], [248, 206, 186], insideMix * (1 - settleMix * 0.3));
      const botColor = mixRgb([242, 231, 216], [246, 221, 181], insideMix);

      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.35, H);
      bgGrad.addColorStop(0, topColor);
      bgGrad.addColorStop(0.55, midColor);
      bgGrad.addColorStop(1, botColor);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft warm ambient glow pools
      const glowAlpha = lerp(0.28, 0.46, insideMix);
      const radGrad = ctx.createRadialGradient(
        W * 0.5,
        H * 0.48,
        Math.min(W, H) * 0.04,
        W * 0.5,
        H * 0.48,
        Math.max(W, H) * 0.62
      );
      radGrad.addColorStop(0, `rgba(255, 236, 200, ${glowAlpha})`);
      radGrad.addColorStop(0.45, `rgba(244, 178, 148, ${glowAlpha * 0.48})`);
      radGrad.addColorStop(1, 'rgba(250, 240, 228, 0)');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, W, H);

      // Stage progression factors
      const s1Fade = smoothstep(0.0, 0.14, p);
      const s2Grow = smoothstep(0.12, 0.40, p);
      const s3Zoom = smoothstep(0.40, 0.66, p);
      const beat1 = smoothstep(0.64, 0.72, p); // spark burst at center
      const beat2 = smoothstep(0.72, 0.81, p); // widen outward
      const beat3 = smoothstep(0.81, 0.89, p); // align into flowing forward streams
      const beat4 = smoothstep(0.89, 0.97, p); // converge into radiant calm point

      const baseScale = Math.min(W * 0.41, H * 0.43);
      // Stage 1 enters softly from bottom-right edge, Stage 2 centers & fills, Stage 3 zooms inside
      const enterOffsetX = (1 - easeOutCubic(smoothstep(0.0, 0.24, p))) * W * 0.28;
      const enterOffsetY = (1 - easeOutCubic(smoothstep(0.0, 0.24, p))) * H * 0.08;
      const cx = W * 0.5 + enterOffsetX;
      const cy = H * 0.5 + enterOffsetY;

      const stage1Scale = lerp(0.46, 0.62, s1Fade);
      const stage2Scale = lerp(stage1Scale, Math.max(W, H) / Math.max(1, baseScale) * 0.72, easeOutCubic(s2Grow));
      const zoomFactor = 1 + Math.pow(s3Zoom, 2.15) * 4.4;
      const brainScale = baseScale * stage2Scale * zoomFactor;

      // Soft brain outline (stages 1 & 2, gracefully fades out as camera crosses cortex in stage 3)
      const outlineAlpha = s1Fade * (1 - smoothstep(0.44, 0.60, p));
      const softness = 1 - smoothstep(0.08, 0.26, p);
      if (showStaticBrain) {
        drawBrainOutline(W * 0.5, H * 0.5, baseScale * 1.08, 0.34, isCompact ? 1.4 : 1.9, 0.2);
      } else {
        drawBrainOutline(cx, cy, brainScale, outlineAlpha, isCompact ? 1.5 : 2.1, softness);
      }

      // Gentle heartbeat wave (calm on final frame)
      const lifeCalm = 1 - smoothstep(0.95, 1.0, p);
      const heartbeat = 0.5 + 0.5 * Math.sin(timeSec * 2.6);

      // Compute transformed node positions for the current stage
      const screenX = new Float32Array(graph.nodes.length);
      const screenY = new Float32Array(graph.nodes.length);
      const nodeAlpha = new Float32Array(graph.nodes.length);

      const postZoomAlpha = 1 - smoothstep(0.56, 0.65, p) * 0.35;
      const networkReappear = smoothstep(0.66, 0.74, p);

      for (let i = 0; i < graph.nodes.length; i++) {
        const nd = graph.nodes[i];
        // Depth parallax pushes closer neurons faster during Stage 3 zoom
        const parallaxMul = 1 + Math.pow(s3Zoom, 1.8) * (nd.depth * 3.4 - 0.8);

        let x = cx + nd.bx * brainScale * (zoomFactor > 1 ? parallaxMul / zoomFactor : 1);
        let y = cy + nd.by * brainScale * (zoomFactor > 1 ? parallaxMul / zoomFactor : 1);

        // Inside-the-mind formation coordinates for Stage 4 Beats 2, 3, and 4
        if (p > 0.62) {
          const b2x = W * 0.5 + nd.outDirX * (W * (0.28 + nd.depth * 0.24)) * (0.45 + 0.55 * beat2);
          const b2y = H * 0.5 + nd.outDirY * (H * (0.24 + nd.depth * 0.22)) * (0.45 + 0.55 * beat2);

          // Beat 3: smooth flowing horizontal ribbons pointing forward across the canvas
          const b3x = W * 0.5 + nd.streamRankX * W * 0.46;
          const b3y = H * 0.5 + nd.streamLaneY * H * 0.74 + Math.sin(timeSec * 1.1 * lifeCalm + nd.phase) * 8;

          // Beat 4: converge gracefully behind the final centered sentence
          const b4x = W * 0.5 + (nd.streamRankX * W * 0.2) * (1 - beat4 * 0.75);
          const b4y = H * 0.5 + nd.streamLaneY * H * 0.32 * (1 - beat4 * 0.78);

          const mixToB2 = smoothstep(0.64, 0.76, p);
          const mixToB3 = beat3;
          const mixToB4 = beat4;

          let tx = lerp(x, b2x, mixToB2);
          let ty = lerp(y, b2y, mixToB2);
          tx = lerp(tx, b3x, mixToB3);
          ty = lerp(ty, b3y, mixToB3);
          tx = lerp(tx, b4x, mixToB4);
          ty = lerp(ty, b4y, mixToB4);

          x = tx;
          y = ty;
        }

        screenX[i] = x;
        screenY[i] = y;

        let alpha = s1Fade * postZoomAlpha;
        if (p > 0.62) {
          alpha = lerp(alpha, 0.78, networkReappear) * (1 - beat4 * 0.42);
        }
        nodeAlpha[i] = clamp01(alpha);
      }

      // Draw curved neural pathways
      const edgeGlobalAlpha = s1Fade * (1 - beat4 * 0.38);
      if (edgeGlobalAlpha > 0.01) {
        ctx.lineCap = 'round';
        for (let i = 0; i < graph.edges.length; i++) {
          const e = graph.edges[i];
          const x0 = screenX[e.a];
          const y0 = screenY[e.a];
          const x1 = screenX[e.b];
          const y1 = screenY[e.b];

          // Skip lines wildly outside viewport during zoom
          if (
            (x0 < -140 && x1 < -140) ||
            (x0 > W + 140 && x1 > W + 140) ||
            (y0 < -140 && y1 < -140) ||
            (y0 > H + 140 && y1 > H + 140)
          ) {
            continue;
          }

          const mx = (x0 + x1) * 0.5;
          const my = (y0 + y1) * 0.5;
          const dx = x1 - x0;
          const dy = y1 - y0;
          const cpx = mx - dy * e.curveOffset * (1 - beat3 * 0.6);
          const cpy = my + dx * e.curveOffset * (1 - beat3 * 0.6);

          const baseLineAlpha = e.isLong ? 0.16 : 0.24;
          const pulseBoost = 0.06 * heartbeat * s2Grow * lifeCalm;
          const lineA = clamp01((baseLineAlpha + pulseBoost + beat3 * 0.12) * edgeGlobalAlpha);

          ctx.strokeStyle =
            p > 0.72 && (i % 3 === 0 || beat3 > 0.4)
              ? ACCENT_HEX[e.accentIdx]
              : 'rgba(66, 46, 36, 0.85)';
          ctx.globalAlpha = lineA;
          ctx.lineWidth = lerp(0.85, 1.4, beat3) + s3Zoom * 0.4;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(cpx, cpy, x1, y1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Stage 3: Radial zoom light streaks & subtle motion blur rushing past camera
      const streakEnv = Math.sin(s3Zoom * Math.PI);
      if (streakEnv > 0.02) {
        ctx.lineCap = 'round';
        for (let i = 0; i < graph.streaks.length; i++) {
          const st = graph.streaks[i];
          const progress = (st.distSeed + s3Zoom * st.speed * 1.45) % 1;
          const dist = progress * Math.max(W, H) * 0.68;
          const len = st.length * (0.4 + progress * 1.25) * streakEnv;
          const cosA = Math.cos(st.angle);
          const sinA = Math.sin(st.angle);
          const sx = W * 0.5 + cosA * dist;
          const sy = H * 0.5 + sinA * dist;
          const ex = sx + cosA * len;
          const ey = sy + sinA * len;

          const grad = ctx.createLinearGradient(sx, sy, ex, ey);
          grad.addColorStop(0, 'rgba(255, 248, 236, 0)');
          grad.addColorStop(1, ACCENT_HEX[st.accentIdx]);
          ctx.globalAlpha = streakEnv * (0.28 + progress * 0.45);
          ctx.strokeStyle = grad;
          ctx.lineWidth = st.width * (0.8 + progress * 0.9);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Stage 4 Beat 3: Clean flowing directional ribbons pointing forward
      if (beat3 > 0.02) {
        const flowAlpha = beat3 * (1 - beat4 * 0.45);
        const lanes = isCompact ? 6 : 9;
        ctx.lineCap = 'round';
        for (let l = 0; l < lanes; l++) {
          const laneFrac = (l / (lanes - 1)) * 2 - 1;
          const yBase = H * 0.5 + laneFrac * H * 0.34;
          const targetY = lerp(yBase, H * 0.5, beat4 * 0.86);
          const color = ACCENT_HEX[l % ACCENT_HEX.length];

          ctx.strokeStyle = color;
          ctx.globalAlpha = flowAlpha * 0.28;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-20, yBase);
          ctx.bezierCurveTo(
            W * 0.3,
            lerp(yBase, targetY, 0.3) + Math.sin(timeSec * 0.9 * lifeCalm + l) * 14 * (1 - beat4),
            W * 0.65,
            lerp(yBase, targetY, 0.72),
            W * 0.5 + (1 - beat4) * W * 0.56,
            targetY
          );
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Travelling sparks along neural pathways (Stages 1–3)
      const sparkEnv = s1Fade * (1 - smoothstep(0.58, 0.70, p));
      if (sparkEnv > 0.02 && graph.edges.length > 0) {
        for (let i = 0; i < graph.sparks.length; i++) {
          const sp = graph.sparks[i];
          const e = graph.edges[sp.edgeIdx];
          if (!e) continue;
          const x0 = screenX[e.a];
          const y0 = screenY[e.a];
          const x1 = screenX[e.b];
          const y1 = screenY[e.b];
          const mx = (x0 + x1) * 0.5;
          const my = (y0 + y1) * 0.5;
          const cpx = mx - (y1 - y0) * e.curveOffset;
          const cpy = my + (x1 - x0) * e.curveOffset;

          const t = (sp.offset + timeSec * sp.speed * (1 + s2Grow * 0.75)) % 1;
          const [sx, sy] = quadPoint(x0, y0, cpx, cpy, x1, y1, t);
          const color = ACCENT_HEX[sp.accentIdx];

          ctx.globalAlpha = sparkEnv * 0.28;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size * 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = sparkEnv * 0.9;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size * 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Draw pulsing neurons / nodes
      for (let i = 0; i < graph.nodes.length; i++) {
        const nd = graph.nodes[i];
        const x = screenX[i];
        const y = screenY[i];
        if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;

        const a = nodeAlpha[i];
        if (a <= 0.01) continue;

        const pulse = 1 + Math.sin(timeSec * 2.8 * lifeCalm + nd.phase) * 0.22 * s2Grow;
        const r = nd.radius * lerp(0.7, 1.25, s2Grow) * pulse * (1 + s3Zoom * 0.55);

        // Soft glowing halo (warm coral/amber/rose/teal visible on light cream/peach!)
        ctx.globalAlpha = a * 0.22;
        ctx.fillStyle = ACCENT_HEX[nd.accentIdx];
        ctx.beginPath();
        ctx.arc(x, y, r * 2.7, 0, Math.PI * 2);
        ctx.fill();

        // Crisp node core
        ctx.globalAlpha = a * 0.88;
        ctx.fillStyle = i % 3 === 0 ? ACCENT_HEX[nd.accentIdx] : INK_HEX;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Stage 4 Beat 1: Bright warm spark bursting softly in the center
      if (beat1 > 0.01 && p < 0.86) {
        const burstLife = clamp01((p - 0.64) / 0.16);
        const fadeOut = 1 - smoothstep(0.74, 0.85, p);
        const ringR = lerp(8, Math.min(W, H) * 0.36, easeOutCubic(burstLife));

        ctx.globalAlpha = fadeOut * 0.52;
        ctx.strokeStyle = '#d45242';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = fadeOut * 0.32;
        ctx.strokeStyle = '#c07a14';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, ringR * 0.68, 0, Math.PI * 2);
        ctx.stroke();

        const coreR = lerp(18, 6, burstLife) * (1 - burstLife * 0.2);
        const sGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 2, W * 0.5, H * 0.5, coreR * 3.8);
        sGrad.addColorStop(0, `rgba(255, 245, 220, ${fadeOut * 0.95})`);
        sGrad.addColorStop(0.3, `rgba(224, 114, 72, ${fadeOut * 0.62})`);
        sGrad.addColorStop(1, 'rgba(224, 114, 72, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, coreR * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stage 4 Beat 4: Calm converging point of light behind final words
      if (beat4 > 0.01) {
        const pR = lerp(160, Math.min(W, H) * 0.32, beat4);
        const fGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 4, W * 0.5, H * 0.5, pR);
        fGrad.addColorStop(0, `rgba(255, 246, 224, ${beat4 * 0.88})`);
        fGrad.addColorStop(0.38, `rgba(232, 166, 92, ${beat4 * 0.28})`);
        fGrad.addColorStop(1, 'rgba(232, 166, 92, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, pR, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();

    if (prefersReduced) {
      drawScene(0.99, 0, true);
      applyTypography(1);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const state = {
      targetProgress: 0,
      progress: 0,
      visible: false,
      rafId: 0,
      lastTs: performance.now(),
      startTs: performance.now(),
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 64px',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.targetProgress = self.progress;
      },
    });
    state.targetProgress = trigger.progress;
    state.progress = trigger.progress;

    const io = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? false;
        if (nextVisible && !state.visible) {
          state.lastTs = performance.now();
        }
        state.visible = nextVisible;
      },
      {rootMargin: '120px 0px'}
    );
    io.observe(section);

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
      const timeSec = (ts - state.startTs) / 1000;

      // Smooth frame-rate independent damping so scrubbing feels silky and never jumps
      const dampFactor = 1 - Math.exp(-8.5 * dt);
      state.progress = lerp(state.progress, state.targetProgress, dampFactor);
      if (Math.abs(state.progress - state.targetProgress) < 0.0004) {
        state.progress = state.targetProgress;
      }

      drawScene(state.progress, timeSec);
      applyTypography(state.progress);
    };

    drawScene(state.progress, 0);
    applyTypography(state.progress);
    state.rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(state.rafId);
      trigger.kill();
      io.disconnect();
      ro?.disconnect();
      globalThis.removeEventListener('resize', resize);
    };
  }, [charMeta]);

  return (
    <div
      ref={sectionRef}
      className="relative w-full min-h-[280svh] md:min-h-[400svh] motion-reduce:min-h-0"
    >
      <div
        ref={stageRef}
        className="sticky top-16 h-[calc(100svh-4rem)] min-h-[460px] w-full overflow-hidden border-y border-rule motion-reduce:relative motion-reduce:top-0 motion-reduce:h-auto motion-reduce:min-h-[420px] motion-reduce:py-20"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full"
        />

        {/* Soft central ambient focal light behind the final words */}
        <div
          ref={centerSparkRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 sm:h-[460px] sm:w-[460px]"
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,230,0.92) 0%, rgba(242,188,128,0.28) 42%, rgba(242,188,128,0) 72%)',
          }}
        />

        {/* Exact selectable HTML blockquote revealed inside the mind in four beats */}
        <div className="relative z-10 flex h-full w-full items-center justify-center px-6 sm:px-10 lg:px-16">
          <blockquote className="mx-auto max-w-4xl text-center">
            <p className="text-balance font-display text-[clamp(1.25rem,3.1vw,2.6rem)] font-bold leading-[1.3] tracking-[-0.015em] text-[#2a201a]">
              {wordTokens.map((tok, tIdx) =>
                tok.type === 'space' ? (
                  ' '
                ) : (
                  <span key={tIdx} className="inline-block whitespace-nowrap">
                    {tok.indices.map((charIdx) => {
                      const m = charMeta[charIdx];
                      return (
                        <span
                          key={charIdx}
                          ref={(el) => {
                            charRefs.current[charIdx] = el;
                          }}
                          className="inline-block will-change-transform motion-reduce:!opacity-100 motion-reduce:!transform-none"
                          style={{
                            opacity: 0,
                            color: m.accentColor,
                          }}
                        >
                          {m.char}
                        </span>
                      );
                    })}
                  </span>
                )
              )}
            </p>
          </blockquote>
        </div>
      </div>
    </div>
  );
}

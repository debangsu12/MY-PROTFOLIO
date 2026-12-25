import {useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {getCappedDpr, getQualityTier} from '../utils/quality';

gsap.registerPlugin(ScrollTrigger);

const HEADING = 'MY ACADEMIC JOURNEY';

const SCENE_TEXTS = [
  'In the 2026–27 academic year, I am pursuing my Class 11 education at Valley View School, Jamshedpur, in the Science stream with Physics, Chemistry, Mathematics, and Computer Science (PCMC), while preparing for the JEE Main examination. My academic journey is an important part of my personal and intellectual development, shaping the way I approach challenges, analyse information, and understand the world around me.',
  'Studying Physics introduces me to the fundamental principles governing the physical world, encouraging logical reasoning, observation, and an understanding of how things work.',
  'Chemistry develops my ability to examine processes, recognise patterns, and understand the relationships between different elements and their interactions.',
  'Mathematics strengthens my analytical thinking, problem-solving abilities, and capacity to approach complex situations through structured reasoning and precision. Preparing for JEE Main further challenges me to develop conceptual clarity, consistency, disciplined learning, and the ability to apply theoretical knowledge to unfamiliar problems.',
  'Beyond examinations and academic objectives, I see these subjects as valuable foundations for developing a scientific mindset. The principles I encounter in science often influence how I approach my creative and technical interests. Whether I am planning a visual composition, experimenting with 3D modelling, exploring programming, understanding software, or working through a technical challenge, I try to combine imagination with logical thinking and structured problem-solving.',
  'I believe that creativity and analytical reasoning are not opposing abilities; they are complementary ways of understanding and shaping ideas. My education continues to strengthen the logical foundation behind my curiosity, while my independent creative pursuits give me opportunities to apply that curiosity in practical and imaginative ways. As I progress through school, my aim is to build a strong academic foundation while continuing to explore technology, digital creativity, and software development. For me, learning is not limited to a classroom or a particular subject—it is an ongoing process of questioning, understanding, experimenting, and discovering new possibilities.',
] as const;

const SUBJECT_ACCENTS = ['#1964c8', '#0e8577', '#5643b8', '#158057'] as const;
const SCENE_DOT_COLORS = ['#b86f18', '#1964c8', '#0e8577', '#5643b8', '#158057', '#d07a12'] as const;

const CODE_LINES = [
  'const learn = (idea) => {',
  '  const logic = analyze(idea);',
  '  const craft = build(logic);',
  '  return refine(craft);',
  '};',
  '',
  'let vision = learn("curiosity");',
];

const GRAPH_NODES_NORM: [number, number][] = [
  [0.0, 0.45],
  [0.24, 0.14],
  [0.28, 0.78],
  [0.54, 0.42],
  [0.62, 0.08],
  [0.72, 0.84],
  [1.0, 0.46],
];

const GRAPH_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 5],
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 6],
  [5, 6],
];

const SHORTEST_PATH_EDGES = [0, 2, 8]; // 0 -> 1 -> 3 -> 6

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const c = clamp01(t);
  return `rgb(${Math.round(lerp(a[0], b[0], c))},${Math.round(lerp(a[1], b[1], c))},${Math.round(
    lerp(a[2], b[2], c)
  )})`;
}

function bandEnvelope(p: number, start: number, fadeIn: number, fadeOut: number, end: number): number {
  return smoothstep(start, fadeIn, p) * (1 - smoothstep(fadeOut, end, p));
}

function sceneIndexFromProgress(p: number): number {
  if (p < 0.12) return 0;
  if (p < 0.35) return 1;
  if (p < 0.58) return 2;
  if (p < 0.78) return 3;
  if (p < 0.92) return 4;
  return 5;
}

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

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  colorIdx: number;
  phase: number;
}

interface Bubble {
  xOff: number;
  seedY: number;
  speed: number;
  r: number;
  colorIdx: number;
}

interface BinaryColumn {
  xFrac: number;
  speed: number;
  offset: number;
  len: number;
  isOrange: boolean;
  bits: string;
}

interface ElemSymbol {
  sym: string;
  xOff: number;
  yOff: number;
  size: number;
  color: string;
  phase: number;
}

interface SwirlParticle {
  angle: number;
  radius: number;
  speed: number;
  colorIdx: number;
  r: number;
}

function createSceneData(isCompact: boolean) {
  const rng = mulberry32(11082026);
  const particleCount = isCompact ? 28 : 56;
  const particles: AmbientParticle[] = [];
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: rng(),
      y: rng(),
      vx: (rng() - 0.5) * 0.015,
      vy: (rng() - 0.5) * 0.015,
      r: isCompact ? 2.1 + rng() * 2.4 : 2.5 + rng() * 3.2,
      colorIdx: i % 4,
      phase: rng() * Math.PI * 2,
    });
  }

  const bubbleCount = isCompact ? 12 : 24;
  const bubbles: Bubble[] = [];
  for (let i = 0; i < bubbleCount; i++) {
    bubbles.push({
      xOff: (rng() - 0.5) * 1.4,
      seedY: rng(),
      speed: 0.14 + rng() * 0.18,
      r: 5 + rng() * 14,
      colorIdx: i % 2,
    });
  }

  const colCount = isCompact ? 11 : 22;
  const binaryCols: BinaryColumn[] = [];
  for (let i = 0; i < colCount; i++) {
    let bits = '';
    const len = isCompact ? 7 : 11;
    for (let k = 0; k < len; k++) {
      bits += rng() > 0.5 ? '1' : '0';
    }
    binaryCols.push({
      xFrac: (i + 0.35 + (rng() - 0.5) * 0.35) / colCount,
      speed: 0.12 + rng() * 0.18,
      offset: rng(),
      len,
      isOrange: i % 5 === 0,
      bits,
    });
  }

  const symbols: ElemSymbol[] = [
    {sym: 'H', xOff: -0.72, yOff: -0.52, size: 1.0, color: '#0e8577', phase: 0.2},
    {sym: 'O', xOff: 0.72, yOff: -0.44, size: 1.15, color: '#d4553f', phase: 1.4},
    {sym: 'C', xOff: -0.64, yOff: 0.48, size: 1.2, color: '#2e221b', phase: 2.6},
    {sym: 'N', xOff: 0.66, yOff: 0.44, size: 1.05, color: '#0e8577', phase: 3.9},
  ];

  const swirlCount = isCompact ? 28 : 52;
  const swirl: SwirlParticle[] = [];
  for (let i = 0; i < swirlCount; i++) {
    swirl.push({
      angle: (i / swirlCount) * Math.PI * 2 + rng() * 0.35,
      radius: 0.42 + rng() * 0.62,
      speed: (rng() > 0.5 ? 1 : -1) * (0.28 + rng() * 0.38),
      colorIdx: i % 4,
      r: 2 + rng() * 2.8,
    });
  }

  return {particles, bubbles, binaryCols, symbols, swirl};
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  width: number
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(10, Math.hypot(dx, dy) * 0.35);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  if (headLen > 2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - headLen * Math.cos(angle - 0.45), y1 - headLen * Math.sin(angle - 0.45));
    ctx.lineTo(x1 - headLen * Math.cos(angle + 0.45), y1 - headLen * Math.sin(angle + 0.45));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function AcademicJourneyExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    let W = stage.clientWidth || window.innerWidth;
    let H = stage.clientHeight || 520;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 768;
    let data = createSceneData(isCompact);

    const pointer = {
      active: false,
      tx: 0,
      ty: 0,
      x: 0,
      y: 0,
    };

    const getFocal = () => {
      if (W >= 1024) {
        const availW = W - 460;
        return {
          fx: Math.min(W * 0.72, 440 + availW * 0.52),
          fy: H * 0.5,
          radius: Math.min(availW * 0.44, H * 0.4),
        };
      }
      return {
        fx: W * 0.5,
        fy: H * 0.36,
        radius: Math.min(W * 0.42, H * 0.28),
      };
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
      if (nextCompact !== isCompact) {
        isCompact = nextCompact;
        data = createSceneData(isCompact);
      }
      if (prefersReduced) {
        drawReducedCollage();
      }
    };

    const drawBackground = (p: number) => {
      const wPhys = bandEnvelope(p, 0.1, 0.18, 0.31, 0.39);
      const wChem = bandEnvelope(p, 0.31, 0.4, 0.54, 0.62);
      const wMath = bandEnvelope(p, 0.54, 0.62, 0.74, 0.82);
      const wCs = bandEnvelope(p, 0.74, 0.82, 0.89, 0.96);

      // Start from warm cream, softly tint per subject (NEVER dark or black)
      let top: [number, number, number] = [250, 245, 236];
      let bot: [number, number, number] = [247, 234, 215];

      const blendTint = (
        targetTop: [number, number, number],
        targetBot: [number, number, number],
        w: number
      ) => {
        top = [lerp(top[0], targetTop[0], w), lerp(top[1], targetTop[1], w), lerp(top[2], targetTop[2], w)];
        bot = [lerp(bot[0], targetBot[0], w), lerp(bot[1], targetBot[1], w), lerp(bot[2], targetBot[2], w)];
      };

      blendTint([234, 242, 250], [250, 239, 216], wPhys * 0.85); // soft blue-gold
      blendTint([234, 245, 239], [251, 232, 221], wChem * 0.85); // soft green-peach
      blendTint([242, 238, 250], [248, 239, 232], wMath * 0.85); // soft lavender
      blendTint([233, 245, 238], [249, 238, 221], wCs * 0.85); // soft mint

      const grad = ctx.createLinearGradient(0, 0, W * 0.6, H);
      grad.addColorStop(0, mixRgb(top, top, 1));
      grad.addColorStop(1, mixRgb(bot, bot, 1));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const {fx, fy, radius} = getFocal();
      const glow = ctx.createRadialGradient(fx, fy, 8, fx, fy, radius * 2.2);
      glow.addColorStop(0, 'rgba(255, 244, 222, 0.72)');
      glow.addColorStop(0.45, 'rgba(245, 208, 174, 0.25)');
      glow.addColorStop(1, 'rgba(250, 245, 236, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    };

    const drawIntroScene = (alpha: number, t: number, p: number) => {
      if (alpha <= 0.01) return;
      const {fx, fy, radius} = getFocal();
      ctx.save();
      ctx.globalAlpha = alpha;

      // Soft warm glowing aura rings around focal center
      for (let i = 0; i < 3; i++) {
        const rr = radius * (0.42 + i * 0.26) + Math.sin(t * 1.1 + i) * 6;
        ctx.strokeStyle = i === 1 ? 'rgba(208, 122, 18, 0.22)' : 'rgba(46, 34, 27, 0.08)';
        ctx.lineWidth = i === 1 ? 1.5 : 1;
        ctx.beginPath();
        ctx.arc(fx, fy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Soft center warm glow
      const halo = ctx.createRadialGradient(fx, fy, 4, fx, fy, radius * 0.85);
      halo.addColorStop(0, 'rgba(245, 198, 128, 0.34)');
      halo.addColorStop(0.6, 'rgba(240, 180, 152, 0.14)');
      halo.addColorStop(1, 'rgba(250, 245, 236, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fx, fy, radius * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Four drifting subject-color particle clusters waiting to begin
      const gather = smoothstep(0.05, 0.14, p);
      for (let i = 0; i < data.particles.length; i++) {
        const pt = data.particles[i];
        const baseX = pt.x * W + Math.sin(t * 0.5 + pt.phase) * 26;
        const baseY = pt.y * H + Math.cos(t * 0.45 + pt.phase * 1.2) * 20;
        const clusterAngle = (pt.colorIdx / 4) * Math.PI * 2 + t * 0.16;
        const targetX = fx + Math.cos(clusterAngle) * radius * 0.65;
        const targetY = fy + Math.sin(clusterAngle) * radius * 0.52;
        const x = lerp(baseX, targetX, gather * 0.45);
        const y = lerp(baseY, targetY, gather * 0.45);
        const col = SUBJECT_ACCENTS[pt.colorIdx];

        ctx.fillStyle = col;
        ctx.globalAlpha = alpha * 0.2;
        ctx.beginPath();
        ctx.arc(x, y, pt.r * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.arc(x, y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawPhysicsScene = (
      alpha: number,
      localP: number,
      t: number,
      fx: number,
      fy: number,
      R: number,
      disturbX: number,
      disturbY: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Electricity: self-drawing circuit traces & flowing current pulses behind orbits
      const circuitProg = clamp01(smoothstep(0.0, 0.45, localP) * 1.15);
      const traces: [number, number][][] = [
        [
          [fx - R * 1.25, fy - R * 0.68],
          [fx - R * 0.72, fy - R * 0.68],
          [fx - R * 0.54, fy - R * 0.48],
          [fx - R * 0.18, fy - R * 0.48],
        ],
        [
          [fx + R * 1.22, fy - R * 0.42],
          [fx + R * 0.78, fy - R * 0.42],
          [fx + R * 0.62, fy - R * 0.24],
        ],
        [
          [fx - R * 1.18, fy + R * 0.72],
          [fx - R * 0.56, fy + R * 0.72],
          [fx - R * 0.36, fy + R * 0.54],
        ],
        [
          [fx + R * 0.45, fy + R * 0.52],
          [fx + R * 0.78, fy + R * 0.52],
          [fx + R * 0.96, fy + R * 0.72],
          [fx + R * 1.28, fy + R * 0.72],
        ],
      ];

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let ti = 0; ti < traces.length; ti++) {
        const pts = traces[ti];
        const totalSegs = pts.length - 1;
        const drawn = circuitProg * totalSegs;
        ctx.strokeStyle = ti % 2 === 0 ? 'rgba(25, 100, 200, 0.36)' : 'rgba(208, 122, 18, 0.38)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 0; s < totalSegs; s++) {
          const segT = clamp01(drawn - s);
          if (segT <= 0) break;
          ctx.lineTo(lerp(pts[s][0], pts[s + 1][0], segT), lerp(pts[s][1], pts[s + 1][1], segT));
        }
        ctx.stroke();

        // Circuit node dots & moving pulse packet
        const pulseT = (t * 0.55 + ti * 0.27) % 1;
        const pSeg = Math.min(totalSegs - 1, Math.floor(pulseT * totalSegs));
        const pLocal = pulseT * totalSegs - pSeg;
        const px = lerp(pts[pSeg][0], pts[pSeg + 1][0], pLocal);
        const py = lerp(pts[pSeg][1], pts[pSeg + 1][1], pLocal);
        ctx.fillStyle = ti % 2 === 0 ? '#1964c8' : '#d07a12';
        if (drawn > pSeg + pLocal) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha * 0.95;
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
        }
      }

      // 2. Electric Dipole & Field Lines gently bent by pointer/touch
      const cX1 = fx + R * 0.62;
      const cY1 = fy - R * 0.64;
      const cX2 = fx + R * 1.02;
      const cY2 = fy - R * 0.26;
      const fieldBendX = disturbX * 28;
      const fieldBendY = disturbY * 28;

      ctx.strokeStyle = 'rgba(25, 100, 200, 0.38)';
      ctx.lineWidth = 1.25;
      for (let k = -2; k <= 2; k++) {
        const midX = (cX1 + cX2) * 0.5 + k * R * 0.14 + fieldBendX * (0.4 + Math.abs(k) * 0.25);
        const midY = (cY1 + cY2) * 0.5 - k * R * 0.14 + fieldBendY * (0.4 + Math.abs(k) * 0.25);
        ctx.beginPath();
        ctx.moveTo(cX1, cY1);
        ctx.quadraticCurveTo(midX, midY, cX2, cY2);
        ctx.stroke();
      }
      // Dipole charges (+ / -)
      ctx.fillStyle = '#1964c8';
      ctx.beginPath();
      ctx.arc(cX1, cY1, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#faf5ec';
      ctx.font = 'bold 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', cX1, cY1 + 0.5);

      ctx.fillStyle = '#d07a12';
      ctx.beginPath();
      ctx.arc(cX2, cY2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#faf5ec';
      ctx.fillText('-', cX2, cY2);

      // 3. Gravity: Glowing central mass + orbiting planets with curved motion trails
      const ox = fx - R * 0.14 + disturbX * 12;
      const oy = fy - R * 0.08 + disturbY * 12;

      const sunGlow = ctx.createRadialGradient(ox, oy, 3, ox, oy, R * 0.34);
      sunGlow.addColorStop(0, 'rgba(232, 146, 30, 0.92)');
      sunGlow.addColorStop(0.38, 'rgba(240, 180, 88, 0.42)');
      sunGlow.addColorStop(1, 'rgba(240, 180, 88, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(ox, oy, R * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d07a12';
      ctx.beginPath();
      ctx.arc(ox, oy, Math.max(10, R * 0.085), 0, Math.PI * 2);
      ctx.fill();

      const orbits = [
        {rx: R * 0.36, ry: R * 0.21, rot: -0.22, speed: 1.45, size: 6.5, color: '#1964c8', phase: 0.4},
        {rx: R * 0.58, ry: R * 0.34, rot: 0.18, speed: 0.95, size: 8.5, color: '#2e221b', phase: 2.1},
        {rx: R * 0.82, ry: R * 0.46, rot: -0.08, speed: 0.62, size: 7.2, color: '#1964c8', phase: 4.4},
      ];

      for (let i = 0; i < orbits.length; i++) {
        const ob = orbits[i];
        const rx = ob.rx + disturbX * (i + 1) * 5;
        const ry = ob.ry + disturbY * (i + 1) * 4;

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ob.rot);
        ctx.strokeStyle = 'rgba(46, 34, 27, 0.18)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Motion trail behind planet
        const ang = ob.phase + t * ob.speed + localP * 5.2;
        ctx.strokeStyle = ob.color;
        ctx.lineWidth = 2.6;
        for (let step = 0; step < 12; step++) {
          const a0 = ang - step * 0.085;
          const a1 = ang - (step + 1) * 0.085;
          ctx.globalAlpha = alpha * (1 - step / 12) * 0.55;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a0) * rx, Math.sin(a0) * ry);
          ctx.lineTo(Math.cos(a1) * rx, Math.sin(a1) * ry);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;

        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;
        ctx.fillStyle = ob.color;
        ctx.beginPath();
        ctx.arc(px, py, ob.size, 0, Math.PI * 2);
        ctx.fill();

        // Subtle orbiting moon on middle planet
        if (i === 1) {
          const mAng = t * 3.8 + localP * 9;
          ctx.fillStyle = '#d07a12';
          ctx.beginPath();
          ctx.arc(px + Math.cos(mAng) * 16, py + Math.sin(mAng) * 12, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Laws of Motion A: Newton's Cradle (bottom-left of focal area)
      const crX = fx - R * 0.62;
      const crY = fy + R * 0.44;
      const ballR = Math.max(7, R * 0.056);
      const stringL = R * 0.34;
      const phaseSwing = Math.sin(t * 2.8 + localP * 4.5);
      const leftAngle = phaseSwing < 0 ? phaseSwing * 0.68 : 0;
      const rightAngle = phaseSwing > 0 ? phaseSwing * 0.68 : 0;

      ctx.strokeStyle = '#2e221b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(crX - ballR * 5.2, crY);
      ctx.lineTo(crX + ballR * 5.2, crY);
      ctx.stroke();

      for (let b = 0; b < 5; b++) {
        const pivotX = crX + (b - 2) * (ballR * 2.04);
        const angle = b === 0 ? leftAngle : b === 4 ? rightAngle : 0;
        const bx = pivotX + Math.sin(angle) * stringL;
        const by = crY + Math.cos(angle) * stringL;

        ctx.strokeStyle = 'rgba(46, 34, 27, 0.45)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pivotX, crY);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.fillStyle = b === 0 || b === 4 ? '#1964c8' : '#2e221b';
        ctx.beginPath();
        ctx.arc(bx, by, ballR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(bx - ballR * 0.3, by - ballR * 0.3, ballR * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Laws of Motion B: Accelerating ball pushed by force (F) & velocity (v) arrows
      const trackX0 = fx + R * 0.14;
      const trackX1 = fx + R * 1.02;
      const trackY = fy + R * 0.72;
      ctx.strokeStyle = 'rgba(46, 34, 27, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(trackX0, trackY + ballR + 1);
      ctx.lineTo(trackX1, trackY + ballR + 1);
      ctx.stroke();

      const accT = (t * 0.42 + localP * 1.2) % 1;
      const accPos = accT * accT; // natural constant-acceleration curve s = 1/2 a t^2
      const abX = lerp(trackX0 + 16, trackX1 - 22, accPos);
      ctx.fillStyle = '#d07a12';
      ctx.beginPath();
      ctx.arc(abX, trackY, ballR * 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Constant force arrow behind ball (blue) & growing velocity arrow ahead (amber)
      drawArrow(ctx, abX - 38, trackY, abX - ballR - 4, trackY, '#1964c8', 2.2);
      drawArrow(ctx, abX + ballR + 4, trackY, abX + ballR + 16 + accT * 36, trackY, '#d07a12', 2.2);
      ctx.font = 'italic 12px "Cormorant Garamond", serif';
      ctx.fillStyle = '#1964c8';
      ctx.textAlign = 'center';
      ctx.fillText('F', abX - 24, trackY - 12);
      ctx.fillStyle = '#b86a0b';
      ctx.fillText('v', abX + ballR + 12 + accT * 18, trackY - 12);

      ctx.restore();
    };

    const drawChemistryScene = (
      alpha: number,
      localP: number,
      t: number,
      fx: number,
      fy: number,
      R: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Soft liquid color blooms & rising reaction cloud
      const bloomPulse = 0.88 + Math.sin(t * 0.9) * 0.12;
      const blooms: {x: number; y: number; r: number; c: string}[] = [
        {x: fx - R * 0.36, y: fy - R * 0.18, r: R * 0.65 * bloomPulse, c: 'rgba(14, 133, 119, 0.14)'},
        {x: fx + R * 0.42, y: fy + R * 0.14, r: R * 0.58 * bloomPulse, c: 'rgba(212, 85, 63, 0.14)'},
        {x: fx + R * 0.05, y: fy - R * 0.44, r: R * 0.48, c: 'rgba(244, 184, 128, 0.16)'},
      ];
      for (const bl of blooms) {
        const g = ctx.createRadialGradient(bl.x, bl.y, 4, bl.x, bl.y, bl.r);
        g.addColorStop(0, bl.c);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bl.x, bl.y, bl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rising bubbles
      for (const bb of data.bubbles) {
        const prog = (bb.seedY + t * bb.speed + localP * 0.4) % 1;
        const bx = fx + bb.xOff * R * 0.92 + Math.sin(t * 1.4 + bb.seedY * 12) * 8;
        const by = fy + R * 0.92 - prog * R * 1.85;
        const ba = Math.sin(prog * Math.PI) * 0.55;
        ctx.strokeStyle = bb.colorIdx === 0 ? '#0e8577' : '#d4553f';
        ctx.globalAlpha = alpha * ba;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, bb.r * (0.65 + prog * 0.4), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(bx - bb.r * 0.28, by - bb.r * 0.28, bb.r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;

      // 2. Drifting element symbols (H, O, C, N)
      for (const sy of data.symbols) {
        const sx = fx + sy.xOff * R * 1.05 + Math.sin(t * 0.6 + sy.phase) * 14;
        const syPos = fy + sy.yOff * R * 1.02 + Math.cos(t * 0.55 + sy.phase) * 10;
        const sa = 0.22 + 0.22 * Math.sin(t * 1.1 + sy.phase);
        ctx.fillStyle = sy.color;
        ctx.globalAlpha = alpha * sa;
        ctx.font = `700 ${Math.round(R * 0.26 * sy.size)}px "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sy.sym, sx, syPos);
      }
      ctx.globalAlpha = alpha;

      // 3. Benzene-style Hexagon Ring assembling gently at center-left
      const hx = fx - R * 0.2;
      const hy = fy + R * 0.04;
      const hexR = R * 0.4;
      const hexRot = t * 0.22 + localP * 1.2;
      const assemble = easeOutCubic(smoothstep(0.0, 0.45, localP));

      const hexPts: [number, number][] = [];
      for (let i = 0; i < 6; i++) {
        const a = hexRot + (i / 6) * Math.PI * 2;
        const spread = lerp(1.65, 1, assemble);
        hexPts.push([hx + Math.cos(a) * hexR * spread, hy + Math.sin(a) * hexR * spread]);
      }

      // Single and alternating double bond lines
      for (let i = 0; i < 6; i++) {
        const p0 = hexPts[i];
        const p1 = hexPts[(i + 1) % 6];
        ctx.strokeStyle = '#2e221b';
        ctx.globalAlpha = alpha * (0.35 + assemble * 0.55);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.stroke();

        if (i % 2 === 0 && assemble > 0.35) {
          const mx = (p0[0] + p1[0]) * 0.5;
          const my = (p0[1] + p1[1]) * 0.5;
          const nx = (hx - mx) * 0.22;
          const ny = (hy - my) * 0.22;
          ctx.strokeStyle = '#0e8577';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(p0[0] + nx * 0.9, p0[1] + ny * 0.9);
          ctx.lineTo(p1[0] + nx * 0.9, p1[1] + ny * 0.9);
          ctx.stroke();
        }
      }

      // Subtle inner aromatic resonance circle
      ctx.strokeStyle = 'rgba(14, 133, 119, 0.45)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = alpha * assemble;
      ctx.beginPath();
      ctx.arc(hx, hy, hexR * 0.54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Carbon vertices
      for (let i = 0; i < 6; i++) {
        const pt = hexPts[i];
        ctx.fillStyle = '#0e8577';
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#faf5ec';
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Water Molecule (H₂O) forming on the right with dynamic snap-and-reform bond reaction
      const wX = fx + R * 0.62;
      const wY = fy - R * 0.26 + Math.sin(t * 1.1) * 7;
      const bondSpread = 1 + Math.max(0, Math.sin(t * 1.6)) * 0.18 * (1 - localP * 0.4);
      const bondAngle = (104.5 * Math.PI) / 180;
      const hLen = R * 0.28 * bondSpread;
      const h1x = wX - Math.sin(bondAngle / 2) * hLen;
      const h1y = wY + Math.cos(bondAngle / 2) * hLen;
      const h2x = wX + Math.sin(bondAngle / 2) * hLen;
      const h2y = wY + Math.cos(bondAngle / 2) * hLen;

      ctx.strokeStyle = '#2e221b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wX, wY);
      ctx.lineTo(h1x, h1y);
      ctx.moveTo(wX, wY);
      ctx.lineTo(h2x, h2y);
      ctx.stroke();

      // Oxygen atom (coral) + electron ring
      ctx.strokeStyle = 'rgba(212, 85, 63, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(wX, wY, 26, 13, t * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d4553f';
      ctx.beginPath();
      ctx.arc(wX, wY, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#faf5ec';
      ctx.font = 'bold 10px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('O', wX, wY + 0.5);

      for (const [hxP, hyP] of [
        [h1x, h1y],
        [h2x, h2y],
      ]) {
        ctx.fillStyle = '#0e8577';
        ctx.beginPath();
        ctx.arc(hxP, hyP, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#faf5ec';
        ctx.font = 'bold 9px "Outfit", sans-serif';
        ctx.fillText('H', hxP, hyP + 0.5);
      }

      // 5. Orbiting Bohr atom (bottom-right)
      const aX = fx + R * 0.56;
      const aY = fy + R * 0.48;
      ctx.fillStyle = '#d4553f';
      ctx.beginPath();
      ctx.arc(aX, aY, 7, 0, Math.PI * 2);
      ctx.fill();
      for (let e = 0; e < 3; e++) {
        const tilt = (e * Math.PI) / 3 + t * 0.25;
        ctx.save();
        ctx.translate(aX, aY);
        ctx.rotate(tilt);
        ctx.strokeStyle = e === 0 ? 'rgba(14, 133, 119, 0.5)' : 'rgba(46, 34, 27, 0.28)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 0.26, R * 0.1, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ea = t * (2.1 + e * 0.4) + e * 2.1;
        ctx.fillStyle = e % 2 === 0 ? '#0e8577' : '#d4553f';
        ctx.beginPath();
        ctx.arc(Math.cos(ea) * R * 0.26, Math.sin(ea) * R * 0.1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    };

    const drawMathScene = (
      alpha: number,
      localP: number,
      t: number,
      fx: number,
      fy: number,
      R: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Subtle coordinate grid fading in
      const gridStep = Math.max(24, R * 0.22);
      ctx.strokeStyle = 'rgba(63, 72, 184, 0.09)';
      ctx.lineWidth = 1;
      for (let gx = fx - R * 1.3; gx <= fx + R * 1.3; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, fy - R * 1.0);
        ctx.lineTo(gx, fy + R * 1.0);
        ctx.stroke();
      }
      for (let gy = fy - R * 1.0; gy <= fy + R * 1.0; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(fx - R * 1.3, gy);
        ctx.lineTo(fx + R * 1.3, gy);
        ctx.stroke();
      }

      // Main Cartesian axes
      ctx.strokeStyle = 'rgba(46, 34, 27, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(fx - R * 1.25, fy);
      ctx.lineTo(fx + R * 1.25, fy);
      ctx.moveTo(fx, fy - R * 0.92);
      ctx.lineTo(fx, fy + R * 0.92);
      ctx.stroke();

      const drawProg = clamp01(smoothstep(0.0, 0.6, localP));

      // 2. Unit circle unrolling straight into a sine wave!
      const ucR = R * 0.24;
      const ucX = fx - R * 0.86;
      const ucY = fy - R * 0.04;
      const theta = t * 1.8 + localP * Math.PI * 2;
      const dotX = ucX + Math.cos(theta) * ucR;
      const dotY = ucY - Math.sin(theta) * ucR;

      ctx.strokeStyle = 'rgba(63, 72, 184, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ucX, ucY, ucR, 0, Math.PI * 2);
      ctx.stroke();

      // Radius vector
      ctx.strokeStyle = '#7a3eb1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ucX, ucY);
      ctx.lineTo(dotX, dotY);
      ctx.stroke();

      // Projected horizontal connector into sine wave
      const waveStartX = ucX + ucR + 14;
      ctx.strokeStyle = 'rgba(122, 62, 177, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(dotX, dotY);
      ctx.lineTo(waveStartX, dotY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#7a3eb1';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Sine wave unrolling
      const waveW = R * 1.7;
      ctx.strokeStyle = '#3f48b8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const waveSamples = 64;
      for (let i = 0; i <= waveSamples * Math.max(0.2, drawProg); i++) {
        const u = i / waveSamples;
        const wx = waveStartX + u * waveW;
        const wy = ucY - Math.sin(theta - u * Math.PI * 3.2) * ucR;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // 3. Parabola (violet) & Exponential curve (amber-violet)
      ctx.strokeStyle = '#7a3eb1';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      const pCount = 44;
      for (let i = 0; i <= pCount * drawProg; i++) {
        const u = (i / pCount) * 2 - 1;
        const px = fx + u * R * 0.65;
        const py = fy + R * 0.52 - u * u * R * 0.9;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(208, 122, 18, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 36 * drawProg; i++) {
        const u = i / 36;
        const ex = fx - R * 0.45 + u * R * 1.4;
        const ey = fy + R * 0.72 - Math.exp(u * 2.2 - 0.5) * R * 0.24;
        if (i === 0) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      }
      ctx.stroke();

      // 4. Fibonacci golden spiral growing smoothly (upper right)
      const fibX = fx + R * 0.62;
      const fibY = fy - R * 0.36;
      const fibScale = R * 0.042;
      const fibs = [1, 1, 2, 3, 5, 8];
      let cx = fibX;
      let cy = fibY;
      ctx.strokeStyle = '#3f48b8';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      const maxArcs = fibs.length * drawProg;
      for (let i = 0; i < fibs.length; i++) {
        if (i > maxArcs) break;
        const r = fibs[i] * fibScale;
        const startA = (i * Math.PI) / 2;
        const endA = startA + Math.PI / 2 * clamp01(maxArcs - i);
        if (i > 0) {
          const prevR = fibs[i - 1] * fibScale;
          const dr = r - prevR;
          cx += -Math.cos(startA + Math.PI / 2) * dr;
          cy += -Math.sin(startA + Math.PI / 2) * dr;
        }
        ctx.arc(cx, cy, r, startA, endA);
      }
      ctx.stroke();

      // 5. Geometric construction: triangle, circumscribed circle & sliding tangent line
      const gX = fx - R * 0.34;
      const gY = fy + R * 0.46;
      const gR = R * 0.26;
      ctx.strokeStyle = 'rgba(46, 34, 27, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(gX, gY, gR, 0, Math.PI * 2);
      ctx.stroke();

      const triA = [gX, gY - gR];
      const triB = [gX - gR * 0.86, gY + gR * 0.5];
      const triC = [gX + gR * 0.86, gY + gR * 0.5];
      ctx.strokeStyle = '#7a3eb1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(triA[0], triA[1]);
      ctx.lineTo(triB[0], triB[1]);
      ctx.lineTo(triC[0], triC[1]);
      ctx.closePath();
      ctx.stroke();

      // Moving tangent line kissing the circle
      const tanAng = t * 0.7;
      const tx = gX + Math.cos(tanAng) * gR;
      const ty = gY + Math.sin(tanAng) * gR;
      const tdx = -Math.sin(tanAng) * gR * 0.7;
      const tdy = Math.cos(tanAng) * gR * 0.7;
      ctx.strokeStyle = '#1964c8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx - tdx, ty - tdy);
      ctx.lineTo(tx + tdx, ty + tdy);
      ctx.stroke();

      // 6. Handwritten-style floating equations lifting softly upward
      const eqs = [
        {text: 'y = sin x', x: -0.72, y: -0.66, delay: 0.0, col: '#3f48b8'},
        {text: 'a² + b² = c²', x: 0.24, y: 0.72, delay: 0.14, col: '#7a3eb1'},
        {text: '∫ f(x) dx', x: 0.62, y: 0.32, delay: 0.28, col: '#2e221b'},
      ];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const eq of eqs) {
        const ep = clamp01((localP - eq.delay) / 0.45);
        const lift = Math.max(0, localP - 0.55 - eq.delay * 0.4) * 52;
        const eqAlpha = smoothstep(0.0, 0.25, ep) * (1 - smoothstep(0.75, 1.0, localP));
        if (eqAlpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = alpha * eqAlpha;
        ctx.font = `italic 600 ${Math.round(Math.max(17, R * 0.14))}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillStyle = eq.col;
        ctx.fillText(eq.text, fx + eq.x * R, fy + eq.y * R - lift);
        ctx.restore();
      }

      ctx.restore();
    };

    const drawComputerScienceScene = (
      alpha: number,
      localP: number,
      t: number,
      fx: number,
      fy: number,
      R: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1. Soft slow binary rain (0 and 1) on light mint background
      ctx.font = `${isCompact ? 10 : 12}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      for (const col of data.binaryCols) {
        const bx = col.xFrac * W;
        const yHead = ((col.offset + t * col.speed) % 1.35 - 0.15) * H;
        for (let k = 0; k < col.len; k++) {
          const by = yHead - k * 17;
          if (by < -20 || by > H + 20) continue;
          const tailFade = 1 - k / col.len;
          ctx.fillStyle = col.isOrange ? '#d96818' : '#158057';
          ctx.globalAlpha = alpha * tailFade * 0.22;
          ctx.fillText(col.bits[k % col.bits.length], bx, by);
        }
      }
      ctx.globalAlpha = alpha;

      // 2. Floating warm light code editor window
      const edW = Math.min(R * 1.48, W * 0.84);
      const edH = edW * 0.56;
      const edX = fx - edW * 0.54;
      const edY = fy - edH * 0.72;

      ctx.fillStyle = 'rgba(255, 252, 246, 0.94)';
      ctx.strokeStyle = 'rgba(46, 34, 27, 0.22)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, edX, edY, edW, edH, 10);
      ctx.fill();
      ctx.stroke();

      // Window header bar + 3 dots
      ctx.strokeStyle = 'rgba(46, 34, 27, 0.1)';
      ctx.beginPath();
      ctx.moveTo(edX, edY + 26);
      ctx.lineTo(edX + edW, edY + 26);
      ctx.stroke();

      const dotCols = ['#d96818', '#e5a243', '#158057'];
      for (let d = 0; d < 3; d++) {
        ctx.fillStyle = dotCols[d];
        ctx.beginPath();
        ctx.arc(edX + 16 + d * 14, edY + 13, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Typing code lines with blinking cursor
      const totalChars = CODE_LINES.reduce((acc, ln) => acc + ln.length, 0);
      const typedBudget = Math.floor(totalChars * clamp01(smoothstep(0.02, 0.62, localP)));
      let remaining = typedBudget;
      let cursorX = edX + 16;
      let cursorY = edY + 46;
      const lineH = Math.max(15, (edH - 66) / CODE_LINES.length);
      ctx.font = `500 ${Math.round(Math.max(10.5, edW * 0.036))}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      for (let li = 0; li < CODE_LINES.length; li++) {
        const ln = CODE_LINES[li];
        const show = ln.slice(0, Math.max(0, Math.min(ln.length, remaining)));
        remaining -= ln.length;
        const ly = edY + 44 + li * lineH;
        if (show.length > 0) {
          ctx.fillStyle = li === 0 || li === 3 || li === 6 ? '#158057' : '#2e221b';
          ctx.fillText(show, edX + 16, ly);
          cursorX = edX + 16 + ctx.measureText(show).width + 2;
          cursorY = ly;
        }
      }

      // Blinking cursor
      if (Math.floor(t * 2.2) % 2 === 0) {
        ctx.fillStyle = '#d96818';
        ctx.fillRect(cursorX, cursorY - 7, 2.2, 14);
      }

      // Compiling progress bar + emerald success pulse
      const compileP = clamp01(smoothstep(0.42, 0.84, localP));
      const barX = edX + 16;
      const barY = edY + edH - 22;
      const barW = edW - 32;
      ctx.fillStyle = 'rgba(21, 128, 87, 0.14)';
      drawRoundedRect(ctx, barX, barY, barW, 6, 3);
      ctx.fill();
      if (compileP > 0.01) {
        ctx.fillStyle = compileP >= 0.99 ? '#158057' : '#d96818';
        drawRoundedRect(ctx, barX, barY, Math.max(8, barW * compileP), 6, 3);
        ctx.fill();
      }
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#2e221b';
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillText(compileP >= 0.99 ? 'done' : 'compiling...', barX, barY - 8);
      ctx.globalAlpha = alpha;

      if (compileP >= 0.95) {
        const pulse = ((t * 1.4) % 1);
        ctx.strokeStyle = '#158057';
        ctx.globalAlpha = alpha * (1 - pulse) * 0.6;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(barX + barW - 4, barY + 3, 6 + pulse * 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha;
      }

      // 3. Path-finding Node-and-Edge Graph (bottom-right)
      const gW = R * 1.02;
      const gH = R * 0.56;
      const gX = fx - gW * 0.52;
      const gY = fy + R * 0.24;
      const searchWave = clamp01(smoothstep(0.12, 0.85, localP));

      for (let ei = 0; ei < GRAPH_EDGES.length; ei++) {
        const [a, b] = GRAPH_EDGES[ei];
        const ax = gX + GRAPH_NODES_NORM[a][0] * gW;
        const ay = gY + GRAPH_NODES_NORM[a][1] * gH;
        const bx = gX + GRAPH_NODES_NORM[b][0] * gW;
        const by = gY + GRAPH_NODES_NORM[b][1] * gH;
        const isBest = SHORTEST_PATH_EDGES.includes(ei);
        const lit = searchWave > ei / GRAPH_EDGES.length;

        ctx.strokeStyle = isBest && searchWave > 0.65 ? '#158057' : lit ? '#d96818' : 'rgba(46, 34, 27, 0.22)';
        ctx.lineWidth = isBest && searchWave > 0.65 ? 3.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      for (let ni = 0; ni < GRAPH_NODES_NORM.length; ni++) {
        const nx = gX + GRAPH_NODES_NORM[ni][0] * gW;
        const ny = gY + GRAPH_NODES_NORM[ni][1] * gH;
        const isEnd = ni === 0 || ni === 6;
        ctx.fillStyle = isEnd ? '#158057' : '#d96818';
        ctx.beginPath();
        ctx.arc(nx, ny, isEnd ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#faf5ec';
        ctx.beginPath();
        ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Self-drawing mini Flowchart (right edge)
      const fcX = fx + R * 0.78;
      const fcY = fy - R * 0.08;
      const fcP = clamp01(smoothstep(0.18, 0.75, localP));
      ctx.strokeStyle = '#158057';
      ctx.lineWidth = 1.6;
      if (fcP > 0.1) {
        drawRoundedRect(ctx, fcX - 24, fcY - 38, 48, 22, 11);
        ctx.stroke();
      }
      if (fcP > 0.35) {
        drawArrow(ctx, fcX, fcY - 16, fcX, fcY + 2, '#2e221b', 1.4);
        ctx.beginPath();
        ctx.moveTo(fcX, fcY + 4);
        ctx.lineTo(fcX + 24, fcY + 24);
        ctx.lineTo(fcX, fcY + 44);
        ctx.lineTo(fcX - 24, fcY + 24);
        ctx.closePath();
        ctx.strokeStyle = '#d96818';
        ctx.stroke();
      }
      if (fcP > 0.65) {
        drawArrow(ctx, fcX, fcY + 44, fcX, fcY + 62, '#2e221b', 1.4);
        drawRoundedRect(ctx, fcX - 24, fcY + 64, 48, 22, 5);
        ctx.strokeStyle = '#158057';
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawFusionScene = (
      alpha: number,
      t: number,
      fx: number,
      fy: number,
      R: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Radiant warm core glow behind fused emblem
      const core = ctx.createRadialGradient(fx, fy, 6, fx, fy, R * 0.92);
      core.addColorStop(0, 'rgba(255, 245, 218, 0.94)');
      core.addColorStop(0.32, 'rgba(229, 162, 67, 0.36)');
      core.addColorStop(0.62, 'rgba(25, 100, 200, 0.12)');
      core.addColorStop(1, 'rgba(250, 245, 236, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(fx, fy, R * 0.92, 0, Math.PI * 2);
      ctx.fill();

      // Four swirling colored particle streams
      for (const sp of data.swirl) {
        const a = sp.angle + t * sp.speed;
        const rr = sp.radius * R * 0.95;
        const px = fx + Math.cos(a) * rr;
        const py = fy + Math.sin(a) * rr * 0.78;
        ctx.fillStyle = SUBJECT_ACCENTS[sp.colorIdx];
        ctx.globalAlpha = alpha * 0.22;
        ctx.beginPath();
        ctx.arc(px, py, sp.r * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.arc(px, py, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;

      // 1. Physics element: Tilted Planet Orbit
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-0.35 + t * 0.12);
      ctx.strokeStyle = '#1964c8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.64, R * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      const pAng = t * 1.1;
      ctx.fillStyle = '#d07a12';
      ctx.beginPath();
      ctx.arc(Math.cos(pAng) * R * 0.64, Math.sin(pAng) * R * 0.24, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Chemistry element: Rotating Benzene Hexagon Molecule
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(t * 0.16);
      ctx.strokeStyle = '#0e8577';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const hx = Math.cos(a) * R * 0.4;
        const hy = Math.sin(a) * R * 0.4;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#0e8577' : '#d4553f';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Mathematics element: Glowing Sine Wave Ribbon passing through center
      ctx.strokeStyle = '#5643b8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const wx = fx + (u * 2 - 1) * R * 0.72;
        const wy = fy + Math.sin(u * Math.PI * 3 + t * 1.4) * R * 0.16;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // 4. Computer Science element: Crisp emerald & warm-orange code angle brackets framing core
      ctx.font = `700 ${Math.round(Math.max(30, R * 0.34))}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#158057';
      ctx.fillText('<', fx - R * 0.18, fy);
      ctx.fillStyle = '#d96818';
      ctx.fillText('>', fx + R * 0.18, fy);

      ctx.fillStyle = '#2e221b';
      ctx.beginPath();
      ctx.arc(fx, fy, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawReducedCollage = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(0.95);
      const qW = W * 0.5;
      const qH = H * 0.5;
      const qR = Math.min(qW, qH) * 0.52;
      drawPhysicsScene(0.75, 0.55, 0.5, qW * 0.5, qH * 0.52, qR, 0, 0);
      drawChemistryScene(0.75, 0.65, 0.5, qW * 1.5, qH * 0.52, qR);
      drawMathScene(0.75, 0.7, 0.5, qW * 0.5, qH * 1.48, qR);
      drawComputerScienceScene(0.75, 0.85, 0.5, qW * 1.5, qH * 1.48, qR);
    };

    const renderFrame = (p: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(p);

      const {fx, fy, radius} = getFocal();
      const disturbX = pointer.x;
      const disturbY = pointer.y;

      const aIntro = 1 - smoothstep(0.08, 0.15, p);
      const aPhys = bandEnvelope(p, 0.09, 0.16, 0.31, 0.38);
      const aChem = bandEnvelope(p, 0.32, 0.39, 0.54, 0.61);
      const aMath = bandEnvelope(p, 0.55, 0.62, 0.74, 0.81);
      const aCs = bandEnvelope(p, 0.75, 0.82, 0.89, 0.95);
      const aFusion = smoothstep(0.89, 0.95, p);

      drawIntroScene(aIntro, t, p);
      drawPhysicsScene(aPhys, clamp01((p - 0.12) / 0.23), t, fx, fy, radius, disturbX, disturbY);
      drawChemistryScene(aChem, clamp01((p - 0.35) / 0.23), t, fx, fy, radius);
      drawMathScene(aMath, clamp01((p - 0.58) / 0.2), t, fx, fy, radius);
      drawComputerScienceScene(aCs, clamp01((p - 0.78) / 0.14), t, fx, fy, radius);
      drawFusionScene(aFusion, t, fx, fy, radius);
    };

    resize();

    if (prefersReduced) {
      drawReducedCollage();
      globalThis.addEventListener('resize', resize);
      return () => globalThis.removeEventListener('resize', resize);
    }

    const track = trackRef.current;
    if (!track) return;

    const state = {
      targetP: 0,
      p: 0,
      scene: 0,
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
    state.scene = sceneIndexFromProgress(state.p);
    setActiveScene(state.scene);

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointer.active = true;
      pointer.tx = Math.max(-1, Math.min(1, nx));
      pointer.ty = Math.max(-1, Math.min(1, ny));
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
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
      {rootMargin: '120px 0px'}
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

      const damp = 1 - Math.exp(-9 * dt);
      state.p = lerp(state.p, state.targetP, damp);
      if (Math.abs(state.p - state.targetP) < 0.0004) state.p = state.targetP;

      pointer.x = lerp(pointer.x, pointer.tx, 1 - Math.exp(-6 * dt));
      pointer.y = lerp(pointer.y, pointer.ty, 1 - Math.exp(-6 * dt));

      const nextScene = sceneIndexFromProgress(state.p);
      if (nextScene !== state.scene) {
        state.scene = nextScene;
        setActiveScene(nextScene);
      }

      renderFrame(state.p, t);
    };

    renderFrame(state.p, 0);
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

  if (prefersReduced) {
    return (
      <div className="w-full">
        <div
          ref={stageRef}
          className="relative min-h-[340px] w-full overflow-hidden border-b border-rule sm:min-h-[420px]"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 block h-full w-full"
          />
          <div className="relative z-10 flex min-h-[340px] items-center justify-center px-6 py-12 sm:min-h-[420px]">
            <h2 className="text-balance rounded-xl bg-[#faf5ec]/90 px-8 py-4 text-center font-display text-3xl font-bold tracking-[-0.02em] text-[#2a201a] shadow-sm sm:text-4xl">
              {HEADING}
            </h2>
          </div>
        </div>

        <div className="mx-auto max-w-4xl space-y-6 px-6 py-16 text-[0.985rem] leading-[1.82] text-[#2a201a] lg:px-10 lg:py-20">
          {SCENE_TEXTS.map((paragraph, idx) => (
            <p key={idx} className="max-w-[70ch]">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Pinned scroll-driven visual journey (shorter on phones, ~500svh on desktop) */}
      <div ref={trackRef} className="relative w-full min-h-[340svh] md:min-h-[500svh]">
        <div
          ref={stageRef}
          className="sticky top-16 h-[calc(100svh-4rem)] min-h-[520px] w-full overflow-hidden border-b border-rule"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 block h-full w-full touch-pan-y"
          />

          {/* Top heading with subtle soft glow */}
          <div className="pointer-events-none absolute inset-x-0 top-5 z-10 px-6 sm:top-8 lg:inset-x-auto lg:left-10 lg:max-w-[440px] lg:px-0">
            <h2
              className="text-balance font-display text-2xl font-bold tracking-[-0.02em] text-[#2a201a] sm:text-3xl lg:text-[2.1rem]"
              style={{textShadow: '0 0 28px rgba(255, 240, 206, 0.95), 0 1px 0 rgba(255,255,255,0.85)'}}
            >
              {HEADING}
            </h2>
            <div className="mt-3 flex items-center gap-2" aria-hidden="true">
              {SCENE_DOT_COLORS.map((color, idx) => (
                <span
                  key={idx}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: activeScene === idx ? '22px' : '6px',
                    backgroundColor: activeScene === idx ? color : 'rgba(42, 32, 26, 0.2)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Clean, high-contrast card showing ONLY the active scene text */}
          <div className="absolute inset-x-4 bottom-4 z-20 sm:inset-x-6 sm:bottom-6 lg:inset-x-auto lg:bottom-auto lg:left-10 lg:top-1/2 lg:w-[400px] lg:-translate-y-1/2 xl:w-[430px]">
            <div className="max-h-[42svh] overflow-y-auto rounded-2xl border border-[#2a201a]/12 bg-[#fffaf2]/92 p-5 shadow-[0_14px_38px_-16px_rgba(42,32,26,0.22)] sm:p-6 lg:max-h-[68svh] lg:p-7">
              <p
                key={activeScene}
                className="text-[0.9rem] leading-[1.74] text-[#2a201a] transition-opacity duration-300 sm:text-[0.96rem] sm:leading-[1.8]"
              >
                {SCENE_TEXTS[activeScene]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Complete readable text block (A to F) kept permanently readable after unpin */}
      <div className="bg-[#faf5ec] px-6 py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#2a201a] sm:text-3xl">
            {HEADING}
          </h3>
          <div className="mt-8 space-y-5 border-t border-[#2a201a]/14 pt-8 text-[0.985rem] leading-[1.84] text-[#2a201a]/92">
            {SCENE_TEXTS.map((paragraph, idx) => (
              <p key={idx} className="max-w-[72ch]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

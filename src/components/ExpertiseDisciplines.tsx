import {useEffect, useRef, useState} from 'react';
import {getCappedDpr, getQualityTier} from '../utils/quality';

interface Discipline {
  name: string;
  sub: string;
  hue: string;
  tag: string;
  title: string;
  body: string;
  covers: string[];
}

// Verbatim text copied from "Debangsu's disciplines" HTML attachment.
// Accent colours are warmed & deepened for cozy readability on a light cream/peach background.
const DISCIPLINES: Discipline[] = [
  {
    name: 'Video editing & post-production',
    sub: 'Raw footage into story',
    hue: '#d45242', // warm coral
    tag: 'Timeline',
    title: 'Cutting footage into a story',
    body: 'A timeline is where raw footage becomes a story. I decide what stays, how fast it moves and where the sound lands, then add effects and polish in post-production. I edit in Adobe Premiere Pro, and I treat every cut as a decision about what the viewer feels next.',
    covers: ['Adobe Premiere Pro', 'Sequencing', 'Visual effects', 'Sound design'],
  },
  {
    name: 'Graphic design & branding',
    sub: 'Thumbnails, concepts, identity',
    hue: '#4f5bd5', // soft indigo
    tag: 'Canvas',
    title: 'Designing for the first glance',
    body: 'Good design reads in a second. I build thumbnails, visual concepts and branding elements around one clear idea, then tune the composition, type and colour until nothing competes with it. The same thinking applies to a single thumbnail or a whole channel identity.',
    covers: ['Thumbnails', 'Visual concepts', 'Branding elements', 'Digital graphics'],
  },
  {
    name: 'Photo editing & retouching',
    sub: 'Colour, compositing, detail',
    hue: '#c07a14', // deep amber
    tag: 'Develop',
    title: 'Finishing the image',
    body: 'Photo editing starts with colour correction and ends with the small details. I composite, manipulate and retouch images so they feel finished, and I try to improve a photograph without making it look edited.',
    covers: ['Colour correction', 'Compositing', 'Creative manipulation', 'Fine retouching'],
  },
  {
    name: '3D modelling & animation',
    sub: 'Models and motion in Blender',
    hue: '#1a8a76', // warm teal-green
    tag: 'Viewport',
    title: 'Building in three dimensions',
    body: 'In Blender I model objects, create digital assets and animate elements. It is a skill I am still developing, and it is where my curiosity about how digital tools actually work shows up most.',
    covers: ['Blender', '3D models', 'Digital assets', 'Animated elements'],
  },
  {
    name: 'YouTube content strategy',
    sub: 'Presentation and audience',
    hue: '#c43862', // warm rose
    tag: 'Channel',
    title: 'How an audience meets a video',
    body: 'A video is judged before it plays, by its thumbnail, its title and the channel around it. I work with independent creators on presentation, branding and audience engagement, and I keep studying what makes people click and what makes them stay.',
    covers: ['Thumbnails', 'Channel branding', 'Audience engagement', 'Content development'],
  },
];

const INTRO_TITLE = 'Five disciplines, one way of working';
const INTRO_BODY =
  'Choose a discipline from the list. Each one plays a short scene of its own before the details appear.';
const BUILD_DURATION = 2.0;
const CHARS_PER_SEC = 70;
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>';

const INK_BROWN = '#2e2620';
const MUTE_BROWN = '#6f6258';

// Warm daylight / golden-hour landscape palettes for the Photo editing wipe
const FLAT_PALETTE = {
  sky: ['#b8b3aa', '#e6dfd4'],
  sun: '#f4efe6',
  m: ['#9e9990', '#837e75', '#686259'],
};
const GRADE_PALETTE = {
  sky: ['#3e467c', '#ee9b6c'],
  sun: '#ffe3a3',
  m: ['#7d546f', '#573c57', '#352436'],
};

const WORDS: [string, number, number][] = [
  ['HOOK', 0.17, 0.44],
  ['THUMBNAIL', 0.72, 0.26],
  ['BRAND', 0.2, 0.78],
  ['RETENTION', 0.66, 0.82],
  ['AUDIENCE', 0.8, 0.56],
  ['STORY', 0.3, 0.17],
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  max: number;
  s: number;
  soft: boolean;
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const easeOut = (x: number) => {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
};
const easeInOut = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

export function ExpertiseDisciplines() {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const visRef = useRef<HTMLSpanElement>(null);
  const hidRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const srRef = useRef<HTMLParagraphElement>(null);
  const coversRef = useRef<HTMLParagraphElement>(null);

  const stateRef = useRef({
    cur: -1,
    t0: null as number | null,
    last: 0,
    blasted: false,
    typeStart: 0,
    typed: 0,
    done: false,
    body: INTRO_BODY,
    visible: true,
    rafId: 0,
    scrambleTok: 0,
    W: 0,
    H: 0,
    dpr: 1,
    rgb: [192, 122, 20] as [number, number, number],
    baseAlpha: 1,
    anchor: [] as {x: number; y: number}[],
    parts: [] as Particle[],
    ring: null as {r: number; a: number} | null,
    flash: 0,
    reduced: false,
    displayFont: '"Outfit", system-ui, sans-serif',
    monoFont: '"IBM Plex Mono", ui-monospace, monospace',
  });

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    const st = stateRef.current;
    st.reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Resolve the website's own computed fonts so canvas labels match seamlessly
    const rootStyle = getComputedStyle(document.documentElement);
    const resolvedDisplay = rootStyle.getPropertyValue('--font-display').trim();
    const resolvedMono = rootStyle.getPropertyValue('--font-mono').trim();
    if (resolvedDisplay) st.displayFont = resolvedDisplay;
    if (resolvedMono) st.monoFont = resolvedMono;

    // Pre-allocated typed buffers for the 3D wireframe torus
    const U3 = 28;
    const V3 = 14;
    const GX = new Float32Array(U3 * V3);
    const GY = new Float32Array(U3 * V3);
    const GZ = new Float32Array(U3 * V3);

    const ga = (a: number) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, st.baseAlpha * a));
    };
    const col = (a: number) => `rgba(${st.rgb[0]},${st.rgb[1]},${st.rgb[2]},${a})`;

    function sVideo(_t: number, p: number) {
      const W = st.W;
      const H = st.H;
      const mx = W * 0.06;
      const iw = W - 2 * mx;
      const rulerY = H * 0.15;
      const top = H * 0.23;
      const bot = H * 0.92;
      const tr = 4;
      const gap = H * 0.022;
      const th = (bot - top - gap * (tr - 1)) / tr;

      ga(0.55);
      ctx.strokeStyle = MUTE_BROWN;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const x = mx + (iw * i) / n;
        const h = i % 6 === 0 ? H * 0.03 : H * 0.015;
        ctx.moveTo(x, rulerY);
        ctx.lineTo(x, rulerY - h);
      }
      ctx.stroke();

      ctx.fillStyle = MUTE_BROWN;
      ctx.font = `${Math.max(9, H * 0.024)}px ${st.monoFont}`;
      ctx.textAlign = 'left';
      for (let i = 0; i <= n; i += 12) {
        ctx.fillText(
          `00:${String((i / 12) * 5).padStart(2, '0')}`,
          mx + (iw * i) / n + 3,
          rulerY + H * 0.036
        );
      }

      const clips: [number, number, number][] = [
        [0, 0, 0.22],
        [0, 0.24, 0.3],
        [0, 0.56, 0.18],
        [0, 0.76, 0.24],
        [1, 0.08, 0.16],
        [1, 0.3, 0.14],
        [1, 0.5, 0.28],
        [1, 0.82, 0.18],
        [2, 0, 0.4],
        [2, 0.42, 0.58],
        [3, 0.05, 0.3],
        [3, 0.4, 0.25],
        [3, 0.7, 0.3],
      ];

      clips.forEach((c, k) => {
        const q = easeOut(p * 1.6 - k * 0.07);
        if (q <= 0) return;
        const x = mx + iw * c[1] + (1 - q) * W * 0.25;
        const w = iw * c[2] - 3;
        const y = top + c[0] * (th + gap);
        ga(q);
        if (c[0] < 2) {
          ctx.fillStyle = c[0] === 0 ? col(0.92) : 'rgba(212, 82, 66, 0.36)';
          drawRoundedRect(ctx, x, y, w, th, 6);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(46, 38, 32, 0.06)';
          drawRoundedRect(ctx, x, y, w, th, 6);
          ctx.fill();
          ctx.fillStyle = col(0.75);
          for (let bx = x + 3; bx < x + w - 3; bx += 4) {
            const hh = (0.25 + 0.75 * Math.abs(Math.sin(bx * 0.21) * Math.cos(bx * 0.057))) * th * 0.78;
            ctx.fillRect(bx, y + th / 2 - hh / 2, 2, hh);
          }
        }
        st.anchor.push({x: x + w / 2, y: y + th / 2});
      });

      const pp = easeInOut(p);
      const px = mx + iw * pp;
      ga(1);
      ctx.fillStyle = INK_BROWN;
      ctx.fillRect(px - 1, rulerY - H * 0.02, 2, bot - rulerY + H * 0.02);
      ctx.beginPath();
      ctx.moveTo(px - 6, rulerY - H * 0.045);
      ctx.lineTo(px + 6, rulerY - H * 0.045);
      ctx.lineTo(px, rulerY - H * 0.012);
      ctx.closePath();
      ctx.fill();

      const fr = Math.floor(pp * 20 * 24);
      const tc = `00:${String(Math.floor(fr / 24)).padStart(2, '0')}:${String(fr % 24).padStart(
        2,
        '0'
      )}`;
      ctx.fillStyle = col(1);
      ctx.font = `600 ${Math.max(10, H * 0.03)}px ${st.monoFont}`;
      ctx.textAlign = 'right';
      ctx.fillText(tc, W - mx, H * 0.075);
      ctx.textAlign = 'left';
    }

    function sGraphic(_t: number, p: number) {
      const W = st.W;
      const H = st.H;
      const cx = W / 2;
      const cy = H / 2;
      const mn = Math.min(W, H);
      const g = easeOut(p * 2.2);

      ga(0.35);
      ctx.strokeStyle = MUTE_BROWN;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      [W / 3, W / 2, (W * 2) / 3].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H * g);
        ctx.stroke();
      });
      [H / 3, (H * 2) / 3].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W * g, y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      const r = mn * 0.27;
      const sweep = easeOut(p * 1.5) * Math.PI * 2;
      ga(1);
      ctx.strokeStyle = col(1);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + sweep);
      ctx.stroke();

      const q = easeOut(p * 1.8 - 0.4);
      if (q > 0) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((q * Math.PI) / 4 + Math.PI / 12);
        const s = r * 1.25 * q;
        ctx.fillStyle = col(0.14 * q);
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.strokeStyle = col(0.8 * q);
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      }

      const P0 = [W * 0.06, H * 0.8];
      const C1 = [W * 0.3, H * 0.18];
      const C2 = [W * 0.62, H * 1.0];
      const P1 = [W * 0.94, H * 0.28];
      const L = W * 1.7;
      ctx.strokeStyle = INK_BROWN;
      ctx.lineWidth = 2.1;
      ctx.setLineDash([L, L]);
      ctx.lineDashOffset = L * (1 - easeOut(p * 1.4 - 0.1));
      ctx.beginPath();
      ctx.moveTo(P0[0], P0[1]);
      ctx.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], P1[0], P1[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;

      const hq = easeOut((p - 0.5) * 3);
      if (hq > 0) {
        ga(hq);
        ctx.strokeStyle = MUTE_BROWN;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(P0[0], P0[1]);
        ctx.lineTo(C1[0], C1[1]);
        ctx.moveTo(P1[0], P1[1]);
        ctx.lineTo(C2[0], C2[1]);
        ctx.stroke();

        ctx.fillStyle = col(1);
        [C1, C2].forEach((c) => {
          ctx.beginPath();
          ctx.arc(c[0], c[1], 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#fffaf3';
        ctx.strokeStyle = INK_BROWN;
        ctx.lineWidth = 1.5;
        [P0, P1].forEach((c) => {
          ctx.fillRect(c[0] - 4.5, c[1] - 4.5, 9, 9);
          ctx.strokeRect(c[0] - 4.5, c[1] - 4.5, 9, 9);
        });
      }

      const tq = easeOut(p * 2 - 0.6);
      if (tq > 0) {
        ga(tq * 0.94);
        ctx.fillStyle = INK_BROWN;
        ctx.font = `700 ${mn * 0.24}px ${st.displayFont}`;
        ctx.textAlign = 'left';
        ctx.fillText('Aa', W * 0.07, H * 0.42 + (1 - tq) * 20);
      }

      const sw = ['#d45242', '#d49a2a', '#efe3d2', '#4f5bd5'];
      const sz = H * 0.07;
      sw.forEach((c, i) => {
        const qq = easeOut(p * 2 - 1 - i * 0.12);
        if (qq <= 0) return;
        const x = W - W * 0.06 - (4 - i) * (sz + 8);
        const y = H * 0.86;
        ga(1);
        ctx.fillStyle = c;
        const s2 = sz * qq;
        drawRoundedRect(ctx, x + (sz - s2) / 2, y + (sz - s2) / 2, s2, s2, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(46,38,32,0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();
        st.anchor.push({x: x + sz / 2, y: y + sz / 2});
      });

      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        st.anchor.push({x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r});
      }
      st.anchor.push({x: P0[0], y: P0[1]}, {x: P1[0], y: P1[1]});
    }

    function drawLandscape(
      x0: number,
      y0: number,
      w: number,
      h: number,
      pal: {sky: string[]; sun: string; m: string[]}
    ) {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
      g.addColorStop(0, pal.sky[0]);
      g.addColorStop(1, pal.sky[1]);
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, h);

      ctx.fillStyle = pal.sun;
      ctx.beginPath();
      ctx.arc(x0 + w * 0.68, y0 + h * 0.42, h * 0.11, 0, Math.PI * 2);
      ctx.fill();

      const layers = [
        [0.62, 0.5, 0.58, 0.42, 0.56, 0.47, 0.52, 0.6],
        [0.76, 0.66, 0.72, 0.6, 0.7, 0.64, 0.69, 0.74],
        [0.9, 0.83, 0.88, 0.8, 0.87, 0.82, 0.86, 0.9],
      ];
      layers.forEach((pts, k) => {
        ctx.fillStyle = pal.m[k];
        ctx.beginPath();
        ctx.moveTo(x0, y0 + h);
        pts.forEach((v, i) => {
          ctx.lineTo(x0 + (w * i) / (pts.length - 1), y0 + h * v);
        });
        ctx.lineTo(x0 + w, y0 + h);
        ctx.closePath();
        ctx.fill();
      });
    }

    function sPhoto(_t: number, p: number) {
      const W = st.W;
      const H = st.H;
      const x0 = W * 0.06;
      const y0 = H * 0.12;
      const w = W * 0.88;
      const h = H * 0.74;

      ctx.save();
      drawRoundedRect(ctx, x0, y0, w, h, 10);
      ctx.clip();
      ga(1);
      drawLandscape(x0, y0, w, h, FLAT_PALETTE);

      const wx = x0 + w * easeInOut(p * 1.05);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, wx - x0, h);
      ctx.clip();
      drawLandscape(x0, y0, w, h, GRADE_PALETTE);
      ctx.restore();

      // Histogram overlay with warm cozy translucent backdrop
      const hw = w * 0.26;
      const hh = h * 0.28;
      const hx = x0 + 12;
      const hy = y0 + h - 12 - hh;
      ctx.fillStyle = 'rgba(46, 38, 32, 0.72)';
      drawRoundedRect(ctx, hx, hy, hw, hh, 6);
      ctx.fill();
      ctx.fillStyle = '#f3bc5c';
      const gq = easeOut(p * 1.5);
      const bw = (hw - 12) / 22;
      for (let i = 0; i < 22; i++) {
        const bh = (0.2 + 0.8 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21))) * hh * 0.78 * gq;
        ctx.fillRect(hx + 6 + i * bw, hy + hh - 5 - bh, Math.max(1, bw - 1.5), bh);
      }

      // Three sliders overlay
      const sx = x0 + w - w * 0.3 - 12;
      const sy = y0 + 12;
      const sw2 = w * 0.3;
      const sh = h * 0.32;
      ctx.fillStyle = 'rgba(46, 38, 32, 0.74)';
      drawRoundedRect(ctx, sx, sy, sw2, sh, 6);
      ctx.fill();

      const labels = ['Exposure', 'Contrast', 'Warmth'];
      const vals = [0.62, 0.4, 0.72];
      ctx.font = `${Math.max(8, H * 0.023)}px ${st.monoFont}`;
      ctx.textAlign = 'left';
      for (let i = 0; i < 3; i++) {
        const ry = sy + sh * (0.24 + i * 0.28);
        ctx.fillStyle = '#f2e8dc';
        ctx.fillText(labels[i], sx + 9, ry - 4);
        ctx.fillStyle = 'rgba(255,250,240,0.28)';
        ctx.fillRect(sx + 9, ry, sw2 - 18, 2);
        ctx.fillStyle = '#f3bc5c';
        const kx = sx + 9 + (sw2 - 18) * vals[i] * easeOut(p * 1.3);
        ctx.beginPath();
        ctx.arc(kx, ry + 1, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Wipe divider & handle
      ga(1);
      ctx.fillStyle = '#fffaf3';
      ctx.fillRect(wx - 1.25, y0, 2.5, h);
      ctx.beginPath();
      ctx.arc(wx, y0 + h / 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46,38,32,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = INK_BROWN;
      ctx.beginPath();
      ctx.moveTo(wx - 3, y0 + h / 2 - 4);
      ctx.lineTo(wx - 7, y0 + h / 2);
      ctx.lineTo(wx - 3, y0 + h / 2 + 4);
      ctx.moveTo(wx + 3, y0 + h / 2 - 4);
      ctx.lineTo(wx + 7, y0 + h / 2);
      ctx.lineTo(wx + 3, y0 + h / 2 + 4);
      ctx.fill();

      for (let i = 0; i < 12; i++) {
        st.anchor.push({x: x0 + (w * i) / 11, y: y0 + h * 0.55});
      }
    }

    function s3D(t: number, p: number) {
      const W = st.W;
      const H = st.H;
      const cx = W / 2;
      const cy = H * 0.54;
      const k = 0.4 + 0.6 * easeOut(p * 1.3);
      const R = Math.min(W, H) * 0.27 * k;
      const r = R * 0.42;
      const f = R * 5;
      const ry = t * 0.7;
      const rx = 0.95 + Math.sin(t * 0.5) * 0.15;
      const cY = Math.cos(ry);
      const sY = Math.sin(ry);
      const cX = Math.cos(rx);
      const sX = Math.sin(rx);

      for (let i = 0; i < U3; i++) {
        const u = (i / U3) * Math.PI * 2;
        for (let j = 0; j < V3; j++) {
          const v = (j / V3) * Math.PI * 2;
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = r * Math.sin(v);
          const z = (R + r * Math.cos(v)) * Math.sin(u);
          const y2 = y * cX - z * sX;
          const z2 = y * sX + z * cX;
          const x3 = x * cY + z2 * sY;
          const z3 = -x * sY + z2 * cY;
          const s = f / (f + z3);
          const id = i * V3 + j;
          GX[id] = cx + x3 * s;
          GY[id] = cy + y2 * s;
          GZ[id] = z3;
        }
      }

      const grow = easeOut(p * 1.2);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = col(1);
      for (let pass = 0; pass < 2; pass++) {
        ga(pass ? 0.92 : 0.22);
        ctx.beginPath();
        for (let i = 0; i < U3; i++) {
          if (i / U3 > grow) continue;
          const i2 = (i + 1) % U3;
          for (let j = 0; j < V3; j++) {
            const a = i * V3 + j;
            const b = i2 * V3 + j;
            const c = i * V3 + ((j + 1) % V3);
            if (((GZ[a] + GZ[b]) * 0.5 < 0) === (pass === 1)) {
              ctx.moveTo(GX[a], GY[a]);
              ctx.lineTo(GX[b], GY[b]);
            }
            if (((GZ[a] + GZ[c]) * 0.5 < 0) === (pass === 1)) {
              ctx.moveTo(GX[a], GY[a]);
              ctx.lineTo(GX[c], GY[c]);
            }
          }
        }
        ctx.stroke();
      }

      ga(0.95);
      ctx.fillStyle = INK_BROWN;
      for (let i = 0; i < U3; i += 1) {
        if (i / U3 > grow) continue;
        for (let j = 0; j < V3; j += 2) {
          const d = i * V3 + j;
          if (GZ[d] < 0) ctx.fillRect(GX[d] - 1.3, GY[d] - 1.3, 2.6, 2.6);
          if ((i + j) % 5 === 0) st.anchor.push({x: GX[d], y: GY[d]});
        }
      }

      // Axis gizmo
      const ox = W * 0.1;
      const oy = H * 0.82;
      const L = H * 0.1;
      const axes: [number, number, number, string][] = [
        [1, 0, 0, '#c9434b'],
        [0, -1, 0, '#2b8a4b'],
        [0, 0, 1, '#3b6bc4'],
      ];
      ctx.lineWidth = 2.2;
      axes.forEach((a) => {
        const y2 = a[1] * cX - a[2] * sX;
        const z2 = a[1] * sX + a[2] * cX;
        const x3 = a[0] * cY + z2 * sY;
        ctx.strokeStyle = a[3];
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + x3 * L, oy + y2 * L);
        ctx.stroke();
      });
    }

    function sYT(_t: number, p: number) {
      const W = st.W;
      const H = st.H;
      const cx = W / 2;
      const cy = H / 2;
      const fs = Math.min(H * 0.09, W * 0.075);

      const q0 = easeOut(p * 2 - 0.9);
      if (q0 > 0) {
        const fw = W * 0.24 * q0;
        const fh = (fw * 9) / 16;
        ga(0.18 * q0);
        ctx.fillStyle = col(1);
        drawRoundedRect(ctx, cx - fw / 2, cy - fh / 2, fw, fh, 10);
        ctx.fill();
        ga(0.92 * q0);
        ctx.strokeStyle = col(1);
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ga(0.95 * q0);
        ctx.fillStyle = col(1);
        ctx.beginPath();
        ctx.moveTo(cx - fh * 0.14, cy - fh * 0.2);
        ctx.lineTo(cx + fh * 0.22, cy);
        ctx.lineTo(cx - fh * 0.14, cy + fh * 0.2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      WORDS.forEach((w, i) => {
        const q = easeOut(p * 1.5 - i * 0.1);
        if (q <= 0) return;
        const z = (1 - q) * 1600;
        const s = 520 / (520 + z);
        const tx = W * w[1];
        const ty = H * w[2];
        const x = cx + (tx - cx) * s;
        const y = cy + (ty - cy) * s;
        const s2 = 520 / (520 + z + 180);
        const x2 = cx + (tx - cx) * s2;
        const y2 = cy + (ty - cy) * s2;

        ctx.font = `700 ${fs * s}px ${st.displayFont}`;
        ctx.save();
        ctx.translate(x2, y2);
        ctx.scale(0.4 + 0.6 * q, 1);
        ga(0.16 * q);
        ctx.fillStyle = col(1);
        ctx.fillText(w[0], 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(0.4 + 0.6 * q, 1);
        ga(q);
        ctx.fillStyle = i % 2 ? INK_BROWN : col(1);
        ctx.fillText(w[0], 0, 0);
        ctx.restore();

        st.anchor.push({x: tx, y: ty});
      });
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
    }

    const scenes = [sVideo, sGraphic, sPhoto, s3D, sYT];

    function drawIdle(sec: number) {
      const W = st.W;
      const H = st.H;
      const n = 46;
      const pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        pts.push([
          W * (((i * 0.618) % 1) + 0.03 * Math.sin(sec * 0.3 + i)),
          H * (((i * 0.382 + 0.17) % 1) + 0.03 * Math.cos(sec * 0.27 + i * 1.3)),
        ]);
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
      const th = Math.max(70, W * 0.17);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = pts[i][0] - pts[j][0];
          const dy = pts[i][1] - pts[j][1];
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < th) {
            ctx.strokeStyle = `rgba(111, 98, 88, ${(1 - d / th) * 0.28})`;
            ctx.beginPath();
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(138, 102, 72, 0.58)';
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1], 1.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function blast() {
      const W = st.W;
      const H = st.H;
      const pts = st.anchor.length ? st.anchor.slice() : [{x: W / 2, y: H / 2}];
      const n = W < 480 ? 95 : 175;
      for (let i = 0; i < n; i++) {
        const o = pts[i % pts.length];
        const a = Math.random() * Math.PI * 2;
        const sp = 80 + Math.random() * 440;
        st.parts.push({
          x: o.x,
          y: o.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          age: 0,
          max: 0.9 + Math.random() * 0.9,
          s: 1.8 + Math.random() * 2.8,
          soft: Math.random() < 0.3,
        });
      }
      st.ring = {r: 0, a: 1};
      st.flash = 1;
    }

    function stepParts(dt: number) {
      const drag = Math.pow(0.04, dt);
      for (let i = st.parts.length - 1; i >= 0; i--) {
        const p = st.parts[i];
        p.age += dt;
        if (p.age >= p.max) {
          st.parts.splice(i, 1);
          continue;
        }
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      if (st.ring) {
        st.ring.r += Math.max(st.W, st.H) * 1.1 * dt;
        st.ring.a -= dt * 1.5;
        if (st.ring.a <= 0) st.ring = null;
      }
      st.flash = Math.max(0, st.flash - dt * 4);
    }

    // Normal blending ("source-over") so coloured particles & burst ring stand out warmly on cream/peach
    function drawParts() {
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < st.parts.length; i++) {
        const p = st.parts[i];
        ctx.globalAlpha = Math.max(0, (1 - p.age / p.max) * (p.soft ? 0.55 : 0.9));
        ctx.fillStyle = p.soft ? INK_BROWN : col(1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      if (st.ring) {
        ctx.globalAlpha = Math.max(0, st.ring.a) * 0.72;
        ctx.strokeStyle = col(1);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(st.W / 2, st.H / 2, st.ring.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (st.flash > 0) {
        ctx.fillStyle = col(0.11 * st.flash);
        ctx.fillRect(0, 0, st.W, st.H);
      }
    }

    const staticRender = () => {
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.W, st.H);
      if (st.cur < 0) {
        drawIdle(3);
        return;
      }
      st.anchor.length = 0;
      st.baseAlpha = 0.95;
      scenes[st.cur](BUILD_DURATION, 1);
      st.baseAlpha = 1;
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      st.dpr = getCappedDpr(getQualityTier());
      st.W = r.width;
      st.H = r.height;
      canvas.width = Math.max(1, Math.round(st.W * st.dpr));
      canvas.height = Math.max(1, Math.round(st.H * st.dpr));
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      if (st.reduced) staticRender();
    };

    function frame(ts: number) {
      st.rafId = requestAnimationFrame(frame);
      if (!st.visible) return;
      const dt = Math.min(0.05, (ts - st.last) / 1000 || 0.016);
      st.last = ts;
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.W, st.H);

      if (st.cur < 0) {
        drawIdle(ts / 1000);
        return;
      }

      if (st.t0 === null) st.t0 = ts;
      const t = (ts - st.t0) / 1000;
      const p = clamp01(t / BUILD_DURATION);
      st.baseAlpha = t < BUILD_DURATION ? 1 : Math.max(0.22, 1 - (t - BUILD_DURATION) * 2.2);
      st.anchor.length = 0;
      scenes[st.cur](t, p);
      ctx.globalAlpha = 1;
      st.baseAlpha = 1;

      if (!st.blasted && t >= BUILD_DURATION) {
        st.blasted = true;
        blast();
        st.typeStart = ts + 250;
      }
      stepParts(dt);
      drawParts();

      if (st.typeStart && ts >= st.typeStart && !st.done) {
        const n = Math.min(
          st.body.length,
          Math.floor(((ts - st.typeStart) / 1000) * CHARS_PER_SEC)
        );
        if (n !== st.typed) {
          st.typed = n;
          if (visRef.current) visRef.current.textContent = st.body.slice(0, n);
          if (hidRef.current) hidRef.current.textContent = st.body.slice(n);
        }
        if (n >= st.body.length) {
          st.done = true;
          if (caretRef.current) caretRef.current.hidden = true;
          if (coversRef.current) {
            coversRef.current.classList.remove('opacity-0', 'translate-y-1.5');
            coversRef.current.classList.add('opacity-100', 'translate-y-0');
          }
        }
      }
    }

    // Store staticRender on ref for selection handler under reduced-motion
    (canvas as HTMLCanvasElement & {__staticRender?: () => void}).__staticRender = staticRender;

    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize);
      ro.observe(stage);
    } else {
      globalThis.addEventListener('resize', resize);
    }

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        st.visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(stage);
    }

    resize();
    if (st.reduced) {
      staticRender();
    } else {
      st.rafId = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(st.rafId);
      ro?.disconnect();
      io?.disconnect();
      globalThis.removeEventListener('resize', resize);
    };
  }, []);

  const scrambleTitle = (text: string) => {
    const el = titleRef.current;
    if (!el) return;
    const st = stateRef.current;
    const tok = ++st.scrambleTok;
    if (st.reduced) {
      el.textContent = text;
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      if (tok !== st.scrambleTok) return;
      const k = (now - start) / 600;
      if (k >= 1) {
        el.textContent = text;
        return;
      }
      let out = '';
      for (let i = 0; i < text.length; i++) {
        out +=
          i < text.length * k || text[i] === ' '
            ? text[i]
            : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      el.textContent = out;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const handleSelect = (idx: number) => {
    const s = DISCIPLINES[idx];
    const st = stateRef.current;
    setSelectedIndex(idx);

    st.cur = idx;
    st.rgb = hexToRgb(s.hue);
    st.body = s.body;
    st.parts = [];
    st.ring = null;
    st.flash = 0;
    st.blasted = false;
    st.done = false;
    st.typed = 0;
    st.typeStart = 0;
    st.t0 = null;
    st.anchor.length = 0;

    if (srRef.current) srRef.current.textContent = s.body;
    scrambleTitle(s.title);

    if (coversRef.current) {
      coversRef.current.classList.remove('opacity-100', 'translate-y-0');
      coversRef.current.classList.add('opacity-0', 'translate-y-1.5');
    }

    if (st.reduced) {
      if (visRef.current) visRef.current.textContent = s.body;
      if (hidRef.current) hidRef.current.textContent = '';
      if (caretRef.current) caretRef.current.hidden = true;
      if (coversRef.current) {
        coversRef.current.classList.remove('opacity-0', 'translate-y-1.5');
        coversRef.current.classList.add('opacity-100', 'translate-y-0');
      }
      const cv = canvasRef.current as (HTMLCanvasElement & {__staticRender?: () => void}) | null;
      cv?.__staticRender?.();
      return;
    }

    if (visRef.current) visRef.current.textContent = '';
    if (hidRef.current) hidRef.current.textContent = s.body;
    if (caretRef.current) caretRef.current.hidden = false;
  };

  const activeDiscipline = selectedIndex >= 0 ? DISCIPLINES[selectedIndex] : null;
  const accentColor = activeDiscipline ? activeDiscipline.hue : '#c07a14';

  return (
    <section
      id="expertise"
      className="scroll-mt-16 border-b border-[#e2d6c8] bg-[#faf6f0] text-[#2e2620]"
      style={{'--discipline-accent': accentColor} as React.CSSProperties}
    >
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 lg:py-24">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#6f6258]">
          My expertise &amp; responsibilities
        </p>
        <h2 className="mt-3.5 text-balance font-display text-[clamp(2rem,5vw,3.4rem)] font-bold uppercase leading-[1.03] tracking-[-0.02em] text-[#2e2620]">
          What I take ownership of
        </h2>
        <p className="mt-4 mb-9 max-w-[58ch] text-base leading-[1.68] text-[#6f6258] sm:mb-11">
          From the first cut of raw footage to the final thumbnail, I take responsibility for how
          digital content looks and feels.
        </p>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,310px)_minmax(0,1fr)] md:gap-10">
          {/* Five clickable skills — horizontal row on phones, vertical editorial list on desktop */}
          <div
            role="group"
            aria-label="Disciplines"
            className="flex flex-row gap-2 overflow-x-auto pb-2 snap-x md:flex-col md:gap-0 md:overflow-visible md:border-t md:border-[#e2d6c8] md:pb-0"
          >
            {DISCIPLINES.map((skill, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <button
                  key={skill.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(idx)}
                  style={{'--skill-hue': skill.hue} as React.CSSProperties}
                  className={`group flex shrink-0 snap-start items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--skill-hue)] md:shrink md:rounded-none md:border-0 md:border-b md:border-[#e2d6c8] md:px-2.5 md:py-4 ${
                    isSelected
                      ? 'border-[var(--skill-hue)] bg-[#fffaf4] shadow-[0_6px_18px_-12px_rgba(46,38,32,0.28)] md:bg-[#f2e8dc]/75 md:shadow-none'
                      : 'border-[#e2d6c8] bg-[#fffcf8] hover:bg-[#f5ece0] md:bg-transparent md:hover:bg-[#f3e9dc]/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-200 ${
                      isSelected
                        ? 'scale-125 bg-[var(--skill-hue)]'
                        : 'bg-[#d8c9b8] group-hover:bg-[var(--skill-hue)]'
                    }`}
                  />
                  <span className="min-w-0">
                    <span
                      className={`block whitespace-nowrap font-display text-[13px] font-bold uppercase leading-[1.3] tracking-[0.04em] transition-colors md:whitespace-normal ${
                        isSelected
                          ? 'text-[#2e2620]'
                          : 'text-[#6f6258] group-hover:text-[#2e2620]'
                      }`}
                    >
                      {skill.name}
                    </span>
                    <span className="mt-0.5 hidden text-[13px] text-[#6f6258]/85 md:block">
                      {skill.sub}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated warm peach/sand canvas stage + scrambled title + typed paragraph + keywords */}
          <div className="min-w-0">
            <div
              ref={stageRef}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e4d7c8] bg-[radial-gradient(120%_90%_at_50%_0%,#fff8ef_0%,#f5ece0_58%,#ece0d0_100%)] shadow-[0_14px_38px_-20px_rgba(74,56,40,0.26)] md:aspect-[16/10]"
            >
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="absolute inset-0 block h-full w-full"
              />
              <div className="pointer-events-none absolute left-4 top-3 z-[1] font-mono text-[11px] font-medium uppercase leading-none tracking-[0.15em] text-[#6f6258]">
                {activeDiscipline ? (
                  <>
                    <strong className="font-semibold" style={{color: activeDiscipline.hue}}>
                      {activeDiscipline.tag}
                    </strong>
                    {' / '}
                    {activeDiscipline.name.split(' &')[0]}
                  </>
                ) : (
                  'Choose a discipline'
                )}
              </div>
            </div>

            <div className="pt-6 md:pt-7">
              <h3
                ref={titleRef}
                className="min-h-[2.24em] text-balance font-display text-[clamp(1.375rem,3vw,2rem)] font-bold leading-[1.12] tracking-[-0.015em] text-[#2e2620]"
              >
                {INTRO_TITLE}
              </h3>

              <p
                aria-hidden="true"
                className="mt-3 min-h-[10.5em] max-w-[62ch] text-[clamp(1rem,1.5vw,1.1rem)] leading-[1.7] text-[#3a3028] md:min-h-[8.2em]"
              >
                <span ref={visRef} />
                <span
                  ref={caretRef}
                  hidden
                  style={{backgroundColor: accentColor}}
                  className="discipline-caret ml-0.5 inline-block h-[1.05em] w-[0.45em] rounded-[1px] align-[-0.16em]"
                />
                <span ref={hidRef} className="select-none text-transparent">
                  {INTRO_BODY}
                </span>
              </p>

              <p ref={srRef} aria-live="polite" className="sr-only">
                {INTRO_BODY}
              </p>

              <p
                ref={coversRef}
                className="mt-4 min-h-[3em] translate-y-1.5 font-mono text-xs uppercase leading-[1.9] tracking-[0.08em] text-[#6f6258] opacity-0 transition-all duration-500 motion-reduce:transition-none"
              >
                {activeDiscipline
                  ? activeDiscipline.covers.map((item, i) => (
                      <span key={item}>
                        {i > 0 && (
                          <span
                            className="px-2 font-medium"
                            style={{color: activeDiscipline.hue}}
                            aria-hidden="true"
                          >
                            /
                          </span>
                        )}
                        {item}
                      </span>
                    ))
                  : null}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

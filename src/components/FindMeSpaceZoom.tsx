import {useEffect, useRef, useState} from 'react';
import {getCappedDpr, getQualityTier} from '../utils/quality';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ArrowUpRight} from 'lucide-react';
import {PORTFOLIO_TEXT} from '../data/portfolioContent';

gsap.registerPlugin(ScrollTrigger);

// Simplified original code-drawn geographic outlines in [lon, lat] degrees.
// Zoom ends strictly at city level: Jamshedpur, Jharkhand, India (~22.80 N, 86.20 E).
const JAMSHEDPUR: [number, number] = [86.2, 22.8];

// Simplified India outline (clockwise from Gujarat west coast)
const INDIA_OUTLINE: [number, number][] = [
  [68.2, 23.6],
  [69.1, 22.4],
  [70.1, 20.8],
  [72.6, 20.2],
  [72.8, 18.9],
  [73.5, 16.5],
  [74.2, 14.5],
  [75.4, 12.1],
  [76.4, 9.6],
  [77.5, 8.1],
  [78.9, 9.2],
  [80.2, 12.8],
  [80.8, 15.6],
  [82.3, 17.0],
  [84.9, 19.3],
  [86.9, 21.3],
  [88.3, 21.9],
  [89.0, 22.4],
  [88.5, 24.4],
  [89.1, 26.2],
  [90.2, 26.7],
  [91.9, 26.9],
  [93.6, 27.6],
  [96.2, 28.1],
  [97.1, 27.4],
  [95.4, 26.2],
  [94.4, 24.6],
  [92.8, 22.5],
  [92.3, 24.5],
  [90.9, 25.2],
  [89.8, 25.7],
  [88.1, 26.7],
  [87.4, 26.3],
  [85.2, 26.7],
  [83.1, 27.4],
  [80.9, 28.6],
  [79.1, 30.2],
  [77.6, 31.8],
  [76.2, 33.4],
  [75.2, 34.7],
  [74.1, 34.3],
  [73.9, 32.8],
  [74.5, 31.4],
  [73.7, 29.6],
  [71.1, 27.7],
  [69.7, 25.6],
  [68.4, 24.6],
];

// Simplified Jharkhand state outline inside eastern India
const JHARKHAND_OUTLINE: [number, number][] = [
  [83.35, 24.45],
  [84.0, 24.55],
  [84.65, 24.45],
  [85.3, 24.75],
  [86.1, 24.82],
  [86.75, 24.92],
  [87.45, 25.25],
  [87.85, 24.75],
  [87.62, 24.1],
  [87.2, 23.62],
  [86.82, 23.22],
  [86.78, 22.55],
  [86.48, 22.15],
  [85.75, 22.02],
  [85.15, 22.18],
  [84.42, 22.42],
  [84.05, 22.95],
  [83.62, 23.5],
  [83.38, 24.02],
];

// Subtle neighboring continent arcs (Eurasia / Africa / SE Asia) for Earth view richness
const AFRICA_ARABIA_SHAPE: [number, number][] = [
  [36, 32],
  [44, 29],
  [54, 24],
  [58, 18],
  [50, 12],
  [43, 12],
  [38, 21],
  [33, 30],
];

const SE_ASIA_SHAPE: [number, number][] = [
  [92.5, 22.5],
  [96, 18],
  [99, 12],
  [103, 5],
  [106, 10],
  [109, 16],
  [105, 22],
  [99, 25],
  [95, 27],
];

const PLANETS = [
  {name: 'Mercury', rOrbit: 0.14, size: 3.0, color: '#c4b7a6', speed: 1.5, phase: 0.4},
  {name: 'Venus', rOrbit: 0.21, size: 4.6, color: '#e6be82', speed: 1.15, phase: 1.9},
  {name: 'Earth', rOrbit: 0.30, size: 5.8, color: '#3b9eff', speed: 0.85, phase: 0.95},
  {name: 'Mars', rOrbit: 0.39, size: 4.2, color: '#df6b4d', speed: 0.68, phase: 2.8},
  {name: 'Jupiter', rOrbit: 0.54, size: 11.0, color: '#d8a574', speed: 0.42, phase: 4.1},
  {name: 'Saturn', rOrbit: 0.69, size: 9.2, color: '#e2cb98', speed: 0.32, phase: 5.2, ring: true},
  {name: 'Uranus', rOrbit: 0.83, size: 6.4, color: '#7dd3d8', speed: 0.22, phase: 1.3},
  {name: 'Neptune', rOrbit: 0.95, size: 6.2, color: '#5576e6', speed: 0.16, phase: 3.6},
] as const;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const c = clamp01(t);
  return `rgb(${Math.round(lerp(a[0], b[0], c))},${Math.round(lerp(a[1], b[1], c))},${Math.round(
    lerp(a[2], b[2], c)
  )})`;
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

interface Star {
  x: number;
  y: number;
  r: number;
  baseA: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  angle: number;
  len: number;
  speed: number;
  offset: number;
}

function createStarfield(isCompact: boolean) {
  const rng = mulberry32(22808620);
  const baseCount = isCompact ? 260 : 660;
  const count = getQualityTier() === 'medium' ? Math.round(baseCount * 0.5) : baseCount;
  const starColors = ['#f8f7f2', '#ffe9be', '#b8d8ff', '#e8d7ff', '#c6f6ee'];
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rng(),
      y: rng(),
      r: rng() < 0.08 ? 1.4 + rng() * 1.1 : 0.45 + rng() * 0.95,
      baseA: 0.3 + rng() * 0.65,
      twinkleSpeed: 0.8 + rng() * 2.2,
      phase: rng() * Math.PI * 2,
      color: starColors[Math.floor(rng() * starColors.length)],
    });
  }

  const shooters: ShootingStar[] = [
    {x: 0.12, y: 0.18, angle: 0.52, len: 90, speed: 0.14, offset: 0.1},
    {x: 0.64, y: 0.12, angle: 0.64, len: 110, speed: 0.11, offset: 0.55},
    {x: 0.82, y: 0.28, angle: 0.48, len: 76, speed: 0.16, offset: 0.82},
  ];

  // Decorative Earth city lights (generalized clusters inside broad India/Asia coordinates)
  const lights: [number, number][] = [
    [72.8, 19.0],
    [77.2, 28.6],
    [88.3, 22.6],
    [77.6, 12.9],
    [80.2, 13.0],
    [78.5, 17.4],
    [85.1, 25.6],
    [85.3, 23.3],
    [86.2, 22.8],
    [82.8, 25.3],
    [75.8, 26.9],
    [72.6, 23.0],
    [55.3, 25.2],
    [46.7, 24.7],
    [100.5, 13.7],
    [103.8, 1.3],
  ];

  return {stars, shooters, lights};
}

function activeLabelForProgress(p: number): string {
  if (p >= 0.15 && p < 0.35) return 'Solar System';
  if (p >= 0.35 && p < 0.55) return 'Earth';
  if (p >= 0.55 && p < 0.72) return 'India';
  if (p >= 0.72 && p < 0.86) return 'Jharkhand';
  if (p >= 0.86) return 'Jamshedpur';
  return '';
}

function tracePoly(
  ctx: CanvasRenderingContext2D,
  poly: readonly [number, number][],
  project: (lon: number, lat: number) => [number, number]
) {
  ctx.beginPath();
  for (let i = 0; i < poly.length; i++) {
    const [px, py] = project(poly[i][0], poly[i][1]);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function FindMeSpaceZoom() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finalCardRef = useRef<HTMLDivElement>(null);

  const [activeLabel, setActiveLabel] = useState('');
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
    let H = stage.clientHeight || 560;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 768;
    let space = createStarfield(isCompact);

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
        space = createStarfield(isCompact);
      }
      if (prefersReduced) {
        drawReducedMap();
      }
    };

    const drawBackdropAndStars = (darkFactor: number, t: number, starAlpha: number) => {
      // Smoothly transition from bright cozy paper cream to deep space blue-black
      const top = mixRgb([247, 247, 245], [5, 7, 19], darkFactor);
      const bot = mixRgb([243, 236, 224], [10, 14, 34], darkFactor);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, top);
      bg.addColorStop(1, bot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (starAlpha <= 0.01) return;

      // Soft drifting violet and teal nebula glows
      const nebDrift = Math.sin(t * 0.14) * 28;
      const gViolet = ctx.createRadialGradient(
        W * 0.28 + nebDrift,
        H * 0.34,
        10,
        W * 0.28 + nebDrift,
        H * 0.34,
        Math.max(W, H) * 0.48
      );
      gViolet.addColorStop(0, `rgba(116, 72, 214, ${0.18 * starAlpha})`);
      gViolet.addColorStop(1, 'rgba(116, 72, 214, 0)');
      ctx.fillStyle = gViolet;
      ctx.fillRect(0, 0, W, H);

      const gTeal = ctx.createRadialGradient(
        W * 0.72 - nebDrift,
        H * 0.62,
        10,
        W * 0.72 - nebDrift,
        H * 0.62,
        Math.max(W, H) * 0.46
      );
      gTeal.addColorStop(0, `rgba(20, 184, 166, ${0.16 * starAlpha})`);
      gTeal.addColorStop(1, 'rgba(20, 184, 166, 0)');
      ctx.fillStyle = gTeal;
      ctx.fillRect(0, 0, W, H);

      // Multi-size twinkling stars
      for (let i = 0; i < space.stars.length; i++) {
        const s = space.stars[i];
        const tw = 0.65 + 0.35 * Math.sin(t * s.twinkleSpeed + s.phase);
        ctx.globalAlpha = starAlpha * s.baseA * tw;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint occasional shooting stars
      ctx.lineCap = 'round';
      for (let i = 0; i < space.shooters.length; i++) {
        const sh = space.shooters[i];
        const cycle = (t * sh.speed + sh.offset) % 1;
        if (cycle > 0.22) continue;
        const u = cycle / 0.22;
        const sx = sh.x * W + Math.cos(sh.angle) * u * W * 0.26;
        const sy = sh.y * H + Math.sin(sh.angle) * u * H * 0.26;
        const ex = sx - Math.cos(sh.angle) * sh.len;
        const ey = sy - Math.sin(sh.angle) * sh.len;
        const a = Math.sin(u * Math.PI) * 0.42 * starAlpha;
        const grad = ctx.createLinearGradient(sx, sy, ex, ey);
        grad.addColorStop(0, `rgba(255, 240, 200, ${a})`);
        grad.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawSolarSystem = (alpha: number, zoomIntoEarth: number, t: number) => {
      if (alpha <= 0.01) return;
      const cx = W * 0.5;
      const cy = H * 0.5;
      const maxR = Math.min(W, H) * 0.42;

      // Compute Earth position so camera smoothly flies toward Earth during Stage 2->3
      const earthP = PLANETS[2];
      const eAng = earthP.phase + t * earthP.speed * 0.22;
      const ex = Math.cos(eAng) * maxR * earthP.rOrbit;
      const ey = Math.sin(eAng) * maxR * earthP.rOrbit * 0.56;

      const camZoom = 1 + zoomIntoEarth * 4.5;
      const shiftX = -ex * zoomIntoEarth * camZoom;
      const shiftY = -ey * zoomIntoEarth * camZoom;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx + shiftX, cy + shiftY);
      ctx.scale(camZoom, camZoom);

      // Sun glow & core
      const sunR = Math.max(14, maxR * 0.085);
      const sunGlow = ctx.createRadialGradient(0, 0, sunR * 0.2, 0, 0, sunR * 3.8);
      sunGlow.addColorStop(0, 'rgba(255, 232, 168, 0.96)');
      sunGlow.addColorStop(0.28, 'rgba(235, 148, 56, 0.52)');
      sunGlow.addColorStop(1, 'rgba(235, 118, 56, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(0, 0, sunR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6c358';
      ctx.beginPath();
      ctx.arc(0, 0, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Orbits & planets
      for (let i = 0; i < PLANETS.length; i++) {
        const pl = PLANETS[i];
        const rx = maxR * pl.rOrbit;
        const ry = rx * 0.56;

        ctx.strokeStyle = pl.name === 'Earth' ? 'rgba(94, 234, 212, 0.42)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = (pl.name === 'Earth' ? 1.4 : 0.9) / camZoom;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ang = pl.phase + t * pl.speed * 0.22;
        const px = Math.cos(ang) * rx;
        const py = Math.sin(ang) * ry;

        if ('ring' in pl && pl.ring) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.32);
          ctx.strokeStyle = 'rgba(226, 203, 152, 0.65)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, pl.size * 1.9, pl.size * 0.58, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = pl.color;
        ctx.beginPath();
        ctx.arc(px, py, pl.size, 0, Math.PI * 2);
        ctx.fill();

        // Gentle pulsing highlight ring around Earth
        if (pl.name === 'Earth') {
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
          ctx.strokeStyle = `rgba(245, 198, 92, ${0.45 + pulse * 0.45})`;
          ctx.lineWidth = 1.6 / camZoom;
          ctx.beginPath();
          ctx.arc(px, py, pl.size + 5 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const drawEarthAndGeoZoom = (p: number, t: number) => {
      const earthEnter = smoothstep(0.35, 0.52, p);
      if (earthEnter <= 0.01) return;

      // Globe radius swells to fill viewport in Stage 3, then hands off seamlessly to flat India/Jharkhand zoom
      const globeAlpha = earthEnter * (1 - smoothstep(0.62, 0.72, p));
      const geoMapAlpha = smoothstep(0.54, 0.64, p);

      const cx = W * 0.5;
      const cy = p > 0.85 ? H * 0.42 : H * 0.5;

      // Camera target in [lon, lat] interpolating India -> Jharkhand -> Jamshedpur
      const toIndia = easeInOutCubic(smoothstep(0.52, 0.68, p));
      const toJharkhand = easeInOutCubic(smoothstep(0.68, 0.84, p));
      const toCity = easeInOutCubic(smoothstep(0.84, 0.96, p));

      let camLon = lerp(78.5, 81.2, toIndia);
      let camLat = lerp(22.0, 21.8, toIndia);
      camLon = lerp(camLon, 85.5, toJharkhand);
      camLat = lerp(camLat, 23.45, toJharkhand);
      camLon = lerp(camLon, JAMSHEDPUR[0], toCity);
      camLat = lerp(camLat, JAMSHEDPUR[1], toCity);

      // Exponential zoom scale (pixels per degree)
      const baseDegScale = Math.min(W, H) / 48;
      const indiaScale = Math.min(W, H) / 36;
      const jharkhandScale = Math.min(W, H) / 6.2;
      const cityScale = Math.min(W, H) / 1.8;

      let degScale = lerp(baseDegScale, indiaScale, toIndia);
      degScale = Math.exp(lerp(Math.log(degScale), Math.log(jharkhandScale), toJharkhand));
      degScale = Math.exp(lerp(Math.log(degScale), Math.log(cityScale), toCity));

      const cosLat = Math.cos((camLat * Math.PI) / 180);
      const project = (lon: number, lat: number): [number, number] => [
        cx + (lon - camLon) * degScale * cosLat,
        cy - (lat - camLat) * degScale,
      ];

      // 1. Earth Globe (Stage 3 -> 4)
      if (globeAlpha > 0.01) {
        const gR = Math.min(W, H) * lerp(0.12, 0.42, easeInOutCubic(smoothstep(0.35, 0.54, p))) * (1 + toIndia * 0.65);

        ctx.save();
        ctx.globalAlpha = globeAlpha;

        // Thin cyan-teal atmosphere halo
        const atmo = ctx.createRadialGradient(cx, cy, gR * 0.88, cx, cy, gR * 1.24);
        atmo.addColorStop(0, 'rgba(64, 196, 255, 0.42)');
        atmo.addColorStop(0.55, 'rgba(20, 184, 166, 0.16)');
        atmo.addColorStop(1, 'rgba(20, 184, 166, 0)');
        ctx.fillStyle = atmo;
        ctx.beginPath();
        ctx.arc(cx, cy, gR * 1.24, 0, Math.PI * 2);
        ctx.fill();

        // Ocean sphere
        ctx.beginPath();
        ctx.arc(cx, cy, gR, 0, Math.PI * 2);
        ctx.clip();

        const ocean = ctx.createRadialGradient(cx - gR * 0.3, cy - gR * 0.25, gR * 0.1, cx, cy, gR);
        ocean.addColorStop(0, '#2a7fc2');
        ocean.addColorStop(0.55, '#124678');
        ocean.addColorStop(1, '#071c36');
        ctx.fillStyle = ocean;
        ctx.fillRect(cx - gR, cy - gR, gR * 2, gR * 2);

        // Soft latitude/longitude arcs
        ctx.strokeStyle = 'rgba(130, 200, 255, 0.12)';
        ctx.lineWidth = 1;
        for (let lat = -60; lat <= 60; lat += 30) {
          const ly = cy - ((lat - 16) / 90) * gR;
          ctx.beginPath();
          ctx.moveTo(cx - gR, ly);
          ctx.lineTo(cx + gR, ly);
          ctx.stroke();
        }

        // Subtle rotating continent shapes on the globe
        const spinShift = (1 - toIndia) * Math.sin(t * 0.25) * 8;
        const globeProj = (lon: number, lat: number): [number, number] => [
          cx + ((lon - (76 - spinShift)) / 52) * gR,
          cy - ((lat - 18) / 52) * gR,
        ];

        ctx.fillStyle = 'rgba(42, 138, 122, 0.56)';
        tracePoly(ctx, AFRICA_ARABIA_SHAPE, globeProj);
        ctx.fill();
        tracePoly(ctx, SE_ASIA_SHAPE, globeProj);
        ctx.fill();

        ctx.fillStyle = 'rgba(64, 174, 152, 0.72)';
        tracePoly(ctx, INDIA_OUTLINE, globeProj);
        ctx.fill();

        // Warm golden city lights on the twilight/night limb
        const nightGrad = ctx.createLinearGradient(cx - gR, cy, cx + gR, cy);
        nightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
        nightGrad.addColorStop(0.56, 'rgba(4, 9, 24, 0.22)');
        nightGrad.addColorStop(1, 'rgba(3, 6, 18, 0.76)');
        ctx.fillStyle = nightGrad;
        ctx.fillRect(cx - gR, cy - gR, gR * 2, gR * 2);

        for (let i = 0; i < space.lights.length; i++) {
          const [lx, ly] = globeProj(space.lights[i][0], space.lights[i][1]);
          ctx.fillStyle = 'rgba(255, 214, 118, 0.85)';
          ctx.beginPath();
          ctx.arc(lx, ly, i === 8 ? 3.2 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Thin rim edge
        ctx.save();
        ctx.globalAlpha = globeAlpha * 0.65;
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, gR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Seamless Geographic Zoom: India -> Jharkhand -> Jamshedpur
      if (geoMapAlpha > 0.01) {
        const indiaGlow = smoothstep(0.55, 0.65, p) * (1 - smoothstep(0.72, 0.82, p) * 0.65);
        const jharkhandGlow = smoothstep(0.70, 0.80, p);
        const pinDrop = easeInOutCubic(smoothstep(0.85, 0.94, p));

        ctx.save();
        ctx.globalAlpha = geoMapAlpha;

        // Faint regional context landmasses
        ctx.fillStyle = 'rgba(22, 42, 74, 0.36)';
        tracePoly(ctx, AFRICA_ARABIA_SHAPE, project);
        ctx.fill();
        tracePoly(ctx, SE_ASIA_SHAPE, project);
        ctx.fill();

        // India filled silhouette & glowing outline
        tracePoly(ctx, INDIA_OUTLINE, project);
        ctx.fillStyle = `rgba(18, 48, 76, ${0.46 + (1 - jharkhandGlow) * 0.2})`;
        ctx.fill();

        ctx.strokeStyle = `rgba(94, 234, 212, ${0.32 + indiaGlow * 0.58})`;
        ctx.lineWidth = 1.8 + indiaGlow * 1.4;
        ctx.stroke();

        // Subtle India outer glow halo
        if (indiaGlow > 0.1) {
          ctx.strokeStyle = `rgba(245, 198, 92, ${indiaGlow * 0.25})`;
          ctx.lineWidth = 6;
          ctx.stroke();
        }

        // Jharkhand state silhouette & luminous border
        tracePoly(ctx, JHARKHAND_OUTLINE, project);
        ctx.fillStyle = `rgba(26, 78, 94, ${0.28 + jharkhandGlow * 0.45})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(245, 198, 92, ${0.35 + jharkhandGlow * 0.65})`;
        ctx.lineWidth = 1.8 + jharkhandGlow * 1.6;
        ctx.stroke();

        if (jharkhandGlow > 0.1) {
          ctx.strokeStyle = `rgba(224, 114, 72, ${jharkhandGlow * 0.26})`;
          ctx.lineWidth = 7;
          ctx.stroke();
        }

        // Abstract city-level concentric rings & subtle contour curves around Jamshedpur (NO streets/landmarks/houses!)
        const [jx, jy] = project(JAMSHEDPUR[0], JAMSHEDPUR[1]);
        if (pinDrop > 0.01) {
          for (let k = 0; k < 3; k++) {
            const rippleP = (t * 0.55 + k * 0.33) % 1;
            const r = 14 + rippleP * (isCompact ? 76 : 112);
            ctx.strokeStyle = k === 0 ? '#f5b858' : '#e06e50';
            ctx.globalAlpha = geoMapAlpha * pinDrop * (1 - rippleP) * 0.55;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(jx, jy, r, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Subtle soft halo behind city marker
          ctx.globalAlpha = geoMapAlpha * pinDrop;
          const pGlow = ctx.createRadialGradient(jx, jy, 2, jx, jy, 44);
          pGlow.addColorStop(0, 'rgba(245, 184, 88, 0.72)');
          pGlow.addColorStop(0.5, 'rgba(224, 110, 80, 0.25)');
          pGlow.addColorStop(1, 'rgba(224, 110, 80, 0)');
          ctx.fillStyle = pGlow;
          ctx.beginPath();
          ctx.arc(jx, jy, 44, 0, Math.PI * 2);
          ctx.fill();

          // Dropping pin graphic (warm gold & coral)
          const dropOffsetY = (1 - pinDrop) * -60;
          const py = jy + dropOffsetY;

          ctx.fillStyle = '#e06e50';
          ctx.strokeStyle = '#fff5e0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(jx, py);
          ctx.bezierCurveTo(jx - 13, py - 14, jx - 15, py - 28, jx, py - 30);
          ctx.bezierCurveTo(jx + 15, py - 28, jx + 13, py - 14, jx, py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffe6a3';
          ctx.beginPath();
          ctx.arc(jx, py - 19, 4.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    };

    const drawReducedMap = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackdropAndStars(1, 2.0, 0.9);
      drawEarthAndGeoZoom(0.99, 2.0);
    };

    const render = (p: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const darkFactor = smoothstep(0.0, 0.14, p);
      const starAlpha = smoothstep(0.04, 0.18, p);
      drawBackdropAndStars(darkFactor, t, starAlpha);

      const solarAlpha =
        smoothstep(0.14, 0.22, p) * (1 - smoothstep(0.36, 0.45, p));
      const zoomIntoEarth = smoothstep(0.28, 0.44, p);
      drawSolarSystem(solarAlpha, zoomIntoEarth, t);

      drawEarthAndGeoZoom(p, t);

      if (finalCardRef.current) {
        const cardA = smoothstep(0.88, 0.96, p);
        finalCardRef.current.style.opacity = cardA.toFixed(3);
        finalCardRef.current.style.transform = `translate3d(0, ${((1 - cardA) * 18).toFixed(1)}px, 0)`;
        finalCardRef.current.style.pointerEvents = cardA > 0.5 ? 'auto' : 'none';
      }
    };

    resize();

    if (prefersReduced) {
      drawReducedMap();
      globalThis.addEventListener('resize', resize);
      return () => globalThis.removeEventListener('resize', resize);
    }

    const track = trackRef.current;
    if (!track) return;

    const state = {
      targetP: 0,
      p: 0,
      label: '',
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

      const damp = 1 - Math.exp(-8.5 * dt);
      state.p = lerp(state.p, state.targetP, damp);
      if (Math.abs(state.p - state.targetP) < 0.0004) state.p = state.targetP;

      const nextLabel = activeLabelForProgress(state.p);
      if (nextLabel !== state.label) {
        state.label = nextLabel;
        setActiveLabel(nextLabel);
      }

      render(state.p, t);
    };

    render(state.p, 0);
    state.rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(state.rafId);
      trigger.kill();
      io.disconnect();
      ro?.disconnect();
      globalThis.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  // Accessible reduced-motion fallback: static dark starry Jamshedpur map + final text
  if (prefersReduced) {
    return (
      <div className="relative min-h-[520px] w-full overflow-hidden bg-[#060916] text-[#f5f3ee]">
        <div ref={stageRef} className="absolute inset-0">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="block h-full w-full"
          />
        </div>
        <div className="relative z-10 flex min-h-[520px] flex-col items-center justify-end px-6 pb-16 pt-48 text-center">
          <p className="font-display text-3xl font-bold tracking-[-0.02em] text-[#f6c358] sm:text-4xl">
            Jamshedpur
          </p>
          <p className="mt-3 text-lg font-medium text-[#f5f3ee] sm:text-xl">
            Based in Jamshedpur, Jharkhand, India
          </p>
          <a
            href={`mailto:${PORTFOLIO_TEXT.contact.email}`}
            className="mt-3 text-sm text-[#e8e3d9]/85 underline decoration-[#f6c358]/50 underline-offset-4 transition-colors hover:text-[#f6c358]"
          >
            {PORTFOLIO_TEXT.contact.email}
          </a>
          <a
            href="#contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#f6c358] px-6 py-2.5 text-sm font-semibold text-[#0b0e1d] transition-colors hover:bg-[#ffe1a0]"
          >
            <span>Say hello</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div ref={trackRef} className="relative w-full min-h-[380svh] md:min-h-[600svh]">
      <div
        ref={stageRef}
        className="sticky top-16 h-[calc(100svh-4rem)] min-h-[520px] w-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />

        {/* Active stage label (only the exact requested labels) */}
        {activeLabel && (
          <div className="pointer-events-none absolute inset-x-0 top-10 z-10 px-6 text-center sm:top-12">
            <p
              key={activeLabel}
              className="font-display text-3xl font-bold tracking-[-0.02em] text-[#f8d078] transition-opacity duration-300 sm:text-4xl lg:text-5xl"
              style={{textShadow: '0 0 28px rgba(246, 195, 88, 0.45), 0 2px 12px rgba(5, 7, 19, 0.8)'}}
            >
              {activeLabel}
            </p>
          </div>
        )}

        {/* Stage 6 calm city-level arrival card */}
        <div
          ref={finalCardRef}
          style={{opacity: 0, pointerEvents: 'none'}}
          className="absolute inset-x-0 bottom-10 z-20 px-6 text-center will-change-transform sm:bottom-14"
        >
          <p className="font-display text-xl font-semibold tracking-[-0.015em] text-[#f5f3ee] sm:text-2xl">
            Based in Jamshedpur, Jharkhand, India
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#f5f3ee]/85">
            <a
              href={`mailto:${PORTFOLIO_TEXT.contact.email}`}
              className="underline decoration-[#f6c358]/50 underline-offset-4 transition-colors hover:text-[#f6c358]"
            >
              {PORTFOLIO_TEXT.contact.email}
            </a>
          </div>
          <a
            href="#contact"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f6c358] px-6 py-2.5 text-sm font-semibold text-[#0b0e1d] shadow-[0_0_24px_rgba(246,195,88,0.35)] transition-colors hover:bg-[#ffe1a0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c358]"
          >
            <span>Say hello</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

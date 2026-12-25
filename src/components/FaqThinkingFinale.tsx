import {useEffect, useMemo, useRef, useState} from 'react';
import {getCappedDpr, getQualityTier} from '../utils/quality';
import {ChevronDown} from 'lucide-react';

interface FaqItem {
  id: string;
  num: string;
  q: string;
  a: string;
  accent: string;
  // Desktop scattered card coordinates (% inside map container)
  x: number;
  y: number;
  tilt: number;
  // Direction vector for thinking figure's eyes when opened
  eyeX: number;
  eyeY: number;
}

const FAQS: FaqItem[] = [
  {
    id: 'q1',
    num: 'Q1',
    q: 'Q1. Who are you and what do you do?',
    a: "I'm Debangsu Chakraborty, a student from Jamshedpur (Class 11, 2026–27). I work in video editing, graphic design, photo retouching, 3D modelling and YouTube content strategy, and I'm also exploring programming and technology.",
    accent: '#c94a38',
    x: 15,
    y: 12,
    tilt: -2.2,
    eyeX: -6,
    eyeY: -5,
  },
  {
    id: 'q2',
    num: 'Q2',
    q: 'Q2. Are you a student or a professional?',
    a: "Both. I'm a student first, studying Science (PCMC) at Valley View School (2026–27) and preparing for JEE Main. I do creative work alongside my studies and I'm still learning and growing.",
    accent: '#4349a8',
    x: 11,
    y: 34,
    tilt: 1.6,
    eyeX: -7,
    eyeY: -1,
  },
  {
    id: 'q3',
    num: 'Q3',
    q: 'Q3. What kind of projects do you take on?',
    a: "Video editing, thumbnails, channel branding, graphic design, photo editing and retouching, and 3D visuals. If you have a different idea, send it and I'll tell you honestly whether I can do it well.",
    accent: '#c27612',
    x: 16,
    y: 57,
    tilt: -1.8,
    eyeX: -6,
    eyeY: 3,
  },
  {
    id: 'q4',
    num: 'Q4',
    q: 'Q4. Are you available for projects right now?',
    a: "Yes, I take on a limited number of projects around my studies. Because I'm balancing school, I prefer clear timelines.",
    accent: '#0f8375',
    x: 20,
    y: 80,
    tilt: 2.0,
    eyeX: -4,
    eyeY: 5,
  },
  {
    id: 'q5',
    num: 'Q5',
    q: 'Q5. How do you work with clients and creators?',
    a: 'I follow a five-stage workflow: understanding the idea, creating, refining, delivering, and then learning from the result. I keep communication clear so you always know where the project stands.',
    accent: '#b83c60',
    x: 50,
    y: 84,
    tilt: -0.8,
    eyeX: 0,
    eyeY: 6,
  },
  {
    id: 'q6',
    num: 'Q6',
    q: 'Q6. What is NOVO PRODUCTION?',
    a: "It's my creative venture, where I bring my editing, design and multimedia work together. It's one part of my journey, not all of it.",
    accent: '#c27612',
    x: 84,
    y: 12,
    tilt: 2.1,
    eyeX: 6,
    eyeY: -5,
  },
  {
    id: 'q7',
    num: 'Q7',
    q: 'Q7. What tools do you use?',
    a: "I edit video in Adobe Premiere Pro and I model and animate in Blender. I'm also exploring new software as I learn.",
    accent: '#0f8375',
    x: 88,
    y: 34,
    tilt: -1.5,
    eyeX: 7,
    eyeY: -1,
  },
  {
    id: 'q8',
    num: 'Q8',
    q: 'Q8. What are you learning (as of 2026)?',
    a: 'Programming and software development, alongside advanced 3D, design and my school subjects. I like understanding how digital tools work, not only using them.',
    accent: '#4349a8',
    x: 84,
    y: 57,
    tilt: 1.7,
    eyeX: 6,
    eyeY: 3,
  },
  {
    id: 'q9',
    num: 'Q9',
    q: 'Q9. What do you want to do in the future?',
    a: "I want to keep building my technical and creative skills, and eventually build useful digital products that combine creativity with technology. That's my goal, and I'm still working toward it.",
    accent: '#c94a38',
    x: 80,
    y: 80,
    tilt: -2.0,
    eyeX: 4,
    eyeY: 5,
  },
  {
    id: 'q10',
    num: 'Q10',
    q: 'Q10. How can I contact you?',
    a: 'Use the contact form or email me at debangsuchakraborty382@gmail.com.',
    accent: '#b83c60',
    x: 50,
    y: 10,
    tilt: 1.0,
    eyeX: 0,
    eyeY: -6,
  },
];

// Flowchart links between related questions (indices into FAQS)
const CROSS_LINKS: [number, number][] = [
  [0, 1], // Q1 -> Q2
  [2, 4], // Q3 -> Q5
  [6, 7], // Q7 -> Q8
  [7, 8], // Q8 -> Q9
];

const Q_COLORS = ['#c94a38', '#4349a8', '#c27612', '#0f8375', '#b83c60', '#2b211a'];
const FW_COLORS = ['#f8c95c', '#f06f58', '#3dd6c4', '#f47ab4', '#a78bfa'];

const FINALE_WORD = 'Thank you';
const FINALE_LINE = "Thanks for visiting my journey. Let's create something meaningful.";

interface QMarkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  wobble: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  isBurst: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  trail: [number, number][];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  isGround?: boolean;
}

interface Flash {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

function ThinkingFigure({
  eyeTarget,
  reduced,
}: {
  eyeTarget: {x: number; y: number};
  reduced: boolean;
}) {
  const [blink, setBlink] = useState(false);
  const [tap, setTap] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const blinkId = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 160);
    }, 3900);
    const tapId = window.setInterval(() => {
      setTap(true);
      window.setTimeout(() => setTap(false), 320);
    }, 4700);
    return () => {
      window.clearInterval(blinkId);
      window.clearInterval(tapId);
    };
  }, [reduced]);

  return (
    <svg
      viewBox="0 0 240 270"
      aria-hidden="true"
      className="h-auto w-full max-w-[190px] select-none drop-shadow-[0_14px_24px_rgba(43,33,26,0.12)] sm:max-w-[215px]"
    >
      {/* Warm soft halo disc behind the figure */}
      <circle cx="120" cy="126" r="96" fill="#f7e8d2" opacity="0.72" />
      <circle cx="120" cy="126" r="76" fill="#fffaf2" opacity="0.88" />

      {/* Shoulders & cozy warm jacket/sweater */}
      <path
        d="M52 258 C56 208 82 186 120 186 C158 186 184 208 188 258 Z"
        fill="#39445f"
        stroke="#2b211a"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Warm collar highlight */}
      <path
        d="M94 188 Q120 212 146 188"
        fill="none"
        stroke="#f5e6cf"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M94 188 Q120 212 146 188"
        fill="none"
        stroke="#2b211a"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Neck */}
      <rect x="106" y="158" width="28" height="34" rx="10" fill="#e5b08c" stroke="#2b211a" strokeWidth="3" />

      {/* Head Group (slight thoughtful tilt + subtle nod) */}
      <g
        style={{
          transformOrigin: '120px 156px',
          transform: reduced ? 'rotate(-4deg)' : 'rotate(-4deg)',
        }}
      >
        {/* Ears */}
        <ellipse cx="78" cy="116" rx="9" ry="12" fill="#e0a57f" stroke="#2b211a" strokeWidth="3" />
        <ellipse cx="162" cy="116" rx="9" ry="12" fill="#e0a57f" stroke="#2b211a" strokeWidth="3" />

        {/* Face shape */}
        <rect
          x="80"
          y="64"
          width="80"
          height="98"
          rx="38"
          fill="#ecc09e"
          stroke="#2b211a"
          strokeWidth="3.5"
        />

        {/* Hair (stylized friendly tufts) */}
        <path
          d="M78 102 C74 60 98 42 126 44 C154 46 168 68 162 104 C156 84 146 74 134 74 C118 74 102 82 86 78 C83 84 81 92 78 102 Z"
          fill="#2b211a"
          stroke="#2b211a"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M108 46 Q118 32 132 45"
          fill="#2b211a"
          stroke="#2b211a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Eyebrows (thoughtful raised right brow) */}
        <path
          d="M95 94 Q103 89 111 93"
          fill="none"
          stroke="#2b211a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M128 91 Q137 84 146 89"
          fill="none"
          stroke="#2b211a"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Eyes following the currently opened question (default looking up-right) */}
        {blink ? (
          <>
            <path d="M96 109 Q103 113 110 109" fill="none" stroke="#2b211a" strokeWidth="3" strokeLinecap="round" />
            <path d="M130 109 Q137 113 144 109" fill="none" stroke="#2b211a" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="103" cy="108" rx="7.5" ry="8.5" fill="#fffdf9" stroke="#2b211a" strokeWidth="2.2" />
            <ellipse cx="137" cy="108" rx="7.5" ry="8.5" fill="#fffdf9" stroke="#2b211a" strokeWidth="2.2" />
            <g
              style={{
                transform: `translate(${eyeTarget.x}px, ${eyeTarget.y}px)`,
                transition: reduced ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle cx="103" cy="108" r="3.8" fill="#2b211a" />
              <circle cx="104.5" cy="106.5" r="1.2" fill="#fff" />
              <circle cx="137" cy="108" r="3.8" fill="#2b211a" />
              <circle cx="138.5" cy="106.5" r="1.2" fill="#fff" />
            </g>
          </>
        )}

        {/* Warm blush cheeks */}
        <ellipse cx="93" cy="126" rx="7" ry="4" fill="#d45e49" opacity="0.22" />
        <ellipse cx="147" cy="126" rx="7" ry="4" fill="#d45e49" opacity="0.22" />

        {/* Simple stylized nose */}
        <path
          d="M120 112 Q117 124 123 127"
          fill="none"
          stroke="#2b211a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Thoughtful curious half-smile */}
        <path
          d="M111 139 Q122 143 132 137"
          fill="none"
          stroke="#2b211a"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>

      {/* Raised forearm & hand in classic thinking pose: thumb under chin, fingers resting on cheek */}
      <g
        style={{
          transformOrigin: '164px 236px',
          transform: tap ? 'rotate(-3deg)' : 'rotate(0deg)',
          transition: 'transform 180ms ease-out',
        }}
      >
        {/* Forearm sleeve */}
        <path
          d="M158 242 L154 186 C153 176 168 176 171 186 L184 242 Z"
          fill="#39445f"
          stroke="#2b211a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Hand palm + thumb under chin + fingers along cheek */}
        <path
          d="M122 158 C126 162 136 164 148 158 C154 155 162 145 160 132 C158 124 150 123 148 131 L144 144 C139 146 130 148 120 149 C114 150 114 157 122 158 Z"
          fill="#ecc09e"
          stroke="#2b211a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Finger tap lines on cheek */}
        <path d="M151 133 L149 142" stroke="#2b211a" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M156 135 L154 144" stroke="#2b211a" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function FaqThinkingFinale() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [typedText, setTypedText] = useState('');
  const [linesDrawn, setLinesDrawn] = useState(false);
  const [finaleVisible, setFinaleVisible] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const faqZoneRef = useRef<HTMLDivElement>(null);
  const qCanvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<((x: number, y: number) => void) | null>(null);

  const finaleZoneRef = useRef<HTMLDivElement>(null);
  const fwCanvasRef = useRef<HTMLCanvasElement>(null);
  const launchRef = useRef<((x: number, y: number) => void) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Typing animation for the opened answer (instant under reduced motion)
  useEffect(() => {
    if (openIdx === null) {
      setTypedText('');
      return;
    }
    const full = FAQS[openIdx].a;
    if (prefersReduced) {
      setTypedText(full);
      return;
    }
    setTypedText('');
    let cursor = 0;
    const step = () => {
      cursor = Math.min(full.length, cursor + 3);
      setTypedText(full.slice(0, cursor));
      if (cursor < full.length) {
        timer = window.setTimeout(step, 18);
      }
    };
    let timer = window.setTimeout(step, 40);
    return () => window.clearTimeout(timer);
  }, [openIdx, prefersReduced]);

  // Draw flowchart connectors & trigger ambient question-mark canvas when FAQ zone enters view
  useEffect(() => {
    const zone = faqZoneRef.current;
    const canvas = qCanvasRef.current;
    if (!zone || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    let W = zone.clientWidth || window.innerWidth;
    let H = zone.clientHeight || 720;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 1024;
    let visible = false;
    let rafId = 0;
    let lastTs = performance.now();
    let spawnTimer = 0;
    const marks: QMarkParticle[] = [];

    const resize = () => {
      const rect = zone.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = getCappedDpr(getQualityTier());
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      isCompact = W < 1024;
    };

    const spawnAmbient = () => {
      const cap = isCompact ? 14 : 34;
      if (marks.length >= cap) return;
      const ox = W * 0.5 + (Math.random() - 0.5) * 90;
      const oy = isCompact ? 150 : H * 0.42;
      marks.push({
        x: ox,
        y: oy,
        vx: (Math.random() - 0.5) * 32,
        vy: -28 - Math.random() * 42,
        size: 14 + Math.random() * (isCompact ? 14 : 24),
        rot: (Math.random() - 0.5) * 0.6,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        wobble: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.45,
        life: 0,
        maxLife: 3.4 + Math.random() * 2.4,
        color: Q_COLORS[Math.floor(Math.random() * Q_COLORS.length)],
        isBurst: false,
      });
    };

    burstRef.current = (rx: number, ry: number) => {
      if (prefersReduced) return;
      const baseCount = isCompact ? 5 : 9;
      const count = getQualityTier() === 'medium' ? Math.max(3, Math.round(baseCount * 0.5)) : baseCount;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 65 + Math.random() * 90;
        marks.push({
          x: rx,
          y: ry,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 20,
          size: 13 + Math.random() * 14,
          rot: (Math.random() - 0.5) * 0.8,
          rotSpeed: (Math.random() - 0.5) * 2.4,
          wobble: Math.random() * Math.PI * 2,
          alpha: 0.9,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          color: Q_COLORS[Math.floor(Math.random() * Q_COLORS.length)],
          isBurst: true,
        });
      }
    };

    const drawStaticMarks = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const spots = [
        [0.42, 0.25, 22, '#c94a38', -0.2],
        [0.58, 0.22, 26, '#4349a8', 0.25],
        [0.37, 0.35, 16, '#c27612', 0.15],
        [0.63, 0.34, 18, '#0f8375', -0.18],
      ] as const;
      for (const [sx, sy, sz, col, rt] of spots) {
        ctx.save();
        ctx.translate(W * sx, H * sy);
        ctx.rotate(rt);
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = col;
        ctx.font = `700 ${sz}px "Outfit", sans-serif`;
        ctx.fillText('?', 0, 0);
        ctx.restore();
      }
    };

    resize();
    if (prefersReduced) {
      setLinesDrawn(true);
      drawStaticMarks();
      globalThis.addEventListener('resize', resize);
      return () => globalThis.removeEventListener('resize', resize);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[0]?.isIntersecting ?? false;
        if (nextVis) {
          setLinesDrawn(true);
          lastTs = performance.now();
        }
        visible = nextVis;
      },
      {rootMargin: '100px 0px'}
    );
    io.observe(zone);

    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize);
      ro.observe(zone);
    } else {
      globalThis.addEventListener('resize', resize);
    }

    const tick = (ts: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      spawnTimer += dt;
      if (spawnTimer > (isCompact ? 0.52 : 0.28)) {
        spawnTimer = 0;
        spawnAmbient();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = marks.length - 1; i >= 0; i--) {
        const m = marks[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          marks.splice(i, 1);
          continue;
        }
        if (m.isBurst) {
          m.vx *= Math.pow(0.25, dt);
          m.vy += 120 * dt;
        }
        m.x += (m.vx + Math.sin(ts * 0.002 + m.wobble) * (m.isBurst ? 0 : 14)) * dt;
        m.y += m.vy * dt;
        m.rot += m.rotSpeed * dt;

        const lifeP = m.life / m.maxLife;
        const fade = lifeP < 0.15 ? lifeP / 0.15 : 1 - (lifeP - 0.15) / 0.85;

        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);
        ctx.globalAlpha = Math.max(0, m.alpha * fade);
        ctx.fillStyle = m.color;
        ctx.font = `700 ${Math.round(m.size)}px "Outfit", sans-serif`;
        ctx.fillText('?', 0, 0);
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro?.disconnect();
      globalThis.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  // Fireworks & Crackers celebration canvas in the Finale
  useEffect(() => {
    const finale = finaleZoneRef.current;
    const canvas = fwCanvasRef.current;
    if (!finale || !canvas) return;
    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    let W = finale.clientWidth || window.innerWidth;
    let H = finale.clientHeight || 520;
    let dpr = getCappedDpr(getQualityTier());
    let isCompact = W < 768;
    let visible = false;
    let rafId = 0;
    let lastTs = performance.now();
    let activeElapsed = 0;
    let nextLaunchIn = 0.25;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: Flash[] = [];

    const resize = () => {
      const rect = finale.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = getCappedDpr(getQualityTier());
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      isCompact = W < 768;
      if (prefersReduced) {
        drawStaticCelebration();
      }
    };

    const explode = (x: number, y: number, color: string, isGround = false) => {
      const maxSparks = isCompact ? 160 : 380;
      if (sparks.length > maxSparks) return;
      const baseCount = isGround ? (isCompact ? 14 : 24) : isCompact ? 28 : 54;
      const count = getQualityTier() === 'medium' ? Math.max(8, Math.round(baseCount * 0.5)) : baseCount;
      flashes.push({x, y, r: isGround ? 28 : 48, life: 0, maxLife: 0.28, color});
      for (let i = 0; i < count; i++) {
        const ang = isGround
          ? -Math.PI * 0.1 - Math.random() * Math.PI * 0.8
          : (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = isGround
          ? 70 + Math.random() * 140
          : 55 + Math.random() * (isCompact ? 130 : 200);
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 4 === 0 ? '#fff6d8' : color,
          life: 0,
          maxLife: isGround ? 0.55 + Math.random() * 0.45 : 1.05 + Math.random() * 0.85,
          size: isGround ? 1.8 : 1.6 + Math.random() * 2.1,
          isGround,
        });
      }
    };

    const launchRocket = (targetX?: number, targetY?: number) => {
      const tx = targetX ?? W * (0.14 + Math.random() * 0.72);
      const ty = targetY ?? H * (0.16 + Math.random() * 0.42);
      const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
      if (targetX !== undefined && targetY !== undefined) {
        explode(targetX, targetY, color, false);
        return;
      }
      rockets.push({
        x: tx + (Math.random() - 0.5) * 40,
        y: H + 8,
        vy: -380 - Math.random() * 140,
        targetY: ty,
        color,
        trail: [],
      });
    };

    launchRef.current = (x: number, y: number) => {
      if (prefersReduced) return;
      launchRocket(x, y);
    };

    const drawStaticCelebration = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const bursts = [
        [0.18, 0.28, '#f8c95c', 58],
        [0.82, 0.26, '#f06f58', 54],
        [0.28, 0.68, '#3dd6c4', 44],
        [0.74, 0.72, '#f47ab4', 48],
        [0.5, 0.2, '#a78bfa', 38],
      ] as const;
      for (const [bx, by, col, rad] of bursts) {
        const cx = W * bx;
        const cy = H * by;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        g.addColorStop(0, `${col}55`);
        g.addColorStop(1, `${col}00`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
          ctx.lineTo(cx + Math.cos(a) * (rad * 0.8), cy + Math.sin(a) * (rad * 0.8));
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    resize();
    if (prefersReduced) {
      setFinaleVisible(true);
      drawStaticCelebration();
      globalThis.addEventListener('resize', resize);
      return () => globalThis.removeEventListener('resize', resize);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[0]?.isIntersecting ?? false;
        if (nextVis && !visible) {
          lastTs = performance.now();
          setFinaleVisible(true);
        }
        visible = nextVis;
      },
      {rootMargin: '80px 0px'}
    );
    io.observe(finale);

    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize);
      ro.observe(finale);
    } else {
      globalThis.addEventListener('resize', resize);
    }

    const tick = (ts: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      activeElapsed += dt;

      nextLaunchIn -= dt;
      if (nextLaunchIn <= 0) {
        launchRocket();
        // Lively opening burst for ~7 seconds, then occasional gentle celebration bursts
        const opening = activeElapsed < 7;
        if (opening && Math.random() < 0.35) {
          explode(
            W * (0.15 + Math.random() * 0.7),
            H - 12,
            FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
            true
          );
        }
        nextLaunchIn = opening ? 0.55 + Math.random() * 0.5 : 1.9 + Math.random() * 1.4;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push([r.x, r.y]);
        if (r.trail.length > 9) r.trail.shift();
        r.y += r.vy * dt;
        r.vy += 120 * dt;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < r.trail.length; k++) {
          if (k === 0) ctx.moveTo(r.trail[k][0], r.trail[k][1]);
          else ctx.lineTo(r.trail[k][0], r.trail[k][1]);
        }
        ctx.globalAlpha = 0.72;
        ctx.stroke();

        ctx.fillStyle = '#fff5da';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -20) {
          explode(r.x, r.y, r.color, false);
          rockets.splice(i, 1);
        }
      }

      // Flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        fl.life += dt;
        if (fl.life >= fl.maxLife) {
          flashes.splice(i, 1);
          continue;
        }
        const a = (1 - fl.life / fl.maxLife) * 0.45;
        const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.r);
        g.addColorStop(0, fl.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = a;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= Math.pow(0.32, dt);
        s.vy += (s.isGround ? 240 : 120) * dt;
        const px = s.x;
        const py = s.y;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const a = Math.max(0, 1 - s.life / s.maxLife);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = s.color;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro?.disconnect();
      globalThis.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  const eyeTarget = useMemo(() => {
    if (openIdx === null) return {x: 3, y: -4};
    return {x: FAQS[openIdx].eyeX, y: FAQS[openIdx].eyeY};
  }, [openIdx]);

  const handleToggle = (idx: number, e?: React.MouseEvent<HTMLButtonElement>) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
    if (e && faqZoneRef.current && burstRef.current) {
      const zRect = faqZoneRef.current.getBoundingClientRect();
      const bRect = e.currentTarget.getBoundingClientRect();
      burstRef.current(bRect.left - zRect.left + bRect.width * 0.5, bRect.top - zRect.top + bRect.height * 0.35);
    }
  };

  const handleHoverBurst = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !faqZoneRef.current || !burstRef.current) return;
    const zRect = faqZoneRef.current.getBoundingClientRect();
    const bRect = e.currentTarget.getBoundingClientRect();
    burstRef.current(bRect.left - zRect.left + bRect.width * 0.5, bRect.top - zRect.top + 12);
  };

  const isCrossHighlighted = (idx: number) => {
    if (openIdx === null) return false;
    return CROSS_LINKS.some(([a, b]) => (a === openIdx && b === idx) || (b === openIdx && a === idx));
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Warm Cozy Animated FAQ Stage */}
      <div
        ref={faqZoneRef}
        className="relative bg-[radial-gradient(120%_90%_at_50%_10%,#fffaf2_0%,#faf3e6_55%,#f3e7d5_100%)] text-[#2b211a]"
      >
        {/* Floating Question Marks Canvas */}
        <canvas
          ref={qCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-20 pb-20 sm:px-8 lg:px-10 lg:pt-24 lg:pb-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance font-display text-3xl font-bold tracking-[-0.02em] text-[#2b211a] sm:text-4xl lg:text-[2.65rem]">
              QUESTIONS PEOPLE OFTEN ASK
            </h2>
            <p className="mt-3 text-base text-[#6a5b50] sm:text-lg">
              Quick answers before we talk
            </p>
          </div>

          {/* DESKTOP: Thinking Figure centerpiece + scattered Flowchart thought cards */}
          <div className="relative mt-14 hidden min-h-[780px] w-full lg:block">
            {/* SVG Flowchart lines connecting center figure <-> questions & related pairs */}
            <svg
              viewBox="0 0 1000 780"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <marker
                  id="faq-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#7a6859" opacity="0.65" />
                </marker>
              </defs>

              {/* Center figure -> each question */}
              {FAQS.map((item, idx) => {
                const x1 = 500;
                const y1 = 365;
                const x2 = item.x * 10;
                const y2 = item.y * 7.8;
                const mx = (x1 + x2) * 0.5 + (item.x < 50 ? 28 : item.x > 50 ? -28 : 0);
                const my = (y1 + y2) * 0.5 - 24;
                const active = openIdx === idx || isCrossHighlighted(idx);
                return (
                  <g key={`link-${item.id}`}>
                    <path
                      d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                      fill="none"
                      stroke={active ? item.accent : '#8d7a6a'}
                      strokeWidth={active ? 2.6 : 1.3}
                      strokeOpacity={active ? 0.92 : openIdx !== null ? 0.2 : 0.42}
                      strokeDasharray="1000"
                      strokeDashoffset={linesDrawn ? 0 : 1000}
                      markerEnd="url(#faq-arrow)"
                      style={{
                        transition: prefersReduced
                          ? 'none'
                          : `stroke-dashoffset 1100ms ease ${idx * 70}ms, stroke 260ms ease, stroke-opacity 260ms ease`,
                      }}
                    />
                    <circle
                      cx={x2}
                      cy={y2}
                      r={active ? 5 : 3.2}
                      fill={active ? item.accent : '#8d7a6a'}
                      opacity={active ? 1 : 0.6}
                    />
                  </g>
                );
              })}

              {/* Cross links between related questions */}
              {CROSS_LINKS.map(([a, b], li) => {
                const fa = FAQS[a];
                const fb = FAQS[b];
                const x1 = fa.x * 10;
                const y1 = fa.y * 7.8;
                const x2 = fb.x * 10;
                const y2 = fb.y * 7.8;
                const active = openIdx === a || openIdx === b;
                return (
                  <path
                    key={`cross-${li}`}
                    d={`M ${x1} ${y1} Q ${(x1 + x2) * 0.5} ${(y1 + y2) * 0.5 + 22} ${x2} ${y2}`}
                    fill="none"
                    stroke={active ? fa.accent : '#a08c7a'}
                    strokeWidth={active ? 2.4 : 1.15}
                    strokeDasharray="6 6"
                    strokeOpacity={active ? 0.95 : openIdx !== null ? 0.14 : 0.36}
                    style={{transition: 'stroke 260ms ease, stroke-opacity 260ms ease'}}
                  />
                );
              })}
            </svg>

            {/* Center Thinking Figure */}
            <div className="pointer-events-none absolute left-1/2 top-[47%] z-10 -translate-x-1/2 -translate-y-1/2">
              <ThinkingFigure eyeTarget={eyeTarget} reduced={prefersReduced} />
            </div>

            {/* Scattered Thought Cards */}
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              const dimmed = openIdx !== null && !isOpen && !isCrossHighlighted(idx);
              return (
                <div
                  key={item.id}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: isOpen
                      ? 'translate(-50%, -50%) rotate(0deg) scale(1.03)'
                      : `translate(-50%, -50%) rotate(${item.tilt}deg)`,
                  }}
                  className={`absolute transition-all duration-300 ${
                    isOpen
                      ? 'z-30 w-[340px]'
                      : 'z-20 w-[238px]'
                  } ${dimmed ? 'opacity-55' : 'opacity-100'}`}
                >
                  <div
                    style={{borderColor: isOpen ? item.accent : 'rgba(43,33,26,0.12)'}}
                    className="rounded-2xl border bg-[#fffcf7]/95 shadow-[0_12px_30px_-14px_rgba(43,33,26,0.2)] transition-shadow hover:shadow-[0_16px_34px_-12px_rgba(43,33,26,0.26)]"
                  >
                    <button
                      type="button"
                      id={`faq-btn-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={(e) => handleToggle(idx, e)}
                      onPointerEnter={handleHoverBurst}
                      className="flex w-full items-start justify-between gap-3 rounded-2xl p-4 text-left focus-visible:outline-none focus-visible:ring-2"
                      style={{outlineColor: item.accent}}
                    >
                      <span className="font-display text-[13.5px] font-semibold leading-snug text-[#2b211a]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`mt-0.5 h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        style={{color: isOpen ? item.accent : '#6a5b50'}}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`faq-panel-${item.id}`}
                        role="region"
                        aria-labelledby={`faq-btn-${item.id}`}
                        className="border-t border-[#2b211a]/10 px-4 pb-4 pt-3 text-[13px] leading-[1.72] text-[#45382e]"
                      >
                        <p aria-hidden="true">{typedText}</p>
                        <p className="sr-only">{item.a}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* MOBILE & TABLET: Figure on top + vertical flowchart line accordion */}
          <div className="mt-10 lg:hidden">
            <div className="flex justify-center pb-8">
              <ThinkingFigure eyeTarget={eyeTarget} reduced={prefersReduced} />
            </div>

            <div className="relative space-y-3 pl-7">
              {/* Simple vertical flowchart spine */}
              <div
                aria-hidden="true"
                className="absolute bottom-5 left-2.5 top-5 w-[2px] bg-[#2b211a]/18"
              />
              {FAQS.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={`m-${item.id}`} className="relative">
                    <span
                      aria-hidden="true"
                      style={{backgroundColor: isOpen ? item.accent : '#8d7a6a'}}
                      className="absolute -left-[22px] top-5 h-2.5 w-2.5 rounded-full ring-4 ring-[#faf3e6] transition-colors"
                    />
                    <div
                      style={{borderColor: isOpen ? item.accent : 'rgba(43,33,26,0.12)'}}
                      className="rounded-2xl border bg-[#fffcf7] shadow-[0_6px_18px_-12px_rgba(43,33,26,0.18)]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={(e) => handleToggle(idx, e)}
                        className="flex w-full items-center justify-between gap-4 p-4 text-left"
                      >
                        <span className="font-display text-sm font-semibold leading-snug text-[#2b211a]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          style={{color: isOpen ? item.accent : '#6a5b50'}}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#2b211a]/10 px-4 pb-4 pt-3 text-sm leading-[1.72] text-[#45382e]">
                          <p aria-hidden="true">{typedText}</p>
                          <p className="sr-only">{item.a}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Smooth warm transition into deep indigo -> warm plum evening finale */}
      <div
        aria-hidden="true"
        className="h-24 w-full bg-gradient-to-b from-[#f3e7d5] via-[#7c5362] to-[#1b1d3d]"
      />

      {/* Finale: Thank You with Interactive Fireworks & Crackers */}
      <div
        ref={finaleZoneRef}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          launchRef.current?.(e.clientX - rect.left, e.clientY - rect.top);
        }}
        className="relative min-h-[460px] w-full cursor-pointer overflow-hidden bg-gradient-to-b from-[#1b1d3d] via-[#2b1f44] to-[#3d2142] text-[#f8f4ee] sm:min-h-[540px]"
      >
        <canvas
          ref={fwCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        <div className="pointer-events-none relative z-10 flex min-h-[460px] flex-col items-center justify-center px-6 py-24 text-center sm:min-h-[540px]">
          <h3 className="font-display text-5xl font-bold tracking-[-0.025em] text-[#ffe1a0] sm:text-6xl lg:text-7xl">
            {FINALE_WORD.split('').map((ch, i) => (
              <span
                key={i}
                className="inline-block transition-all duration-500 motion-reduce:!opacity-100 motion-reduce:!transform-none"
                style={{
                  opacity: finaleVisible ? 1 : 0,
                  transform: finaleVisible ? 'translateY(0)' : 'translateY(20px)',
                  transitionDelay: prefersReduced ? '0ms' : `${i * 75}ms`,
                  textShadow: '0 0 32px rgba(248, 201, 92, 0.45)',
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </h3>
          <p
            className="mt-5 max-w-xl text-base leading-relaxed text-[#f8f4ee]/90 transition-opacity duration-700 sm:text-lg"
            style={{
              opacity: finaleVisible ? 1 : 0,
              transitionDelay: prefersReduced ? '0ms' : '650ms',
            }}
          >
            {FINALE_LINE}
          </p>
        </div>
      </div>
    </div>
  );
}

import {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ArrowDown, ArrowDownRight, ArrowUpRight} from 'lucide-react';
import {PORTFOLIO_TEXT} from '../../data/portfolioContent';
import {getCappedDpr, getQualityTier} from '../../utils/quality';
import {buildGeodesicSphere} from './buildGeodesicSphere';
import {HeroTitleBlock} from './HeroTitleBlock';

gsap.registerPlugin(ScrollTrigger);

// Pre-allocated math helpers outside the render loop (zero GC churn)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3Scale = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _quatB = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _yAxis = new THREE.Vector3(0, 1, 0);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Gravity-weighted two-bounce vertical path for p in [0, 1].
 * Returns { yOffset, impact } where impact pulses at each bounce contact.
 */
function sampleBounceCurve(t: number): {heightNorm: number; impact: number} {
  // Starts hovering at 0.85, drops & bounces twice, then gently lifts for shatter
  if (t < 0.36) {
    // First fall from hover down to floor
    const u = t / 0.36;
    const y = 0.86 * (1 - u * u);
    const impact = Math.exp(-Math.pow((t - 0.36) / 0.045, 2));
    return {heightNorm: y, impact};
  }
  if (t < 0.68) {
    // First energetic rebound arc
    const u = (t - 0.36) / 0.32;
    const y = 0.72 * (4 * u * (1 - u));
    const impact =
      Math.exp(-Math.pow((t - 0.36) / 0.045, 2)) +
      0.8 * Math.exp(-Math.pow((t - 0.68) / 0.045, 2));
    return {heightNorm: y, impact};
  }
  if (t < 0.90) {
    // Second lighter rebound arc
    const u = (t - 0.68) / 0.22;
    const y = 0.34 * (4 * u * (1 - u));
    const impact = 0.6 * Math.exp(-Math.pow((t - 0.68) / 0.045, 2));
    return {heightNorm: y, impact};
  }
  // Smooth lift into center fracture position
  const u = smoothstep(0.90, 1.0, t);
  return {heightNorm: u * 0.78, impact: 0};
}

export function Hero3DExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const introTextRef = useRef<HTMLDivElement>(null);
  const revealHeadingRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const mount = canvasMountRef.current;
    if (!section || !mount) return;

    // Detect software WebGL strictly for rendering cost (identical scene/lighting)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tier = getQualityTier();
    const isMedium = tier === 'medium';

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isMedium,
      powerPreference: isMedium ? 'default' : 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : getCappedDpr(tier));
    renderer.setClearColor(0x0b0b0b, 1);

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0b);
    scene.fog = new THREE.FogExp2(0x0b0b0b, 0.042);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.18, 7.6);

    // Studio Environment Reflections (PMREM + RoomEnvironment) on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Three-point warm gold / cool silver studio rig
    const hemiLight = new THREE.HemisphereLight(0xdce6f7, 0x3a2a0b, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d0, 2.8);
    keyLight.position.set(5.5, 6.2, 6.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbfd6ff, 1.95);
    rimLight.position.set(-5.8, 3.0, -4.5);
    scene.add(rimLight);

    const accentGoldLight = new THREE.DirectionalLight(0xd4af37, 1.4);
    accentGoldLight.position.set(1.5, -4.5, 3.5);
    scene.add(accentGoldLight);

    // Softbox panel reflections on real high-tier GPUs
    if (!isSoftwareGl && !isMedium) {
      RectAreaLightUniformsLib.init();
      const softboxGold = new THREE.RectAreaLight(0xffd98a, 3.2, 5, 2.5);
      softboxGold.position.set(4.5, 3.8, 3.2);
      softboxGold.lookAt(0, 0, 0);
      scene.add(softboxGold);

      const softboxSilver = new THREE.RectAreaLight(0xdce7ff, 2.2, 5, 2.2);
      softboxSilver.position.set(-4.8, 1.5, 2.8);
      softboxSilver.lookAt(0, 0, 0);
      scene.add(softboxSilver);
    }

    const assembly = buildGeodesicSphere(
      isSoftwareGl || isMedium,
      renderer.capabilities.getMaxAnisotropy()
    );
    scene.add(assembly.root);
    scene.add(assembly.contactShadow);

    // Pre-warm shaders once on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Responsive layout metrics
    let isCompact = width < 960;
    let rightAnchorX = isCompact ? 0 : Math.min(2.35, Math.max(1.55, (width / height) * 1.18));
    let baseScale = isCompact ? 0.72 : Math.min(1.06, Math.max(0.84, width / 1400));

    const updateResponsiveMetrics = (w: number, h: number) => {
      isCompact = w < 960;
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.position.z = isCompact ? 8.6 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : getCappedDpr(getQualityTier()));
      rightAnchorX = isCompact ? 0 : Math.min(2.45, Math.max(1.55, aspect * 1.22));
      baseScale = isCompact ? 0.74 : Math.min(1.08, Math.max(0.84, w / 1380));
    };

    // Scroll & pointer state (mutable refs — zero React re-renders!)
    const state = {
      targetProgress: 0,
      progress: 0,
      pointerX: 0,
      pointerY: 0,
      pointerClientX: width * 0.65,
      pointerClientY: height * 0.45,
      smoothPointerX: 0,
      smoothPointerY: 0,
      smoothSpotX: width * 0.65,
      smoothSpotY: height * 0.45,
      worldPulseAt: -1,
    };

    const isFinePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
    const handlePointerMove = (e: PointerEvent) => {
      if (isCompact || !isFinePointer) return;
      state.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      state.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      const rect = section.getBoundingClientRect();
      state.pointerClientX = e.clientX - rect.left;
      state.pointerClientY = e.clientY - rect.top;
    };
    window.addEventListener('pointermove', handlePointerMove, {passive: true});

    const handleWorldPulse = () => {
      if (!prefersReduced) {
        state.worldPulseAt = performance.now();
      }
    };
    window.addEventListener('hero-world-pulse', handleWorldPulse);

    // Cache headline letter spans once for scrubbed scroll-away drift (High only)
    let driftNodes: Array<{el: HTMLElement; dx: number; dy: number; rot: number}> = [];
    const collectDriftNodes = () => {
      driftNodes = Array.from(section.querySelectorAll<HTMLElement>('[data-hero-drift]')).map((el) => ({
        el,
        dx: Number(el.dataset.driftX || 0),
        dy: Number(el.dataset.driftY || 0),
        rot: Number(el.dataset.driftRot || 0),
      }));
    };
    collectDriftNodes();
    const driftCollectTimer = window.setTimeout(collectDriftNodes, 120);

    // GSAP ScrollTrigger (100% reversible scrubbed timeline)
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.targetProgress = self.progress;
      },
    });
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      state.targetProgress = trigger.progress;
    }, 100);

    // Debounced resize handler
    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const w = mount.clientWidth || window.innerWidth;
        const h = mount.clientHeight || window.innerHeight;
        updateResponsiveMetrics(w, h);
        ScrollTrigger.refresh();
      }, 120);
    };
    window.addEventListener('resize', handleResize);

    // Update all DOM overlays & 3D scene deterministically from progress p in [0, 1]
    const applyState = (p: number, elapsed: number, nowMs: number) => {
      // 1. Initial Hero Left Copy (visible at rest, gently fades out on scroll down)
      const introFade = 1 - smoothstep(0.06, 0.34, p);
      if (introTextRef.current) {
        introTextRef.current.style.opacity = introFade.toFixed(3);
        introTextRef.current.style.transform = `translate3d(0, ${(-p * 78).toFixed(1)}px, 0)`;
        introTextRef.current.style.pointerEvents = introFade > 0.2 ? 'auto' : 'none';
      }

      // 1b. Scrubbed scroll-away drift on headline letters (High only, compositor-only)
      const driftT = prefersReduced || tier !== 'high' ? 0 : smoothstep(0.015, 0.32, p);
      if (driftNodes.length > 0) {
        for (let i = 0; i < driftNodes.length; i++) {
          const item = driftNodes[i];
          if (driftT > 0.001) {
            item.el.style.transform = `translate3d(${(item.dx * driftT).toFixed(1)}px, ${(item.dy * driftT).toFixed(1)}px, 0) rotate(${(item.rot * driftT).toFixed(1)}deg)`;
            item.el.style.opacity = (1 - driftT * 0.92).toFixed(3);
          } else if (item.el.style.transform || item.el.style.opacity) {
            item.el.style.transform = '';
            item.el.style.opacity = '';
          }
        }
      }

      // 1c. Cursor-following soft amber spotlight (desktop High only, transform-only)
      if (spotlightRef.current && tier === 'high' && !prefersReduced && !isCompact && isFinePointer) {
        const spotAlpha = Math.max(0, 1 - p * 3.2);
        spotlightRef.current.style.opacity = spotAlpha.toFixed(3);
        spotlightRef.current.style.transform = `translate3d(${(state.smoothSpotX - 260).toFixed(1)}px, ${(state.smoothSpotY - 260).toFixed(1)}px, 0)`;
      }

      // 2. Scroll Cue fades away promptly once user begins scrolling
      if (scrollHintRef.current) {
        const hintAlpha = 1 - smoothstep(0.01, 0.10, p);
        scrollHintRef.current.style.opacity = hintAlpha.toFixed(3);
      }

      // 3. Centered Rising Heading ("MULTIPLE SKILLS. ONE CREATIVE MIND.")
      const textReveal = smoothstep(0.50, 0.84, p);
      const textEased = easeOutCubic(textReveal);
      if (revealHeadingRef.current) {
        revealHeadingRef.current.style.opacity = textEased.toFixed(3);
        const riseY = (1 - textEased) * 68;
        const scaleVal = 0.94 + textEased * 0.06;
        revealHeadingRef.current.style.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0) scale(${scaleVal.toFixed(3)})`;
        revealHeadingRef.current.style.pointerEvents = textEased > 0.5 ? 'auto' : 'none';
      }

      // 4. Curved Roll & Gravity Bounce Path + synchronized WORLD opening pulse
      let worldPulse = 0;
      if (state.worldPulseAt > 0 && !prefersReduced) {
        const pulseSec = (nowMs - state.worldPulseAt) / 1000;
        if (pulseSec >= 0 && pulseSec < 0.95) {
          worldPulse = Math.sin((pulseSec / 0.95) * Math.PI);
        } else if (pulseSec >= 0.95) {
          state.worldPulseAt = -1;
        }
      }

      const rollT = Math.max(0, Math.min(1, p / 0.50));
      const {heightNorm, impact} = sampleBounceCurve(rollT);
      const floorY = isCompact ? -1.85 : -1.52;
      const bounceAmplitude = isCompact ? 1.55 : 1.72;

      const curveEaseX = smoothstep(0.0, 0.88, rollT);
      const arcSwirlX = Math.sin(rollT * Math.PI) * (isCompact ? 0.35 : -0.32);
      const ballParaX = !isCompact && tier === 'high' && !prefersReduced ? state.smoothPointerX * 0.16 * (1 - rollT) : 0;
      const ballParaY = !isCompact && tier === 'high' && !prefersReduced ? state.smoothPointerY * -0.1 * (1 - rollT) : 0;
      const posX = rightAnchorX * (1 - curveEaseX) + arcSwirlX + ballParaX;

      const idleFloat = prefersReduced ? 0 : Math.sin(elapsed * 1.15) * 0.075 * (1 - rollT);
      const mobileStartOffset = isCompact ? -0.82 * (1 - curveEaseX) : 0;
      const posY = floorY + heightNorm * bounceAmplitude + idleFloat + mobileStartOffset + ballParaY;
      const posZ = Math.sin(rollT * Math.PI) * 0.52;

      // Subtle squash & stretch at bounce impact frames + gentle WORLD pulse
      const squashY = 1 - impact * 0.105;
      const stretchXZ = 1 + impact * 0.06;
      const scaleShatterBoost = 1 + smoothstep(0.46, 0.90, p) * 0.16 + worldPulse * 0.055;

      assembly.root.position.set(posX, posY, posZ);
      assembly.root.scale.set(
        baseScale * stretchXZ * scaleShatterBoost,
        baseScale * squashY * scaleShatterBoost,
        baseScale * stretchXZ * scaleShatterBoost
      );

      // Rolling rotation linked to curved scroll + delicate idle spin + pointer tilt
      const idleSpinY = prefersReduced ? 0 : elapsed * 0.16;
      const idleTiltX = prefersReduced ? 0 : Math.sin(elapsed * 0.55) * 0.08;
      assembly.root.rotation.set(
        idleTiltX + rollT * Math.PI * 0.72 + state.smoothPointerY * 0.14 * (1 - rollT * 0.6),
        idleSpinY + rollT * Math.PI * 2.1 + state.smoothPointerX * 0.22 * (1 - rollT * 0.6),
        rollT * Math.PI * 1.45
      );

      // Ground contact shadow responds strictly to sphere height above floorY
      const shatterFade = 1 - smoothstep(0.46, 0.68, p);
      const heightFactor = Math.max(0.15, 1 - heightNorm * 0.72);
      assembly.contactShadow.position.set(posX, floorY - 0.72 * baseScale, posZ);
      const shadowScale = baseScale * (0.65 + heightFactor * 0.58);
      assembly.contactShadow.scale.set(shadowScale, shadowScale, shadowScale);
      (assembly.contactShadow.material as THREE.MeshBasicMaterial).opacity =
        0.52 * heightFactor * shatterFade;

      // 5. Shatter / Dispersion Factor (100% deterministic & reversible)
      const shatterRaw = smoothstep(0.45, 0.93, p);

      // Update Crystal Prism Shards
      for (let i = 0; i < assembly.shards.length; i++) {
        const s = assembly.shards[i];
        const localT = Math.max(
          0,
          Math.min(1, (shatterRaw - s.delay) / Math.max(0.1, 1 - s.delay))
        );
        const eased = easeOutCubic(localT);

        _vec3A.copy(s.blastDir).multiplyScalar(eased * s.blastDist);
        _vec3B.copy(s.baseCenter).add(_vec3A);

        if (eased > 0.001) {
          _vec3B.applyAxisAngle(_yAxis, eased * s.swirlAngle);
        }
        s.mesh.position.copy(_vec3B);

        _quatA.setFromAxisAngle(s.rotAxis, eased * s.rotAmount);
        s.mesh.quaternion.copy(_quatA);
      }

      // Slightly soften shard opacity when fully dispersed so centered text pops cleanly
      const crystalAlpha = isSoftwareGl ? 0.54 - shatterRaw * 0.1 : 0.96 - shatterRaw * 0.12;
      assembly.glassMaterials[0].opacity = crystalAlpha;
      assembly.glassMaterials[1].opacity = crystalAlpha;

      // Update Brushed Gold Wireframe Struts (InstancedMesh)
      for (let i = 0; i < assembly.struts.length; i++) {
        const st = assembly.struts[i];
        const localT = Math.max(
          0,
          Math.min(1, (shatterRaw - st.delay) / Math.max(0.1, 1 - st.delay))
        );
        const eased = easeOutCubic(localT);

        _vec3A.copy(st.blastDir).multiplyScalar(eased * st.blastDist);
        _vec3B.copy(st.baseMid).add(_vec3A);

        _quatA.setFromAxisAngle(st.rotAxis, eased * st.rotAmount);
        _quatB.multiplyQuaternions(_quatA, st.baseQuat);

        _vec3Scale.set(1, st.length * (1 - eased * 0.14), 1);
        _mat4.compose(_vec3B, _quatB, _vec3Scale);
        assembly.strutsMesh.setMatrixAt(i, _mat4);
      }
      assembly.strutsMesh.instanceMatrix.needsUpdate = true;

      // Update Machined Silver Vertex Nodes (InstancedMesh)
      for (let i = 0; i < assembly.nodes.length; i++) {
        const nd = assembly.nodes[i];
        const localT = Math.max(
          0,
          Math.min(1, (shatterRaw - nd.delay) / Math.max(0.1, 1 - nd.delay))
        );
        const eased = easeOutCubic(localT);

        _vec3A.copy(nd.blastDir).multiplyScalar(eased * nd.blastDist);
        _vec3B.copy(nd.basePos).add(_vec3A);
        _quatA.setFromAxisAngle(nd.rotAxis, eased * nd.rotAmount);
        _vec3Scale.setScalar(nd.scale * (1 + eased * 0.25));
        _mat4.compose(_vec3B, _quatA, _vec3Scale);
        assembly.nodesMesh.setMatrixAt(i, _mat4);
      }
      assembly.nodesMesh.instanceMatrix.needsUpdate = true;

      // Update Inner Gold Cage & Core Glow
      assembly.innerCage.rotation.set(
        -elapsed * 0.18 - rollT * 1.4,
        -elapsed * 0.24 - rollT * 1.8,
        0
      );
      const cageScale = 1 + shatterRaw * 1.35;
      assembly.innerCage.scale.setScalar(cageScale);
      assembly.innerCageMaterial.opacity = 0.62 * (1 - shatterRaw * 0.68);

      const corePulse = prefersReduced ? 1 : 1 + Math.sin(elapsed * 2.2) * 0.08;
      const shatterFlash = Math.exp(-Math.pow((p - 0.52) / 0.12, 2));
      const coreScale = Math.max(0.08, (1 - shatterRaw * 0.78) * corePulse + shatterFlash * 0.28);
      assembly.innerCore.scale.setScalar(coreScale);
      assembly.coreMaterial.emissiveIntensity = 1.45 + shatterFlash * 2.1 - shatterRaw * 0.85;
      assembly.coreMaterial.opacity = Math.max(0.06, 0.92 * (1 - shatterRaw * 0.82));

      const haloScale = (3.1 + shatterFlash * 2.6 + shatterRaw * 1.8) * corePulse;
      assembly.coreGlowSprite.scale.set(haloScale, haloScale, 1);
      (assembly.coreGlowSprite.material as THREE.SpriteMaterial).opacity =
        0.58 + shatterFlash * 0.34 - shatterRaw * 0.26;
      assembly.coreLight.intensity = 3.6 + shatterFlash * 4.2 - shatterRaw * 1.4;

      // Update Orbiting Gold/Silver Micro-Dust
      for (let i = 0; i < assembly.dust.length; i++) {
        const d = assembly.dust[i];
        const drift = prefersReduced ? 0 : elapsed * d.speed * 0.18;
        const bob = prefersReduced ? 0 : Math.sin(elapsed * d.speed + d.phase) * 0.12;
        _vec3A.copy(d.blastDir).multiplyScalar(shatterRaw * d.blastDist);
        _vec3B.copy(d.basePos).add(_vec3A);
        _vec3B.y += bob;
        _vec3B.applyAxisAngle(_yAxis, drift);
        _quatA.setFromAxisAngle(d.rotAxis, elapsed * 0.8 + d.phase);
        _vec3Scale.setScalar(d.scale * (1 + shatterRaw * 0.35));
        _mat4.compose(_vec3B, _quatA, _vec3Scale);
        assembly.dustMesh.setMatrixAt(i, _mat4);
      }
      assembly.dustMesh.instanceMatrix.needsUpdate = true;
    };

    // Frame pacing loop (paused when hero is off-screen or tab is hidden)
    let frameId = 0;
    let disposed = false;
    let loopRunning = false;
    let inView = true;
    let lastTime = performance.now();
    const startTime = lastTime;

    function scheduleNext() {
      if (disposed || !inView || document.hidden) {
        loopRunning = false;
        return;
      }
      loopRunning = true;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      if (!inView || document.hidden) {
        loopRunning = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Smooth frame-rate independent damping for scroll & pointer
      if (isSoftwareGl || prefersReduced) {
        state.progress = state.targetProgress;
        state.smoothPointerX = state.pointerX;
        state.smoothPointerY = state.pointerY;
        state.smoothSpotX = state.pointerClientX;
        state.smoothSpotY = state.pointerClientY;
      } else {
        state.progress = THREE.MathUtils.damp(state.progress, state.targetProgress, 9.5, dt);
        state.smoothPointerX = THREE.MathUtils.damp(state.smoothPointerX, state.pointerX, 5.5, dt);
        state.smoothPointerY = THREE.MathUtils.damp(state.smoothPointerY, state.pointerY, 5.5, dt);
        state.smoothSpotX = THREE.MathUtils.damp(state.smoothSpotX, state.pointerClientX, 6.5, dt);
        state.smoothSpotY = THREE.MathUtils.damp(state.smoothSpotY, state.pointerClientY, 6.5, dt);
      }

      applyState(state.progress, elapsed, now);
      renderer.render(scene, camera);

      scheduleNext();
    }

    const resumeIfNeeded = () => {
      if (!disposed && inView && !document.hidden && !loopRunning) {
        lastTime = performance.now();
        scheduleNext();
      }
    };

    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (inView) {
                resumeIfNeeded();
              } else {
                cancelAnimationFrame(frameId);
                window.clearTimeout(frameId);
                loopRunning = false;
              }
            },
            {threshold: 0.01},
          )
        : null;
    observer?.observe(section);

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        loopRunning = false;
      } else {
        resumeIfNeeded();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility, {passive: true});

    // Apply initial pose immediately and kick off loop
    applyState(0, 0, startTime);
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(driftCollectTimer);
      window.clearTimeout(refreshTimer);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('hero-world-pulse', handleWorldPulse);
      trigger.kill();
      assembly.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[240vh] w-full bg-[#0B0B0B] text-paper"
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] min-h-[580px] w-full overflow-hidden bg-[#0B0B0B]">
        {/* Isolated WebGL canvas mount (no sibling backdrop-filter) */}
        <div
          ref={canvasMountRef}
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        />

        {/* Subtle readability scrim (does not hide or alter the crystal ball) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,11,0.78) 0%, rgba(11,11,11,0.42) 44%, rgba(11,11,11,0) 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] hidden lg:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,11,11,0.76) 0%, rgba(11,11,11,0.34) 44%, rgba(11,11,11,0) 64%)',
          }}
        />

        {/* Soft amber cursor spotlight (desktop High only, moved via transform) */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[6] hidden h-[520px] w-[520px] rounded-full opacity-0 lg:block"
          style={{
            background:
              'radial-gradient(circle, rgba(229,162,67,0.14) 0%, rgba(184,111,24,0.05) 38%, rgba(11,11,11,0) 70%)',
          }}
        />

        {/* Layer 1: Initial Hero Left/Top Copy (crystal ball stays right on desktop, below on phones) */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-6xl items-start px-5 pt-6 sm:px-6 sm:pt-12 lg:items-center lg:px-10 lg:pt-0">
          <div
            ref={introTextRef}
            className="max-w-[35rem] space-y-5 xl:max-w-[38rem] lg:space-y-6"
          >
            <HeroTitleBlock />
            <div className="flex flex-wrap items-center gap-6 border-t border-white/15 pt-5 lg:pt-7">
              <a
                href="#identity"
                className="pointer-events-auto inline-flex items-center gap-2 bg-[#D4AF37] px-5 py-3 text-xs font-semibold tracking-wide text-[#0B0B0B] whitespace-nowrap shrink-0 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <span>Read My Story</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                className="pointer-events-auto inline-flex items-center gap-1.5 text-sm font-medium text-white/85 whitespace-nowrap shrink-0 underline decoration-white/30 underline-offset-8 transition-colors hover:text-[#D4AF37] hover:decoration-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <span>Get in Touch</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Layer 2: Shatter-Reveal Centered Heading & Exact PDF Intro */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <div
            ref={revealHeadingRef}
            className="mx-auto max-w-3xl text-center"
            style={{opacity: 0, transform: 'translate3d(0, 68px, 0) scale(0.94)', willChange: 'transform, opacity'}}
          >
            <h2 className="text-balance font-display text-[clamp(2rem,4.5vw,3.65rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
              MULTIPLE SKILLS.{' '}
              <span className="text-[#D4AF37]">ONE CREATIVE MIND.</span>
            </h2>
            <p className="mt-4 font-mono text-xs tracking-[0.12em] text-[#D4AF37]">
              {PORTFOLIO_TEXT.intro.subtitle}
            </p>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-[1.82] text-white/82 sm:text-base">
              {PORTFOLIO_TEXT.intro.paragraph}
            </p>
          </div>
        </div>

        {/* Subtle bottom scroll cue */}
        <div
          ref={scrollHintRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-white/60"
        >
          <span className="font-mono text-[10px] tracking-[0.14em]">Scroll to shatter</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

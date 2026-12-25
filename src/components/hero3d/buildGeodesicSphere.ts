import * as THREE from 'three';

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

export interface ShardMeta {
  mesh: THREE.Mesh;
  baseCenter: THREE.Vector3;
  blastDir: THREE.Vector3;
  blastDist: number;
  rotAxis: THREE.Vector3;
  rotAmount: number;
  delay: number;
  swirlAngle: number;
}

export interface StrutMeta {
  baseMid: THREE.Vector3;
  baseQuat: THREE.Quaternion;
  length: number;
  blastDir: THREE.Vector3;
  blastDist: number;
  rotAxis: THREE.Vector3;
  rotAmount: number;
  delay: number;
}

export interface NodeMeta {
  basePos: THREE.Vector3;
  blastDir: THREE.Vector3;
  blastDist: number;
  rotAxis: THREE.Vector3;
  rotAmount: number;
  scale: number;
  delay: number;
}

export interface DustMeta {
  basePos: THREE.Vector3;
  blastDir: THREE.Vector3;
  blastDist: number;
  scale: number;
  phase: number;
  speed: number;
  rotAxis: THREE.Vector3;
}

export interface GeodesicAssembly {
  root: THREE.Group;
  outerGroup: THREE.Group;
  innerCage: THREE.LineSegments;
  innerCore: THREE.Mesh;
  coreGlowSprite: THREE.Sprite;
  coreLight: THREE.PointLight;
  contactShadow: THREE.Mesh;
  shards: ShardMeta[];
  strutsMesh: THREE.InstancedMesh;
  struts: StrutMeta[];
  nodesMesh: THREE.InstancedMesh;
  nodes: NodeMeta[];
  dustMesh: THREE.InstancedMesh;
  dust: DustMeta[];
  glassMaterials: THREE.MeshPhysicalMaterial[];
  coreMaterial: THREE.MeshStandardMaterial;
  innerCageMaterial: THREE.LineBasicMaterial;
  dispose: () => void;
}

function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0.0, innerHex);
    grad.addColorStop(0.28, midHex);
    grad.addColorStop(0.62, 'rgba(212, 175, 55, 0.14)');
    grad.addColorStop(1.0, 'rgba(11, 11, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 6, half, half, half);
    grad.addColorStop(0.0, 'rgba(212, 175, 55, 0.34)');
    grad.addColorStop(0.32, 'rgba(120, 96, 30, 0.22)');
    grad.addColorStop(0.68, 'rgba(20, 16, 10, 0.08)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a single thin triangular crystal prism shard centered at the origin,
 * with a clean outer face, inner face, and beveled side walls so shattered
 * fragments catch light from every tumbling angle.
 */
function buildCrystalPrismGeometry(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  centroid: THREE.Vector3,
  thickness: number,
  inset: number
): THREE.BufferGeometry {
  const outNormal = new THREE.Vector3()
    .subVectors(b, a)
    .cross(new THREE.Vector3().subVectors(c, a))
    .normalize();

  // Ensure outward normal points away from sphere center
  if (outNormal.dot(centroid) < 0) outNormal.negate();

  // Slight inset keeps a hairline channel where gold struts sit crisply
  const o0 = a.clone().lerp(centroid, inset).sub(centroid);
  const o1 = b.clone().lerp(centroid, inset).sub(centroid);
  const o2 = c.clone().lerp(centroid, inset).sub(centroid);

  const depthVec = outNormal.clone().multiplyScalar(-thickness);
  const i0 = o0.clone().add(depthVec).multiplyScalar(0.95);
  const i1 = o1.clone().add(depthVec).multiplyScalar(0.95);
  const i2 = o2.clone().add(depthVec).multiplyScalar(0.95);

  const positions = new Float32Array([
    // Outer face
    o0.x, o0.y, o0.z, o1.x, o1.y, o1.z, o2.x, o2.y, o2.z,
    // Inner face (reversed winding)
    i0.x, i0.y, i0.z, i2.x, i2.y, i2.z, i1.x, i1.y, i1.z,
    // Side 0-1
    o0.x, o0.y, o0.z, i0.x, i0.y, i0.z, i1.x, i1.y, i1.z,
    o0.x, o0.y, o0.z, i1.x, i1.y, i1.z, o1.x, o1.y, o1.z,
    // Side 1-2
    o1.x, o1.y, o1.z, i1.x, i1.y, i1.z, i2.x, i2.y, i2.z,
    o1.x, o1.y, o1.z, i2.x, i2.y, i2.z, o2.x, o2.y, o2.z,
    // Side 2-0
    o2.x, o2.y, o2.z, i2.x, i2.y, i2.z, i0.x, i0.y, i0.z,
    o2.x, o2.y, o2.z, i0.x, i0.y, i0.z, o0.x, o0.y, o0.z,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildGeodesicSphere(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): GeodesicAssembly {
  const rng = mulberry32(20261220);
  const radius = 1.54;
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const texturesToDispose: THREE.Texture[] = [];

  const root = new THREE.Group();
  const outerGroup = new THREE.Group();
  root.add(outerGroup);

  // Subtle brushed metal normal/roughness canvas micro-grain
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 128;
  grainCanvas.height = 128;
  const gCtx = grainCanvas.getContext('2d');
  if (gCtx) {
    gCtx.fillStyle = '#808080';
    gCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y++) {
      const shade = 112 + Math.floor(rng() * 34);
      gCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      gCtx.fillRect(0, y, 128, 1);
    }
  }
  const brushedRoughnessMap = new THREE.CanvasTexture(grainCanvas);
  brushedRoughnessMap.wrapS = THREE.RepeatWrapping;
  brushedRoughnessMap.wrapT = THREE.RepeatWrapping;
  brushedRoughnessMap.anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));
  texturesToDispose.push(brushedRoughnessMap);

  // Base non-indexed geodesic icosahedron (80 crisp triangular facets)
  const baseGeo = new THREE.IcosahedronGeometry(radius, 1);
  const nonIndexed = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  if (baseGeo !== nonIndexed) baseGeo.dispose();

  const posAttr = nonIndexed.getAttribute('position');
  const faceCount = Math.floor(posAttr.count / 3);

  // Extract unique vertices & unique edges for instanced struts and vertex caps
  const vertexMap = new Map<string, THREE.Vector3>();
  const edgeMap = new Map<string, [THREE.Vector3, THREE.Vector3]>();
  const quantKey = (v: THREE.Vector3) =>
    `${Math.round(v.x * 1000)}_${Math.round(v.y * 1000)}_${Math.round(v.z * 1000)}`;

  // 1. Two alternating luxury refractive crystal materials + one brushed gold facet accent
  const silverGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfe8f5'),
    metalness: 0.14,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    ior: 1.72,
    thickness: 0.55,
    transmission: isSoftwareGl ? 0 : 0.72,
    attenuationColor: new THREE.Color('#c8d4e8'),
    attenuationDistance: 2.2,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 0.96,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  const goldGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f4d27a'),
    metalness: 0.28,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    ior: 1.68,
    thickness: 0.55,
    transmission: isSoftwareGl ? 0 : 0.62,
    attenuationColor: new THREE.Color('#d4af37'),
    attenuationDistance: 1.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.56 : 0.96,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
  });

  const brushedGoldFacetMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d4af37'),
    metalness: 0.94,
    roughness: 0.24,
    roughnessMap: brushedRoughnessMap,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.55,
    side: THREE.DoubleSide,
  });

  const glassMaterials = [silverGlassMat, goldGlassMat, brushedGoldFacetMat];
  materialsToDispose.push(...glassMaterials);

  const shards: ShardMeta[] = [];

  for (let f = 0; f < faceCount; f++) {
    const i = f * 3;
    const a = new THREE.Vector3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const b = new THREE.Vector3(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1));
    const c = new THREE.Vector3(posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));

    // Record unique vertices & edges
    const verts = [a, b, c];
    for (const v of verts) {
      const k = quantKey(v);
      if (!vertexMap.has(k)) vertexMap.set(k, v.clone());
    }
    const pairs: [THREE.Vector3, THREE.Vector3][] = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [p1, p2] of pairs) {
      const k1 = quantKey(p1);
      const k2 = quantKey(p2);
      const edgeKey = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
      if (!edgeMap.has(edgeKey)) edgeMap.set(edgeKey, [p1.clone(), p2.clone()]);
    }

    const centroid = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3);
    const prismGeo = buildCrystalPrismGeometry(a, b, c, centroid, 0.085, 0.055);
    geometriesToDispose.push(prismGeo);

    const pick = rng();
    const mat =
      pick < 0.56 ? silverGlassMat : pick < 0.84 ? goldGlassMat : brushedGoldFacetMat;

    const shardMesh = new THREE.Mesh(prismGeo, mat);
    shardMesh.position.copy(centroid);
    shardMesh.renderOrder = 2;
    outerGroup.add(shardMesh);

    // Outward blast direction gently biased to part away from center text plane on shatter
    const blastDir = centroid.clone().normalize();
    blastDir.x *= 1.38;
    blastDir.y *= 1.16;
    blastDir.z += (rng() - 0.5) * 0.65;
    if (Math.abs(blastDir.x) < 0.32) {
      blastDir.x += (blastDir.x >= 0 ? 1 : -1) * 0.36;
    }
    blastDir.normalize();

    const rotAxis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();

    shards.push({
      mesh: shardMesh,
      baseCenter: centroid,
      blastDir,
      blastDist: 2.35 + rng() * 3.1,
      rotAxis,
      rotAmount: 1.4 + rng() * 2.4,
      delay: rng() * 0.16,
      swirlAngle: (rng() - 0.5) * 0.55,
    });
  }
  nonIndexed.dispose();

  // 2. Brushed Gold Wireframe Struts (InstancedMesh — 1 draw call)
  const strutGeo = new THREE.CylinderGeometry(0.017, 0.017, 1, 6, 1);
  geometriesToDispose.push(strutGeo);

  const strutMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d4af37'),
    metalness: 0.96,
    roughness: 0.22,
    roughnessMap: brushedRoughnessMap,
    anisotropy: isSoftwareGl ? 0 : 0.8,
    envMapIntensity: 1.75,
  });
  materialsToDispose.push(strutMat);

  const edges = Array.from(edgeMap.values());
  const strutsMesh = new THREE.InstancedMesh(strutGeo, strutMat, edges.length);
  strutsMesh.frustumCulled = false;
  strutsMesh.renderOrder = 3;

  const upVec = new THREE.Vector3(0, 1, 0);
  const struts: StrutMeta[] = [];

  edges.forEach(([p1, p2], idx) => {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const length = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir.clone().normalize());

    const blastDir = mid.clone().normalize();
    blastDir.x *= 1.42;
    blastDir.y *= 1.15;
    blastDir.z += (rng() - 0.5) * 0.5;
    blastDir.normalize();

    struts.push({
      baseMid: mid,
      baseQuat: quat,
      length,
      blastDir,
      blastDist: 2.5 + rng() * 3.4,
      rotAxis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
      rotAmount: 1.2 + rng() * 2.6,
      delay: rng() * 0.14,
    });

    const m = new THREE.Matrix4().compose(
      mid,
      quat,
      new THREE.Vector3(1, length, 1)
    );
    strutsMesh.setMatrixAt(idx, m);
  });
  strutsMesh.instanceMatrix.needsUpdate = true;
  outerGroup.add(strutsMesh);

  // 3. Machined Silver Vertex Nodes (InstancedMesh — 1 draw call)
  const nodeGeo = new THREE.OctahedronGeometry(0.048, 0);
  geometriesToDispose.push(nodeGeo);

  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e4e9f2'),
    metalness: 0.98,
    roughness: 0.14,
    envMapIntensity: 1.9,
  });
  materialsToDispose.push(nodeMat);

  const vertsList = Array.from(vertexMap.values());
  const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, vertsList.length);
  nodesMesh.frustumCulled = false;
  nodesMesh.renderOrder = 4;

  const nodes: NodeMeta[] = [];
  vertsList.forEach((v, idx) => {
    const scale = 0.85 + rng() * 0.35;
    const blastDir = v.clone().normalize();
    blastDir.x *= 1.5;
    blastDir.y *= 1.22;
    blastDir.z += (rng() - 0.5) * 0.6;
    blastDir.normalize();

    nodes.push({
      basePos: v,
      blastDir,
      blastDist: 2.8 + rng() * 3.6,
      rotAxis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
      rotAmount: 2.0 + rng() * 2.8,
      scale,
      delay: rng() * 0.12,
    });

    const m = new THREE.Matrix4().compose(
      v,
      new THREE.Quaternion(),
      new THREE.Vector3(scale, scale, scale)
    );
    nodesMesh.setMatrixAt(idx, m);
  });
  nodesMesh.instanceMatrix.needsUpdate = true;
  outerGroup.add(nodesMesh);

  // 4. Inner Counter-Rotating Brushed Gold Cage
  const innerIco = new THREE.IcosahedronGeometry(0.96, 0);
  const innerEdges = new THREE.EdgesGeometry(innerIco);
  innerIco.dispose();
  geometriesToDispose.push(innerEdges);

  const innerCageMaterial = new THREE.LineBasicMaterial({
    color: new THREE.Color('#d4af37'),
    transparent: true,
    opacity: 0.62,
  });
  materialsToDispose.push(innerCageMaterial);

  const innerCage = new THREE.LineSegments(innerEdges, innerCageMaterial);
  innerCage.renderOrder = 1;
  root.add(innerCage);

  // 5. Internal Glowing Faceted Core + Volumetric Glow Sprite + Warm PointLight
  const coreGeo = new THREE.IcosahedronGeometry(0.5, 1);
  geometriesToDispose.push(coreGeo);

  const coreMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff2c4'),
    emissive: new THREE.Color('#d4af37'),
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.6,
    transparent: true,
    opacity: 0.92,
  });
  materialsToDispose.push(coreMaterial);

  const innerCore = new THREE.Mesh(coreGeo, coreMaterial);
  innerCore.renderOrder = 0;
  root.add(innerCore);

  const glowTex = createRadialGlowTexture(
    'rgba(255, 224, 130, 0.72)',
    'rgba(212, 175, 55, 0.36)'
  );
  texturesToDispose.push(glowTex);

  const glowMat = new THREE.SpriteMaterial({
    map: glowTex,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  materialsToDispose.push(glowMat);

  const coreGlowSprite = new THREE.Sprite(glowMat);
  coreGlowSprite.scale.set(3.2, 3.2, 1);
  coreGlowSprite.renderOrder = 0;
  root.add(coreGlowSprite);

  const coreLight = new THREE.PointLight(0xffd275, 3.8, 12, 1.8);
  root.add(coreLight);

  // 6. Floating Micro Gold/Silver Crystal Dust (InstancedMesh — 1 draw call)
  const dustCount = 96;
  const dustGeo = new THREE.OctahedronGeometry(0.028, 0);
  geometriesToDispose.push(dustGeo);

  const dustMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
  });
  materialsToDispose.push(dustMat);

  const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
  dustMesh.frustumCulled = false;

  const goldTint = new THREE.Color('#f0c850');
  const silverTint = new THREE.Color('#e2e8f0');
  const dust: DustMeta[] = [];

  for (let i = 0; i < dustCount; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const r = 1.9 + rng() * 1.15;
    const basePos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );
    const blastDir = basePos.clone().normalize();
    const scale = 0.55 + rng() * 1.15;

    dust.push({
      basePos,
      blastDir,
      blastDist: 1.6 + rng() * 3.8,
      scale,
      phase: rng() * Math.PI * 2,
      speed: 0.5 + rng() * 0.9,
      rotAxis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
    });

    dustMesh.setColorAt(i, i % 3 === 0 ? silverTint : goldTint);
  }
  if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true;
  root.add(dustMesh);

  // 7. Ground Contact Shadow Plane (intensifies cleanly when bouncing)
  const shadowTex = createShadowTexture();
  texturesToDispose.push(shadowTex);

  const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
  shadowGeo.rotateX(-Math.PI / 2);
  geometriesToDispose.push(shadowGeo);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.35,
  });
  materialsToDispose.push(shadowMat);

  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, -2.25, 0);

  return {
    root,
    outerGroup,
    innerCage,
    innerCore,
    coreGlowSprite,
    coreLight,
    contactShadow,
    shards,
    strutsMesh,
    struts,
    nodesMesh,
    nodes,
    dustMesh,
    dust,
    glassMaterials,
    coreMaterial,
    innerCageMaterial,
    dispose: () => {
      for (const g of geometriesToDispose) g.dispose();
      for (const m of materialsToDispose) m.dispose();
      for (const t of texturesToDispose) t.dispose();
    },
  };
}

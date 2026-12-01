// Shared Three.js pieces: renderer, studio environment, and the product parts
// (wing patch, charging case, Type-C cable) built from primitives.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

export { THREE };
// phones / low-power devices: lighter materials
export const LITE = Math.min(screen.width, screen.height) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function createStage(canvas, { fov = 32 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // sharp but affordable: full Retina is ~4x the pixels for little visible gain
  const small = Math.min(screen.width, screen.height) < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  return { renderer, scene, camera, resize };
}

/* ── materials ── */
export function brushedTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#c9cdd3';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * 512;
    const l = Math.random() < 0.5;
    g.strokeStyle = l ? `rgba(255,255,255,${Math.random() * 0.08})` : `rgba(60,64,72,${Math.random() * 0.05})`;
    g.lineWidth = Math.random() * 1.2 + 0.2;
    g.beginPath();
    const x = Math.random() * 512;
    g.moveTo(x - 200, y); g.lineTo(x + 200, y + (Math.random() - 0.5) * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,200,200,.85)');
  grd.addColorStop(0.45, 'rgba(255,90,100,.28)');
  grd.addColorStop(1, 'rgba(255,60,80,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* soft warm contact shadow under an object (a radial gradient on a plane) */
export function createContactShadow(w = 3, d = 1.6, opacity = 0.5) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, `rgba(96,62,40,${opacity})`);
  grd.addColorStop(0.5, `rgba(120,82,56,${opacity * 0.35})`);
  grd.addColorStop(1, 'rgba(120,82,56,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export const materials = () => {
  const brushed = brushedTexture();
  return {
    chrome: new THREE.MeshStandardMaterial({ color: 0xe4e6ea, metalness: 1, roughness: 0.14 }),
    brushed: new THREE.MeshStandardMaterial({ color: 0xdfe1e5, map: brushed, metalness: 1, roughness: 0.42 }),
    blackInside: new THREE.MeshStandardMaterial({ color: 0x0c0c0f, metalness: 0.1, roughness: 0.7 }),
    // ruby lacquer: clear-coated, deep red, faint inner glow
    face: new THREE.MeshPhysicalMaterial({
      color: 0x2a0307, metalness: 0.1, roughness: 0.35,
      clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.6,
      emissive: 0x6a0814, emissiveIntensity: 0.25,
    }),
    // soft light halo around each LED (camera-facing sprite)
    halo: new THREE.SpriteMaterial({ map: glowTexture(), color: 0xff3a4e, transparent: true, depthWrite: false, opacity: 0.9 }),
    // frosted glass and champagne metal for the warm studio scenes
    // real transmission needs an extra render pass: desktop only; phones get a
    // look-alike frosted glass (transparent + clearcoat) that costs nothing extra
    glass: LITE
      ? new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.25, transparent: true, opacity: 0.45, clearcoat: 1, clearcoatRoughness: 0.1, depthWrite: false })
      : new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.32, transmission: 1, thickness: 0.6, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.15 }),
    champagne: new THREE.MeshStandardMaterial({ color: 0xdcc3a3, metalness: 1, roughness: 0.26 }),
    led: new THREE.MeshStandardMaterial({ color: 0xff3048, emissive: 0xff1f3d, emissiveIntensity: 3 }),
    plot: new THREE.MeshStandardMaterial({ color: 0xe8e8ea, metalness: 1, roughness: 0.25 }),
    cable: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, metalness: 0, roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 1, roughness: 0.3 }),
  };
};

/* ── wing patch ── */
function wingShape(s = 1) {
  const sh = new THREE.Shape();
  const p = (x, y) => [x * s, y * s];
  sh.moveTo(...p(0.05, 1.3));
  sh.bezierCurveTo(...p(0.72, 1.32), ...p(0.86, 0.5), ...p(0.62, -0.18));
  sh.bezierCurveTo(...p(0.4, -0.85), ...p(0.05, -1.32), ...p(-0.28, -1.28));
  sh.bezierCurveTo(...p(-0.5, -1.24), ...p(-0.42, -0.98), ...p(-0.26, -0.72));
  sh.bezierCurveTo(...p(-0.1, -0.44), ...p(-0.58, 0.12), ...p(-0.58, 0.62));
  sh.bezierCurveTo(...p(-0.58, 1.08), ...p(-0.32, 1.29), ...p(0.05, 1.3));
  return sh;
}
// LED points sit along the inner curve of the wing (skin side)
const LED_POINTS = [[0.12, 0.95], [0.42, 0.72], [-0.2, 0.55], [0.28, 0.32], [0.02, 0.05], [0.3, -0.25], [0.05, -0.55], [-0.12, -0.9]];
const PLOT_POINTS = [[0.08, 0.68], [0.12, -0.38]];

export function createPatch(m, { scale = 1 } = {}) {
  const g = new THREE.Group();
  const depth = 0.14;
  const rim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wingShape(1), { depth, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 8, curveSegments: 48 }),
    m.chrome,
  );
  g.add(rim);
  const faceZ = depth + 0.072;
  const face = new THREE.Mesh(new THREE.ShapeGeometry(wingShape(0.84), 48), m.face);
  face.position.set(-0.01, 0.0, faceZ);
  g.add(face);
  const ledGeo = new THREE.SphereGeometry(0.055, 16, 12);
  const leds = LED_POINTS.map(([x, y]) => {
    const l = new THREE.Mesh(ledGeo, m.led);
    l.position.set(x, y, faceZ);
    l.scale.z = 0.5;
    g.add(l);
    const h = new THREE.Sprite(m.halo);
    h.position.set(x, y, faceZ + 0.03);
    h.scale.setScalar(0.46);
    g.add(h);
    return l;
  });
  const plotGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.04, 32);
  for (const [x, y] of PLOT_POINTS) {
    const p = new THREE.Mesh(plotGeo, m.plot);
    p.rotation.x = Math.PI / 2;
    p.position.set(x, y, faceZ + 0.015);
    g.add(p);
  }
  // back of the patch: black panel with two white dots (seen when it lies in the case)
  const back = new THREE.Mesh(new THREE.ShapeGeometry(wingShape(0.84), 48), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.5 }));
  back.rotation.y = Math.PI;
  back.position.set(-0.01, 0, -0.072);
  g.add(back);
  const dotMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.35 });
  for (const [x, y] of [[0.15, 0.55], [0.05, -0.55]]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), dotMat);
    d.rotation.y = Math.PI;
    d.position.set(x, y, -0.075);
    g.add(d);
  }
  g.scale.setScalar(scale);
  g.userData = { leds, face };
  return g;
}

/* ── charging case (closed or open) ── */
async function lidDecalTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  try { await document.fonts.load('500 120px "Cormorant Garamond"'); await document.fonts.load('400 60px "Jost"'); } catch {}
  // engraved UVELEA across the upper part of the lid, manually letter-spaced
  const word = 'UVELEA';
  g.font = '500 104px "Cormorant Garamond", serif';
  g.textBaseline = 'middle';
  const spacing = 42;
  const widths = [...word].map((ch) => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (word.length - 1);
  let x = 600 - total / 2;
  [...word].forEach((ch, i) => {
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(ch, x + 2, 200 + 2); // light catch on the engraving
    g.fillStyle = 'rgba(70,72,78,.9)'; g.fillText(ch, x, 200);
    x += widths[i] + spacing;
  });
  // black "Eye massager" label
  g.save();
  // as on the supplier photo (front = latch side): parallel to the left edge,
  // a little left of the middle, starting just behind the front edge and running
  // toward the back, text reading from the front (bottom) to the back (top)
  const w = 450, h = 86;
  g.translate(440, 985 - w / 2);
  g.rotate(-Math.PI / 2);
  g.fillStyle = '#0b0b0d';
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#f2f2f2';
  g.font = '400 60px "Jost", sans-serif';
  g.textAlign = 'center';
  g.fillText('Eye massager', 0, 3);
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// rounded square outline (big plan radius, like the real 75 × 75 mm case)
function roundedSquare(size, r) {
  const h = size / 2;
  const sh = new THREE.Shape();
  sh.moveTo(-h + r, -h);
  sh.lineTo(h - r, -h); sh.absarc(h - r, -h + r, r, -Math.PI / 2, 0);
  sh.lineTo(h, h - r); sh.absarc(h - r, h - r, r, 0, Math.PI / 2);
  sh.lineTo(-h + r, h); sh.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI);
  sh.lineTo(-h, -h + r); sh.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5);
  return sh;
}
// a soft-edged slab: rounded square in plan, bevelled edges, bottom at y = 0
// satin metal for the rounded sides; the brushed texture stays on the flat top
const sideMetal = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.32, side: THREE.DoubleSide });
function slab(size, r, height, bevel, mat) {
  const geo = new THREE.ExtrudeGeometry(roundedSquare(size - 2 * bevel, Math.max(0.02, r - bevel)), {
    depth: Math.max(0.001, height - 2 * bevel), bevelEnabled: true,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: LITE ? 4 : 8, curveSegments: LITE ? 16 : 32,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  // ExtrudeGeometry groups: 0 = flat caps, 1 = side walls + bevels
  return new THREE.Mesh(geo, mat.map ? [mat, sideMetal] : mat);
}

/* One smooth "pillow" shell: rounded-square plan, straight sides, a soft round
   of radius `top` on the upper edge and `bottom` on the lower edge. Built from
   rings of the outline inset along that profile, so there is no seam or step. */
function pillow(size, r, h, top, bottom, capMat, sideMat) {
  const prof = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) { // bottom round: inset bottom → 0
    const a = (i / steps) * Math.PI / 2;
    prof.push([bottom - bottom * Math.sin(a), bottom - bottom * Math.cos(a)]);
  }
  for (let i = 0; i <= steps; i++) { // top round: inset 0 → top
    const a = Math.PI / 2 - (i / steps) * Math.PI / 2;
    prof.push([top - top * Math.sin(a), h - top + top * Math.cos(a)]);
  }
  const ring = (d) => {
    const pts = roundedSquare(size - 2 * d, Math.max(0.01, r - d)).getPoints(16);
    if (pts[0].distanceTo(pts[pts.length - 1]) < 1e-6) pts.pop();
    return pts;
  };
  const M = ring(0).length;
  const pos = [];
  prof.forEach(([d, y]) => ring(d).forEach((p) => pos.push(p.x, y, -p.y)));
  const idx = [];
  for (let k = 0; k < prof.length - 1; k++) {
    for (let i = 0; i < M; i++) {
      const a = k * M + i, b = k * M + (i + 1) % M, c = (k + 1) * M + i, d = (k + 1) * M + (i + 1) % M;
      idx.push(a, c, b, b, c, d);
    }
  }
  const side = new THREE.BufferGeometry();
  side.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  side.setIndex(idx);
  side.computeVertexNormals();
  const g = new THREE.Group();
  const sideMesh = new THREE.Mesh(side, sideMat);
  g.add(sideMesh);
  const topCap = new THREE.Mesh(new THREE.ShapeGeometry(roundedSquare(size - 2 * top, Math.max(0.01, r - top)), 16), capMat);
  topCap.rotation.x = -Math.PI / 2; topCap.position.y = h;
  const botCap = new THREE.Mesh(new THREE.ShapeGeometry(roundedSquare(size - 2 * bottom, Math.max(0.01, r - bottom)), 16), sideMat);
  botCap.rotation.x = Math.PI / 2;
  g.add(topCap, botCap);
  return g;
}

/* Charging case modelled on the supplier photos: rounded-square brushed-silver
   shell, thick lid with a raised soft plateau carrying the engraving and the
   black "Eye massager" label, thin seam, front latch notch, Type-C port on the
   side. Open: black tray with two curved slots, gold contacts, one patch lying
   in its slot and one standing against the lid. */
export function createCase(m, { open = 0 } = {}) {
  const W = 1.6, R = 0.42;
  const baseH = 0.16, gap = 0.01, lidH = 0.32, plateauH = 0;
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c2e33, metalness: 0.8, roughness: 0.45 });
  const g = new THREE.Group();

  // base shell: soft round underneath, straight to the seam
  g.add(pillow(W, R, baseH, 0.01, 0.05, sideMetal, sideMetal));
  // seam between base and lid
  const seam = slab(W - 0.05, R - 0.025, gap + 0.02, 0.004, dark);
  seam.position.y = baseH - 0.01;
  g.add(seam);
  // front latch notch
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.05, 0.03, 3, 0.012), dark);
  latch.position.set(0, baseH - 0.012, W / 2 - 0.004);
  g.add(latch);
  // Type-C port on the right side
  const port = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.045, 0.13, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.6 }));
  port.position.set(W / 2 - 0.006, baseH * 0.48, 0);
  g.add(port);

  if (open > 0) {
    // black tray, flush with the top of the base
    const tray = slab(W - 0.14, R - 0.07, 0.03, 0.01, m.blackInside);
    tray.position.y = baseH - 0.02;
    g.add(tray);
    // two curved slots (slightly darker, matte)
    const slotMat = new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.9 });
    const slotGeo = new THREE.ShapeGeometry(wingShape(0.3), 32);
    const slotL = new THREE.Mesh(slotGeo, slotMat);
    slotL.rotation.set(-Math.PI / 2, 0, 0.35);
    slotL.position.set(-0.36, baseH + 0.012, -0.02);
    const slotR = new THREE.Mesh(slotGeo, slotMat);
    slotR.rotation.set(-Math.PI / 2, 0, -2.2);
    slotR.position.set(0.32, baseH + 0.012, 0.18);
    g.add(slotL, slotR);
    // gold charging contacts
    for (const dx of [-0.05, 0.05]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), m.gold);
      pin.position.set(-0.62 + dx, baseH + 0.016, 0.5);
      g.add(pin);
    }
    // patch lying in the right slot, face up
    const lying = createPatch(m, { scale: 0.27 });
    const lyingSlot = new THREE.Group();
    lying.rotation.x = Math.PI / 2; // face down: back (black, two white dots) visible
    lyingSlot.add(lying);
    lyingSlot.rotation.y = 2.2;
    lyingSlot.position.set(0.32, baseH + 0.04, 0.18);
    g.add(lyingSlot);
    // patch standing in the left slot, leaning back against the open lid
    const standing = createPatch(m, { scale: 0.3 });
    standing.rotation.set(-0.22, 0.25, 0.2);
    standing.position.set(-0.36, baseH + 0.36, -0.12);
    g.add(standing);
  }

  // lid, hinged on the back edge
  const hinge = new THREE.Group();
  hinge.position.set(0, baseH + gap, -W / 2);
  const lid = new THREE.Group();
  // one smooth pillow-shaped lid: straight sides, big soft round on top
  const shell = pillow(W, R, lidH, 0.15, 0.01, m.brushed, sideMetal);
  shell.position.z = W / 2;
  lid.add(shell);
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.3),
    new THREE.MeshStandardMaterial({ transparent: true, metalness: 0.55, roughness: 0.32 }),
  );
  decal.rotation.x = -Math.PI / 2;
  decal.position.set(0, lidH + 0.003, W / 2);
  lidDecalTexture().then((t) => { decal.material.map = t; decal.material.needsUpdate = true; });
  lid.add(decal);
  hinge.add(lid);
  hinge.rotation.x = -open * 1.78;
  g.add(hinge);

  // centre the group on its own bounding box
  g.position.y = -(baseH + gap + lidH + plateauH) / 2;
  const holder = new THREE.Group();
  holder.add(g);
  return holder;
}

/* ── USB Type-C cable ── */
export function createCable(m) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 4.2;
    const r = 0.62 - i * 0.0018;
    pts.push(new THREE.Vector3(Math.cos(t) * r, (i / 120) * 0.5 - 0.25, Math.sin(t) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.045, 12, false), m.cable));
  // two Type-C plugs at the ends
  for (const end of [0, 1]) {
    const p = curve.getPointAt(end);
    const tan = curve.getTangentAt(end).multiplyScalar(end ? 1 : -1);
    const plug = new THREE.Group();
    const housing = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.36, 0.1, 4, 0.04), m.cable);
    const metal = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.14, 0.05, 4, 0.024), m.chrome);
    metal.position.y = 0.24;
    plug.add(housing, metal);
    plug.position.copy(p).addScaledVector(tan, 0.16);
    plug.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    g.add(plug);
  }
  return g;
}

export function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

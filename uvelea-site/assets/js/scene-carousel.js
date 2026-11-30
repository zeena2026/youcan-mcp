// WebGL scene B — packaging carousel.
// Four stations on a ring: closed case → patches → Type-C cable → open case.
// Scroll progress turns the ring; each station dwells in front while its
// sticky caption is pinned.
import { THREE, createStage, materials, createPatch, createCase, createCable, clamp, ease, smooth } from './gl-common.js';

export function createCarouselScene(canvas, { dir = 'rtl' } = {}) {
  const { renderer, scene, camera, resize: baseResize } = createStage(canvas, { fov: 28 });
  const m = materials();
  camera.position.set(0, 1.1, 9.5);
  camera.lookAt(0, 0.35, 0);

  const ring = new THREE.Group();
  scene.add(ring);
  const R = 3.1;

  // station 1 — closed case, lid towards the camera
  const closed = createCase(m, { open: 0 });
  closed.rotation.x = 0.72;
  closed.scale.setScalar(1.0);

  // station 2 — the two patches, mirrored
  const pair = new THREE.Group();
  const left = createPatch(m, { scale: 0.62 });
  const right = createPatch(m, { scale: 0.62 });
  left.position.x = -0.6; left.rotation.z = 0.25;
  right.position.x = 0.6; right.rotation.z = -0.25; right.scale.x *= -1;
  pair.add(left, right);
  m.led.emissiveIntensity = 3.2;
  m.face.emissiveIntensity = 0.55;

  // station 3 — Type-C cable
  const cable = createCable(m);
  cable.rotation.x = 0.5;
  cable.scale.setScalar(1.25);

  // station 4 — open case with both patches inside
  const open = createCase(m, { open: 1 });
  open.rotation.x = 0.5;
  open.scale.setScalar(1.0);

  const items = [closed, pair, cable, open];
  const holders = items.map((obj, i) => {
    const h = new THREE.Group();
    const a = (i / items.length) * Math.PI * 2;
    h.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    h.rotation.y = a;
    h.add(obj);
    h.userData.a = a;
    ring.add(h);
    return h;
  });

  // floor reflection hint + lights
  const floorTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(70,70,80,.55)');
    grd.addColorStop(0.55, 'rgba(40,40,48,.25)');
    grd.addColorStop(1, 'rgba(19,19,22,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4.6, 64),
    new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.05;
  scene.add(floor);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 5, 6);
  const rim = new THREE.PointLight(0xff2a44, 8, 10, 1.5);
  rim.position.set(2.5, 1.5, -1.5);
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.12));

  let side = dir === 'rtl' ? -1 : 1;

  function layout() {
    const portrait = camera.aspect < 1;
    // keep the ring clear of the caption, which sits low on the inline-start side
    ring.position.set(portrait ? 0 : side * 1.15, portrait ? 0.95 : 0.15, portrait ? -2.2 : 0);
    ring.scale.setScalar(portrait ? 0.62 : 1);
    floor.position.x = ring.position.x;
  }

  function render(p, t, reduced) {
    const idle = reduced ? 0 : t;
    const n = items.length;
    // Station k sits in front while caption k is pinned. Caption centres land at
    // p ≈ FIRST + k * STEP (from the chapter length and .beats padding in CSS);
    // the ring turns only in the middle of each gap, so every station dwells.
    const FIRST = 0.29, STEP = 0.207;
    const s = clamp((p - FIRST) / STEP, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(s));
    const turn = i + ease(smooth(0.3, 0.7, s - i));
    ring.rotation.y = -turn * (Math.PI * 2 / n);

    holders.forEach((h, k) => {
      const d = Math.abs(k - turn);
      const front = 1 - Math.min(1, d);
      const obj = h.children[0];
      obj.position.y = Math.sin(idle * 0.9 + k) * 0.06 + front * 0.15;
      obj.rotation.y = Math.sin(idle * 0.35 + k) * 0.12 + (k === 2 ? idle * 0.15 : 0);
      h.scale.setScalar(0.6 + 0.4 * front);
      h.visible = d < 0.97; // neighbours only show while the ring turns
    });

    renderer.render(scene, camera);
  }

  function resize() { baseResize(); layout(); }

  return {
    render,
    resize,
    setDir(d) { side = d === 'rtl' ? -1 : 1; layout(); },
  };
}

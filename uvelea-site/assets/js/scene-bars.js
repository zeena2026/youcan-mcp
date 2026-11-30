// WebGL scene A — "floating-bar reveal".
// The patch rises into frame, its red light switches on, then three floating
// level bars (1 green · 2 yellow · 3 red) reveal one after the other.
// All motion is a pure function of scroll progress p (0..1) + a tiny idle float.
import { THREE, createStage, materials, createPatch, clamp, ease, smooth } from './gl-common.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

const LEVELS = [
  { color: 0x3ddc84, h: 0.7 },
  { color: 0xf5c542, h: 1.15 },
  { color: 0xe5485f, h: 1.6 },
];

export function createBarsScene(canvas, { dir = 'rtl' } = {}) {
  const { renderer, scene, camera, resize: baseResize } = createStage(canvas, { fov: 30 });
  const m = materials();
  camera.position.set(0, 0.2, 9);

  const root = new THREE.Group();
  scene.add(root);

  // patch
  const patch = createPatch(m, { scale: 1.25 });
  const patchPivot = new THREE.Group();
  patchPivot.add(patch);
  root.add(patchPivot);

  // red glow on the patch face
  const glow = new THREE.PointLight(0xff2a44, 0, 6, 1.6);
  glow.position.set(0, 0, 1.2);
  patchPivot.add(glow);

  // floating level bars
  const bars = LEVELS.map((lv, i) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.36, 1, 0.36, 5, 0.08), m.chrome);
    const capMat = new THREE.MeshStandardMaterial({ color: lv.color, emissive: lv.color, emissiveIntensity: 0, metalness: 0.2, roughness: 0.3 });
    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.12, 0.38, 4, 0.05), capMat);
    group.add(body, cap);
    group.userData = { body, cap, capMat, h: lv.h, i };
    root.add(group);
    return group;
  });

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.15));

  let side = dir === 'rtl' ? -1 : 1;
  let portrait = false;

  function layout() {
    portrait = camera.aspect < 1;
    // 3D content goes on the side opposite the text column
    root.position.set(portrait ? -0.1 : side * 1.55, portrait ? 1.0 : 0, 0);
    root.scale.setScalar(portrait ? 0.55 : 1);
  }

  function render(p, t, reduced) {
    const idle = reduced ? 0 : t;

    // 1 · patch rises and turns to face camera (0 → .35)
    const rise = ease(smooth(0, 0.35, p));
    patchPivot.position.set(-0.95, -4 + 4 * rise + Math.sin(idle * 0.9) * 0.05, 0);
    patchPivot.rotation.set(0.25 * (1 - rise), -1.1 * (1 - rise) + 0.28 + Math.sin(idle * 0.5) * 0.04, -0.35 + 0.2 * rise);

    // 2 · bars reveal sequentially (.3 → .78)
    let level = 0;
    for (const b of bars) {
      const { body, cap, capMat, h, i } = b.userData;
      const k = ease(smooth(0.3 + i * 0.14, 0.3 + i * 0.14 + 0.2, p));
      if (k > 0.6) level = i + 1;
      const hh = Math.max(0.001, h * k);
      body.scale.y = hh;
      body.position.y = hh / 2;
      cap.position.y = hh + 0.08;
      b.visible = k > 0.03;
      capMat.emissiveIntensity = 1.6 * k;
      b.position.set(0.7 + i * 0.62, -1.1 + (1 - k) * -0.6 + Math.sin(idle * 1.1 + i) * 0.05 * k, 0.2 - i * 0.15);
      b.rotation.y = -0.35 + (1 - k) * 0.6;
    }

    // 3 · light intensity follows the level reached
    const lit = smooth(0.18, 0.34, p);
    const intensity = lit * (0.5 + level * 0.35);
    patch.userData.leds.forEach((l) => { l.material.emissiveIntensity = 0.2 + 3.2 * intensity; });
    patch.userData.face.material.emissiveIntensity = 0.1 + 0.6 * intensity;
    glow.intensity = 6 * intensity;

    // 4 · slow orbit at the end
    root.rotation.y = (smooth(0.75, 1, p) * 0.35 + Math.sin(idle * 0.25) * 0.03) * -side;

    renderer.render(scene, camera);
  }

  function resize() { baseResize(); layout(); }

  return {
    render,
    resize,
    setDir(d) { side = d === 'rtl' ? -1 : 1; layout(); },
  };
}

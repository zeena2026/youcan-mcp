// WebGL scene A — "floating-bar reveal".
// The patch rises into frame, its red light switches on, then three floating
// level bars (1 green · 2 yellow · 3 red) reveal one after the other.
// All motion is a pure function of scroll progress p (0..1) + a tiny idle float.
import { THREE, createStage, materials, createPatch, createContactShadow, clamp, ease, smooth } from './gl-common.js';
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

  // floating level bars: frosted-glass pillars with a glowing coloured core
  // and a champagne-metal base ring
  const coreGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 24);
  const ringGeo = new THREE.CylinderGeometry(0.25, 0.27, 0.09, 48);
  const bars = LEVELS.map((lv, i) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.4, 1, 0.4, 6, 0.12), m.glass);
    const coreMat = new THREE.MeshStandardMaterial({ color: lv.color, emissive: lv.color, emissiveIntensity: 0, roughness: 0.4 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    const ring = new THREE.Mesh(ringGeo, m.champagne);
    ring.position.y = 0.045;
    const shadow = createContactShadow(0.9, 0.9, 0.55);
    shadow.position.y = -0.002;
    group.add(shadow, ring, core, body);
    group.userData = { body, core, coreMat, h: lv.h, i };
    root.add(group);
    return group;
  });

  // soft shadow under the patch
  const patchShadow = createContactShadow(2.4, 1.0, 0.45);
  root.add(patchShadow);

  // warm studio light
  const key = new THREE.DirectionalLight(0xfff0e0, 1.6);
  key.position.set(-3, 5, 6);
  const fill = new THREE.DirectionalLight(0xffe2cc, 0.5);
  fill.position.set(4, 1, 3);
  scene.add(key, fill, new THREE.AmbientLight(0xfff4ea, 0.35));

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
      const { body, core, coreMat, h, i } = b.userData;
      const k = ease(smooth(0.3 + i * 0.14, 0.3 + i * 0.14 + 0.2, p));
      if (k > 0.6) level = i + 1;
      const hh = Math.max(0.001, h * k);
      body.scale.y = hh;
      body.position.y = 0.09 + hh / 2;
      core.scale.y = Math.max(0.001, hh - 0.16);
      core.position.y = 0.09 + hh / 2;
      b.visible = k > 0.03;
      coreMat.emissiveIntensity = 2.2 * k;
      b.position.set(0.7 + i * 0.66, -1.35, 0.2 - i * 0.15);
      b.rotation.y = -0.35 + (1 - k) * 0.6;
    }

    // 3 · light intensity follows the level reached
    const lit = smooth(0.18, 0.34, p);
    const intensity = lit * (0.5 + level * 0.35);
    patch.userData.leds.forEach((l) => { l.material.emissiveIntensity = 0.2 + 3.2 * intensity; });
    patch.userData.face.material.emissiveIntensity = 0.05 + 0.3 * intensity;
    m.halo.opacity = Math.min(1, 1.1 * intensity);
    glow.intensity = 6 * intensity;
    // the patch's shadow follows it as it rises
    patchShadow.position.set(-0.95, -1.36, 0);
    patchShadow.material.opacity = rise;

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

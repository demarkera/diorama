/**
 * Three bells of three sizes in a frame of oak, each with its wheel and its rope. States: still (without a word), `ring`
 * (they swing, not quite together; it takes them two seconds to begin and to end). Made for 3 by 1; its front looks south.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { fade } from './fade.js';
import { kit, tintOf, type Builder } from './model.js';

const [OAK, OAK_2, IRON] = ['#7d5733', '#6b4929', '#4a4e5a'];
/** The axle, and each bell: where, how large, how fast. */
const AXLE = 2.72;
const BELLS = [{ x: -0.98, size: 1.12, pace: 2.05 }, { x: 0.06, size: 0.94, pace: 2.3 }, { x: 0.98, size: 0.78, pace: 2.62 }];
const wood = { grain: 'wood', line: 0.014 } as const;

function frame(): THREE.BufferGeometry {
  const parts = new Parts();
  for (const s of [-1, 1]) {
    parts.box(OAK_2, [3.05, 0.16, 0.16], [0, 0, s * 0.4], wood).box(OAK, [3.1, 0.18, 0.16], [0, AXLE - 0.1, s * 0.4], wood);
    for (const x of [-1.45, 1.45]) parts.box(OAK, [0.18, AXLE - 0.2, 0.18], [x, 0.12, s * 0.4], wood);
    for (const x of [-1, 1]) parts.bar(OAK_2, [x * 1.42, 0.7, s * 0.4], [x * 0.95, 0.14, s * 0.4], 0.06, 0.06, 4, { ...wood, line: 0 }).bar(OAK_2, [x * 1.42, 2.15, s * 0.4], [x * 0.98, AXLE - 0.1, s * 0.4], 0.06, 0.06, 4, { ...wood, line: 0 });
  }
  for (const x of [-1.45, 1.45]) parts.box(OAK_2, [0.16, 0.16, 0.7], [x, 0.02, 0], wood).box(OAK_2, [0.16, 0.16, 0.7], [x, AXLE - 0.09, 0], wood);
  for (const { x } of BELLS) for (const s of [-1, 1]) parts.box(IRON, [0.16, 0.12, 0.2], [x, AXLE + 0.06, s * 0.4], { grain: 'iron', line: 0.01 });
  return parts.geometry();
}
/** One bell; it hangs from 0 and swings to the front and back. */
function bell(bronze: string): THREE.BufferGeometry {
  const parts = new Parts();
  const metal = { grain: 'iron', line: 0.016, foot: 0.1 } as const;
  parts.box(OAK_2, [0.34, 0.2, 0.17], [0, -0.09, 0], wood).bar(IRON, [0, 0, -0.42], [0, 0, 0.42], 0.035, 0.035, 5, { grain: 'iron', line: 0 });
  // A lip that turns out, a waist, a shoulder. The inside is black.
  const outline = [[0.41, -1.02], [0.42, -0.95], [0.33, -0.8], [0.26, -0.5], [0.23, -0.3], [0.14, -0.2], [0, -0.17]].map(([r, y]) => new THREE.Vector2(r, y));
  parts.put(new THREE.LatheGeometry(outline, 12), bronze, [0, 0, 0], metal);
  parts.put(new THREE.CircleGeometry(0.4, 12), '#120d0a', [0, -1.0, 0], { line: 0, foot: 0, turn: [Math.PI / 2, 0, 0] });
  parts.put(new THREE.CylinderGeometry(0.345, 0.385, 0.05, 12, 1, true), '#e6c27a', [0, -0.85, 0], { line: 0, foot: 0 }).put(new THREE.CylinderGeometry(0.255, 0.265, 0.04, 12, 1, true), '#e6c27a', [0, -0.42, 0], { line: 0, foot: 0 });
  parts.bar(IRON, [0, -0.9, 0], [0, -1.12, 0], 0.035, 0.05, 5, { line: 0 }).ball(IRON, 0.085, [0, -1.12, 0], 0, { line: 0.01 });
  return parts.geometry();
}
/** From 0 down: hemp, and the wool that the hands take. */
function rope(): THREE.BufferGeometry {
  const parts = new Parts();
  parts.put(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 4, 1, true), '#b99a64', [0, -0.47, 0], { line: 0.008, foot: 0 });
  for (let i = 0; i < 6; i++) parts.put(new THREE.CylinderGeometry(0.042, 0.042, 0.075, 5), i % 2 ? '#efe6d4' : '#a8383a', [0, -0.98 - i * 0.075, 0], { line: 0, foot: 0 });
  parts.put(new THREE.CylinderGeometry(0.018, 0.024, 0.34, 4), '#b99a64', [0, -1.58, 0], { line: 0.008, foot: 0 });
  return parts.geometry();
}

export const swingingBells: Builder = (p) => {
  const k = kit();
  const skin = k.keep(paintedSkin());
  k.mesh(frame(), skin.material);
  const three = (shape: THREE.BufferGeometry) => k.keep(new THREE.InstancedMesh(k.keep(shape), skin.material, BELLS.length));
  const [bells, ropes] = [three(bell(tintOf(p.color, '#b07a3c'))), three(rope())];
  bells.frustumCulled = ropes.frustumCulled = false;
  k.object.add(bells, ropes);
  const across = p.w > 1 ? p.w / 3 : p.h > 1 ? p.h / 3 : 1;
  k.object.scale.setScalar(across);
  if (p.h > p.w) k.object.rotation.y = Math.PI / 2;

  const at = new THREE.Object3D();
  let [power, now] = [0, 0];
  const stand = () => {
    BELLS.forEach(({ x, size, pace }, i) => {
      const swing = Math.sin(now * pace + i * 1.9) * power;
      at.position.set(x, AXLE + 0.1, 0);
      at.rotation.set(swing * 1.05, 0, 0);
      at.scale.setScalar(size);
      at.updateMatrix();
      bells.setMatrixAt(i, at.matrix);
      // The rope goes up when the bell comes to the front.
      at.position.set(x + 0.3 * size, AXLE - 0.12 + swing * 0.34, 0.56);
      at.rotation.set(0, 0, 0);
      at.scale.setScalar(1);
      at.updateMatrix();
      ropes.setMatrixAt(i, at.matrix);
    });
    bells.instanceMatrix.needsUpdate = ropes.instanceMatrix.needsUpdate = true;
  };
  const begin = fade(2, (by) => { power = by; stand(); });
  return {
    object: k.object,
    state(is) { begin.to(is === 'ring' ? 1 : 0); },
    frame(second, moving) {
      now = second;
      begin.frame(second, moving);
      if (moving && power > 0) stand();
    },
    dispose: k.dispose,
  };
};

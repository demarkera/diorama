/**
 * A chair of leather with straps, a clamp for the head and a bowl of clear glass under it, for a prison or a laboratory. Very
 * clean. For one square: its tiled foot covers something low. It looks south. No states.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type V } from './parts.js';
import { kit, type Builder } from './model.js';

const [HIDE, WORN, STEEL, IRON, TILE] = ['#6e3f2c', '#83503a', '#aab2be', '#565c68', '#dfe3e4'];

export const strapChair: Builder = () => {
  const k = kit();
  const parts = new Parts();
  const hide = { grain: 'stone', line: 0.013 } as const;
  const steel = { grain: 'iron', line: 0.011 } as const;
  // The foot, with white tiles, and a rim against what is spilled.
  parts.box('#8f979c', [1.02, 0.43, 1.02], [0, 0, 0], { line: 0.013 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let y = 0; y < 2; y++) {
    const [at, up] = [(i - 1) * 0.335, 0.02 + y * 0.205];
    parts.box(TILE, [0.32, 0.19, 0.02], [at, up, s * 0.512], { line: 0 });
    parts.box(TILE, [0.02, 0.19, 0.32], [s * 0.512, up, at], { line: 0 });
  }
  parts.box(STEEL, [1.06, 0.03, 1.06], [0, 0.43, 0], steel);
  // Four legs, the seat, a part for the legs, the back that leans, the head.
  for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.16]) parts.bar(IRON, [x * 1.15, 0.45, z * 1.1], [x, 0.86, z], 0.025, 0.025, 6, steel);
  parts.box(IRON, [0.6, 0.05, 0.56], [0, 0.84, -0.03], steel);
  for (const x of [-0.14, 0.14]) parts.box(x < 0 ? HIDE : WORN, [0.28, 0.1, 0.56], [x, 0.89, -0.02], hide);
  for (const x of [-0.14, 0.14]) parts.box(HIDE, [0.23, 0.07, 0.42], [x, 0.8, 0.44], { ...hide, turn: [0.5, 0, 0] });
  parts.within([0, 0.96, -0.3], [-0.38, 0, 0], () => {
    parts.box(IRON, [0.5, 0.78, 0.05], [0, 0, -0.07], steel);
    for (let i = 0; i < 3; i++) parts.box(i % 2 ? WORN : HIDE, [0.54, 0.235, 0.11], [0, 0.02 + i * 0.25, 0], hide);
    parts.box(HIDE, [0.27, 0.19, 0.11], [0, 0.82, 0], hide);
    // The clamp: half a ring of steel with two screws.
    parts.put(new THREE.TorusGeometry(0.175, 0.02, 5, 12, Math.PI), STEEL, [0, 0.9, 0.05], { ...steel, turn: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) { parts.bar(STEEL, [s * 0.12, 0.9, 0.08], [s * 0.26, 0.9, 0.08], 0.014, 0.014, 5, steel); parts.bar(IRON, [s * 0.26, 0.86, 0.08], [s * 0.26, 0.94, 0.08], 0.014, 0.014, 4, steel); }
    // The strap over the chest hangs open.
    parts.box('#3b2419', [0.6, 0.07, 0.02], [0, 0.34, 0.065], { line: 0.008 });
    parts.box(STEEL, [0.09, 0.1, 0.02], [0.12, 0.325, 0.08], { line: 0.008 });
  });
  for (const s of [-1, 1]) {
    parts.box(IRON, [0.05, 0.2, 0.05], [s * 0.36, 0.86, 0.16], steel);
    parts.box(WORN, [0.13, 0.055, 0.52], [s * 0.36, 1.06, -0.03], hide);
    // Two straps on each arm, with their buckles.
    for (const z of [0.12, -0.12]) { parts.box('#3b2419', [0.16, 0.085, 0.055], [s * 0.36, 1.045, z], { line: 0.008 }); parts.box(STEEL, [0.05, 0.02, 0.065], [s * 0.36, 1.13, z], { line: 0.006 }); }
    parts.box('#3b2419', [0.25, 0.09, 0.06], [s * 0.14, 0.785, 0.53], { line: 0.008, turn: [0.5, 0, 0] });
  }
  // A spout of steel from the seat to the bowl.
  parts.put(new THREE.CylinderGeometry(0.1, 0.02, 0.12, 8), STEEL, [0, 0.78, 0.17], steel);
  const skin = k.keep(paintedSkin());
  k.mesh(parts.geometry(), skin.material);

  const bowl = new THREE.LatheGeometry(([[0.05, 0], [0.12, 0.01], [0.17, 0.07], [0.18, 0.14], [0.165, 0.15], [0.155, 0.08], [0.1, 0.03], [0, 0.025]] as const).map(([x, y]) => new THREE.Vector2(x * 1.3, y * 1.2)), 14);
  const at: V = [0, 0.465, 0.17];
  const glass = k.mesh(bowl, k.keep(new THREE.MeshLambertMaterial({ color: '#e4f4ff', emissive: '#9cc4e6', emissiveIntensity: 0.35, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })), ...at);
  glass.renderOrder = 1;
  return { object: k.object, dispose: k.dispose };
};

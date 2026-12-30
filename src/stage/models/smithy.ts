/**
 * An anvil on a block, for one square, and a forge with a bed of stone, red coals and a hood, for 1 by 1 to 3 by 2. States of
 * the forge: hot (without a word), 'cold'. Something low may stand under both.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, realLight, type V } from './parts.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, type Builder } from './model.js';

const [IRON, STEEL, OAK] = ['#4a4e59', '#8b919c', '#7a5230'];

export const anvil: Builder = () => {
  const k = kit();
  const parts = new Parts();
  const wood = { grain: 'wood', line: 0.012 } as const;
  const iron = { grain: 'iron', line: 0.014 } as const;
  // Four beams side by side, held by two bands.
  for (let i = 0; i < 4; i++) parts.box(i % 2 ? OAK : '#6b4728', [0.262, 0.46, 1.03], [-0.39 + i * 0.26, 0, 0], wood);
  for (const z of [-0.36, 0.36]) parts.box(IRON, [1.08, 0.09, 0.07], [0, 0.4, z], iron);
  for (const x of [-0.5, 0.5]) for (const z of [-0.36, 0.36]) parts.box(IRON, [0.05, 0.44, 0.08], [x * 1.05, 0, z], iron);
  // Foot, waist, body, horn.
  parts.slab(IRON, [[-0.24, 0], [0.24, 0], [0.13, 0.09], [0.1, 0.17], [0.16, 0.24], [-0.16, 0.24], [-0.1, 0.17], [-0.13, 0.09]], 0.24, [0, 0.47, 0], iron);
  parts.box(IRON, [0.52, 0.14, 0.24], [-0.05, 0.7, 0], iron);
  parts.box(STEEL, [0.5, 0.035, 0.22], [-0.05, 0.84, 0], { ...iron, foot: 0 });
  parts.put(new THREE.ConeGeometry(0.1, 0.34, 8), IRON, [0.37, 0.785, 0], { ...iron, turn: [0, 0, -Math.PI / 2 + 0.12] });
  // A hammer on it.
  parts.bar('#a8794a', [-0.3, 0.9, 0.16], [0.06, 0.9, -0.05], 0.018, 0.022, 5, wood);
  parts.box(STEEL, [0.09, 0.08, 0.18], [0.07, 0.876, -0.055], { ...iron, turn: [0, 0.53, 0] });
  const skin = k.keep(paintedSkin());
  k.mesh(parts.geometry(), skin.material);
  return { object: k.object, dispose: k.dispose };
};

export const forge: Builder = (p) => {
  const k = kit();
  const parts = new Parts();
  const [w, d] = [p.w * 1.02, p.h * 1.02];
  const stone = { grain: 'stone', line: 0.013 } as const;
  const iron = { grain: 'iron', line: 0.013 } as const;
  const tone = (i: number) => ['#7b746d', '#88807a', '#6d6762', '#807468'][Math.floor(chance(i, 5) * 4)]!;
  /** A wall of stones in rows, along x or z. */
  const wall = (long: number, high: number, deep: number, [x, y, z]: V, side: boolean, seed: number) => {
    const rows = Math.max(1, Math.round(high / 0.24));
    for (let r = 0; r < rows; r++) {
      const many = Math.max(1, Math.round(long / 0.46)) + (r % 2);
      for (let i = 0; i < many; i++) {
        const [from, to] = [Math.max(0, i - (r % 2) * 0.5), Math.min(many - (r % 2), i + 1 - (r % 2) * 0.5)];
        const [a, b] = [(from / (many - (r % 2)) - 0.5) * long, (to / (many - (r % 2)) - 0.5) * long];
        const out = chance(i + r * 9, seed) * 0.03;
        parts.box(tone(i + r * 7 + seed), side ? [deep + out, high / rows, b - a] : [b - a, high / rows, deep + out], side ? [x, y + (r * high) / rows, z + (a + b) / 2] : [x + (a + b) / 2, y + (r * high) / rows, z], stone);
      }
    }
  };
  // The bed: walls round it and a dark bottom.
  wall(w, 0.62, 0.2, [0, 0, d / 2 - 0.1], false, 3);
  for (const s of [-1, 1]) wall(d - 0.2, 0.62, 0.2, [s * (w / 2 - 0.1), 0, -0.1], true, 5 + s);
  parts.box('#241c1a', [w - 0.3, 0.46, d - 0.25], [0, 0, 0], { ...stone, line: 0 });
  // The back, and the hood on it.
  wall(w, 1.5, 0.24, [0, 0, -d / 2 + 0.12], false, 9);
  const hood = new THREE.CylinderGeometry(0.2, 0.7072, 0.72, 4, 1).rotateY(Math.PI / 4).scale(w * 0.92, 1, Math.min(d * 0.9, 1.2));
  parts.put(hood, '#5a5450', [0, 1.92, -d / 2 + Math.min(d * 0.9, 1.2) / 2], { ...iron, foot: 0.45 });
  parts.box(IRON, [w * 0.96, 0.09, Math.min(d * 0.94, 1.25)], [0, 1.5, -d / 2 + Math.min(d * 0.94, 1.25) / 2], iron);
  parts.box('#6a625c', [0.36, 0.7, 0.36], [0, 2.2, -d / 2 + 0.52], stone);
  parts.box(IRON, [0.44, 0.08, 0.44], [0, 2.84, -d / 2 + 0.52], iron);
  for (const s of [-1, 1]) parts.bar(IRON, [s * (w / 2 - 0.1), 0.6, d / 2 - 0.12 - Math.max(0, d - 1.3)], [s * (w / 2 - 0.1), 1.52, d / 2 - 0.12 - Math.max(0, d - 1.3)], 0.035, 0.035, 5, iron);
  // An iron that waits in the coals, and tools on the hood.
  parts.bar(STEEL, [w * 0.12, 0.72, 0], [w * 0.2, 0.86, d / 2 + 0.2], 0.022, 0.022, 5, iron);
  for (let i = 0; i < 3; i++) parts.bar(i % 2 ? STEEL : IRON, [-w * 0.3 + i * 0.13, 1.5, -d / 2 + Math.min(d * 0.94, 1.25)], [-w * 0.3 + i * 0.13, 1.12 + i * 0.05, -d / 2 + Math.min(d * 0.94, 1.25) + 0.03], 0.016, i === 1 ? 0.045 : 0.03, 4, iron);
  const skin = k.keep(paintedSkin());
  k.mesh(parts.geometry(), skin.material);

  // The coals: some white-hot, most red, a few dead. Their own light is their color.
  const heap = new Parts();
  const many = Math.min(60, Math.round(24 * p.w * p.h));
  for (let i = 0; i < many; i++) {
    const [x, z] = [(chance(i, 1) - 0.5) * (w - 0.5), (chance(i, 2) - 0.5) * (d - 0.55) + 0.04];
    const mid = 1 - Math.min(1, Math.hypot(x / (w / 2), z / (d / 2)));
    const heat = mid * 0.8 + chance(i, 3) * 0.5;
    heap.ball(heat > 0.95 ? '#ffd070' : heat > 0.6 ? '#ff8a2a' : heat > 0.35 ? '#e0401a' : '#5a1a10', 0.07 + chance(i, 4) * 0.055, [x, 0.5 + mid * 0.2, z], 0, { line: 0, foot: 0, turn: [i, i * 2, 0] });
  }
  const fire = k.keep(new THREE.MeshBasicMaterial({ vertexColors: true }));
  const coals = heap.geometry();
  k.mesh(coals, fire);
  const red = coals.getAttribute('color');
  const ash = red.clone();
  for (let i = 0; i < ash.count; i++) { const by = 0.018 + chance(Math.floor(i / 3), 6) * 0.05; ash.setXYZ(i, by, by * 0.93, by * 0.92); }
  const shine = glow('#ff7a2a');
  shine.position.set(0, 0.95, 0.05);
  shine.scale.set(w * 1.25, 1.5, 1);
  k.object.add(shine);
  const lamp = realLight('#ff8a3c', 7);
  if (lamp) {
    lamp.light.position.set(0, 1.15, d / 2 + 0.25);
    k.object.add(lamp.light);
  }
  let hot = true;
  const burn = (by: number) => {
    fire.color.setScalar(hot ? by : 1);
    shine.visible = hot;
    shine.material.opacity = 0.5 * by;
    if (lamp) lamp.light.intensity = hot ? 7 * by : 0;
  };
  burn(1);
  return {
    object: k.object,
    state(is) { hot = is !== 'cold'; coals.setAttribute('color', hot ? red : ash); burn(1); },
    frame(second, moving) { if (hot && moving) burn(1 + Math.sin(second * 2.1) * 0.12 + Math.sin(second * 7.3) * 0.05); },
    dispose() { dropGlow(shine); lamp?.dispose(); k.dispose(); },
  };
};

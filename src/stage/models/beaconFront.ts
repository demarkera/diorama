/**
 * The front of a tower on wheels: four floors of oak and iron, a door, wheels as high as a house, and a cage of gold on top
 * with a white fire in it. For 8 by 2 squares to 10 by 4; it is 8.5 high. States: lit (without a word), 'dark'. Its front
 * looks south. It covers its squares up to a height of 2.6, so walls may stand under all of them; the wheels stand half a
 * square outside them, left and right.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, realLight, type V } from './parts.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, type Builder } from './model.js';

const [IRON, DARK, GOLD] = ['#474b56', '#2c2e36', '#e0b040'];
const OAKS = ['#7d5733', '#6d4a2b', '#86603a', '#74502f'];

export const beaconFront: Builder = (p) => {
  const k = kit();
  const parts = new Parts();
  const wood = { grain: 'wood', line: 0.014 } as const;
  const iron = { grain: 'iron', line: 0.016 } as const;
  const [wide, deep] = [(p.w > 1 ? p.w : 8) + 0.06, (p.h > 1 ? p.h : 2) + 0.06];
  // The white parts: panes, the fire. One mesh, one color.
  const white = new Parts();
  const pane = (w: number, h: number, at: V) => white.box('#ffffff', [w, h, 0.02], at, { line: 0, foot: 0 });

  /** Each floor: its foot, height, width, depth. The two lower ones are as wide as its squares. */
  const floors = [[0, 1.62, wide, deep], [1.78, 1.36, wide, deep], [3.3, 1.3, wide * 0.8, deep * 0.86], [4.76, 1.2, wide * 0.6, deep * 0.72]] as const;
  floors.forEach(([y, high, w, d], floor) => {
    parts.box('#33231a', [w - 0.02, high, d - 0.02], [0, y, 0], { line: 0 });
    const boards = Math.round(w / 0.36);
    for (const s of [-1, 1]) for (let i = 0; i < boards; i++) {
      const x = ((i + 0.5) / boards - 0.5) * (w - 0.16);
      if (floor === 0 && s === 1 && Math.abs(x) < 0.72) continue;
      parts.box(OAKS[Math.floor(chance(i + floor * 31, 3 + s) * 4)]!, [(w - 0.16) / boards - 0.012, high, 0.08], [x, y, s * (d / 2 - 0.02)], s > 0 ? wood : { ...wood, line: 0 });
    }
    const sides = Math.round(d / 0.4);
    for (const s of [-1, 1]) for (let i = 0; i < sides; i++) parts.box(OAKS[Math.floor(chance(i + floor * 17, 9 + s) * 4)]!, [0.08, high, d / sides - 0.03], [s * (w / 2 - 0.02), y, ((i + 0.5) / sides - 0.5) * (d - 0.02)], { ...wood, line: 0 });
    // Corner posts, and the iron band that the next floor stands on, with its bolts.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.box(IRON, [0.2, high, 0.2], [sx * (w / 2 - 0.06), y, sz * (d / 2 - 0.06)], iron);
    parts.box(IRON, [w + 0.22, 0.17, d + 0.22], [0, y + high, 0], iron);
    const bolts = Math.round(w / 0.55);
    for (let i = 0; i < bolts; i++) parts.box('#8a909c', [0.08, 0.08, 0.05], [((i + 0.5) / bolts - 0.5) * w, y + high + 0.045, d / 2 + 0.12], { line: 0 });
    if (floor === 0) return;
    // Slits with the white light behind them, and braces that cross.
    const slits = [4, 4, 2][floor - 1]!;
    for (let i = 0; i < slits; i++) {
      const x = ((i + 0.5) / slits - 0.5) * w * 0.86;
      pane(0.13, high * 0.5, [x, y + high * 0.26, d / 2 + 0.03]);
      for (const s of [-1, 1]) parts.box(DARK, [0.05, high * 0.6, 0.06], [x + s * 0.095, y + high * 0.21, d / 2 + 0.03], { ...iron, line: 0 });
      for (const top of [0.2, 0.78]) parts.box(DARK, [0.24, 0.05, 0.06], [x, y + high * top, d / 2 + 0.03], { ...iron, line: 0 });
    }
  });
  // Teeth along the first and the last balcony.
  for (const [floor, many] of [[1, 9], [3, 5]] as const) {
    const [y, high, w, d] = floors[floor]!;
    for (let i = 0; i < many; i++) parts.box(OAKS[i % 4]!, [(w / many) * 0.55, 0.3, 0.09], [((i + 0.5) / many - 0.5) * (w + 0.1), y + high + 0.17, d / 2 + 0.05], wood);
  }

  // The door: two leaves with bands, under a beam; a ramp before it.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) parts.box(i % 2 ? '#4a3220' : '#553a25', [0.2, 1.3, 0.08], [s * (0.11 + i * 0.205), 0.02, deep / 2 - 0.02], wood);
    for (const y of [0.25, 0.95]) parts.box(IRON, [0.58, 0.09, 0.06], [s * 0.32, y, deep / 2 + 0.03], iron);
    parts.box(IRON, [0.16, 1.5, 0.2], [s * 0.72, 0, deep / 2 - 0.02], iron);
    parts.ring('#9aa0aa', 0.07, 0.016, [s * 0.12, 0.66, deep / 2 + 0.08], { line: 0.008 }, 8, 4);
  }
  parts.box(IRON, [1.62, 0.2, 0.24], [0, 1.38, deep / 2 - 0.02], iron);
  parts.slab('#6d4a2b', [[-0.62, 0], [0.62, 0], [0.62, 0.05], [-0.62, 0.05]], 0.7, [0, 0.02, deep / 2 + 0.32], { ...wood, turn: [0.12, 0, 0] });
  // Two long pale cloths beside it, each with the sign of a sun.
  for (const s of [-1, 1]) {
    const x = s * wide * 0.3;
    parts.slab('#d9d6cc', [[-0.32, 0], [0, -0.26], [0.32, 0], [0.32, 1.95], [-0.32, 1.95]], 0.03, [x, 1.3, deep / 2 + 0.16], { line: 0.014, foot: 0.25 });
    const rays = Array.from({ length: 24 }, (_, i): [number, number] => { const [a, r] = [(i / 24) * Math.PI * 2, i % 3 ? 0.12 : 0.24]; return [Math.sin(a) * r, Math.cos(a) * r]; });
    parts.slab('#a8842e', rays, 0.02, [x, 2.4, deep / 2 + 0.185], { line: 0 });
    parts.bar(IRON, [x - 0.4, 3.27, deep / 2 + 0.17], [x + 0.4, 3.27, deep / 2 + 0.17], 0.03, 0.03, 5, iron);
  }

  // Wheels: a rim of iron over oak, eight spokes, a hub; broad treads bite the snow. Two on each side, the first in front.
  const r = 1.45;
  const wheel = (x: number, z: number) => {
    const half = 0.23;
    const rim = new THREE.LatheGeometry([[r - 0.24, -half], [r, -half], [r, half], [r - 0.24, half], [r - 0.24, -half]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    parts.within([x, r, z], [0, 0, Math.PI / 2], () => {
      parts.put(rim, IRON, [0, 0, 0], iron);
      parts.put(new THREE.CylinderGeometry(0.3, 0.3, 0.62, 10), DARK, [0, 0, 0], iron);
      parts.put(new THREE.CylinderGeometry(0.15, 0.15, 0.74, 8), GOLD, [0, 0, 0], { ...iron, line: 0 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        parts.box(OAKS[i % 4]!, [r - 0.2, 0.16, 0.17], [Math.cos(a) * (r / 2), -0.08, Math.sin(a) * (r / 2)], { ...wood, turn: [0, -a, 0] });
      }
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        parts.box('#5c616d', [0.08, half * 2 + 0.06, 0.16], [Math.cos(a) * (r + 0.01), -half - 0.03, Math.sin(a) * (r + 0.01)], { ...iron, line: 0, turn: [0, -a, 0] });
      }
    });
  };
  for (const s of [-1, 1]) {
    wheel(s * (wide / 2 + 0.27), deep / 2 - r * 0.55);
    if (deep > 3.4) wheel(s * (wide / 2 + 0.27), -deep / 2 + r * 0.9);
  }
  // The beams where the harness is made fast.
  for (const s of [-1, 1]) {
    parts.box('#5b3e26', [0.2, 0.2, 1.15], [s * wide * 0.33, 0.42, deep / 2 + 0.5], wood);
    parts.ring(IRON, 0.13, 0.035, [s * wide * 0.33, 0.52, deep / 2 + 1.15], { ...iron, turn: [0, Math.PI / 2, 0] }, 9, 4);
  }

  // The cage on top: eight ribs of gold that meet in a point.
  const top = 6.13;
  const [round, tall] = [0.92, 1.75];
  parts.put(new THREE.CylinderGeometry(round + 0.12, round + 0.26, 0.2, 12), GOLD, [0, top + 0.1, 0], { line: 0.016, grain: 'iron' });
  for (const y of [0.62, 1.18]) parts.ring(GOLD, round * (y < 1 ? 1.06 : 0.86), 0.035, [0, top + 0.1 + y, 0], { turn: [Math.PI / 2, 0, 0], line: 0.012 }, 16, 4);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const at = (by: number, y: number): V => [Math.cos(a) * round * by, top + 0.15 + y, Math.sin(a) * round * by];
    const row = [at(0.94, 0), at(1.08, 0.5), at(0.92, 1.05), at(0.42, 1.5), at(0.06, tall)];
    for (let j = 1; j < row.length; j++) parts.bar(GOLD, row[j - 1]!, row[j]!, 0.045, 0.045, 5, { line: 0.012, foot: 0 });
  }
  parts.put(new THREE.ConeGeometry(0.1, 0.6, 6), GOLD, [0, top + tall + 0.42, 0], { line: 0.014 });
  const skin = k.keep(paintedSkin());
  k.mesh(parts.geometry(), skin.material);

  // The fire has no smoke and does not dance: a tall still drop.
  white.put(new THREE.LatheGeometry([[0, 0], [0.34, 0.12], [0.46, 0.42], [0.34, 0.8], [0.13, 1.2], [0, 1.5]].map(([a, b]) => new THREE.Vector2(a, b)), 10), '#ffffff', [0, top + 0.24, 0], { line: 0, foot: 0 });
  const light = k.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }));
  k.mesh(white.geometry(), light);
  const halo = glow('#f2f7ff');
  halo.position.set(0, top + 0.95, 0);
  k.object.add(halo);
  const lamp = realLight('#f4f8ff', 16);
  if (lamp) {
    lamp.light.position.set(0, 5.6, deep / 2 + 2.4);
    k.object.add(lamp.light);
  }
  let lit = true;
  const burn = (by: number) => {
    light.color.set(lit ? '#ffffff' : '#23242b');
    halo.visible = lit;
    halo.scale.setScalar(5.4 * by);
    if (lamp) lamp.light.intensity = lit ? 16 * by : 0;
  };
  burn(1);
  return {
    object: k.object,
    state(is) { lit = is !== 'dark'; burn(1); },
    frame(second, moving) { if (lit && moving) burn(1 + Math.sin(second * 0.8) * 0.04); },
    dispose() { dropGlow(halo); lamp?.dispose(); k.dispose(); },
  };
};

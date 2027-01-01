/**
 * A niche of pale stone with its heavy door open, and a stand with a cushion in it, 3 wide and 2 deep; its front looks south. `text`: what lies there:
 * `book`, `stone`, `mask`, `ring`, `staff`, `rod`, `robe`, `armour` or `sword`; `color`: of it. State: `taken` (the stand is empty, only its print is
 * in the cushion, and the light over it is out).
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type How } from './parts.js';
import { dropGlow, glow } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';
import { UNDER } from '../stillVeil.js';

const [STONE, SHADE, IRON, DARK, GOLD] = ['#f3f6f9', '#cdd7e0', '#8a94a1', '#444c5a', '#d8b25a'];
const plain: How = { line: 0, foot: 0.1 };
/** Where the cushion ends and the thing begins. */
const ON = 1.12;

/** What can lie there, round the middle of the cushion. */
const THINGS: Record<string, (t: Parts, color: string) => void> = {
  book(t, c) { t.within([0, 0.05, 0.02], [0.5, 0.12, 0], () => { t.box(c, [0.52, 0.1, 0.38], [0, 0, 0]); t.box('#f0e6cc', [0.48, 0.075, 0.02], [0, 0.012, 0.19], plain); t.box(GOLD, [0.16, 0.01, 0.16], [0, 0.1, 0], plain); }); },
  stone(t, c) { t.put(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.35, 0.8), c, [0, 0.27, 0], { turn: [0.1, 0.4, 0.12] }); },
  mask(t, c) {
    t.within([0, 0.3, 0], [-0.25, 0, 0], () => {
      t.slab(c, [[-0.17, 0.24], [0.17, 0.24], [0.2, 0.02], [0.1, -0.22], [-0.1, -0.22], [-0.2, 0.02]], 0.07, [0, 0, 0]);
      for (const s of [-1, 1]) t.box('#171218', [0.095, 0.045, 0.02], [s * 0.085, 0.04, 0.034], { ...plain, turn: [0, 0, s * 0.2] });
      t.slab(c, [[-0.03, 0.05], [0.03, 0.05], [0.045, -0.08], [-0.045, -0.08]], 0.06, [0, 0, 0.05], plain);
      t.box('#171218', [0.1, 0.02, 0.02], [0, -0.15, 0.034], plain);
    });
  },
  ring(t, c) { t.ring(c, 0.13, 0.035, [0, 0.19, 0], {}, 9, 4); t.ball('#dff2ff', 0.065, [0, 0.36, 0], 0); },
  staff(t, c) { t.within([0, 0.1, 0], [0, 0, 0.42], () => { t.bar(c, [0, -0.1, 0], [0, 1.15, 0], 0.028, 0.036, 5); t.ring(GOLD, 0.1, 0.022, [0, 1.24, 0], plain, 7, 3); t.ball('#dff2ff', 0.07, [0, 1.24, 0], 0); }); },
  rod(t, c) { t.within([0, 0.09, 0.02], [0, 0.35, 1.5], () => { t.bar(c, [0, -0.36, 0], [0, 0.36, 0], 0.045, 0.045, 6); for (const y of [-0.36, 0, 0.36]) t.bar(GOLD, [0, y - 0.03, 0], [0, y + 0.03, 0], 0.07, 0.07, 6, plain); }); },
  robe(t, c) {
    // It hangs on a stand of its own.
    t.bar(IRON, [0, 0, 0], [0, 0.95, 0], 0.025, 0.025, 4, plain);
    t.slab(c, [[-0.34, 0], [0.34, 0], [0.17, 0.72], [0.4, 0.42], [0.46, 0.52], [0.15, 0.95], [-0.15, 0.95], [-0.46, 0.52], [-0.4, 0.42], [-0.17, 0.72]], 0.16, [0, 0.03, 0]);
    t.box(GOLD, [0.05, 0.86, 0.02], [0, 0.04, 0.085], plain);
  },
  armour(t, c) {
    t.slab(c, [[-0.2, 0], [0.2, 0], [0.17, 0.2], [0.27, 0.46], [0.15, 0.6], [-0.15, 0.6], [-0.27, 0.46], [-0.17, 0.2]], 0.24, [0, 0.06, 0]);
    for (const s of [-1, 1]) t.ball(c, 0.125, [s * 0.3, 0.58, 0], 0);
    t.box(GOLD, [0.03, 0.5, 0.02], [0, 0.12, 0.125], plain);
  },
  // It stands on its point.
  sword(t, c) { t.within([0, -0.06, 0], [-0.08, 0.35, 0.1], () => { t.slab(c, [[0, 0], [0.055, 0.12], [0.055, 0.78], [-0.055, 0.78], [-0.055, 0.12]], 0.03, [0, 0, 0]); t.box(GOLD, [0.34, 0.055, 0.06], [0, 0.78, 0]); t.bar(DARK, [0, 0.83, 0], [0, 1.05, 0], 0.03, 0.03, 5, plain); t.ball(GOLD, 0.05, [0, 1.08, 0], 0, plain); }); },
};
const COLOR: Record<string, string> = { book: '#6a3550', stone: '#a9d8ff', mask: '#e8dcc0', ring: '#e6c25a', staff: '#6a5a78', rod: '#4a5570', robe: '#4a4a8a', armour: '#a8b6c4', sword: '#dfeaf2' };

export const openVault: Builder = (p) => {
  const k = kit();
  const [wide, deep] = [p.w > 1 ? p.w : 3, p.h > 1 ? p.h : 2];
  const [half, back] = [wide / 2 - 0.12, -deep / 2 + 0.08];
  const parts = new Parts();
  const stone: How = { grain: 'stone', line: 0.016 };
  // The niche: a wall with a round top, two pillars before it, a step.
  parts.slab(SHADE, [[-half, 0], [half, 0], [half, 1.9], [half * 0.62, 2.55], [0, 2.8], [-half * 0.62, 2.55], [-half, 1.9]], 0.16, [0, 0, back + 0.08], { grain: 'stone' });
  parts.box(STONE, [wide - 0.1, 0.1, deep * 0.78], [0, 0, back + deep * 0.39], stone);
  for (const s of [-1, 1]) {
    parts.box(STONE, [0.3, 1.95, deep * 0.44], [s * (half - 0.13), 0.1, back + deep * 0.24], stone);
    parts.box(SHADE, [0.4, 0.13, deep * 0.5], [s * (half - 0.13), 2, back + deep * 0.25], { ...stone, line: 0 });
  }
  // The arch over it, of five stones.
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) / 5) * Math.PI;
    parts.box(i % 2 ? SHADE : STONE, [0.72 * (wide / 3), 0.28, deep * 0.42], [Math.cos(a) * (half - 0.18), 1.98 + Math.sin(a) * 0.72, back + deep * 0.23], { ...stone, line: i === 2 ? 0.016 : 0.012, turn: [0, 0, a - Math.PI / 2] });
  }
  // The door stands open to the side: iron, as thick as a hand is long, with its bolts and its wheel.
  parts.within([half - 0.02, 0.1, back + deep * 0.46], [0, -1.18, 0], () => {
    parts.box(IRON, [deep * 0.5, 1.92, 0.17], [deep * 0.25, 0, 0], { grain: 'iron', line: 0.018 });
    parts.box(DARK, [deep * 0.4, 1.6, 0.03], [deep * 0.25, 0.16, -0.09], plain);
    parts.ring(GOLD, 0.2, 0.028, [deep * 0.25, 0.98, -0.16], plain, 8, 3);
    for (const a of [0.5, 1.55]) parts.box(GOLD, [0.38, 0.03, 0.03], [deep * 0.25, 0.965, -0.15], { ...plain, turn: [0, 0, a] });
    for (const y of [0.35, 0.95, 1.5]) parts.box(SHADE, [0.12, 0.09, 0.09], [deep * 0.5 + 0.04, y, 0], plain);
  });
  // The stand.
  const z = back + deep * 0.42;
  parts.box(STONE, [0.86, 0.14, 0.66], [0, 0.1, z], stone).box(SHADE, [0.6, 0.62, 0.44], [0, 0.24, z], stone).box(STONE, [0.84, 0.1, 0.62], [0, 0.86, z], stone);
  parts.box('#5c3a58', [0.72, 0.13, 0.5], [0, 0.98, z], { line: 0.012 });
  // Its print in the cushion: seen when it is gone.
  parts.put(new THREE.CircleGeometry(0.17, 8).rotateX(-Math.PI / 2), '#2c1a30', [0, ON - 0.004, z], plain);
  k.mesh(parts.geometry(), k.keep(paintedSkin()).material);

  const kind = THINGS[p.text ?? ''] ? p.text! : 'stone';
  const color = tintOf(p.color, COLOR[kind]!);
  const own = new Parts();
  THINGS[kind]!(own, color);
  const thing = k.mesh(own.geometry(), k.keep(paintedSkin({ emissive: color, emissiveIntensity: 0.22 })).material, 0, ON, z);
  const shine = glow('#e8f4ff');
  shine.scale.setScalar(1.7);
  shine.position.set(0, ON + 0.3, z - 0.1);
  shine.material.opacity = 0.4;
  shine.renderOrder = UNDER;
  k.object.add(shine);
  return {
    object: k.object,
    state(is) { thing.visible = shine.visible = is !== 'taken'; },
    frame(second, moving) { shine.material.opacity = moving ? 0.36 + Math.sin(second * 1.1) * 0.08 : 0.4; },
    dispose() { dropGlow(shine); k.dispose(); },
  };
};

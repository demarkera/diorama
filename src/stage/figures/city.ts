/** The machines and the changed of a city of tomorrow. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { blend, DARK, shade, type Weapon } from '../people.js';
import { buildBeast, type BeastShape } from './beast.js';
import { AMBER, BLACK, CHROME, CYAN, GREEN, RED, VIOLET } from './extras.js';
import { BOTH, buildHead } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { buildMonster, type Body, type Monster } from './monster.js';
import type { Stuff } from './photo.js';
import { at, type Stance } from './person.js';
import { roars, shut } from './wild.js';

type Held = Pick<Look, 'blade' | 'grip'>;
export type Build = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, colors?: Held) => void;

/** All of a build of one material; a part that says its own keeps it. */
export const made = (stuff: Stuff, build: Build): Build => (kit, ...how) => kit.as(stuff, () => build(kit, ...how));
/** What gives light: it keeps its color, and no shadow dulls it. */
export const lit = (kit: Kit, build: () => void) => kit.kept(() => kit.as('glow', build));

const GUN: Rgb = [92, 102, 114];
export const round = (n: number, each: (cos: number, sin: number, k: number) => void, from = 0) => { for (let k = 0; k < n; k++) { const t = from + (k / n) * Math.PI * 2; each(Math.cos(t), Math.sin(t), k); } };
export const hoop = (kit: Kit, c: Rgb, middle: V, r: number, thick: number, way: 'x' | 'y' = 'y', n = 14) => kit.next().rod(c, Array.from({ length: n + 1 }, (_, k): V => { const t = (k / n) * Math.PI * 2; return add(middle, way === 'y' ? [Math.cos(t) * r, 0, Math.sin(t) * r] : [0, Math.cos(t) * r, Math.sin(t) * r]); }), thick);
/** The whole of it so high, leaning so much; on its back when it is broken, and then so far ahead that its middle is on its square (`falls`). */
export const placed = (kit: Kit, stance: Stance, { up = 0, low = 0, lean = 1, over = 1.35, falls = 0 }: { up?: number; low?: number; lean?: number; over?: number; falls?: number }, build: () => void) => {
  const down = stance === 'down';
  const y = down ? low : up + (up ? at({ step1: 4, step2: -3, windup: 7, strike: -5, hurt: -4, dodge: 9, kneel: -up * 0.12 }, stance) : 0);
  const tilt = down ? over : -lean * at({ step1: 0.08, step2: 0.08, windup: -0.18, strike: 0.26, cast: -0.1, hurt: -0.24, dodge: -0.24, kneel: 0.16 }, stance);
  kit.within(new THREE.Matrix4().makeTranslation(at({ windup: -6, strike: 9, hurt: -6, dodge: -8, down: falls }, stance), y, 0).multiply(new THREE.Matrix4().makeRotationZ(tilt)), build);
};
/** A wheel on its axle: its rubber stays black, whatever the machine is painted with. */
const tyre = (kit: Kit, p: V, r: number, wide: number, hub: Rgb) => { kit.kept(() => kit.next().as('cloth', () => kit.limb([38, 38, 44], add(p, [0, 0, -wide / 2]), add(p, [0, 0, wide / 2]), r, r))); kit.next().limb(hub, add(p, [0, 0, -wide / 2 - 0.8]), add(p, [0, 0, wide / 2 + 0.8]), r * 0.5, r * 0.5); };

// ---------- on four legs ----------

/** A rat of a can, a plug at the end of its tail. */
const canRat: Build = (kit, stance, accent) => {
  const rust: Rgb = [150, 92, 58];
  const shape: BeastShape = {
    fur: rust, long: 34, back: 42, rump: 17, chest: 15, legs: 3.2, paw: null, neck: [25, 0], thick: 9, hangs: 13,
    head(k, f, { shut: closed, open }) {
      k.limb(f, [-6, 1, 0], [14, -3, 0], 11, 5.4);
      k.ball([125, 133, 140], [15, -3, 0], [3, 4.4, 4.6]);
      if (open) k.next().box([34, 30, 34], [8, -8, 0], [10, 3, 7]);
      for (const s of BOTH) { k.next().limb([125, 133, 140], [-6, 6, s * 6], [-8, 14, s * 12], 2, 2); k.next().ball(accent, [-6, 17, s * 15], [3.4, 11, 11]); k.next().ball(shade(accent, 0.5), [-3.6, 17, s * 15], [2, 5, 5]); }
      if (!closed) lit(k, () => { k.next().ball(RED, [9.4, 3.4, 6], 3.2); k.ball(RED, [9.4, 3.4, -6], 1.6); });
    },
    tail(k, _f, p, sway) {
      const points = bend(8, p, add(p, [-16, 17, sway]), add(p, [-22, 0, 10 + sway]), add(p, [-34, 12, 4 + sway]));
      k.as('cloth', () => k.next().pipe([52, 54, 62], points, 2.4, 2));
      const end = points.at(-1)!;
      k.next().box([125, 133, 140], add(end, [-4, 0, 0]), [8, 7, 9]);
      for (const s of BOTH) k.next().limb([216, 178, 90], add(end, [-8, 0, s * 2.4]), add(end, [-14, 0, s * 2.4]), 1.1, 1.1);
    },
    coat(k, _f, top, thick) {
      for (const q of [0.08, 0.5, 0.92]) { const [x, y] = [top(q)[0], top(q)[1] - thick(q)]; k.next().rod([125, 133, 140], Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [x, y + Math.cos(t) * thick(q) * 1.03, Math.sin(t) * thick(q) * 0.84]; }), 1.7); }
    },
  };
  buildBeast(kit, shape, stance);
};
/** A hound of pistons, with a bar for eyes. */
const finHound: Build = (kit, stance, accent) => {
  const shape: BeastShape = {
    fur: GUN, long: 47, back: 66, rump: 12, chest: 17, legs: 3.3, paw: [206, 214, 222], neck: [23, 13], thick: 8.6,
    head(k, f, { shut: closed, open }) {
      k.limb(f, [-8, 2, 0], [22, -3, 0], 11, 4.4, 0.86);
      k.next().limb(BLACK, [-4, -6, 0], [19, open ? -13 : -8, 0], 5.6, 3);
      if (open) for (const s of BOTH) for (const x of [10, 15]) k.kept(() => k.spike([240, 240, 244], [x, -5, s * 3.4], [x, -10, s * 3], 1.2));
      if (!closed) lit(k, () => k.next().ball(CYAN, [4.4, 4, 0], [6.4, 2, 9.6]));
      for (const s of BOTH) k.next().spike(BLACK, [-4, 6, s * 6], [-16, 21, s * 9], 4.4, 0.5);
      k.as('paint', () => k.next().limb(accent, [-14, -5, 0], [-9, -1, 0], 11.4, 11.4));
    },
    tail(k, _f, p, sway) { k.next().pipe(BLACK, bend(5, p, add(p, [-10, 6, sway]), add(p, [-20, 4, sway]), add(p, [-27, 18, sway])), 2.4, 1); },
    coat(k, _f, top) { k.next(); for (let n = 0; n < 6; n++) { const p = top(0.04 + n * 0.19); k.spike(BLACK, add(p, [0, -3, 0]), add(p, [-9, 12 + Math.sin(n * 0.62) * 7, 0]), 5, 0.34); } },
  };
  buildBeast(kit, shape, stance);
};
/** Low before, with a ram, and two pipes that smoke. */
const ram: Build = (kit, stance, accent) => {
  const red: Rgb = [186, 60, 46];
  const shape: BeastShape = {
    fur: red, long: 44, back: 66, rump: 19, chest: 25, legs: 7, paw: 'hooves', neck: [26, -14], thick: 15, hangs: 23,
    head(k, _f, { shut: closed }) {
      k.next().box(red, [0, 6, 0], [24, 22, 36]);
      k.next().plate(BLACK, [[-26, -17], [26, -17], [26, 6], [16, 13], [-16, 13], [-26, 6]], [16, 0, 0], [-0.32, 0.95, 0], [0, 0, 1], 8);
      k.next().box(accent, [22, 1, 0], [3, 6, 50], [0, 0, 0.32]);
      if (!closed) lit(k, () => { for (const s of BOTH) k.next().ball([255, 250, 226], [12, 14.6, s * 11], [3.4, 3.8, 5]); });
    },
    coat(k, _f, top, thick) {
      const p = top(0.62);
      k.next().box(BLACK, add(p, [0, 0, 0]), [30, 7, thick(0.6) * 1.2]);
      for (const s of BOTH) { const b = top(0.16); k.as('metal', () => k.next().limb([150, 156, 164], add(b, [0, -6, s * 9]), add(b, [-9, 25, s * 11]), 4, 4.6)); k.next().limb(BLACK, add(b, [-9, 25, s * 11]), add(b, [-9.6, 27, s * 11]), 3.4, 3.4); }
    },
  };
  // With its ram on the ground it would drink the street.
  buildBeast(kit, shape, stance === 'use' ? 'cast' : stance);
};
/** A dragon of plates and frames, hot inside. */
const forge: Build = (kit, stance, accent) => {
  const hot: Rgb = [240, 116, 36];
  const shell: Rgb = [58, 60, 70];
  const down = stance === 'down';
  const y = down ? 15 : at({ idle: 36, step1: 37, step2: 35, windup: 40, strike: 33, cast: 37, hurt: 31, dodge: 30, kneel: 22, use: 32 }, stance);
  const x = -11 + at({ windup: -3, strike: 4, hurt: -4, dodge: -5 }, stance);
  const step = at({ step1: 7, step2: -7 }, stance);
  const [hx, hy] = at<[number, number]>({ idle: [42, 78], step1: [44, 76], step2: [41, 79], windup: [26, 85], strike: [54, 52], cast: [46, 76], hurt: [28, 64], down: [54, 9], dodge: [22, 62], kneel: [46, 48], use: [50, 26] }, stance, [42, 78]);
  const chain = (points: V[], r1: number, r2: number) => points.forEach((p, i) => { const r = r1 + ((r2 - r1) * i) / (points.length - 1); kit.next().ball(i % 2 ? shade(shell, 1.25) : shell, p, r); if (i) lit(kit, () => kit.next().limb(hot, between(points[i - 1]!, p, 0.4), between(points[i - 1]!, p, 0.6), r * 0.86, r * 0.86)); });
  chain(bend(8, [x - 14, y - 2, 0], [x - 34, y - 18, step], down ? [x - 33, 5, 13] : [x - 46, 6, 8 + step], down ? [x - 30, 5, 25] : [x - 62, 22, 4 + step * 1.6]), 9.6, 3);
  // Wings: a frame, and panels with room between them.
  const beat = down ? -0.1 : at({ idle: 0.5, step1: 0.8, step2: 0.1, windup: 1, strike: 0.6, cast: 0.9, hurt: -0.3, dodge: 0.8, kneel: -0.2, use: 0.4 }, stance);
  for (const s of BOTH) {
    const root: V = [x + 8, y + 13, s * 9];
    const wrist: V = [x - 1, y + 20 + beat * 30, s * 38];
    const tip: V = [x - 28, y + 14 + beat * 34, s * (down ? 70 : 74)];
    kit.next().bone(shell, root, wrist, 3.8, 3);
    kit.next().bone(shell, wrist, tip, 3, 1.6);
    for (let n = 0; n < 4; n++) {
      const [a, b] = [n < 2 ? between(root, wrist, 0.2 + n * 0.42) : between(wrist, tip, 0.12 + (n - 2) * 0.46), n < 2 ? between(root, wrist, 0.52 + n * 0.42) : between(wrist, tip, 0.48 + (n - 2) * 0.46)];
      const drop: V = [-16 + n * 1.6, -24 + n * 2.6 - beat * 3, s * 2];
      kit.as('paint', () => kit.next().sheet(accent, [[a, b], [add(a, drop), add(b, add(drop, [0, 3, 0]))]]));
      lit(kit, () => kit.next().rod(hot, [b, add(b, drop, 0.9)], 1.1));
    }
  }
  for (const s of BOTH) for (const [px, hind] of [[x - 11, true], [x + 21, false]] as const) {
    const from: V = [px, y - 2, s * 13];
    let foot: V = [px + (hind ? -1 : 2) + (hind === s > 0 ? -step : step), 3.4, s * 17];
    if (down) foot = [px + 14, 4, s * 30];
    else if (!hind && stance === 'windup') foot = [px + 17, y + 4, s * 15];
    else if (!hind && s > 0 && stance === 'strike') foot = [px + 27, y - 6, s * 9];
    const half = Math.max(16, Math.hypot(from[0] - foot[0], from[1] - foot[1], from[2] - foot[2]) * 0.55);
    const [knee, tipOf] = joint(from, foot, half, half, [hind ? 1 : -1, down ? 1 : 0.1, s * 0.3]);
    kit.next().bone(shell, from, knee, hind ? 8.4 : 6.4, 4.4);
    kit.next().ball(CHROME, knee, 4.8);
    kit.next().bone(shade(shell, 1.2), knee, tipOf, 4, 3.6);
    kit.next().box(shell, add(tipOf, [3, -1, 0]), [13, 4.4, 10]);
  }
  kit.next().ball(shell, [x - 9, y, 0], [17, 15.6, 14.4]);
  kit.next().ball(shade(shell, 1.18), [x + 12, y + 2, 0], [23, 17.4, 16]);
  lit(kit, () => { for (const s of BOTH) for (const n of [0, 1, 2]) kit.next().box(hot, [x + 6 + n * 9, y - 1, s * (15.4 - n * 0.3)], [3.4, 13 - n * 1.4, 2.4], [s * 0.16, 0, 0.2]); });
  lit(kit, () => kit.next().ball(hot, [x + 32, y + 1, 0], [4.4, 7, 7]));
  chain(bend(7, [x + 26, y + 6, 0], [x + 48, y + 4, 0], [hx - 28, hy - 12, 0], [hx - 5, hy - 1, 0]), 10, 6.8);
  const open = roars(stance);
  kit.within(new THREE.Matrix4().makeTranslation(hx, hy, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.2, strike: -0.15, cast: -0.05, hurt: -0.25, use: -0.5 }, stance))), () => {
    kit.next().box(shell, [2, 1, 0], [20, 17, 18]);
    kit.next().limb(shell, [8, 1, 0], [28, -2, 0], 8.4, 5.6, 0.8);
    kit.next().limb(shade(shell, 1.3), [2, -7, 0], [24, open ? -16 : -8.4, 0], 6, 4);
    if (open) lit(kit, () => { kit.next().ball(hot, [14, -6.4, 0], [10, 3.8, 5]); if (stance === 'cast') for (const [fx, r] of [[33, 6], [41, 8.4]] as const) { kit.next().ball(hot, [fx, -9, 0], r); kit.next().ball([255, 226, 110], [fx + 2, -8, 2], r * 0.6); } });
    for (const s of BOTH) {
      kit.as('metal', () => kit.next().pipe([150, 156, 164], [[-6, 7, s * 6], [-17, 13, s * 9], [-26, 13, s * 9.6]], 3.6, 3.6));
      kit.next().limb(BLACK, [-26, 13, s * 9.6], [-28, 13, s * 9.6], 2.6, 2.6);
      if (!shut(stance)) lit(kit, () => kit.next().ball(AMBER, [9.6, 5.4, s * 7.6], [4, 2.2, 2.4]));
    }
  });
};

// ---------- on wheels, on tracks, on six legs ----------

const forks: Build = (kit, stance, accent) => {
  const paint: Rgb = [232, 146, 38];
  const lift = at({ idle: 7, step1: 9, step2: 7, windup: 46, strike: 20, cast: 58, hurt: 4, dodge: 14, kneel: 7, use: 30, down: 6 }, stance, 7);
  placed(kit, stance, { low: 26, lean: 0.25, over: 1.4 }, () => {
    for (const [px, r] of [[-20, 12], [14, 14]] as const) for (const s of BOTH) tyre(kit, [px, r, s * 23], r, 9, shade(paint, 0.8));
    kit.next().box(paint, [-6, 25, 0], [50, 22, 36]);
    kit.next().box(paint, [-22, 42, 0], [18, 16, 34]);
    for (const s of BOTH) kit.next().box(accent, [-6, 26, s * 18.4], [34, 9, 1.6]);
    kit.next().box(shade(BLACK, 1.2), [-32, 27, 0], [6, 20, 38]);
    // Where a driver would sit there is an eye.
    kit.next().limb(BLACK, [-18, 50, 0], [-18, 58, 0], 4, 4);
    kit.next().box([66, 70, 80], [-14, 64, 0], [15, 11, 20]);
    if (!shut(stance)) lit(kit, () => kit.next().box([240, 244, 255], [-5.8, 64, 0], [1.4, 4.4, 14]));
    lit(kit, () => kit.next().ball(AMBER, [-17, 72.6, 0], [3.8, 4.4, 3.8]));
    // The mast, and the forks on it.
    kit.as('metal', () => { for (const s of BOTH) { kit.next().box(BLACK, [23, 47, s * 12], [5, 92, 5]); kit.next().box([170, 176, 184], [27, 6 + lift, s * 10], [4, 22, 5]); kit.next().box([170, 176, 184], [42, lift - 3, s * 10], [32, 3.4, 7]); }
    for (const y of [20, 91]) kit.next().box(BLACK, [23, y, 0], [5, 4, 26]); });
    kit.next().box(shade(paint, 0.85), [27, 13 + lift, 0], [4, 4, 28]);
  });
};
const crawlerArm: Build = (kit, stance, accent) => {
  const teal: Rgb = [52, 148, 134];
  const grey: Rgb = [128, 136, 144];
  placed(kit, stance, { low: 22, lean: 0.35, over: 1.2 }, () => {
    for (const s of BOTH) {
      kit.kept(() => kit.as('cloth', () => { kit.next().limb([42, 44, 50], [-24, 10, s * 19], [24, 10, s * 19], 10, 10, 1); for (const px of [-24, 24]) kit.ball([42, 44, 50], [px, 10, s * 19], [10, 10, 8]); }));
      for (const px of [-22, -7, 8, 23]) kit.next().limb(grey, [px, 9, s * 24], [px, 9, s * 28.4], 4.4, 4.4);
      kit.next().box(accent, [0, 20.4, s * 19], [46, 3.4, 15]);
    }
    kit.next().box(teal, [-2, 23, 0], [40, 14, 26]);
    kit.next().limb(grey, [-4, 30, 0], [-4, 38, 0], 13, 11);
    const [reach, high] = at<[number, number]>({ idle: [34, 58], step1: [30, 62], step2: [32, 60], windup: [4, 92], strike: [66, 38], cast: [36, 88], hurt: [16, 52], dodge: [6, 66], kneel: [36, 34], use: [46, 40], down: [34, 58] }, stance, [34, 58]);
    const cable = bend(12, [-4, 38, 0], [-38, 74, 0], [reach - 26, high + 44, 0], [reach, high, 0]);
    cable.forEach((p, i) => { if (i) kit.next().limb(i % 2 ? teal : grey, cable[i - 1]!, p, 5.4 - i * 0.1, 5.4 - i * 0.1); });
    const way = Math.atan2(high - cable.at(-2)![1], reach - cable.at(-2)![0]);
    kit.within(new THREE.Matrix4().makeTranslation(reach, high, 0).multiply(new THREE.Matrix4().makeRotationZ(way)), () => {
      kit.next().ball(grey, [2, 0, 0], [8, 9, 9]);
      lit(kit, () => kit.next().ball([240, 250, 255], [9, 0, 0], [2.4, 4, 4]));
      const wide = roars(stance) ? 14 : 9;
      for (const [a, b] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]] as const) { kit.next().bone(teal, [5, a * 6, b * 6], [16, a * wide, b * wide], 3, 2.6); kit.next().as('metal', () => kit.spike(CHROME, [15, a * wide, b * wide], [29, a * 3, b * 3], 3)); }
    });
  });
};
const domeWalker: Build = (kit, stance, accent) => {
  const olive: Rgb = [122, 132, 74];
  const steel: Rgb = [176, 184, 192];
  const down = stance === 'down';
  const y = at({ idle: 35, step1: 36, step2: 34, windup: 44, strike: 33, cast: 42, hurt: 27, down: 17, dodge: 30, kneel: 21, use: 32 }, stance, 35);
  const x = at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance);
  for (const s of BOTH) for (const [n, a] of [0.75, 0, -0.8].entries()) {
    const way = [Math.sin(a * 1.3), Math.cos(a * 1.3)] as const;
    const from: V = [x + way[0] * 14, y, s * way[1] * 14];
    const step = at({ step1: 7, step2: -7 }, stance) * (n % 2 ? 1 : -1) * s;
    let foot: V = down ? [x + way[0] * 22, y + 26, s * way[1] * 24] : [x + way[0] * 48 + step, 1.6, s * (4 + way[1] * 46)];
    if (n === 0 && !down && stance === 'windup') foot = [x + 44, y + 30, s * 18];
    if (n === 0 && stance === 'strike') foot = [x + 52, y - 6, s * 9];
    const [knee, end] = joint(from, foot, down ? 20 : 37, down ? 20 : 47, down ? [way[0], 0, s * way[1]] : [0, 1, 0]);
    kit.next().bone(olive, from, knee, 3.4, 3);
    kit.as('metal', () => kit.next().ball(steel, knee, 4.2));
    kit.as('metal', () => kit.next().limb(steel, knee, end, 2.8, 0.8));
  }
  const top = down ? -1 : 1;
  kit.next().ball(shade(BLACK, 1.2), [x, y - 4 * top, 0], [18, 8, 18]);
  kit.next().ball(olive, [x, y + 3 * top, 0], [22, 17, 22]);
  hoop(kit, accent, [x, y + 2 * top, 0], 21.6, 2.8);
  kit.next().limb(steel, [x - 3, y + 17 * top, 0], [x + 9, y + 29 * top, 0], 6.4, 6.4);
  kit.next().limb(DARK, [x + 9, y + 29 * top, 0], [x + 10, y + 30 * top, 0], 4.6, 4.6);
  if (!shut(stance)) lit(kit, () => { for (const [ez, r] of [[-7.4, 2.6], [0, 3.6], [7.4, 2.6]] as const) kit.next().ball(GREEN, [x + 20.4 - Math.abs(ez) * 0.16, y + 8, ez], [2, r, r]); });
  for (const s of BOTH) kit.as('metal', () => kit.next().spike(steel, [x + 18, y - 4 * top, s * 5], [x + (roars(stance) ? 36 : 29), y - 9 * top, s * 3.4], 1.7));
};

// ---------- in the air ----------

const fourRotors: Build = (kit, stance, accent) => {
  const shell: Rgb = [78, 86, 98];
  const yellow: Rgb = [232, 184, 58];
  const spin = at({ step1: 0.5, step2: 1.1, windup: 0.8, strike: 0.3 }, stance);
  placed(kit, stance, { up: 52, low: 12, over: 0.3 }, () => {
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      const hub: V = [a * 31, 7, b * 34];
      kit.next().limb(shell, [a * 6, 2, b * 6], hub, 4, 3);
      kit.next().limb(yellow, add(hub, [0, -5, 0]), add(hub, [0, 6, 0]), 4.4, 4.4);
      hoop(kit, accent, add(hub, [0, 5, 0]), 21, 2.2, 'y', 16);
      kit.within(new THREE.Matrix4().makeTranslation(hub[0], hub[1] + 7, hub[2]).multiply(new THREE.Matrix4().makeRotationY(spin * a * b)), () => { kit.next().box([202, 210, 220], [0, 0, 0], [37, 1.4, 5]); kit.box([202, 210, 220], [0, 0, 0], [5, 1.4, 37]); });
    }
    kit.next().ball(shell, [0, 3, 0], [18, 11, 15]);
    kit.next().box(yellow, [-3, 13, 0], [16, 3, 10]);
    kit.next().ball(BLACK, [15, 1, 0], [7, 8, 8]);
    if (!shut(stance)) lit(kit, () => kit.next().ball(RED, [20.4, 1, 0], [2.6, 4.4, 4.4]));
    const [nx, ny] = stance === 'strike' ? [46, -14] : [10, -36];
    kit.next().limb(yellow, [4, -6, 0], between([4, -6, 0], [nx, ny, 0], 0.45), 4, 3);
    kit.as('metal', () => kit.next().spike(CHROME, between([4, -6, 0], [nx, ny, 0], 0.4), [nx, ny, 0], 2.8));
  });
};
/** A drop that hangs in the air, with a horn for a face and two blades. */
const hornDrop: Build = (kit, stance, accent) => {
  const pink: Rgb = [232, 88, 168];
  const white: Rgb = [244, 240, 246];
  placed(kit, stance, { up: 50, low: 20 }, () => {
    kit.next().ball(white, [0, 4, 0], [16, 19, 16]);
    kit.next().spike(pink, [0, 0, 0], [-4, -46, 0], 15.4);
    kit.next().limb(pink, [0, -7, 0], [0, 0, 0], 16.6, 17);
    // The heart on its screen.
    kit.next().ball([44, 34, 52], [9, -4, 0], [9.4, 11, 12.4]);
    if (!shut(stance)) lit(kit, () => { for (const s of BOTH) kit.next().ball([255, 122, 196], [17, -1.4, s * 3.4], [2.6, 4.2, 4.6]); kit.next().spike([255, 122, 196], [17.4, -2.6, 0], [16.4, -12, 0], 5.6, 0.5); });
    kit.next().limb(shade(pink, 0.8), [4, 16, 0], [12, 21, 0], 5, 6);
    kit.next().limb(pink, [12, 21, 0], [26, 29, 0], 6, 15);
    kit.next().limb([70, 30, 60], [25.6, 28.8, 0], [26.6, 29.4, 0], 12.6, 12.6);
    for (const s of BOTH) {
      const [ax, ay, az] = at<V>({ windup: [2, 30, 34], strike: [40, 4, 14], cast: [16, 30, 34], hurt: [-6, 14, 32], dodge: [10, 22, 26] }, stance, [16, -14, 31]);
      const [from, tip]: [V, V] = [[0, 6, s * 15], [ax, ay, s * az]];
      const elbow = add(between(from, tip, 0.5), [-9, 4, s * 9]);
      kit.next().bone(white, from, elbow, 3.2, 2.6);
      kit.as('metal', () => kit.next().pipe(CHROME, bend(5, elbow, add(elbow, [10, 6, s * 5]), add(tip, [6, 9, s * 2]), tip), 3.2, 0.9));
      kit.next().pipe(accent, bend(5, add(elbow, [2, -3, 0]), add(elbow, [12, 3, s * 5]), add(tip, [8, 6, s * 2]), add(tip, [2, -1, 0])), 1.6, 0.7);
    }
    for (const s of BOTH) kit.next().sheet(pink, [[[-10, 10, s * 8], [-12, -4, s * 9]], [[-27, 22, s * 22], [-24, 4, s * 20]]]);
  });
};
/** Somebody of light: in bands, and one of them is not where it should be. */
const bands: Build = (kit, stance, accent) => {
  const [light, other]: [Rgb, Rgb] = [[120, 226, 244], [232, 104, 208]];
  const down = stance === 'down';
  kit.next().limb([52, 56, 68], [0, 0, 0], [0, 4, 0], 17, 15);
  hoop(kit, accent, [0, 4, 0], 14.6, 2.2);
  kit.next().limb(light, [0, 4, 0], [0, 5, 0], 9, 9);
  // Broken, only the disc is left, and a last flicker.
  if (down) { for (const [y, z] of [[10, 0], [16, 5]] as const) kit.next().box(y > 12 ? other : light, [0, y, z], [12, 2, 20 - y * 0.6]); return; }
  kit.next().sheet(blend(light, [40, 70, 100], 0.35), [0, 1].map((q) => Array.from({ length: 9 }, (_, n): V => { const t = (n / 8) * Math.PI * 2; return [Math.cos(t) * (3 + q * 8), 5 + q * 17, Math.sin(t) * (3 + q * 10)]; })));
  const lean = at({ step1: 0.1, step2: 0.1, windup: -0.16, strike: 0.3, hurt: -0.28, dodge: -0.3 }, stance);
  const low = at({ kneel: 12 }, stance);
  const slip = at({ step1: 6, step2: -6, hurt: 11, strike: -5 }, stance, 7);
  const on = (p: V): V => [p[0] + Math.sin(lean) * (p[1] - 24), p[1] - low, p[2]];
  [[26, 7, 9], [32, 7.4, 9.4], [38, 8, 10.6], [44, 8.6, 12], [50, 9, 13.4], [56, 8.4, 14]].forEach(([y, a, b], i) => { const s = i === 2 ? slip : 0; kit.next().limb(i === 2 ? other : i % 2 ? shade(light, 0.86) : light, on([s * 0.3, y!, s]), on([s * 0.3, y! + 4, s]), b!, b! * 1.03, a! / b!); });
  kit.next().limb(light, on([1, 63, 0]), on([1, 67, 0]), 4, 4);
  [[70, 8.6], [76, 10.6], [82, 10.4], [88, 7.6]].forEach(([y, r], i) => { const s = i === 1 ? -slip * 0.6 : 0; kit.next().limb(i === 1 ? other : light, on([2, y!, s]), on([2, y! + 4, s]), r!, r! * 0.97); });
  if (stance !== 'hurt') for (const s of BOTH) kit.next().ball([255, 255, 255], on([12.4, 84, s * 4]), [1.6, 2, 2.2]);
  const [near, far] = at<[V, V]>({ windup: [[-4, 88, 22], [14, 66, -20]], strike: [[36, 60, 6], [28, 56, -10]], cast: [[16, 86, 22], [18, 84, -22]], hurt: [[-4, 48, 24], [12, 60, -20]], dodge: [[8, 66, 20], [16, 70, -16]], use: [[18, 62, 10], [12, 40, -19]] }, stance, [[13, 36, 20], [16, 40, -19]]);
  for (const [s, to] of [[1, near], [-1, far]] as const) {
    const [elbow, end] = joint(on([0, 57, s * 14]), add(to, [0, -low, 0]), 17, 17, [-0.5, -1, s * 0.6]);
    const points = [on([0, 57, s * 14]), elbow, end];
    for (const k of [0, 1]) for (const [a, b] of [[0.08, 0.42], [0.56, 0.92]] as const) kit.next().limb(k && a > 0.5 ? other : light, between(points[k]!, points[k + 1]!, a), between(points[k]!, points[k + 1]!, b), 4.4 - k, 4 - k);
    kit.next().ball(light, end, 4);
  }
};
/** A cloud of small cubes, narrow at the ground. */
const cubes: Build = (kit, stance, accent) => {
  const [dark, pale]: [Rgb, Rgb] = [[92, 100, 116], [176, 188, 206]];
  const down = stance === 'down';
  const chance = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
  const turn = at({ step1: 0.5, step2: 1, windup: 1.6, strike: 2.2, cast: 2.8, hurt: 3.4, dodge: 4 }, stance);
  const cube = (p: V, n: number, size: number, glow = false) => {
    const draw = () => kit.next().box(glow ? VIOLET : n % 6 === 0 ? accent : n % 3 ? dark : pale, p, [size, size, size], [chance(n) * 1.4, chance(n + 50) * 1.4, chance(n + 90) * 1.4]);
    if (glow) lit(kit, draw); else draw();
  };
  if (down) { for (let n = 0; n < 60; n++) { const [t, r] = [n * 2.4, 6 + Math.sqrt(n) * 5]; cube([Math.cos(t) * r, 3 + chance(n) * 5, Math.sin(t) * r * 0.8], n, 5.6 + chance(n + 7) * 3); } return; }
  const lean = at({ step1: 5, step2: 5, windup: -9, strike: 14, hurt: -12, dodge: -13 }, stance);
  const squeeze = at({ kneel: 0.66 }, stance, 1);
  for (let n = 0; n < 118; n++) {
    const q = n / 118;
    const y = (4 + q * 84) * squeeze;
    const r = 5 + 24 * Math.pow(q, 1.25) * (q > 0.86 ? 1 - (q - 0.86) * 4.4 : 1);
    const t = n * 2.399 + turn + q * 2;
    cube([lean * q * q + Math.cos(t) * r, y, Math.sin(t) * r * 1.05], n, 6 + chance(n + 3) * 4.4, n % 11 === 5);
  }
  for (let n = 0; n < 16; n++) cube([lean * 0.5 + (chance(n) - 0.5) * 22, (34 + chance(n + 20) * 42) * squeeze, (chance(n + 40) - 0.5) * 44], n + 300, 5.4, true);
  const [near, far] = at<[V, V]>({ windup: [[-6, 98, 34], [14, 70, -40]], strike: [[54, 54, 6], [48, 42, -14]], cast: [[24, 98, 34], [24, 96, -34]], hurt: [[-16, 56, 40], [8, 60, -40]] }, stance, [[30, 44, 34], [28, 50, -36]]);
  [near, far].forEach((to, side) => { for (let n = 0; n < 13; n++) { const p = between([lean * 0.5, 66 * squeeze, side ? -18 : 18], to, n / 12); cube(add(p, [(chance(n) - 0.5) * 7, (chance(n + 5) - 0.5) * 7, (chance(n + 9) - 0.5) * 7]), n + side * 40 + 400, 8 - n * 0.32); } });
};

// ---------- on two legs ----------

export const calm = (skin: string, more: Partial<Look> = {}): Look => ({ build: 'average', head: 'person', wears: 'nothing', hair: 'bald', beard: 'none', glasses: false, outfit: 'leather', skin, hairColor: '#241c1c', cloth: '#ffffff', ...more });

const blocky: Monster = {
  skin: [70, 98, 146], leg: 25, trunk: 38, arm: 19, limb: 8, shoulders: 24, waist: 17, stoop: 0.05, head: 0.55, feet: 'plates', legs: [52, 72, 108], fists: [222, 228, 234], armsWide: 1.08,
  face(kit, hurt) { kit.next().box([52, 72, 108], [0, -2, 0], [22, 20, 24]); kit.next().box(DARK, [10.6, 0, 0], [3, 8, 20]); if (!hurt) lit(kit, () => kit.next().box([255, 255, 255], [12, 0, 0], [1.6, 3.6, 15])); },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().box([222, 228, 234], on([5, trunk * 0.58, 0]), [30, trunk * 0.62, 42]);
    kit.next().box([70, 98, 146], on([0, trunk * 0.94, 0]), [32, 11, 50]);
    kit.next().box(b.accent, on([20.4, trunk * 0.56, 0]), [2, 8, 42.4]);
    kit.next().box([52, 72, 108], on([1, trunk * 0.12, 0]), [26, 11, 32]);
  },
  over({ kit }, arms) {
    arms.forEach(({ from, end }, i) => {
      kit.next().box([222, 228, 234], add(from, [0, 2, i ? -4 : 4]), [22, 17, 17]);
      lit(kit, () => kit.next().ball(i ? [70, 130, 255] : RED, add(from, [0, 13, i ? -4 : 4]), [5, 4.6, 5]));
      kit.next().box([222, 228, 234], add(end, [1, 0, 0]), [17, 17, 16]);
      kit.next().box([52, 72, 108], add(end, [9.6, 0, 0]), [2.4, 11, 13]);
    });
  },
};
const strutted: Monster = {
  skin: [222, 228, 234], leg: 34, trunk: 29, arm: 14.5, limb: 5.4, shoulders: 16, waist: 10, stoop: 0.05, head: 0.95, weapon: 'katana', feet: 'plates', legs: [72, 80, 92], arms: [72, 80, 92], fists: [54, 60, 70],
  face(kit, hurt) {
    kit.next().ball([222, 228, 234], [0, 1, 0], [12, 13, 11.6]);
    kit.next().limb([72, 80, 92], [3, -10, 0], [4, -4, 0], 8, 9.4);
    kit.next().box([222, 228, 234], [-3, 13, 0], [15, 3, 3.4]);
    if (!hurt) lit(kit, () => { for (const s of BOTH) kit.next().box(CYAN, [11, 1.4, s * 4.4], [2.4, 2.8, 10.4], [s * 0.5, s * 0.3, 0]); });
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(b.accent, on([5, trunk * 0.7, 0]), [9, trunk * 0.24, 13]);
    kit.next().limb([222, 228, 234], on([0, 0, 0]), on([0, trunk * 0.2, 0]), 11, 11, 0.86);
    for (const s of BOTH) { kit.next().bone([72, 80, 92], on([-10, trunk * 0.5, s * 7]), on([-13, trunk * 0.98, s * 7]), 5, 4.4); lit(kit, () => kit.next().ball([110, 200, 255], on([-10, trunk * 0.4, s * 7]), [3.4, 3, 3.4])); }
  },
  over(b, arms) {
    const { kit, hips } = b;
    // The struts: outside the limbs, with air between.
    arms.forEach(({ from, elbow, end }, i) => {
      const o: V = [0, 0, (i ? -1 : 1) * 9];
      kit.next().ball(b.accent, add(from, [0, 2, (i ? -1 : 1) * 3]), [8.4, 7, 7]);
      kit.next().as('metal', () => kit.rod([222, 228, 234], [add(from, o), add(elbow, o), add(end, o, 0.7)], 1.8));
      for (const p of [add(from, o), add(elbow, o)]) kit.next().ball([54, 60, 70], p, 3);
    });
    if (b.pose !== 'down' && b.pose !== 'kneel') for (const s of BOTH) { const top = add(hips, [0, 0, s * 15]); kit.next().rod([222, 228, 234], [top, [hips[0] + 3, hips[1] * 0.52, s * 16.4], [hips[0] - 1, 7, s * 15]], 1.9); kit.next().ball([54, 60, 70], top, 3.4); kit.next().ball(b.accent, [hips[0] + 4, hips[1] * 0.52, s * 14], [4, 5, 4]); }
  },
};
const plugs: Monster = {
  skin: [62, 64, 76], leg: 30, trunk: 26, arm: 18, limb: 3.5, shoulders: 10, waist: 6, stoop: 0.5, head: 0.9, claws: true,
  face(kit, hurt) {
    kit.next().ball([62, 64, 76], [0, 0, 0], [10.6, 12.6, 9.8]);
    kit.next().limb([196, 126, 72], [5, -5, 0], [13, -7, 0], 5.4, 6.4);
    kit.next().limb(DARK, [12.6, -7, 0], [13.6, -7, 0], 4.6, 4.6);
    if (!hurt) lit(kit, () => { for (const s of BOTH) kit.next().ball([255, 222, 70], [9.6, 2.6, s * 4.2], [1.8, 2.8, 2.6]); });
  },
  dress(b) { for (let n = 0; n < 4; n++) hoopOn(b, n === 1 ? b.accent : [196, 126, 72], b.trunk * (0.3 + n * 0.16), 7.4 + n * 0.8); },
  over(b) {
    const { kit, on, trunk } = b;
    for (const s of BOTH) for (const up of [true, false]) {
      const lies = b.pose === 'down';
      const end = on([lies ? 14 : up ? -4 : -20, trunk * (up ? 1.9 : 0.3), s * (up ? 34 : 40)]);
      kit.next().pipe([44, 46, 56], bend(7, on([-6, trunk * (up ? 0.86 : 0.6), s * 4]), on([lies ? -8 : -34, trunk * (up ? 1.7 : 1), s * 12]), on([lies ? 6 : -26, trunk * (up ? 2.3 : 0.9), s * 30]), end), 2.5, 2.1);
      kit.next().box([196, 126, 72], end, [7, 7.4, 7.4]);
      for (const z of [-2, 2]) kit.as('metal', () => kit.next().limb(CHROME, add(end, [2, -3, z]), add(end, [4, -10, z]), 0.9, 0.9));
      lit(kit, () => { kit.next().ball([255, 236, 110], add(end, [4.4, -12, 0]), 2.4); for (const o of [[7, 2, 3], [5, -5, -4], [-3, -4, 4]] as V[]) kit.spike([255, 236, 110], add(end, [4.4, -12, 0]), add(add(end, [4.4, -12, 0]), o), 1.1); });
    }
  },
};
function hoopOn({ kit, on }: Body, c: Rgb, y: number, r: number) { kit.next().rod(c, Array.from({ length: 13 }, (_, k): V => { const t = (k / 12) * Math.PI * 2; return on([Math.cos(t) * r * 0.86, y, Math.sin(t) * r * 1.1]); }), 1.7); }
const chromed: Monster = {
  skin: [178, 122, 86], leg: 30, trunk: 38, arm: 15, limb: 8, shoulders: 22, waist: 14, stoop: 0.2, head: 0.8, weapon: 'chainsaw', feet: 'boots', legs: [72, 76, 92], arms: CHROME, fists: [120, 128, 138], armsWide: 1.36,
  face(kit, hurt) {
    buildHead(kit, calm('#b27a56'), hurt);
    kit.next().ball(CHROME, [3.6, -7.6, 0], [9.4, 6.4, 9.4]);
    kit.next().box(DARK, [12, -7, 0], [1.4, 1.6, 9]);
    kit.next().rod(CHROME, [[4, 11, 5], [9, 7, 6.4], [9, 3, 8]], 1);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    for (const s of BOTH) kit.next().ball(shade([178, 122, 86], 1.12), on([10.4, trunk * 0.7, s * 7.6]), [5.4, 6.6, 8.6]);
    kit.next().limb(b.accent, on([0, -5, 0]), on([0, 3, 0]), 14.4, 14, 0.86);
    kit.next().rod([84, 88, 98], [on([15, trunk * 0.95, -13]), on([15.4, trunk * 0.5, 0]), on([12, trunk * 0.12, 12])], 1.2);
  },
  over(b, arms) { arms.forEach(({ from, elbow }, i) => { const s = i ? -1 : 1; b.kit.as('metal', () => { b.kit.next().ball(shade(CHROME, 0.7), add(from, [0, 3, s * 2]), [13, 11, 12]); b.kit.next().ball(shade(CHROME, 0.5), elbow, 9); }); lit(b.kit, () => { for (const y of [-3, 0, 3]) b.kit.next().box([255, 150, 50], add(elbow, [0, y, s * 8.6]), [8, 1.7, 1.8]); }); }); },
};
const vatGrown: Monster = {
  skin: [166, 202, 130], leg: 27, trunk: 40, arm: 20, limb: 8.6, shoulders: 22, waist: 19, stoop: 0.16, head: 0.7, fists: [152, 188, 116],
  face(kit, hurt) {
    const skin: Rgb = [166, 202, 130];
    kit.next().ball(skin, [0, 0, 0], [11, 11.6, 10.8]);
    kit.ball(skin, [4, -7, 0], [9.4, 6.6, 10]);
    kit.next().box(shade(skin, 0.4), [12.4, -7.6, 0], [1.6, 1.8, 7]);
    kit.next();
    for (const s of BOTH) kit.kept(() => (hurt ? kit.box(DARK, [10.8, 1.6, s * 4.4], [1.4, 1.2, 4]) : (kit.ball([240, 246, 220], [9.8, 1.6, s * 4.4], 2.6), kit.ball(DARK, [11.8, 1.6, s * 4.2], 1.1))));
    kit.next().box(shade(skin, 0.7), [10.4, 5.4, 0], [3, 2.6, 13]);
  },
  dress(b) {
    const { kit, on, trunk, hips } = b;
    kit.next().ball([166, 202, 130], on([6, trunk * 0.34, 0]), [17.4, 17, 19]);
    kit.next().limb([104, 112, 118], add(hips, [0, -11, 0]), on([0, trunk * 0.1, 0]), 19.6, 19.4, 0.86);
    lit(kit, () => { for (const [y, z] of [[0.6, 9], [0.44, -11], [0.74, -7]] as const) kit.next().rod(GREEN, [on([16 - Math.abs(z) * 0.2, trunk * y, z]), on([20 - Math.abs(z) * 0.5, trunk * (y - 0.12), z * 0.7]), on([21.6 - Math.abs(z) * 0.5, trunk * (y - 0.26), z * 0.9])], 1); });
    for (const s of BOTH) { const end = on([-24, trunk * 1.12, s * 17]); kit.as('metal', () => kit.next().pipe([122, 132, 140], [on([-12, trunk * 0.7, s * 8]), on([-23, trunk * 0.78, s * 11]), end], 4.6, 4.6)); lit(kit, () => { kit.next().ball(GREEN, end, 4.4); kit.next().ball(GREEN, add(end, [-3, -11, s * 2]), [1.7, 3, 1.7]); }); }
  },
  over(b, arms) { for (const { elbow, end } of arms) b.kit.next().limb(b.accent, between(elbow, end, 0.62), between(elbow, end, 0.86), 8.6, 8); },
};
const seamed: Monster = {
  skin: [232, 232, 238], leg: 33, trunk: 32, arm: 15, limb: 6.6, shoulders: 18, waist: 11, stoop: 0, head: 0.88, feet: 'boots', legs: [214, 214, 224], fists: [48, 50, 60], boots: [48, 50, 60],
  face(kit, hurt) {
    buildHead(kit, calm('#6b4836', { hair: 'short' }), hurt);
    lit(kit, () => { for (const s of BOTH) kit.next().rod([90, 160, 255], [[8.8, -3, s * 6.6], [6, 3, s * 9.6], [1, 8, s * 8.6]], 0.9); });
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().limb(b.accent, on([-0.4, trunk * 0.94, 0]), on([-0.6, trunk * 1.2, 0]), 10.6, 11.4, 0.92);
    for (const s of BOTH) kit.next().ball([232, 232, 238], on([8, trunk * 0.7, s * 6.8]), [5, 6.4, 7.6]);
    lit(kit, () => { kit.next().rod([90, 160, 255], [on([12.6, trunk * 0.92, 0]), on([13.6, trunk * 0.7, 0]), on([10.4, trunk * 0.3, 0]), on([10, trunk * 0.04, 0])], 1.1); for (const s of BOTH) kit.next().rod([90, 160, 255], [on([13.2, trunk * 0.7, 0]), on([11, trunk * 0.56, s * 9]), on([5, trunk * 0.5, s * 13])], 0.9); });
  },
  over(b, arms) { for (const { from, elbow, end } of arms) { b.kit.next().bone([48, 50, 60], between(elbow, end, 0.1), end, 6.4, 6); b.kit.next().ball([210, 210, 222], add(from, [0, 1.4, 0]), [8.8, 7.4, 8]); } },
};
/** Somebody of what drips and runs into a pool: `slime` and what glows in it, the dress in it, and what they have on the head. */
export const oozes = (slime: Rgb, purple: Rgb, [glow, bubble, nail]: readonly [Rgb, Rgb, Rgb], hat: (kit: Kit) => void): Monster => ({
  skin: slime, made: 'slime', leg: 18, trunk: 38, arm: 21, limb: 4.8, shoulders: 13, waist: 15, stoop: 0.2, head: 0.95, claws: true,
  face(kit, hurt, open) {
    kit.next().ball(slime, [0, 0, 0], [10.6, 12.6, 10.4]);
    kit.next().ball([58, 34, 62], [9.4, -7, 0], [3, open ? 4.6 : 1.8, 5]);
    if (!hurt) lit(kit, () => { for (const s of BOTH) kit.next().ball(glow, [9.4, 1.4, s * 4.3], [2, 3.4, 2.8]); });
    hat(kit);
    for (const s of BOTH) kit.next().pipe(slime, [[-3, 5, s * 9.6], [-5, -8, s * 11.4], [-3, -22, s * 11]], 3.6, 1.8);
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    kit.next().limb(purple, on([0, trunk * 0.3, 0]), on([0, trunk * 0.88, 0]), 14.4, 14.6, 0.8);
    // The skirt runs into a pool.
    const end = pose === 'down' ? hips[1] * 0.2 : 2.4;
    kit.as('slime', () => kit.next().sheet(slime, [0, 0.35, 0.7, 0.92, 1].map((q, i) => Array.from({ length: 19 }, (_, n): V => { const t = (n / 18) * Math.PI * 2; const r = [13, 17, 23, 32, 41][i]! * (i > 2 ? 1 + Math.sin(n * 2.1) * 0.1 : 1); return [hips[0] * (1 - q) + Math.cos(t) * r * 0.86, hips[1] + 7 + (end - hips[1] - 7) * q, Math.sin(t) * r]; }))));
    if (pose !== 'down') kit.as('slime', () => kit.next().limb(slime, [0, 0, 0], [0, 2.6, 0], 41, 35));
    kit.next().rod(b.accent, [on([11, trunk * 0.9, -11]), on([15, trunk * 0.55, 0]), on([12, trunk * 0.2, 13])], 2.7);
    lit(kit, () => { for (const [x, y, z] of [[26, 9, 9], [18, 19, -15], [-14, 15, 18], [29, 5, -13]] as const) kit.next().ball(bubble, pose === 'down' ? on([14, y * 0.5, z]) : [x, y, z], [2.4, 3.4, 2.4]); });
  },
  over(b, arms) { for (const { end } of arms) for (const z of [-3, 0, 3]) b.kit.kept(() => b.kit.next().spike(nail, end, add(end, [15, -7, z * 1.7]), 1.6)); },
});
/** A crown of pipes. */
const oozing = oozes([142, 182, 62], [112, 74, 122], [[240, 255, 120], [214, 246, 96], [226, 240, 176]], (kit) => {
  kit.next().limb([124, 96, 132], [-0.6, 7, 0], [-0.6, 11, 0], 10.8, 11.4);
  round(7, (c, s, k) => { const h = 23 + (k % 2) * 7; kit.next().as('metal', () => kit.limb([150, 158, 166], [c * 10, 9, s * 10], [c * 12, h, s * 12], 2.5, 2.5)); kit.next().limb([60, 62, 70], [c * 12, h, s * 12], [c * 12, h + 0.8, s * 12], 1.8, 1.8); });
});
/** All of it so much smaller, to fit its photo; how high it stands on the map is in the bestiary. */
export const scaled = (size: number, build: Build): Build => (kit, ...how) => kit.within(new THREE.Matrix4().makeScale(size, size, size), () => build(kit, ...how));
export const upright = (m: Monster): Build => (kit, stance, accent, weapon, colors) => buildMonster(kit, m, stance, accent, weapon, colors);

export const CITY = {
  'can-rat': made('metal', canRat), 'four-rotors': made('paint', fourRotors), 'fin-hound': made('metal', finHound), 'dome-walker': made('paint', domeWalker), forks: made('paint', forks), 'crawler-arm': made('paint', crawlerArm), blocky: made('paint', upright(blocky)), strutted: made('paint', upright(strutted)), plugs: upright(plugs),
  bands: made('paint', bands), cubes: made('paint', cubes), chromed: upright(chromed), 'horn-drop': made('paint', hornDrop), 'vat-grown': upright(vatGrown), seamed: upright(seamed), ram: made('paint', ram), forge: made('metal', forge), oozing: upright(oozing),
} satisfies Record<string, Build>;
export type CityName = keyof typeof CITY;

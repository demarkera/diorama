/**
 * A bird cut out of a thunderstorm. Its back and the upper edge of its wings are heaped cloud, its feathers are rain that falls
 * from them, lightning runs along its bones, and under it there are no feet, only the rain. `all`: lightning in every bone.
 */
import * as THREE from 'three';
import { loft } from './beast.js';
import { add, bend, between, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { roars, shut } from './wild.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const mixed = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i]! - v) * k)) as Rgb;
const [NIGHT, CLOUD, TOP, RAIN, BEAK, BOLT, WHITE]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[36, 42, 62], [70, 80, 106], [186, 198, 220], [104, 120, 150], [26, 28, 42], [150, 206, 255], [246, 252, 255]];

/** How far the wings are up, and how it leans. */
const BEAT: Partial<Record<Stance, number>> = { idle: 0.42, step1: 0.95, step2: -0.35, windup: 1.05, strike: 0.62, cast: 0.9, hurt: -0.3, down: 0 };
const LEAN: Partial<Record<Stance, number>> = { idle: 0.1, step1: 0.02, step2: 0.06, windup: 0.42, strike: -0.5, cast: 0.3, hurt: 0.36, down: 0 };

/** One crooked line of light from point to point. A shadow has none in it. */
function bolt(kit: Kit, points: V[], r: number, seed: number, off: V = [0, 0, 0]) {
  if (kit.coarse) return;
  const line = points.flatMap((p, i): V[] => {
    if (!i) return [add(p, off)];
    const a = points[i - 1]!;
    const long = Math.hypot(...add(p, a, -1));
    return [0.36, 0.62, 1].map((q, n): V => add(add(between(a, p, q), off), q === 1 ? [0, 0, 0] : [0, (n ? -1 : 1) * long * 0.11, (chance(i * 3 + n, seed) - 0.5) * long * 0.16]));
  });
  kit.as('glow', () => { kit.next().rod(BOLT, line, r); kit.next().rod(WHITE, line.map((p) => add(p, off, 0.12)), r * 0.55); });
}
/** One lump of a heap of cloud. Those of one heap are one part: a line round each of them would make stones of them. */
const heap = (kit: Kit, p: V, r: number, light: number) => kit.as('cloth', () => kit.ball(mixed(CLOUD, TOP, light), p, [r * 1.12, r * 0.8, r * 1.2]));
/** A streak of rain, wide where it leaves the cloud. */
const streak = (kit: Kit, c: Rgb, a: V, b: V, r: number) => loft(kit.next(), c, [[a, r * 0.5, r], [between(a, b, 0.45), r * 0.42, r * 0.92], [between(a, b, 0.8), r * 0.26, r * 0.5], [b, 0.2, 0.2]], 6);

function wing(kit: Kit, s: 1 | -1, up: number, all: boolean, down: boolean) {
  const k = down ? 0.86 : 1;
  const root: V = [2, 5, s * 8];
  const elbow: V = [6, 9 + up * 20, s * 34 * k];
  const wrist: V = [9, 9 + up * 38, s * 58 * k];
  const tip: V = [-13, 6 + up * 52, s * 93 * k];
  const on = (q: number): V => (q < 0.36 ? between(root, elbow, q / 0.36) : q < 0.64 ? between(elbow, wrist, (q - 0.36) / 0.28) : between(wrist, tip, (q - 0.64) / 0.36));
  // The rain: long under the wrist, and torn at its end.
  const many = 15;
  const ends: V[] = [];
  for (let n = 0; n < many; n++) {
    const q = 0.05 + (n / (many - 1)) * 0.93;
    const from = add(on(q), [-3, -2, 0]);
    const long = (22 + Math.sin(q * 2.9) * 23) * (0.86 + chance(n, 3) * 0.3);
    const drop = down ? 0.05 : 0.8;
    const end = add(from, [-long * (down ? 1 : 0.62), -long * drop, s * (q * 9 - 2)]);
    ends.push(end);
    streak(kit, n % 3 === 0 ? NIGHT : n % 3 === 1 ? CLOUD : mixed(CLOUD, RAIN, 0.7), from, end, 5.2 - q * 1.6);
    if (n % 2) kit.next().rod(RAIN, [between(from, end, 0.7), add(end, [-3, down ? 0 : -7, s])], 0.6);
  }
  // Under the cloud it is dark; over that it is heaped up, highest at the wrist.
  loft(kit.next(), NIGHT, [0, 0.18, 0.36, 0.52, 0.64, 0.82, 1].map((q, i) => [add(on(q), [-1, -1.6, 0]), [7, 6.6, 6, 5.4, 5, 3.4, 0.8][i]!, [6, 6, 5.4, 5, 4.6, 3, 0.8][i]!] as const), 8);
  kit.next();
  for (let n = 0; n < 12; n++) {
    const q = n / 12.6;
    const r = (6.8 - q * 4.2) * (0.82 + chance(n, 7) * 0.42) + (Math.abs(q - 0.6) < 0.09 ? 1.4 : 0);
    heap(kit, add(on(q), [(chance(n, 8) - 0.4) * 5, 2.4 + r * 0.36, 0]), r, 0.18 + chance(n, 9) * 0.5);
    if (n % 2 === 0) heap(kit, add(on(q + 0.03), [-5, 4.4 + r * 0.5, 0]), r * 0.66, 0.55 + chance(n, 10) * 0.4);
  }
  // Lightning before the wing and behind it: it is seen from both sides.
  const bones = [root, elbow, wrist, tip];
  for (const x of [7.4, -9.4]) {
    bolt(kit, bones, all ? 1.5 : 0.85, x > 0 ? 21 : 24, [x, -1.4, 0]);
    if (all) for (const n of [2, 5, 8, 11, 13]) bolt(kit, [add(on(0.05 + (n / (many - 1)) * 0.93), [0, -2, 0]), between(on(0.05 + (n / (many - 1)) * 0.93), ends[n]!, 0.86)], 0.9, 30 + n, [x * 0.55, 0, 0]);
    else bolt(kit, [add(wrist, [0, -2, 0]), between(wrist, ends[9]!, 0.6)], 0.6, 33, [x * 0.6, 0, 0]);
  }
}

export const stormBird = (all = false): Built => (kit, stance) => {
  const down = stance === 'down';
  const up = at(BEAT, stance);
  // It hangs in the air by itself; on the ground it lies flat, its wings out.
  const whole = new THREE.Matrix4().makeTranslation(at({ strike: 7, windup: -6, hurt: -6 }, stance), down ? 11 : 60 + at({ step1: -4, step2: 5, windup: -3, strike: -4, cast: -2, hurt: 3 }, stance), 0).multiply(new THREE.Matrix4().makeRotationZ(at(LEAN, stance)));
  if (down) whole.scale(new THREE.Vector3(0.92, 0.92, 0.92)); // Or the photo cuts off a wing.
  kit.within(whole, () => {
    for (const s of BOTH) wing(kit, s, up, all, down);
    // The tail: two long streaks and what is between them.
    for (const z of [-2, -1, 0, 1, 2]) {
      const end: V = [-62 - Math.abs(z) * 7, down ? -4 : -9 - Math.abs(z) * 2, z * 9];
      streak(kit, z % 2 ? CLOUD : NIGHT, [-18, 0, z * 3], end, 5);
      if (all && z % 2 === 0) bolt(kit, [[-20, 3, z * 3], add(end, [8, 3, 0])], 0.9, 50 + z);
    }
    // The body is one dark cloud, heaped over the back.
    loft(kit.next(), NIGHT, [[[-25, 0, 0], 6, 7], [[-12, -0.6, 0], 11, 11.6], [[4, 0, 0], 13.4, 13], [[17, 5, 0], 10.4, 10], [[27, 13, 0], 7.4, 7.2]], 10);
    kit.next();
    for (let n = 0; n < 13; n++) { const q = n / 12; heap(kit, [-24 + q * 46, 7.4 + Math.sin(q * 3) * 4 + q * 5, (n % 3 - 1) * 5.6], 5 + chance(n, 12) * 3.4, 0.3 + chance(n, 13) * 0.55); }
    // No feet: rain.
    if (!down) for (let n = 0; n < 9; n++) { const [x, z] = [-12 + n * 3.4, (n % 3 - 1) * 5]; streak(kit, n % 2 ? RAIN : CLOUD, [x, -9, z], [x - 8, -24 - chance(n, 14) * 13, z * 1.2], 2.6); }
    for (const z of [-5.4, 5.4]) bolt(kit, [[-24, 7, z * 0.6], [-6, 11.4, z * 1.5], [12, 13.4, z * 1.5], [25, 20, z * 1.1]], all ? 1.4 : 0.8, 40 + z, [0, 1.6, z * 0.8]);
    if (all) for (const s of BOTH) for (const x of [-8, 1, 10]) bolt(kit, [[x, 8, s * 11], [x + 3, 0, s * 13.6], [x + 1, -8, s * 10]], 0.9, 60 + x, [0, 0, s * 0.8]);
    // The head looks where it goes, whatever the body does.
    kit.within(new THREE.Matrix4().makeTranslation(34, 20, 0).multiply(new THREE.Matrix4().makeRotationZ(-at(LEAN, stance) * 0.7 + at({ hurt: 0.4, strike: -0.1 }, stance))), () => {
      loft(kit.next(), CLOUD, [[[-9, -5, 0], 7, 7], [[-1, 0.4, 0], 8.4, 8], [[8, 0.6, 0], 6.6, 6.2], [[13, -0.6, 0], 4.4, 4.2]], 9);
      const open = roars(stance);
      // Its beak is as dark as the ground under a storm, with a hook.
      kit.next().pipe(BEAK, bend(6, [10, 1, 0], [17, 3, 0], [25, 1, 0], [25, -9, 0]), 4.4, 0.7);
      kit.next().pipe(BEAK, open ? [[9, -4, 0], [14, -10, 0], [18, -15, 0]] : [[9, -4, 0], [15, -5.4, 0], [20, -6, 0]], 3, 0.8);
      if (open) bolt(kit, [[10, -3, 0], [17, -7, 0], [25, -14, 0]], 1, 70);
      // A crest that the wind lays back.
      for (const [y, z, l, n] of [[6, 0, 24, 1], [4, 4, 19, 2], [4, -4, 19, 3], [8, 0, 15, 4]] as const) streak(kit, mixed(CLOUD, TOP, 0.2 * n), [2, y - 1, z], [-l, y + 9 - n, z * 2.2], 3.6);
      kit.next();
      for (const [x, y, z, r] of [[1, 6.6, 3, 4], [1, 6.6, -3, 4], [-6, 5, 0, 5], [6, 5, 0, 3.4]] as const) heap(kit, [x, y, z], r, 0.7);
      for (const s of BOTH) {
        if (shut(stance)) { kit.next().box(BEAK, [8, 2, s * 6], [5, 0.9, 1.6]); continue; }
        kit.as('glow', () => { kit.next().ball(BOLT, [7.6, 2, s * 5.8], [3.2, 2.5, 2]); kit.next().ball(WHITE, [8.4, 2, s * 6.8], [2, 1.7, 1.4]); });
      }
    });
  });
};

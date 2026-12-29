/** What the bodies of srdMore.ts and srdMoreB.ts share. Frozen: both files build on it. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { DARK, shade, type Weapon } from '../people.js';
import { BOTH, eyesOf } from './head.js';
import { add, bend, between, type Kit, type V } from './kit.js';
import { buildMonster, fangs, maw, type Body, type Monster } from './monster.js';
import { at, type Stance } from './person.js';
import { BEAT, skinWings } from './wild.js';

export type SrdBuild = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, held?: Pick<Look, 'blade' | 'grip'>) => void;

export const HORN: Rgb = [232, 220, 190];
export const TOOTH: Rgb = [248, 243, 226];
export const MOUTH: Rgb = [100, 22, 32];
export const IRON: Rgb = [92, 98, 110];
export const GOLD: Rgb = [212, 166, 74];
export const EMBER: Rgb = [255, 140, 40];
export const FLAME: Rgb = [255, 220, 90];

export const moved = (x: number, y: number, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z);
export const tipped = (a: number) => new THREE.Matrix4().makeRotationZ(a);
export const sized = (k: number) => new THREE.Matrix4().makeScale(k, k, k);
/** Forward to strike, back from a blow. */
export const lunge = (stance: Stance) => at({ step1: 2, step2: -2, windup: -6, strike: 10, hurt: -7, dodge: -10 }, stance);

// ---------- what many of them share ----------

export const horns = (kit: Kit, points: V[], r: number, c: Rgb = HORN) => {
  for (const s of BOTH) kit.next().pipe(c, points.map(([x, y, z]): V => [x, y, z * s]), r, r * 0.25);
};
/** Leather wings from the back; they fold on who is down. */
export const wings = (b: Body, skin: Rgb, web: Rgb, span: number, deep: number, r = 2) => {
  const down = b.pose === 'down';
  skinWings(b.kit, skin, web, b.on([-6, b.trunk * 0.82, 5]), span * (down ? 0.6 : 1), deep, down ? -0.15 : at(BEAT, b.pose) * 0.55 + 0.2, down ? 4 : 12, r);
};
/** A row of long feathers under an arm of the wing, from the back. */
export function feathers(kit: Kit, c: Rgb, bone: Rgb, from: V, side: 1 | -1, span: number, up: number, long: number) {
  const elbow = add(from, [-3, 3 + up * span * 0.3, side * span * 0.42]);
  const tip = add(from, [-9, -2 + up * span * 0.55, side * span]);
  for (let n = 0; n < 11; n++) {
    const q = n / 10;
    const p = q < 0.4 ? between(from, elbow, q / 0.4) : between(elbow, tip, (q - 0.4) / 0.6);
    if (n % 2 === 0) kit.next();
    const l = long * (0.75 + Math.sin(q * 2.6) * 0.4);
    kit.spike(n % 2 ? c : shade(c, 0.78), p, add(p, [-l * (0.2 + q * 0.3), -l * (0.85 - Math.abs(up) * 0.2), side * l * (0.15 + q * 0.5)]), long * 0.2, 0.45);
  }
  kit.next().pipe(bone, [from, elbow, tip], long * 0.2, long * 0.1);
}
export const birdWings = (b: Body, c: Rgb, span: number, long: number) => {
  const down = b.pose === 'down';
  for (const s of BOTH) b.kit.as('feather', () => feathers(b.kit, c, shade(c, 1.2), b.on([-7, b.trunk * 0.82, s * 7]), s, span * (down ? 0.6 : 1), down ? -0.2 : at(BEAT, b.pose) * 0.7, long));
};
/** A tail from the hips to the ground and up again. `end`: what is at its end. */
export const tail = (b: Body, c: Rgb, r: number, end?: (p: V) => void, long = 34) => {
  const sway = at({ step1: 8, step2: -8, strike: 12, windup: -10 }, b.pose);
  const points = bend(8, add(b.hips, [-6, 0, 0]), add(b.hips, [-long * 0.7, -6, sway]), add(b.hips, [-long * 0.5, -b.hips[1] + 2, sway]), [b.hips[0] - long, b.pose === 'down' ? b.hips[1] : 10, sway * 1.6]);
  b.kit.next().pipe(c, points, r, r * 0.45);
  end?.(points.at(-1)!);
};
export const barb = (kit: Kit, c: Rgb) => (p: V) => { kit.next().spike(c, add(p, [1, -1, 0]), add(p, [-6, 9, 0]), 3.6, 0.45); };
export const flames = (kit: Kit, at_: V, high: number, r: number) => {
  kit.kept(() => kit.as('glow', () => {
    kit.next().spike(EMBER, at_, add(at_, [-3, high, 0]), r);
    for (const [x, z, k] of [[-3, 1, 0.7], [3, -1, 0.55], [0, 1.5, 0.45]] as const) kit.spike(k > 0.5 ? EMBER : FLAME, add(at_, [x * r * 0.3, 0, z * r * 0.6]), add(at_, [x * r * 0.5 - 2, high * k, z * r * 0.8]), r * 0.6);
  }));
};
/** A head of a fiend: brow, muzzle, fangs and eyes. */
export const fiendHead = (skin: Rgb, eye: Rgb, more?: (kit: Kit, hurt: boolean, open: boolean) => void) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(skin, [0, 0, 0], [11, 11.6, 10.6]);
  kit.ball(skin, [4, -6.6, 0], [8, 5.8, 7.6]);
  maw(kit, 10.4, -7, 4.8, open);
  fangs(kit, 12, -5.2, true, [-3.4, 3.4], 3.6);
  eyesOf(kit, hurt, 9.6, 1.8, 4.4, eye, DARK, shade(skin, 0.5));
  more?.(kit, hurt, open);
};

/** A man's shape under another head and clothes (monster.ts). */
export const manlike = (m: Monster): SrdBuild => (kit, stance, accent, weapon, held) => buildMonster(kit, m, stance, accent, weapon, held);
/** One whose whole body is of wood or stone or steel. */
export const made = (stuff: 'wood' | 'stone' | 'metal' | 'hide' | 'scale', m: Monster): SrdBuild => (kit, stance, accent, weapon, held) => kit.as(stuff, () => buildMonster(kit, m, stance, accent, weapon, held));

/** What the bodies of srdMore.ts share: wings, tails, mouths. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { DARK, shade, type Weapon } from '../people.js';
import { BOTH, eyesOf } from './head.js';
import { add, bend, between, type Kit, type V } from './kit.js';
import { buildMonster, fangs, type Body, type Monster } from './monster.js';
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
/** The round forms a face is made of where a mouth goes: middle x and y, and half as deep, high and wide. */
export type Hull = readonly (readonly [x: number, y: number, rx: number, ry: number, rz: number])[];
/**
 * A mouth that lies on the face, not before it: shut, a thin dark line; open (`high`: half of how far), a dark hollow with
 * teeth above, or above and below. (`maw` of monster.ts takes a flat front; this one follows the round faces of these bodies.)
 */
export function mouth(kit: Kit, hull: Hull, y: number, half: number, high = 0, teeth?: 'up' | 'both') {
  const front = (py: number, z: number) => Math.max(...hull.map(([x, cy, rx, ry, rz]) => {
    const left = 1 - ((py - cy) / ry) ** 2 - (z / rz) ** 2;
    return left > 0 ? x + rx * Math.sqrt(left) : x;
  }));
  const on = (py: number, z: number, out: number): V => [front(py, z) + out, py, z];
  if (!high) return kit.next().rod([66, 30, 34], [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((q) => on(y - q * q * 1.1, q * half, 0.3)), 0.62);
  // Round at both ends: each row is as wide as an oval is there.
  const row = (t: number, out: number) => [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((q) => on(y + t * high, q * half * Math.sqrt(1 - t * t * 0.86), out));
  kit.next().sheet(MOUTH, [1, 0.6, 0.2, -0.2, -0.6, -1].map((t) => row(t, 0.35)));
  kit.next().rod(MOUTH, [...row(1, 0.35), ...row(-1, 0.35).reverse(), row(1, 0.35)[0]!], 0.55);
  if (teeth) kit.kept(() => {
    for (const q of [-0.6, -0.2, 0.2, 0.6]) {
      const z = q * half;
      kit.next().spike(TOOTH, on(y + high * 0.8, z, 0.6), on(y + high * 0.8 - Math.min(2.8, high * 0.9), z, 0.9), 0.9);
      if (teeth === 'both') kit.next().spike(TOOTH, on(y - high * 0.8, z, 0.6), on(y - high * 0.8 + Math.min(2.4, high * 0.8), z, 0.9), 0.8);
    }
  });
}
/** A head of a fiend: brow, muzzle, fangs and eyes. */
export const fiendHead = (skin: Rgb, eye: Rgb, more?: (kit: Kit, hurt: boolean, open: boolean) => void) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(skin, [0, 0, 0], [11, 11.6, 10.6]);
  kit.ball(skin, [4, -6.6, 0], [8, 5.8, 7.6]);
  mouth(kit, [[0, 0, 11, 11.6, 10.6], [4, -6.6, 8, 5.8, 7.6]], -6.8, 4.4, open ? 2.8 : 0, 'up');
  if (!open) fangs(kit, 11.8, -6.2, true, [-3, 3], 3, 1);
  eyesOf(kit, hurt, 9.6, 1.8, 4.4, eye, DARK, shade(skin, 0.5));
  more?.(kit, hurt, open);
};

/** A man's shape under another head and clothes (monster.ts). */
/** A body whose clothes are cut to it: how wide its shoulders and its waist are. */
export type Worn = Body & { waist: number; shoulders: number };
type Clothed = Omit<Monster, 'dress'> & { dress?: (b: Worn) => void };
const worn = ({ dress, ...m }: Clothed): Monster => ({ ...m, dress: dress && ((b) => dress({ ...b, waist: m.waist, shoulders: m.shoulders })) });
export const manlike = (m: Clothed): SrdBuild => (kit, stance, accent, weapon, held) => buildMonster(kit, worn(m), stance, accent, weapon, held);
/** One whose whole body is of wood or stone or steel. */
export const made = (stuff: 'wood' | 'stone' | 'metal' | 'hide' | 'scale', m: Clothed): SrdBuild => (kit, stance, accent, weapon, held) => kit.as(stuff, () => buildMonster(kit, worn(m), stance, accent, weapon, held));

/** The trunk of `buildMonster`, from the hips up: how high (of the trunk), how far forward, how deep (of waist, of shoulders), how wide (of each). */
const TRUNK = [
  [0, -0.3, 0.7, 0, 0.96, 0], [0.26, 0, 0.68, 0, 0.92, 0], [0.58, 0.8, 0.36, 0.36, 0.49, 0.49],
  [0.8, 0.4, 0, 0.68, 0, 0.99], [0.93, -1.2, 0, 0.5, 0, 0.86], [1.01, -1, 0, 0.3, 0, 0.44],
] as const;
/** The trunk at this height: where its middle is, how deep and how wide, with the cloth over it. */
function round({ waist, shoulders }: Worn, q: number): [number, number, number] {
  const i = Math.max(1, TRUNK.findIndex((at) => at[0] >= q) < 0 ? TRUNK.length - 1 : TRUNK.findIndex((at) => at[0] >= q));
  const [a, b] = [TRUNK[i - 1]!, TRUNK[i]!];
  const t = Math.min(1, Math.max(0, (q - a[0]) / (b[0] - a[0])));
  const mix = (of: (at: (typeof TRUNK)[number]) => number) => of(a) * (1 - t) + of(b) * t;
  return [mix((at) => at[1]), mix((at) => at[2] * waist + at[3] * shoulders) * 1.05 + 0.7, mix((at) => at[4] * waist + at[5] * shoulders) * 1.04 + 0.7];
}
/** Over the trunk, close to it, from one height to another. */
export function vest(b: Worn, c: Rgb, from = 0, to = 0.9) {
  b.kit.next().sheet(c, [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const q = from + (to - from) * k;
    const [x, deep, wide] = round(b, q);
    return Array.from({ length: 19 }, (_, n): V => { const t = (n / 18) * Math.PI * 2; return b.on([x + Math.cos(t) * deep, b.trunk * q, Math.sin(t) * wide]); });
  }));
}
/** Over one shoulder to the other hip, on the skin. */
export function sash(b: Worn, wide = 2, c: Rgb = [74, 50, 34]) {
  for (const s of BOTH) b.kit.next().rod(c, Array.from({ length: 11 }, (_, n): V => {
    const k = n / 10;
    const q = 0.93 - k * 0.75;
    const [x, deep, across] = round(b, q);
    const z = Math.max(-0.97, Math.min(0.97, 0.66 - k * 1.4));
    return b.on([x + s * Math.sqrt(1 - z * z) * deep, b.trunk * q, z * across]);
  }), wide * 0.8);
}

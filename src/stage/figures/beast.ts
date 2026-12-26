/** Beasts on four legs: a body by its measures, with a head, a tail and a coat of its own. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, shade } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, joint, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';

export interface BeastShape {
  fur: Rgb;
  /** Rump to shoulders, and how high the back is. */
  long: number; back: number;
  rump: number; chest: number;
  /** How thick a leg is; `paw`: the nails, or hooves. */
  legs: number; paw: Rgb | 'hooves' | null;
  /** From the shoulders to the middle of the head, and how thick. */
  neck: [number, number]; thick: number;
  /** So far something hangs below the middle of the head: a trunk. */
  hangs?: number;
  /** The middle of the head at (0, 0, 0), looking along x. */
  head(kit: Kit, f: Rgb, look: { hurt: boolean; shut: boolean; open: boolean }): void;
  /** `rise`: so far up from where it hangs, for who rears up. */
  tail?(kit: Kit, f: Rgb, from: V, sway: number, rise: number): void;
  coat?(kit: Kit, f: Rgb, top: (q: number) => V, thick: (q: number) => number): void;
}

export function buildBeast(kit: Kit, b: BeastShape, stance: Stance) {
  const { fur, rump, chest } = b;
  const down = stance === 'down';
  const open = stance === 'windup' || stance === 'strike' || stance === 'cast';
  const low = at({ kneel: 0.3, dodge: 0.16, hurt: 0.1 }, stance);
  const x0 = -b.long / 2 - 9 + at({ windup: 4, strike: 7, hurt: -5, dodge: -8 }, stance);
  const x1 = x0 + b.long;
  const y0 = (b.back - rump) * (1 - low);
  const y1 = (b.back - chest) * (1 - low * (stance === 'dodge' ? 1.8 : 1)) + 1;
  const whole = new THREE.Matrix4();
  // On its side, the legs away from the body.
  if (down) whole.makeRotationX(Math.PI / 2 - 0.12).setPosition(0, Math.max(rump, chest) * 0.8, -b.back * 0.45);
  // Up on the hind legs, or a little down over the forelegs.
  const pitch = at({ step1: 0.02, step2: -0.02, windup: Math.min(0.42, 24 / b.back), strike: 0.08, cast: 0.05, hurt: -0.05 }, stance);
  if (!down) whole.makeTranslation(x0, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(pitch)).multiply(new THREE.Matrix4().makeTranslation(-x0, 0, 0));

  kit.within(whole, () => {
    const step = at({ step1: 9, step2: -9 }, stance);
    const [hindZ, foreZ] = [rump * 0.52, chest * 0.5];
    const nails = (end: V) => {
      if (b.paw === 'hooves') return kit.limb([52, 42, 38], add(end, [0.5, -b.legs * 0.6, 0]), add(end, [0, b.legs * 0.8, 0]), b.legs * 1.05, b.legs * 0.75);
      kit.ball(shade(fur, 0.82), add(end, [b.legs * 0.6, 0, 0]), [b.legs * 1.45, b.legs * 0.72, b.legs]);
      if (b.paw) for (const z of [-1, 0, 1]) kit.spike(b.paw as Rgb, add(end, [b.legs * 1.7, -0.3, z * b.legs * 0.55]), add(end, [b.legs * 2.2 + 2, -b.legs * 0.5, z * b.legs * 0.6]), 1.2);
    };
    for (const [side, s] of [[1, step], [-1, -step]] as const) {
      const c = shade(fur, side > 0 ? 0.94 : 0.88);
      // Hind: the knee ahead, the hock behind.
      const hip: V = [x0 + 2, y0 + rump * 0.1, side * hindZ];
      const hindFoot: V = [x0 - 3 + (down ? 6 + side * 4 : -s), b.legs * 0.7, side * (hindZ + 1.5)];
      const drop = Math.hypot(hip[0] - hindFoot[0], hip[1] - hindFoot[1]);
      const [hock, foot] = joint(hip, hindFoot, drop * 0.58, drop * 0.5, [-1, 0, 0]);
      const thigh = add(hip, [3, -drop * 0.22, side * 0.6]);
      kit.next().ball(c, thigh, [rump * 0.56, Math.min(rump * 0.85, drop * 0.42), b.legs * 1.35]);
      kit.bone(c, add(thigh, [0, -drop * 0.12, 0]), hock, b.legs * 1.25, b.legs * 0.82);
      kit.next().bone(shade(c, 0.94), hock, foot, b.legs * 0.82, b.legs * 0.7);
      nails(foot);
      // Fore: up from the ground when it rears, the right one out when it strikes.
      const shoulder: V = [x1 - 1, y1 - chest * 0.15, side * foreZ];
      const straight = shoulder[1] - b.legs * 0.7;
      const reach: V = stance === 'windup' ? [13 + side * 4, straight * 0.42 + side * 5, 1] : stance === 'strike' ? (side > 0 ? [straight * 0.66, straight * 0.62, -2] : [3, 0, 0]) : stance === 'dodge' ? [9, 0, 2] : stance === 'kneel' ? [5, 0, 1] : [down ? 6 - side * 4 : s, 0, 0];
      const long = straight * (1 + low * 0.4);
      const [knee, hand] = joint(shoulder, [shoulder[0] + reach[0], b.legs * 0.7 + reach[1], side * (foreZ + 1) + reach[2] * side], long * 0.52, long * 0.52, [stance === 'windup' ? 0.4 : -0.6, stance === 'windup' ? -1 : 0, 0]);
      kit.next().ball(c, add(shoulder, [0, -chest * 0.12, side * 0.5]), [chest * 0.42, Math.min(chest * 0.66, straight * 0.45), b.legs * 1.25]);
      kit.bone(c, add(shoulder, [0, -chest * 0.3, side * 0.6]), knee, b.legs * 1.15, b.legs * 0.82);
      kit.next().bone(shade(c, 0.94), knee, hand, b.legs * 0.82, b.legs * 0.72);
      nails(hand);
    }

    // Rump, belly, chest; narrower than it is high.
    kit.next().ball(fur, [x0, y0, 0], [rump, rump, rump * 0.78]);
    kit.limb(fur, [x0, y0, 0], [x1, y1, 0], rump * 0.97, chest * 0.97, 0.78, Math.PI / 2);
    kit.ball(fur, [x1, y1, 0], [chest, chest, chest * 0.8]);
    kit.next().ball(shade(fur, 1.16), [(x0 + x1) / 2 + 3, (y0 + y1) / 2 - (rump + chest) * 0.3, 0], [b.long * 0.44, (rump + chest) * 0.2, chest * 0.52]);
    const thick = (q: number) => rump + (chest - rump) * q;
    const top = (q: number): V => [x0 + b.long * q, y0 + (y1 - y0) * q + thick(q), 0];
    b.coat?.(kit, fur, top, thick);
    b.tail?.(kit, fur, [x0 - rump * 0.86, y0 + rump * 0.34, 0], down ? 0 : step / 2 + at({ strike: 6, windup: 3, hurt: -6 }, stance), stance === 'windup' ? 26 : 0);

    const head: V = [
      x1 + b.neck[0] + at({ strike: 6, cast: -4, hurt: -4, dodge: 2, use: 5, windup: -2 }, stance),
      down ? y1 + b.neck[1] * 0.4 : Math.max(b.hangs ?? b.thick + 2, y1 + b.neck[1] + at({ windup: 2, strike: -4, cast: 7, hurt: -b.neck[1] * 0.4 - 4, use: -b.back * 0.42 }, stance)),
      0,
    ];
    kit.next().bone(fur, [x1 + chest * 0.2, y1 + chest * 0.2, 0], add(head, [-b.thick * 0.35, 0, 0]), b.thick * 1.3, b.thick * 0.88);
    const nod = at({ windup: -0.1, strike: -0.1, cast: 0.6, hurt: -0.25, use: -0.7, down: -0.1 }, stance);
    kit.next().within(new THREE.Matrix4().makeTranslation(...head).multiply(new THREE.Matrix4().makeRotationZ(nod)), () => b.head(kit, fur, { hurt: stance === 'hurt', shut: stance === 'hurt' || down, open }));
  });
}

// ---------- what heads are made of ----------

const TOOTH: Rgb = [248, 243, 226];
const MOUTH: Rgb = [112, 24, 34];
/** On the sides of the head, a little ahead. */
export const beastEyes = (kit: Kit, shut: boolean, p: V, r: number, c: Rgb, brow?: Rgb) => {
  kit.next();
  for (const s of BOTH) {
    const [x, y, z] = [p[0], p[1], p[2] * s];
    kit.kept(() => {
      if (shut) return kit.box(DARK, [x, y, z], [r * 1.7, r * 0.6, r * 1.4]);
      kit.ball(c, [x, y, z], r);
      kit.ball(DARK, [x + r * 0.62, y, z + s * r * 0.35], r * 0.6);
    });
    if (brow) kit.box(brow, [x + 0.2, y + r * 1.15, z], [r * 2.8, r * 0.7, r * 1.7], [0, 0, -0.35]);
  }
};
export const beastTeeth = (kit: Kit, x: number, y: number, z: number, long: number, r = 1.2) => {
  kit.kept(() => { for (const s of BOTH) kit.spike(TOOTH, [x, y, z * s], [x, y - long, z * s], r); });
};
export const ear = (kit: Kit, c: Rgb, from: V, to: V, r: number, inner: Rgb = shade(c, 0.6)) => {
  for (const s of BOTH) {
    kit.next().spike(c, [from[0], from[1], from[2] * s], [to[0], to[1], to[2] * s], r, 0.6);
    kit.spike(inner, [from[0] + r * 0.4, from[1], from[2] * s], [to[0] + 0.6, from[1] + (to[1] - from[1]) * 0.78, to[2] * s], r * 0.6, 0.6);
  }
};
const roundEar = (kit: Kit, c: Rgb, p: V, r: number, inner: Rgb = shade(c, 0.55)) => {
  for (const s of BOTH) {
    kit.next().ball(c, [p[0], p[1], p[2] * s], [r * 0.5, r, r]);
    kit.ball(inner, [p[0] + r * 0.32, p[1], p[2] * s], [r * 0.36, r * 0.64, r * 0.64]);
  }
};
/** Upper and lower jaw, `long` from the middle of the head; the lower one falls open. */
const jaws = (kit: Kit, c: Rgb, long: number, r: number, open: boolean, nose: Rgb, under = shade(c, 1.25)) => {
  kit.limb(c, [2, -0.5, 0], [long, -2.6, 0], r, r * 0.62);
  kit.ball(c, [long, -2.6, 0], r * 0.62);
  kit.next();
  const drop = open ? long * 0.42 : 1.6;
  if (open) kit.limb(MOUTH, [4, -r * 0.55, 0], [long * 0.9, -r * 0.5 - drop * 0.5, 0], r * 0.6, r * 0.42);
  kit.next().limb(under, [2, -r * 0.6, 0], [long * 0.86, -r * 0.62 - drop, 0], r * 0.68, r * 0.42);
  kit.ball(under, [long * 0.86, -r * 0.62 - drop, 0], r * 0.42);
  kit.next().ball(nose, [long + r * 0.5, -1.4, 0], [r * 0.3, r * 0.3, r * 0.38]);
  beastTeeth(kit, long * 0.96, -r * 0.62 - 1.4, r * 0.38, open ? 5 : 2.6);
  if (open) { beastTeeth(kit, long * 0.68, -r * 0.62 - 1, r * 0.5, 3.6); for (const s of BOTH) kit.spike(TOOTH, [long * 0.84, -r * 0.5 - drop, s * r * 0.3], [long * 0.84, -r * 0.5 - drop + 4.4, s * r * 0.3], 1.1); }
};
/** A row of tufts along the back. */
export const mane = (c: Rgb, n: number, high: number, from = 0, to = 1): NonNullable<BeastShape['coat']> => (kit, _f, top, thick) => {
  for (let k = 0; k < n; k++) {
    const q = from + ((to - from) * k) / (n - 1);
    kit.next();
    for (const z of [-0.36, 0, 0.36]) kit.spike(shade(c, (k + (z ? 1 : 0)) % 2 ? 1 : 0.82), add(top(q), [2, -4 - Math.abs(z) * 5, z * thick(q)]), add(top(q), [-6, high * (z ? 0.55 : 1), z * thick(q) * 1.25]), 4.4);
  }
};
export const brush = (r: number, long: number, tip?: Rgb): NonNullable<BeastShape['tail']> => (kit, f, [x, y, z], sway) => {
  const c = shade(f, 0.86);
  const end: V = [x - long * 0.62, y - long * 0.62, z + sway];
  kit.next().pipe(c, bend(5, [x + 5, y, z], [x - long * 0.35, y + 3, z], [x - long * 0.5, y - long * 0.2, z + sway * 0.6], end), r * 0.6, r);
  kit.spike(tip ?? shade(c, 0.8), end, [end[0] - r * 1.6, end[1] - r * 2.4, end[2] + sway * 0.3], r);
};
export const cord = (r: number, long: number, c?: Rgb, tuft?: Rgb): NonNullable<BeastShape['tail']> => (kit, f, [x, y, z], sway) => {
  const points = bend(7, [x + 4, y, z], [x - long * 0.5, y + 2, z], [x - long * 0.35, y - long * 0.7, z + sway], [x - long * 0.75, y - long * 0.62, z + sway * 1.6]);
  kit.next().pipe(c ?? shade(f, 0.84), points, r, r * 0.6);
  if (tuft) kit.next().ball(tuft, points.at(-1)!, [r * 1.7, r * 2.4, r * 1.7]);
};

export const dog = (long: number, earUp: number, brow: Rgb, eye: Rgb): BeastShape['head'] => (kit, f, { shut, open }) => {
  kit.ball(f, [0, 0, 0], [11, 10.4, 9.8]);
  jaws(kit, f, long, 6.6, open, DARK);
  ear(kit, f, [-3, 6, 5.6], [-5, 6 + earUp, 7], 4.4, [92, 74, 80]);
  beastEyes(kit, shut, [6.6, 3.4, 5.8], 2.2, eye, brow);
};
const cat = (more?: (kit: Kit, f: Rgb) => void, fang = 0): BeastShape['head'] => (kit, f, look) => {
  kit.ball(f, [0, 0, 0], [12, 11.4, 11.6]);
  jaws(kit, f, 13.5, 7.4, look.open, [70, 40, 44], [240, 230, 212]);
  if (fang) { kit.next(); beastTeeth(kit, 13.6, -5, 3.6, fang, 1.7); }
  roundEar(kit, f, [-3, 10.4, 7.4], 4.4);
  beastEyes(kit, look.shut, [7.6, 3.4, 6.2], 2.2, [240, 206, 70], shade(f, 0.6));
  more?.(kit, f);
};
/** Long in the face, with the neck's hair falling to one side. */
export const grazer = (c: { mane?: Rgb; muzzle?: Rgb }, more?: (kit: Kit, f: Rgb) => void): BeastShape['head'] => (kit, f, { shut, open }) => {
  kit.ball(f, [0, 0, 0], [9.4, 9, 7.4]);
  kit.limb(f, [2, -1, 0], [17, -9, 0], 7, 4.8);
  kit.next().ball(c.muzzle ?? shade(f, 0.72), [17.4, -9.4, 0], [4.8, 4.6, 4.8]);
  for (const s of BOTH) kit.ball(DARK, [20.6, -8, s * 2.4], 1.1);
  if (open) kit.next().ball(MOUTH, [16, -13.6, 0], [4.4, 2, 3]);
  ear(kit, f, [-4, 6, 4.2], [-5, 15, 6], 2.8);
  beastEyes(kit, shut, [5.6, 2, 6], 1.9, [60, 38, 26]);
  if (c.mane) {
    kit.next();
    for (const [x, y] of [[2, 9], [-4, 9], [-9, 5], [-12, -1], [-15, -8], [-18, -15]] as const) for (const z of [-1, 0, 1]) kit.spike(shade(c.mane, z ? 1 : 1.15), [x, y - 1, z * 2], [x - 7, y + (z ? -10 : 4), z * 7.4], 4.2);
  }
  more?.(kit, f);
};

const RAT: Rgb = [126, 106, 90];
const WOLF: Rgb = [126, 130, 142];
const BOAR: Rgb = [112, 78, 56];
const BEAR: Rgb = [104, 74, 52];
const CLAW: Rgb = [230, 222, 204];

const wolf: BeastShape = {
  fur: WOLF, long: 47, back: 64, rump: 13.5, chest: 17.5, legs: 4.6, paw: [226, 220, 206], neck: [21, 17], thick: 10,
  head: dog(20, 14, shade(WOLF, 0.5), [255, 204, 70]),
  tail: brush(5.4, 28),
  coat(kit, f, top, thick) {
    mane(shade(f, 0.74), 8, 5)(kit, f, top, thick);
    // The thick fur of neck and chest.
    for (let k = 0; k < 9; k++) { const t = (k / 8 - 0.5) * 2.6; kit.next().spike(shade(f, k % 2 ? 1.24 : 1.1), add(top(1), [7, -10 - Math.cos(t) * 6, Math.sin(t) * 9]), add(top(1), [12 + Math.cos(t) * 2, -24 - Math.cos(t) * 5, Math.sin(t) * 13]), 5); }
  },
};
const bear: BeastShape = {
  fur: BEAR, long: 44, back: 70, rump: 22, chest: 25, legs: 7.6, paw: [236, 226, 204], neck: [29, 6], thick: 16,
  head(kit, f, { shut, open }) {
    kit.ball(f, [0, 0, 0], [14.6, 13.6, 14]);
    jaws(kit, shade(f, 1.42), 18, 8, open, DARK, shade(f, 1.2));
    roundEar(kit, f, [-4, 12.6, 9.6], 5.4);
    beastEyes(kit, shut, [10.4, 4.4, 6.4], 2.2, open ? [255, 170, 60] : [236, 214, 170], shade(f, 0.5));
  },
  tail(kit, f, p) { kit.next().ball(shade(f, 0.75), p, 5.4); },
};
const boar: BeastShape = {
  fur: BOAR, long: 41, back: 57, rump: 17, chest: 22, legs: 4.8, paw: 'hooves', neck: [25, -3], thick: 14, hangs: 27,
  head(kit, f, { shut, open }) {
    kit.ball(f, [0, 0, 0], [13.6, 13, 11.4]);
    kit.limb(f, [3, -1, 0], [22, -6, 0], 10, 6);
    if (open) kit.next().ball(MOUTH, [15, -12.4, 0], [6.4, 3, 4.6]);
    kit.next().limb([206, 142, 126], [21, -5.6, 0], [24.6, -6.6, 0], 6.4, 6.2);
    for (const s of BOTH) {
      kit.ball(DARK, [25, -6.4, s * 2.4], [0.9, 1.7, 1.2]);
      kit.next().pipe([248, 243, 226], [[14, -9, s * 6.6], [18.4, -9, s * 9.4], [20.6, -3.6, s * 10.4]], 2, 1.5);
      kit.spike([248, 243, 226], [20.4, -4, s * 10.3], [19.4, 4.6, s * 10], 1.6);
    }
    ear(kit, f, [-4, 8, 7], [-6, 20, 11], 4.4, [170, 112, 100]);
    beastEyes(kit, shut, [7.6, 4, 8], 1.9, [255, 130, 60], shade(f, 0.45));
  },
  tail: cord(1.6, 15),
  coat: mane([64, 44, 36], 9, 10),
};
/** `bare`: the skin of its tail, ears and paws, where that is no rat's own. */
export const ratOf = (bare?: Rgb): BeastShape => ({
  fur: RAT, long: 38, back: 44, rump: 20, chest: 15, legs: 4, paw: bare ?? [226, 170, 160], neck: [19, 2], thick: 9.4, hangs: 25,
  head(kit, f, { shut, open }) {
    kit.ball(f, [0, 0, 0], [11.4, 10, 9.6]);
    kit.spike(f, [2, -1, 0], [30, -4.6, 0], 9.4);
    kit.next().ball([232, 150, 146], [26.6, -4, 0], 2.6);
    if (open) kit.next().ball(MOUTH, [15, -8, 0], [7, 2.4, 3.4]);
    kit.next();
    beastTeeth(kit, 21.6, -6, 1.2, 5, 1.1);
    roundEar(kit, f, [-5, 11.4, 8.6], 8, bare ?? [222, 152, 144]);
    beastEyes(kit, shut, [9.4, 2.6, 5.6], 2.2, [220, 40, 40]);
    kit.next();
    for (const s of BOTH) for (const y of [-2, 1]) kit.rod([220, 214, 204], [[20, -5, s * 2.6], [18, -5 + y * 2, s * 12]], 0.45);
  },
  tail(kit, _f, [x, y, z], sway, rise) { kit.next().pipe(bare ?? [214, 146, 138], bend(8, [x + 6, y - 6, z], [x - 16, y - 22, z], [x - 14, y - 12 + rise / 2, z + sway * 2], [x - 30, y - 17 + rise, z + sway * 3]), 2.6, 0.9); },
});

const DEER: Rgb = [150, 104, 66];
const ANTLER: Rgb = [214, 196, 160];
/** By the end of their picture's name: Crit and Run's own first, then those of D&D (monsterSprite.ts, FOUR_LEGS). */
export const BEAST_SHAPES = {
  rat: ratOf(), wolf, boar, bear,
  hyena: { ...wolf, fur: [168, 138, 92], back: 62, chest: 18, rump: 12, tail: brush(3.6, 18, [60, 46, 38]), head: dog(17, 9, [80, 60, 44], [230, 190, 90]), coat(kit, f, top, thick) { mane([92, 70, 50], 9, 7, 0.2)(kit, f, top, thick); for (const [q, y, s] of [[0.1, 10, 1], [0.3, 14, 1], [0.5, 9, 1], [0.7, 15, 1], [0.15, 13, -1], [0.4, 8, -1], [0.6, 14, -1]] as const) kit.next().ball([96, 72, 50], add(top(q), [0, -y, s * thick(q) * 0.72]), [3, 3, 2.4]); } },
  lion: { fur: [206, 160, 92], long: 50, back: 62, rump: 15, chest: 18, legs: 5.4, paw: CLAW, neck: [24, 11], thick: 11, tail: cord(2, 36, undefined, [112, 66, 36]), head: cat((kit) => {
    for (const ring of [0, 1]) for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; if (k % 2 === 0) kit.next(); const r = 12 - ring; kit.spike(shade([134, 78, 40], k % 2 ? 1 : 1.2), [-2 - ring * 4, Math.cos(t) * r * 0.7, Math.sin(t) * r * 0.7], [-6 - ring * 7, Math.cos(t) * (r + 10 - ring * 2), Math.sin(t) * (r + 9)], 6); }
  }) },
  tiger: { fur: [222, 136, 58], long: 52, back: 60, rump: 15, chest: 17, legs: 5.4, paw: CLAW, neck: [23, 9], thick: 10.6, tail: cord(2.6, 36), head: cat((kit) => { kit.next(); for (const x of [2, -3, -8]) kit.limb([44, 32, 30], [x, 10.6 - Math.abs(x) * 0.1, -4], [x, 10.6 - Math.abs(x) * 0.1, 4], 1.2, 1.2); for (const s of BOTH) for (const y of [-1, -5]) kit.limb([44, 32, 30], [0, y, s * 11.4], [6, y + 1, s * 10], 1.1, 0.7); }), coat: stripes([44, 32, 30], 8) },
  sabre: { fur: [178, 132, 84], long: 48, back: 64, rump: 15, chest: 21, legs: 6.4, paw: CLAW, neck: [25, 10], thick: 13, tail: cord(2.6, 14), head: cat(undefined, 15), coat: mane([134, 92, 58], 6, 4, 0.5) },
  horse: { fur: [142, 92, 58], long: 52, back: 78, rump: 17, chest: 18, legs: 4.6, paw: 'hooves', neck: [27, 25], thick: 9.6, tail: brush(4.6, 32, [54, 40, 34]), head: grazer({ mane: [54, 40, 34] }) },
  unicorn: { fur: [236, 234, 240], long: 52, back: 78, rump: 17, chest: 18, legs: 4.4, paw: 'hooves', neck: [27, 25], thick: 9.4, tail: brush(4.6, 32, [214, 176, 226]), head: grazer({ mane: [214, 176, 226], muzzle: [226, 196, 204] }, (kit) => { kit.next().spike([246, 220, 140], [5, 7, 0], [18, 23, 0], 2.6); }) },
  deer: { fur: DEER, long: 44, back: 70, rump: 14, chest: 15, legs: 3.6, paw: 'hooves', neck: [21, 25], thick: 7.6, tail(kit, f, p) { kit.next().spike(shade(f, 0.8), p, add(p, [-8, 1, 0]), 3.6); }, head: grazer({}, (kit) => {
    for (const s of BOTH) { kit.next().pipe(ANTLER, [[-2, 7, s * 3], [-7, 15, s * 9], [-4, 25, s * 14], [2, 30, s * 13]], 1.8, 1); kit.spike(ANTLER, [-6, 14, s * 8.4], [3, 21, s * 8], 1.4); kit.spike(ANTLER, [-4.6, 24, s * 13.6], [-12, 32, s * 17], 1.4); }
  }) },
  goat: { fur: [212, 204, 190], long: 38, back: 56, rump: 14, chest: 15, legs: 3.6, paw: 'hooves', neck: [19, 14], thick: 8, tail(kit, f, p) { kit.next().spike(f, p, add(p, [-7, 6, 0]), 3); }, head: grazer({}, (kit, f) => {
    for (const s of BOTH) kit.next().pipe([120, 104, 86], [[-1, 7, s * 3], [-5, 17, s * 5], [-13, 21, s * 8], [-19, 15, s * 10]], 2.6, 1);
    kit.next().spike(shade(f, 0.86), [14, -12, 0], [11, -23, 0], 3);
  }) },
  elephant: { fur: [140, 138, 144], long: 48, back: 84, rump: 26, chest: 27, legs: 8.6, paw: null, neck: [32, 8], thick: 16, hangs: 49, tail: cord(1.6, 26, undefined, [70, 66, 70]), head(kit, f, { shut, open }) {
    kit.ball(f, [0, 0, 0], [15, 17, 14]);
    const up = open ? 1 : 0;
    kit.next().pipe(f, bend(8, [10, -4, 0], [22, -8, 0], [up ? 24 : 20, up ? -14 : -30, 0], [up ? 36 : 24, up ? 10 : -42, 0]), 6.4, 3);
    for (const s of BOTH) {
      kit.next().pipe([246, 238, 214], bend(4, [9, -9, s * 7], [18, -16, s * 9], [26, -16, s * 9], [30, -8, s * 8]), 2.6, 0.9);
      kit.next().ball(shade(f, 0.92), [-7, 1, s * 18], [3, 17, 11]);
      kit.ball(shade(f, 1.12), [-5, 0, s * 18], [2.4, 13, 8]);
    }
    beastEyes(kit, shut, [10.6, 3, 9], 1.8, [230, 210, 170], shade(f, 0.7));
  } },
  beast: { ...bear, fur: [118, 100, 82], long: 48, back: 62, rump: 16, chest: 20, legs: 5.8, neck: [24, 9], thick: 12, head: dog(18, 8, [60, 48, 40], [240, 200, 90]), tail: brush(4.4, 24), coat: mane([84, 68, 54], 9, 6) },
} satisfies Record<string, BeastShape>;
export type BeastName = keyof typeof BEAST_SHAPES;

function stripes(c: Rgb, n: number): NonNullable<BeastShape['coat']> {
  return (kit, _f, top, thick) => {
    for (let k = 0; k < n; k++) {
      const q = -0.06 + (1.12 * k) / (n - 1);
      const r = thick(q);
      kit.next().rod(c, Array.from({ length: 9 }, (_, i): V => { const t = (i / 8 - 0.5) * 3.4; return add(top(q), [Math.sin(i * 1.4) * 1.2, -r + Math.cos(t) * (r + 0.4), Math.sin(t) * (r * 0.79 + 0.4)]); }), 1.3);
    }
  };
}

/** A D&D animal by its picture. */
export const animalOf = (slug: string): BeastName =>
  /lion/.test(slug) ? 'lion' : /saber/.test(slug) ? 'sabre' : /tiger/.test(slug) ? 'tiger' : /(^|-)(wolf|bear|boar|horse|unicorn|deer|goat|hyena|elephant|rat)/.exec(slug)?.[2] as BeastName | undefined ?? 'beast';

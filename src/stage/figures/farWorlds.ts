/** Who lives on worlds that nobody has charted. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, shade } from '../people.js';
import { BEAST_SHAPES, beastEyes, beastTeeth, cord, type BeastShape } from './beast.js';
import { placed, round, made, upright, type Build } from './city.js';
import { BOTH } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, maw, type Monster } from './monster.js';
import { at, type Stance } from './person.js';
import { BEAT, roars, shut, skinWings } from './wild.js';
import { beast, glows } from './west.js';

const TOOTH: Rgb = [248, 243, 226];
const MOUTH: Rgb = [98, 22, 38];
const CLAW: Rgb = [214, 204, 184];
const AMBER: Rgb = [255, 160, 46];

/** As a potter would: along these points, each so thick. */
export const swell = (kit: Kit, c: Rgb, points: V[], r: (q: number) => number) => {
  const n = points.length - 1;
  points.forEach((p, i) => { kit.ball(c, p, r(i / n)); if (i) kit.limb(c, points[i - 1]!, p, r((i - 1) / n), r(i / n)); });
};
/** Rings round a body that is bent along these points: every one a plate of its own. */
const rings = (kit: Kit, c: Rgb, points: V[], r: (q: number) => number, dark = 0.8) => {
  const n = points.length - 1;
  for (let i = 0; i < n; i++) kit.next().limb(i % 2 ? c : shade(c, dark), points[i]!, points[i + 1]!, r(i / n) * 1.06, r((i + 1) / n) * 0.94);
};
/** Nose ahead, in the water or over the ground; on its side when it is dead. */
const swims = (kit: Kit, stance: Stance, up: number, low: number, build: () => void) => {
  if (stance === 'down') return kit.within(new THREE.Matrix4().makeTranslation(0, low, 0).multiply(new THREE.Matrix4().makeRotationX(1.4)), build);
  placed(kit, stance, { up, lean: 0.8 }, build);
};
/** A row of teeth round a mouth that looks along x. */
const teethRound = (kit: Kit, middle: V, r: number, n: number, long: number, thick = 1.4) => glows(kit, () => round(n, (c, s) => kit.spike(TOOTH, add(middle, [0, c * r, s * r]), add(middle, [long, c * r * 0.42, s * r * 0.42]), thick)));

/** Feet that are set beside the body, `rows` of [how far ahead, how far out]. Whoever is dead has drawn them in. */
function manyLegs(kit: Kit, stance: Stance, c: Rgb, { x, y, wide, rows, thigh, shin, r, nail }: { x: number; y: number; wide: number; rows: readonly (readonly [number, number])[]; thigh: number; shin: number; r: number; nail: Rgb }) {
  const down = stance === 'down';
  for (const s of BOTH) for (const [n, [a, out]] of rows.entries()) {
    const from: V = [x + a * 0.3, y, s * wide];
    const step = at({ step1: 7, step2: -7 }, stance) * (n % 2 ? 1 : -1) * s;
    const foremost = n === 0;
    let foot: V = down ? [x + a * 0.5, y + 22, s * (wide + 4)] : [x + a + step, 1.4, s * out];
    if (foremost && (stance === 'windup' || stance === 'cast')) foot = [x + a * 0.8 + 6, y + 34, s * out * 0.7];
    if (foremost && stance === 'strike') foot = [x + a + 18, s > 0 ? 12 : 26, s * out * 0.34];
    const [knee, end] = joint(from, foot, down ? thigh * 0.5 : thigh, down ? shin * 0.5 : shin, down ? [a > 0 ? 1 : -1, 0, s] : [a * 0.006, 1, s * 0.25]);
    kit.next().bone(c, from, knee, r, r * 0.8);
    kit.next().limb(shade(c, 0.78), knee, between(knee, end, 0.8), r * 0.86, r * 0.5);
    glows(kit, () => kit.next().spike(nail, between(knee, end, 0.72), end, r * 0.62));
    kit.next().spike(shade(c, 1.24), knee, add(knee, [0, r * 2.2, s * r]), r * 0.7);
  }
}

// ---------- on four legs ----------

/** With a head like that, nobody drinks from the ground: it would leave its photo. */
export const headUp = (s: Stance): Stance => (s === 'use' ? 'cast' : s);
const LEAF: Rgb = [92, 138, 62];
const frond = (kit: Kit, c: Rgb, from: V, to: V, wide: number) => { const m = between(from, to, 0.5); kit.next().sheet(c, [[add(from, [0, 0, -wide * 0.3]), add(from, [0, 0, wide * 0.3])], [add(m, [-1, 2, -wide]), add(m, [-1, 2, wide])], [to, to]]); };
/** Long jaws on a flat head; the lower one falls open. */
export const longJaws = (kit: Kit, c: Rgb, long: number, r: number, open: boolean, belly: Rgb) => {
  kit.limb(c, [2, 0, 0], [long, -1.6, 0], r, r * 0.6, 0.72, Math.PI / 2); kit.ball(c, [long, -1.6, 0], [r * 0.6, r * 0.44, r * 0.6]);
  for (const s of BOTH) kit.ball(DARK, [long + 1.4, 1.2, s * r * 0.3], 1);
  const drop = open ? long * 0.44 : 3;
  if (open) kit.next().limb(MOUTH, [3, -3, 0], [long * 0.86, -2 - drop * 0.5, 0], r * 0.72, r * 0.4);
  kit.next().limb(belly, [1, -r * 0.5, 0], [long * 0.92, -r * 0.34 - drop, 0], r * 0.82, r * 0.44);
  kit.next(); for (const q of [0.45, 0.62, 0.78, 0.94]) beastTeeth(kit, long * q, -r * 0.3, r * (0.92 - q * 0.42), open ? 4.6 : 3, 1.2);
};
/** Leaves grow on it: in the grass there is nothing to see but the eyes. */
const leafyLizard = beast((accent) => ({
  fur: LEAF, made: 'scale', long: 58, back: 34, rump: 13, chest: 14, legs: 4.8, paw: CLAW, neck: [23, 2], thick: 9.4, hangs: 20,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 1, 0], [11, 8.4, 10]); longJaws(kit, f, 25, 9, open, [178, 190, 126]);
    for (const [y, z] of [[9, 5], [11, 0], [9, -5]] as const) frond(kit, [138, 178, 84], [-3, 5, z], [-17, y + 11, z * 2.6], 4);
    beastEyes(kit, closed, [6.4, 7, 6], 2.2, [255, 214, 70], shade(f, 0.6));
  },
  tail(kit, f, p, sway, rise) { const points = bend(9, add(p, [10, -2, 0]), add(p, [-14, rise * 0.4, 0]), add(p, [-22, -12 + rise * 0.9, sway]), add(p, [-32, -9 + rise, 6 + sway * 2])); swell(kit.next(), f, points, (q) => 9 - q * 7); points.slice(2).forEach((q, n) => frond(kit, n % 2 ? [138, 178, 84] : [66, 108, 56], q, add(q, [-11, 10 - n * 0.6, n % 2 ? 7 : -7]), 3)); },
  coat(kit, _f, top, thick) {
    for (let n = 0; n < 24; n++) { const q = 1.06 - (n / 24) * 1.1; const z = Math.sin(n * 2.4); const from = add(top(q), [0, -2 - Math.abs(z) * 4, z * thick(q) * 0.7]); frond(kit, [[138, 178, 84], [66, 108, 56], [178, 184, 92]][n % 3] as Rgb, from, add(from, [-13 - (n % 4) * 2, 11 + (n % 3) * 3 - Math.abs(z) * 5, z * 11]), 3.8); }
    // One flower.
    for (const z of [0, 3, -3]) kit.next().ball(accent, add(top(0.62), [z ? -2 : 3, 13, z]), 3);
  },
}), headUp);

const [ROCK, SLATE]: [Rgb, Rgb] = [[178, 150, 110], [98, 92, 106]];
/** Mostly armor, and mostly in peace. */
const platedBack = beast((accent) => ({
  fur: ROCK, made: 'hide', long: 47, back: 66, rump: 23, chest: 25, legs: 9.4, paw: [92, 78, 64], neck: [27, -9], thick: 15, hangs: 24,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [15, 13, 13.6]); kit.limb(f, [3, -2, 0], [20, -6, 0], 11.4, 8.4); kit.ball(f, [20, -6, 0], [8, 7.4, 8.8]);
    kit.next().limb([204, 184, 148], [4, -11, 0], [19, open ? -18 : -13, 0], 8, 6);
    // What it runs people over with.
    kit.next().limb(shade(f, 0.7), [5, 10, 0], [16, 5, 0], 10, 8.4, 0.5); glows(kit, () => { kit.next().spike([226, 212, 178], [18, 0, 0], [28, 11, 0], 4.6); kit.next().spike([226, 212, 178], [9, 8, 0], [14, 18, 0], 3.6); });
    for (const s of BOTH) { kit.ball(DARK, [26.6, -4, s * 3], 1.2); kit.next().spike(shade(f, 0.76), [-5, 5, s * 11], [-13, 12, s * 18], 5, 0.6); }
    beastEyes(kit, closed, [9, 1.6, 10.8], 1.9, [70, 48, 30], shade(f, 0.6));
  },
  tail: cord(6, 26),
  coat(kit, _f, top, thick) {
    // Slabs over the back, each over the next.
    for (let n = 0; n < 6; n++) {
      const q = 1.1 - n * 0.23; const r = thick(q) + 1.6; const c = n % 2 ? SLATE : shade(SLATE, 1.2);
      const arc = (dx: number, k: number): V[] => Array.from({ length: 11 }, (_, i) => { const t = (i / 10 - 0.5) * 2.7; return add(top(q), [dx - Math.abs(t) * 2, -thick(q) + Math.cos(t) * r * k, Math.sin(t) * r * 0.86 * k]); });
      kit.next().sheet(c, [arc(8, 1), arc(-1, 1.13), arc(-7, 1.02)]);
      glows(kit, () => { for (const i of [2, 5, 8]) kit.next().spike(shade(SLATE, 0.66), arc(-1, 1.08)[i]!, arc(-5, 1.38)[i]!, i === 5 ? 4.4 : 3.2); });
    }
    kit.next().ball(accent, add(top(0.52), [0, thick(0.52) * 0.16, 0]), [6, 4, 6]);
  },
}), headUp);

const BRIAR: Rgb = [96, 82, 60];
/** A thicket with a bear in it. */
const brambleBear = beast((accent) => ({
  ...(BEAST_SHAPES.bear as BeastShape), fur: [104, 94, 78], back: 72, chest: 26, legs: 8.4,
  coat(kit, _f, top, thick) {
    for (let n = 0; n < 34; n++) { const q = -0.12 + (n % 12) * 0.11; const t = ((n * 5) % 9) / 4 - 1; const r = thick(q); const from = add(top(q), [0, -r + Math.cos(t * 1.35) * r * 0.9, Math.sin(t * 1.35) * r * 0.72]); if (n % 2) kit.next(); kit.spike(n % 3 ? BRIAR : shade(BRIAR, 1.4), from, add(from, [-7, Math.cos(t * 1.35) * 15 + 1, Math.sin(t * 1.35) * 14]), 2.8); }
    // The branches went round it, and stayed.
    for (const s of BOTH) for (const [a, b, up] of [[-0.1, 0.62, 5], [0.3, 1.12, 4]] as const) { const line = bend(8, add(top(a), [0, -thick(a) * 1.5, s * thick(a) * 0.72]), add(top(a), [6, up, s * thick(a) * 0.98]), add(top(b), [-8, up, s * thick(b) * 0.8]), add(top(b), [0, -thick(b) * 1.4, s * thick(b) * 0.84])); kit.next().pipe(shade(BRIAR, 0.74), line, 2.5, 1.7); line.forEach((p, k) => { if (k % 2) kit.next().spike(CLAW, p, add(p, [k % 4 === 1 ? 5 : -5, 5, s * 6]), 1.5); else kit.next().ball(LEAF, add(p, [0, 2, s * 2]), [3.4, 1.4, 2.6]); }); }
    for (const [z, x] of [[0, 14], [9, 9], [-9, 9]] as const) kit.next().spike(shade(BRIAR, 1.4), add(top(1.05), [2, -4, z]), add(top(1.05), [x - 6, 15, z * 1.9]), 3.6);
    // Berries.
    for (const [q, z] of [[0.2, 0.8], [0.52, -0.8], [0.8, 0.8], [0.36, -0.8], [0.6, 0.2]] as const) kit.next().ball(accent, add(top(q), [0, z === 0.2 ? 5 : -thick(q) * 0.36, z * thick(q) * 1.02]), 3);
  },
}));

const WARN: Rgb = [244, 204, 44];
/** Yellow, so that nobody can say they were not told. */
const yellowSpines = beast((accent) => ({
  fur: WARN, long: 42, back: 47, rump: 14, chest: 16, legs: 5, paw: [70, 58, 40], neck: [22, 6], thick: 10, hangs: 20,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [12, 10.4, 10.4]); longJaws(kit, f, 21, 9, open, [250, 232, 160]);
    // A throat to shriek with.
    if (open) kit.next().ball([232, 108, 70], [2, -12, 0], [8, 7, 8]);
    for (const [y, z, x] of [[23, 0, -11], [18, 9, -14], [18, -9, -14], [6, 15, -15], [6, -15, -15]] as const) kit.next().spike([198, 142, 34], [-3, 5, z * 0.5], [x, y, z], 3.2);
    beastEyes(kit, closed, [6.8, 4.4, 7.2], 2.4, [224, 60, 40], [170, 116, 30]);
  },
  tail(kit, f, p, sway, rise) { const points = bend(9, add(p, [8, -2, 0]), add(p, [-18, 3, 0]), add(p, [-30, -16 + rise * 0.3, sway]), add(p, [-44, -12 + rise * 0.5, sway * 2])); swell(kit.next(), f, points, (q) => 9 - q * 7.4); points.slice(1).forEach((q, n) => kit.next().spike([198, 142, 34], q, add(q, [-7, 11 - n * 0.6, 0]), 2.8)); },
  coat(kit, f, top, thick) {
    for (let n = 0; n < 9; n++) { const q = 1.12 - n * 0.14; for (const z of [0, 1, -1]) { const from = add(top(q), [0, -3 - Math.abs(z) * 4, z * thick(q) * 0.6]); kit.next().spike(z ? shade(f, 0.72) : [198, 142, 34], from, add(from, [-9, z ? 9 : 17, z * 10]), z ? 2.6 : 3.6); } }
    for (const s of BOTH) for (const [q, y] of [[0.1, 14], [0.42, 12], [0.74, 16]] as const) kit.next().ball(accent, add(top(q), [0, -y, s * thick(q) * 0.72]), [3.4, 2.6, 1.6]);
  },
}));

const HIDE: Rgb = [122, 146, 140];
const HONEY: Rgb = [255, 190, 76];
/** Its folds keep the cold out, and something sweet and warm in. */
const foldedHide = beast((accent) => ({
  fur: HIDE, made: 'hide', long: 46, back: 68, rump: 25, chest: 26, legs: 9.6, paw: 'hooves', neck: [27, -8], thick: 17, hangs: 27,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 2, 0], [15, 14, 14]); kit.limb(f, [3, -1, 0], [19, -6, 0], 12, 12.6); kit.ball(f, [20, -6, 0], [9, 10, 13.4]);
    kit.next().ball(shade(f, 1.24), [18, open ? -21 : -15, 0], [10, 5, 11]); if (open) kit.next().ball(MOUTH, [19, -14, 0], [8, 5, 9]);
    glows(kit, () => { for (const s of BOTH) kit.next().spike(TOOTH, [23, open ? -19 : -14, s * 8], [25, open ? -9 : -7, s * 9], 2.4); });
    for (const s of BOTH) { kit.ball(DARK, [27.4, -1, s * 5], [1.4, 1.2, 1.8]); kit.next().ball(shade(f, 0.8), [-6, 14, s * 10], [2.8, 4.4, 4]); }
    for (const y of [11, 7]) kit.next().rod(shade(f, 0.7), [[3, y - 2, 12], [8, y + 3, 6], [9, y + 4, 0], [8, y + 3, -6], [3, y - 2, -12]], 1.3);
    beastEyes(kit, closed, [10, 6, 10], 2, [60, 44, 34], shade(f, 0.66));
  },
  tail: cord(3, 15),
  coat(kit, f, top, thick) {
    for (const q of [-0.1, 0.18, 0.46, 0.74, 1.02]) { const r = thick(q); kit.next().rod(shade(f, 0.72), Array.from({ length: 11 }, (_, i): V => { const t = (i / 10 - 0.5) * 3.9; return add(top(q), [Math.sin(i) * 1.4, -r + Math.cos(t) * (r + 0.7), Math.sin(t) * (r * 0.79 + 0.8)]); }), 2.1); }
    // Where the young ones drink.
    glows(kit, () => { for (const s of BOTH) for (const [q, y, r] of [[0.06, 20, 5.6], [0.3, 28, 5], [0.6, 24, 6], [0.88, 31, 4.6]] as const) { const p = add(top(q), [0, -y, s * thick(q) * 0.76]); kit.next().ball(HONEY, p, [r, r * 1.2, r * 0.8]); kit.ball([255, 236, 180], add(p, [1, r * 0.4, s * r * 0.6]), r * 0.3); } });
    kit.next().ball(accent, add(top(0.5), [0, 0.6, 0]), [8, 2, 6]);
  },
}), headUp);

// ---------- on many legs ----------

const PLUM: Rgb = [138, 82, 134];
/** Up there is the body. What is down here is only where it stings. */
const stiltStinger: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const y = at({ idle: 72, step1: 74, step2: 70, windup: 78, strike: 62, cast: 74, hurt: 60, down: 17, dodge: 62, kneel: 44, use: 60 }, stance);
  const x = at({ windup: -7, strike: 10, hurt: -6, dodge: -9 }, stance);
  manyLegs(kit, stance, PLUM, { x, y: y - 4, wide: 10, rows: [[38, 34], [12, 48], [-20, 46], [-46, 30]], thigh: 46, shin: 62, r: 4.4, nail: [236, 214, 170] });
  kit.next().ball(PLUM, [x - 18, y + 7, 0], [24, 16, 18]); kit.next().ball(shade(PLUM, 1.2), [x + 6, y, 0], [17, 13, 15]);
  for (const [q, r] of [[-34, 12], [-24, 15], [-12, 15]] as const) kit.next().rod(shade(PLUM, 0.64), Array.from({ length: 9 }, (_, n): V => { const t = (n / 8 - 0.5) * 3; return [x + q, y + 7 + Math.cos(t) * r * 1.06, Math.sin(t) * r * 1.14]; }), 2);
  for (const [px, z] of [[-32, 5], [-24, -7], [-14, 7], [-20, 0], [-8, -6]] as const) kit.next().spike(shade(PLUM, 1.4), [x + px, y + 18, z], [x + px - 6, y + 29, z * 1.4], 3);
  const open = roars(stance);
  const h: V = [x + 23, y - 5, 0];
  kit.next().ball(shade(PLUM, 0.9), h, [11, 10, 12]);
  // A maw, and four hooks round it to help with the first bite.
  kit.next().ball(MOUTH, add(h, [7, -4, 0]), [6, open ? 8 : 4.6, open ? 8 : 6]); teethRound(kit, add(h, [10, -4, 0]), open ? 7.4 : 5, 9, 6);
  for (const s of BOTH) for (const u of BOTH) kit.next().pipe(shade(PLUM, 1.34), bend(5, add(h, [4, -4 + u * 6, s * 8]), add(h, [16, -4 + u * 13, s * 14]), add(h, [24, -4 + u * 8, s * 10]), add(h, [22, -4 + u * 2, s * (open ? 7 : 3)])), 2.4, 0.8);
  glows(kit, () => { for (const [ey, ez, r] of [[6, 4, 2.4], [8, 9, 1.8], [3, 10, 1.6]] as const) for (const s of BOTH) { if (shut(stance)) kit.next().box(DARK, add(h, [7, ey, s * ez]), [2, 1, r * 2]); else kit.next().ball([196, 250, 130], add(h, [6.4, ey, s * ez]), r); } });
  kit.next().ball(accent, [x + 6, y + 12, 0], [6, 2.4, 5]);
  // The jet that blinds.
  if (stance === 'cast') glows(kit, () => { for (const [q, r] of [[14, 2.6], [23, 3.4], [33, 4.4], [44, 5.6]] as const) kit.next().ball(q % 2 ? [196, 250, 130] : [156, 226, 90], add(h, [q, -4 - q * 0.12, (q % 3) - 1]), r); });
  if (down) kit.next().ball(shade(PLUM, 1.1), [x + 8, 6, 0], [16, 6, 14]);
};

const CRUST: Rgb = [146, 66, 48];
/** It digs with all of them, and it does not need a light. */
const diggingLegs: Build = (kit, stance, accent) => {
  const y = at({ idle: 34, step1: 35, step2: 33, windup: 41, strike: 31, cast: 38, hurt: 26, down: 16, dodge: 27, kneel: 20, use: 28 }, stance);
  const x = at({ windup: -8, strike: 10, hurt: -7, dodge: -4 }, stance);
  manyLegs(kit, stance, CRUST, { x: x - 4, y, wide: 11, rows: [[46, 32], [26, 52], [2, 58], [-22, 54], [-44, 40]], thigh: 36, shin: 40, r: 3.8, nail: [70, 40, 36] });
  const back: V[] = [[x - 40, y + 3, 0], [x - 26, y + 9, 0], [x - 10, y + 10, 0], [x + 6, y + 6, 0], [x + 18, y + 2, 0]];
  rings(kit, CRUST, back, (q) => 9 + Math.sin(Math.min(1, q * 1.2) * Math.PI) * 10); kit.next().ball(CRUST, back[0]!, 9); kit.next().ball(shade(CRUST, 1.16), [x + 18, y + 2, 0], [12, 12, 13]);
  for (const [n, p] of back.slice(0, 4).entries()) for (const s of BOTH) kit.next().spike([214, 138, 88], add(p, [0, 12, s * 6]), add(p, [-9, 24 - n, s * 13]), 3);
  // The mouth is the head.
  const open = roars(stance); const gape = shut(stance) ? 5 : open ? 14 : 9;
  const h: V = [x + 27, y + at({ windup: 6, strike: -3, use: -9 }, stance, 1), 0];
  kit.next().limb(shade(CRUST, 0.8), add(h, [-7, 0, 0]), add(h, [8, 0, 0]), 13, gape + 3.4); kit.next().ball(MOUTH, add(h, [6, 0, 0]), [4, gape, gape]); kit.next().ball([40, 12, 20], add(h, [9, 0, 0]), [2, gape * 0.5, gape * 0.5]);
  teethRound(kit, add(h, [8.6, 0, 0]), gape + 1, 12, 9, 1.9);
  for (const s of BOTH) { kit.next().pipe([92, 42, 38], bend(6, add(h, [2, -3, s * 12]), add(h, [16, -4, s * 22]), add(h, [30, -6, s * 17]), add(h, [31, -8, s * (open ? 9 : 3)])), 3.6, 1); glows(kit, () => { for (const [ey, ez] of [[13, 5], [10, 10]] as const) { if (shut(stance)) kit.next().box(DARK, add(h, [3, ey * 0.72, s * ez * 0.72]), [3, 1.6, 3]); else kit.next().ball(AMBER, add(h, [3, ey, s * ez]), 2); } }); }
  for (const px of [-19, -3]) kit.next().ball(accent, [x + px, y + 28, 0], [5, 3, 5]);
  // The roar has rings of its own.
  if (stance === 'cast') glows(kit, () => { for (const [q, r] of [[18, 12], [28, 17]] as const) kit.next().rod([250, 222, 190], Array.from({ length: 17 }, (_, n): V => { const t = (n / 16) * Math.PI * 2; return add(h, [q, Math.cos(t) * r, Math.sin(t) * r]); }), 1); });
};

const BRONZE: Rgb = [176, 122, 66];
/** Up to here it is a belt, and from there on it is a mouth. It has not counted its feet either. */
const manyFeet: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const step = at({ step1: 4, step2: -4 }, stance);
  const [hx, hy] = at<[number, number]>({ idle: [22, 66], step1: [27, 63], step2: [19, 67], windup: [4, 80], strike: [52, 36], cast: [16, 78], hurt: [2, 52], dodge: [-10, 58], kneel: [26, 42], use: [36, 26] }, stance, [22, 66]);
  const line = down ? bend(17, [-54, 9, -14], [-22, 9, 34], [16, 9, -38], [50, 9, 8]) : [...bend(8, [-26, 8.4, 31], [-50, 9, 24], [-50, 9, -22], [-26, 9, -18]), ...bend(10, [-19, 9, -16], [20, 10, -11], [hx - 34, hy - 8, 0], [hx, hy, 0])];
  const thick = (q: number) => 7.4 + Math.sin(Math.min(1, q * 1.15) * Math.PI) * 2.6;
  rings(kit, BRONZE, line, thick, 0.76); const n = line.length - 1;
  for (let i = 1; i < n; i++) {
    const p = line[i]!; const way = new THREE.Vector3(...add(line[i + 1]!, line[i - 1]!, -1)).normalize(); const side = new THREE.Vector3(0, 1, 0).cross(way).normalize(); const belly = way.clone().cross(side).normalize().multiplyScalar(-1);
    for (const s of BOTH) {
      const from = add(p, side.toArray() as V, s * thick(i / n) * 0.8); const swing = (i % 2 ? step : -step) * s;
      const flat = Math.abs(way.y) < 0.45;
      const to: V = down ? add(add(from, side.toArray() as V, s * 9), [0, (i % 3) * 2 - 4, 0]) : flat ? [from[0] + side.x * s * 10 + way.x * swing, 1.2, from[2] + side.z * s * 10 + way.z * swing] : add(add(from, belly.toArray() as V, -11), [swing * 0.6, -3, s * 7]);
      kit.next().limb([112, 66, 42], from, between(from, to, 0.5), 2, 1.6); glows(kit, () => kit.next().spike([70, 40, 34], between(from, to, 0.45), to, 1.6));
    }
    if (!(i % 3)) kit.next().ball(accent, add(p, (down ? new THREE.Vector3(0, 1, 0) : way.clone().cross(side).normalize()).multiplyScalar(thick(i / n) * 0.98).toArray() as V), 2.2);
  }
  kit.next().ball([146, 84, 50], line[0]!, 7); for (const s of BOTH) kit.next().spike([112, 66, 42], line[0]!, add(line[0]!, [14, down ? 0 : 3, 6 + s * 7]), 2);
  const h: V = down ? [57, 9, 11] : [hx + 7, hy - 1, 0]; const open = roars(stance);
  kit.next().ball(shade(BRONZE, 0.82), h, [10, 9, 10.4]); kit.next().ball(MOUTH, add(h, [6, -2, 0]), [5, open ? 7 : 4, 6.4]); teethRound(kit, add(h, [8.6, -2, 0]), open ? 6 : 4.4, 8, 4.4);
  for (const s of BOTH) { kit.next().pipe([92, 50, 38], bend(5, add(h, [3, -4, s * 8]), add(h, [13, -4, s * 15]), add(h, [21, -7, s * 10]), add(h, [20, -8, s * (open ? 7 : 2)])), 2.8, 0.8); kit.next().pipe([206, 156, 96], [add(h, [2, 7, s * 4]), add(h, [12, 19, s * 9]), add(h, [24, 18, s * 15])], 1.3, 0.6); }
  kit.within(new THREE.Matrix4().makeTranslation(...h), () => beastEyes(kit, shut(stance), [5, 4.4, 6], 2, [224, 70, 44]));
  if (stance === 'cast') glows(kit, () => { for (const [q, r] of [[14, 3], [22, 4], [31, 5]] as const) kit.next().ball([188, 214, 84], add(h, [q, -4 - q * 0.3, 0]), r); });
};

const SHELL: Rgb = [196, 134, 62];
/** Slow, and in no doubt that you will be there when it comes. */
const ringedShell: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const whole = new THREE.Matrix4(); if (down) whole.makeRotationX(1.75).setPosition(0, 29, -26);
  const x = at({ windup: -6, strike: 8, hurt: -6, dodge: -6 }, stance); const low = at({ hurt: 5, dodge: 8, kneel: 9 }, stance);
  kit.within(whole, () => {
    // Plates over plates, from the tail up over the back and down to the head.
    const line = bend(9, [x - 58, 11, 0], [x - 44, 58 - low, 0], [x + 26, 66 - low * 1.6, 0], [x + 32, 27 - low * 0.5, 0]);
    const thick = (q: number) => 9 + Math.sin(Math.min(1, 0.12 + q * 0.94) * Math.PI) * 15;
    line.slice(0, -1).forEach((p, i) => { const q = i / 9; const to = line[i + 1]!; const c = i % 2 ? SHELL : shade(SHELL, 0.78); kit.next().limb(c, p, to, thick(q) * 1.02, thick(q + 0.11) * 1.1); kit.next().limb([108, 70, 44], between(p, to, 0.86), between(p, to, 1.04), thick(q + 0.11) * 1.14, thick(q + 0.11) * 1.08); });
    kit.next().ball(SHELL, line[0]!, 9); kit.next().ball(shade(SHELL, 1.2), line.at(-1)!, 13);
    kit.next().ball([226, 196, 150], [x - 14, 12, 0], [40, 10, 17]);
    const step = at({ step1: 4, step2: -4 }, stance);
    for (const s of BOTH) for (const [n, px] of [-42, -26, -10, 6].entries()) { const foot: V = [x + px + (n % 2 ? step : -step) * s, 1.6, s * 25]; kit.next().bone([214, 172, 118], [x + px, 13, s * 14], foot, 4, 2.6); glows(kit, () => kit.next().spike([92, 60, 40], foot, add(foot, [6, -1, s * 2]), 1.8)); }
    kit.next().ball(accent, add(line[5]!, [0, thick(0.55) * 1.12, 0]), [5, 2, 5]);
    // The tubes that it drinks through.
    const h: V = [x + 40, 24 - low * 0.4, 0]; kit.next().ball([226, 196, 150], h, [9, 10, 11]);
    const reach = at({ strike: 16, windup: -4, cast: 6, hurt: -8, down: -6, use: 4 }, stance); const up = at({ windup: 20, cast: 22, strike: 4 }, stance);
    for (const [z, k] of [[-8, 0], [-4, 5], [0, 9], [4, 5], [8, 0]] as const) { const to: V = [h[0] + 18 + k + reach, 5 + up + (k ? 0 : 3), z * 2.1]; kit.next().pipe([234, 150, 84], bend(6, add(h, [4, -3, z * 0.8]), add(h, [16 + k, 5 + up * 0.5, z * 1.5]), add(to, [2, 10, 0]), to), 2.4, 1.6); kit.next().ball(MOUTH, to, 1.8); }
    for (const s of BOTH) { kit.next().pipe([214, 172, 118], [add(h, [2, 8, s * 4]), add(h, [9, 18, s * 8])], 1.7, 1.4); glows(kit, () => (shut(stance) ? kit.next().box(DARK, add(h, [9.6, 19, s * 8]), [4, 1, 3]) : kit.next().ball(DARK, add(h, [9.6, 19, s * 8]), 2.6))); }
  });
};

// ---------- in the water ----------

const TEAL: Rgb = [46, 130, 134];
const FLAME: Rgb = [246, 142, 54];
/** One look, and it is somewhere else. */
const stripedFish: Build = (kit, stance, accent) => swims(kit, stance, 46, 26, () => {
  const wag = at({ step1: 9, step2: -9, windup: -7, strike: 8, hurt: 11, dodge: -12 }, stance, 2);
  const line = bend(10, [-46, 0, wag], [-22, 2, wag * 0.2], [8, -2, -wag * 0.5], [44, 0, 0]);
  swell(kit.next(), TEAL, line, (q) => 3 + Math.sin(Math.min(1, 0.05 + q * 0.92) ** 1.2 * Math.PI) * 12);
  line.slice(2, 8).forEach((p, i) => kit.next().rod(i % 2 ? [18, 66, 84] : [150, 226, 196], Array.from({ length: 9 }, (_, n): V => { const t = (n / 8 - 0.5) * 4.2; const r = 3.6 + Math.sin(Math.min(1, 0.05 + ((i + 2) / 10) * 0.92) ** 1.2 * Math.PI) * 12; return add(p, [0, Math.cos(t) * r, Math.sin(t) * r]); }), 1.3));
  kit.next().ball([196, 236, 206], [10, -7, 0], [27, 7, 8]);
  // Tail, back and sides in fire.
  const fin = (c: Rgb, root: V[], tips: V[]) => { const wide = tips.length; kit.next().sheet(c, [Array.from({ length: wide }, (_, n) => between(root[0]!, root[1]!, n / (wide - 1))), tips]); tips.forEach((p, n) => kit.next().limb(shade(c, 0.68), between(root[0]!, root[1]!, n / (wide - 1)), p, 0.9, 0.5)); };
  const t = line[0]!; fin(FLAME, [add(t, [4, 3, 0]), add(t, [4, -3, 0])], [add(t, [-26, 24, wag * 0.8]), add(t, [-17, 9, wag * 0.5]), add(t, [-14, 0, wag * 0.4]), add(t, [-17, -9, wag * 0.5]), add(t, [-26, -22, wag * 0.8])]);
  fin(FLAME, [[-18, 10, 0], [18, 12, 0]], [[-34, 25, 0], [-20, 28, 0], [-6, 27, 0], [8, 21, 0]]); fin(accent, [[-24, -8, 0], [-8, -11, 0]], [[-36, -20, 0], [-26, -23, 0], [-16, -20, 0]]);
  for (const s of BOTH) { fin(FLAME, [[20, -4, s * 11], [10, -8, s * 10]], [[8, -8, s * 32], [-3, -13, s * 31], [-9, -16, s * 23]]); for (const x of [24, 28]) kit.next().rod([18, 66, 84], [[x, 8, s * 6], [x - 3, 0, s * 9.4], [x, -7, s * 7]], 0.8); }
  kit.next().limb(shade(TEAL, 1.2), [38, 0, 0], [50, -1, 0], 7.4, 4); kit.next().ball(MOUTH, [51, -2, 0], [3, roars(stance) ? 4 : 1.6, 3.4]);
  beastEyes(kit, shut(stance), [37, 4, 6.4], 3.2, [255, 214, 90]);
});

const ABYSS: Rgb = [52, 66, 92];
/** What the red tide is about. */
const deepJaws: Build = (kit, stance, accent) => {
  const open = roars(stance);
  swims(kit, stance, 60, 18, () => kit.within(new THREE.Matrix4().makeScale(0.84, 0.84, 0.84), () => {
    const wag = at({ step1: 10, step2: -10, windup: -8, strike: 10, hurt: 12, dodge: -10 }, stance, 3); const reach = stance === 'strike' ? 5 : 0;
    const line = bend(12, [-60, -26, wag], [-58, 30, wag * 0.4], [-2, 44, 0], [38 + reach, 6, 0]); const thick = (q: number) => 3 + Math.sin(Math.min(1, q * 0.8) * Math.PI) * 15;
    swell(kit.next(), ABYSS, line, thick); line.slice(1).forEach((p, i) => { if (i > 0) kit.next().spike(shade(ABYSS, 0.6), add(p, [-1, thick((i + 1) / 12) * 0.7, 0]), add(p, [-13, thick((i + 1) / 12) + 13 - i * 0.7, 0]), 4.4, 0.4); });
    kit.next().pipe([122, 140, 164], line.slice(4, 12).map((p, i) => add(p, [3 + i * 0.4, -thick((i + 4) / 12) * 0.5, 0])), 8, 8);
    const t = line[0]!; kit.next().sheet(accent, [[add(t, [6, 4, 0]), add(t, [6, 2, 0])], [add(t, [-18, 4, wag]), add(t, [-8, -17, wag * 0.6])]]);
    // Arms, to hold still what it bites.
    for (const s of BOTH) for (const [px, py, long] of [[10, 20, 1], [-14, 24, 0.86]] as const) {
      const from: V = [px, py, s * 13]; const to: V = add(from, at<V>({ windup: [30, 6, s * 14], strike: [40, -10, s * -2], cast: [26, 10, s * 16], hurt: [2, -36, s * 12], step1: [16, -30, s * 9], step2: [8, -34, s * 9] }, stance, [12, -34, s * 9]).map((v) => v * long) as V);
      const [elbow, end] = joint(from, to, 23 * long, 23 * long, [-1, -0.3, s * 0.5]); kit.next().bone(ABYSS, from, elbow, 5, 3.4); kit.next().bone(shade(ABYSS, 0.8), elbow, end, 3.4, 2.4);
      glows(kit, () => { for (const n of [-1, 0, 1]) kit.next().spike([176, 190, 206], end, add(end, [9 + (stance === 'strike' ? 3 : 0), -8, n * 6]), 1.7); });
    }
    const h: V = [46 + reach, 0, 0]; const gape = shut(stance) ? 2 : open ? 15 : 7;
    kit.next().ball(ABYSS, h, [15, 12, 13]); kit.next().limb(ABYSS, add(h, [4, 2, 0]), add(h, [34, -1, 0]), 11, 5, 0.8); kit.ball(ABYSS, add(h, [34, -1, 0]), [4, 4, 5]);
    kit.next().limb(MOUTH, add(h, [4, -4, 0]), add(h, [28, -4 - gape * 0.5, 0]), 7, 4); kit.next().limb(shade(ABYSS, 1.24), add(h, [0, -8, 0]), add(h, [30, -7 - gape, 0]), 8.4, 4);
    glows(kit, () => { for (const s of BOTH) for (const q of [12, 18, 24, 30, 35]) { kit.next().spike(TOOTH, add(h, [q, -3.4, s * (9 - q * 0.14)]), add(h, [q + 1, -10.4, s * (8.4 - q * 0.14)]), 1.5); if (q < 32) kit.next().spike(TOOTH, add(h, [q, -8 - gape * (q / 30), s * (7.4 - q * 0.12)]), add(h, [q + 1, -1.6 - gape * (q / 30), s * (7.4 - q * 0.12)]), 1.4); } });
    beastEyes(kit, shut(stance), add(h, [9, 7, 8.4]), 2.2, [250, 250, 214], shade(ABYSS, 0.6));
  }));
};

const COPPER: Rgb = [212, 112, 62];
/** Mostly arms. The rest is teeth. */
const toothedTangle: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const open = roars(stance);
  const y = down ? 16 : at({ idle: 58, step1: 61, step2: 55, windup: 64, strike: 50, cast: 62, hurt: 53, dodge: 65, kneel: 42, use: 52 }, stance, 58); const x = at({ windup: -8, strike: 12, hurt: -6, dodge: -9 }, stance);
  const wave = at({ step1: 8, step2: -8, windup: 5, strike: -5 }, stance);
  round(8, (c, s, k) => {
    const from: V = [x - 5 + c * 8, y - 5, s * 12]; const front = c > 0.3;
    const to: V = down ? [x + c * 66, 4, s * 50] : front && open ? add(from, stance === 'strike' ? [46, -4 + k, s * 12] : [26, 38, s * 32]) : [x - 6 + c * 48 + (k % 2 ? wave : -wave), 5 + (k % 3) * 7, s * 46 + (k % 2 ? -wave : wave)];
    const line = bend(11, from, down ? [x + c * 24, 14, s * 34] : add(from, [c * 38, 12 + (k % 2) * 8, s * 34]), down ? [x + c * 48, 4, s * 18] : add(between(from, to, 0.6), [s * 16, front && open ? 8 : -20, -c * 16]), to);
    kit.next().pipe(k % 2 ? COPPER : shade(COPPER, 0.78), line, 4.6, 1); line.slice(3, 10).forEach((p, n) => { if (n % 2) kit.next().ball([250, 206, 160], add(p, [0, -2.4, 0]), 1.6); });
  }, 0.2);
  kit.within(new THREE.Matrix4().makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationZ(down ? 0.3 : at({ windup: 0.25, strike: -0.15, cast: 0.2, hurt: 0.3 }, stance))), () => {
    // A bell of glass over a head that has no neck to worry about.
    kit.next().ball([74, 104, 148], [-4, 6, 0], [18, 17, 17]); round(8, (c, s) => kit.next().rod([142, 186, 224], [[-4, 23.4, 0], [-4 + c * 11, 19, s * 11], [-4 + c * 17.4, 9, s * 16.6]], 1.1)); kit.next().ball(accent, [-6, 23, 0], [5, 2.4, 5]);
    kit.next().ball(COPPER, [5, -4, 0], [13, 11, 14]); const gape = shut(stance) ? 3 : open ? 9 : 6; kit.next().ball(MOUTH, [13, -6, 0], [6, gape, 9]);
    glows(kit, () => { for (const z of [-7, -3.6, 0, 3.6, 7]) { kit.next().spike(TOOTH, [16.6 - Math.abs(z) * 0.3, -5 + gape, z], [18 - Math.abs(z) * 0.3, -5, z], 1.6); kit.next().spike(TOOTH, [16.6 - Math.abs(z) * 0.3, -7 - gape, z * 0.9], [18.4 - Math.abs(z) * 0.3, -7, z * 0.9], 1.6); } });
    beastEyes(kit, shut(stance), [13, 7, 8.4], 3, [255, 226, 90], shade(COPPER, 0.6));
  });
};

// ---------- worms, slime and what has roots ----------

const FLESH: Rgb = [196, 160, 116];
const FEELER: Rgb = [176, 56, 46];
/** Thick, wet, and quicker than either should be. */
const redFeelers: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const open = roars(stance); const sway = at({ step1: 9, step2: -9 }, stance);
  const [hx, hy] = at<[number, number]>({ idle: [34, 38], step1: [38, 34], step2: [30, 41], windup: [10, 72], strike: [58, 28], cast: [22, 68], hurt: [14, 30], dodge: [-2, 46], kneel: [34, 24], use: [44, 20] }, stance, [34, 38]);
  const line = down ? bend(15, [-66, 11, 14], [-30, 11, -48], [12, 11, 44], [48, 11, -6]) : bend(15, [-58, 9, 30 + sway], [-74, 12, -38], [-8, 46 + (hy - 38) * 0.4, -24 - sway], [hx, hy, 0]);
  const thick = (q: number) => 5 + Math.sin(Math.min(1, 0.06 + q * 0.82) * Math.PI) * 10;
  rings(kit, FLESH, line, thick, 0.84); kit.next().ball(shade(FLESH, 0.8), line[0]!, 6);
  if (!down) kit.next().pipe([232, 208, 170], line.slice(7).map((p, i) => add(p, [1 + i * 0.3, -thick((i + 7) / 15) * 0.42, 0])), 9.4, 8);
  for (const i of [3, 6, 9]) kit.next().ball(accent, add(line[i]!, [0, thick(i / 15) * 0.96, 0]), [3.4, 2, 3.4]);
  const h: V = down ? [57, 10, -11] : [hx + 5, hy - 1, 0]; const gape = open ? 9.4 : 6;
  kit.next().ball(shade(FLESH, 0.9), h, [10, 11, 11]); kit.next().ball(MOUTH, add(h, [6, 0, 0]), [5, gape, gape]); teethRound(kit, add(h, [9, 0, 0]), gape, 10, 6.4, 1.6);
  round(9, (c, s, k) => { const out = open ? 20 : 12; const from = add(h, [5, c * 9.4, s * 9.4]); const to = add(h, [stance === 'strike' ? 26 : open ? 18 : 17 + (k % 3) * 3, down ? Math.max(-8, c * 14) : Math.max(8 - h[1] + (k % 3) * 2, c * out - (open ? 0 : 15 + (k % 2) * 4)), s * out * 1.1]); kit.next().pipe(k % 2 ? FEELER : shade(FEELER, 1.24), bend(5, from, add(from, [10, c * 7, s * 7]), add(to, [2, 7, 0]), to), 2.2, 0.8); });
};

const TAR: Rgb = [48, 62, 52];
const BILE: Rgb = [170, 220, 90];
/** The damp spot on the wall. It has moved since. */
const drippingDark: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  if (down) { kit.next().ball(TAR, [0, 3, 0], [52, 5, 36]); for (const [x, z, r] of [[-20, 12, 15], [16, -10, 18], [30, 16, 10], [-34, -14, 10]] as const) kit.next().ball(shade(TAR, 1.2), [x, 6, z], [r, 4, r * 0.8]); glows(kit, () => { for (const [x, z] of [[8, 6], [-8, -14], [24, 2]] as const) kit.next().ball(BILE, [x, 9, z], 3); }); kit.next().ball(accent, [-16, 10, 8], 3); return; }
  const lean = at({ step1: 5, step2: -4, windup: -10, strike: 18, cast: -3, hurt: -10, dodge: -14, kneel: 5, use: 6 }, stance); const tall = at({ windup: 1.1, strike: 0.84, cast: 1.12, hurt: 0.84, dodge: 0.86, kneel: 0.66 }, stance, 1);
  // A puddle that stood up.
  kit.next().ball(shade(TAR, 0.8), [0, 3, 0], [34, 5, 31]); round(9, (c, s, k) => kit.next().ball(k % 2 ? TAR : shade(TAR, 0.8), [c * (28 + (k % 3) * 6), 3, s * (26 + (k % 2) * 7)], [9, 3.4, 8]));
  const line = bend(8, [-4, 24, 0], [-12, 38 * tall, 0], [lean - 8, 60 * tall, 0], [lean + 6, 82 * tall, 0]); swell(kit.next(), TAR, line, (q) => 24 - q * 12 + Math.sin(q * 9) * 1.6);
  round(10, (c, s, k) => { const q = 0.5 + (k % 4) * 0.13; const p = line[Math.round(q * 8)]!; const r = 24 - q * 12; const from = add(p, [c * r * 0.86, 4, s * r * 0.86]); const long = Math.min(from[1] - 4, 18 + (k % 3) * 11); kit.next().pipe(k % 3 ? shade(TAR, 1.24) : shade(TAR, 0.76), [from, add(from, [c * 4, -long * 0.6, s * 4]), add(from, [c * 4, -long, s * 4])], 3.6, 1.6); kit.ball(shade(TAR, 1.24), add(from, [c * 4, -long, s * 4]), 2.8); });
  // It lets go of nothing that it touched.
  const [near, far] = at<[V, V]>({ windup: [[14, 86, 32], [18, 82, -34]], strike: [[64, 46, 12], [56, 54, -16]], cast: [[26, 84, 30], [26, 84, -32]], hurt: [[-6, 34, 36], [8, 38, -36]], step1: [[34, 34, 26], [22, 48, -32]], step2: [[22, 46, 30], [34, 34, -28]], kneel: [[31, 25, 22], [30, 27, -25]] }, stance, [[30, 40, 28], [28, 46, -30]]);
  for (const [s, to] of [[1, near], [-1, far]] as const) { const from = add(line[6]!, [2, -4, s * 12]); const arm = bend(7, from, add(from, [6, 12, s * 16]), add(to, [-12, 12, s * 4]), to); kit.next().pipe(TAR, arm, 7, 3.6); kit.next().ball(shade(TAR, 1.2), to, 5); for (const n of [-1, 0, 1]) kit.next().pipe(shade(TAR, 0.8), [to, add(to, [6, -4, n * 5]), add(to, [8, -13 - Math.abs(n) * 3, n * 7])], 2.2, 1); for (const i of [2, 4]) kit.next().pipe(shade(TAR, 1.24), [arm[i]!, add(arm[i]!, [0, -11 - i * 2, 0])], 2.2, 1.2); }
  // Something like a face, from what it had before.
  const h = add(line.at(-1)!, [5, -3, 0]); glows(kit, () => { for (const s of BOTH) { kit.next().ball([14, 18, 16], add(h, [4.6, 2, s * 5]), [4, 5, 4]); if (!shut(stance)) kit.next().ball(BILE, add(h, [7.6, 2, s * 5]), [1.8, 2.6, 2]); } kit.next().ball([14, 18, 16], add(h, [4, roars(stance) ? -13 : -10, 0]), [4, roars(stance) ? 9 : 4.6, 5]); });
  for (const [i, c, z, r] of [[3, 14, 9, 4], [4, 15, -7, 3], [2, 20, -4, 5]] as const) kit.next().ball(BILE, add(line[i]!, [c, 0, z]), r);
  for (const [i, c, z, r] of [[5, 15, 6, 4], [3, -18, 4, 5], [4, 2, 17, 4], [4, 2, -17, 4]] as const) kit.next().ball(accent, add(line[i]!, [c, 0, z]), r);
};

const CORAL: Rgb = [170, 62, 78];
/** It smells wonderful from up there. */
const hornedStar: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const pulse = at({ step1: 2, step2: -2, windup: 7, strike: 3, cast: 6, hurt: -7, dodge: -6, kneel: -8, use: 3 }, stance); const lean = at({ windup: -8, strike: 15, hurt: -7, dodge: -8, step1: 2, step2: -2 }, stance);
  // Arms on the ground, with knobs, as those of a star of the sea.
  round(6, (c, s, k) => { const long = 56 + (k % 2) * 8; const line = bend(7, [c * 10, 12, s * 10], [c * 28, 19, s * 28], [c * 44, 4, s * 44], [c * long + s * 6, 4, s * long * 0.86 - c * 6]); kit.next().pipe(k % 2 ? CORAL : shade(CORAL, 0.8), line, 12, 3.4); line.slice(1).forEach((p, n) => { for (const u of BOTH) kit.next().ball(shade(CORAL, 1.36), add(p, [-s * u * (8 - n) * 0.62, 7.4 - n * 0.7, c * u * (8 - n) * 0.62]), 1.9); }); }, 0.3);
  kit.next().ball([112, 90, 92], [0, 13, 0], [25, down ? 11 : 17, 24]); for (const [x, z, r] of [[-12, 9, 8], [10, -12, 9], [13, 10, 7], [-10, -11, 8]] as const) kit.next().box([134, 112, 112], [x, down ? 16 : 23, z], [r * 1.6, r, r * 1.5], [r * 0.3, x, 0.3]);
  // Horns, for whoever falls.
  round(7, (c, s, k) => { const high = down ? 14 + k : 66 + (k % 3) * 13 + pulse; const from: V = [c * 14, 17, s * 14]; const to: V = down ? [c * 50, 7, s * 38] : [c * 27 + lean, high, s * 27]; const line = bend(7, from, [c * 30, 24, s * 30], down ? [c * 40, 16, s * 40] : [c * 36 + lean * 0.4, high * 0.62, s * 36], to); kit.next().pipe(CORAL, line.slice(0, 6), 7, 3.8); glows(kit, () => kit.next().pipe([240, 214, 190], line.slice(5), 3.8, 0.7)); for (const n of [1, 3]) kit.next().limb(shade(CORAL, 0.66), line[n]!, between(line[n]!, line[n + 1]!, 0.4), 7.4 - n * 0.5, 7 - n * 0.5); }, 0.1);
  // Between them, what they are for.
  const y = down ? 21 : 31; kit.next().limb(shade(CORAL, 1.2), [lean * 0.2, y - 8, 0], [lean * 0.3, y + 2, 0], 11, 13); kit.next().ball(MOUTH, [lean * 0.3, y + 2, 0], [10.6, 3.4, 10.6]); glows(kit, () => round(9, (c, s) => kit.next().spike(TOOTH, [lean * 0.3 + c * 11, y + 1, s * 11], [lean * 0.3 + c * 5, y + 10, s * 5], 1.8))); round(6, (c, s) => kit.next().ball(accent, [c * 23, down ? 15 : 22, s * 22], [3.6, 3.6, 3.6]), 0.62);
  if (stance === 'cast' || stance === 'idle') glows(kit, () => { for (const [x, up, r] of [[0, 14, 3], [4, 24, 4], [-3, 35, stance === 'cast' ? 6 : 3]] as const) kit.next().ball([250, 178, 206], [x, y + up, x], r); });
};

const MUDDY: Rgb = [110, 78, 66];
/** Calm water. It is neither. */
const mudCoils: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const sway = at({ step1: 7, step2: -7 }, stance);
  kit.next().ball([92, 88, 72], [0, 2, 0], [60, 3.4, 50]); kit.next().ball([124, 124, 100], [2, 3.4, 0], [48, 3, 39]); for (const [x, z, r] of [[34, 20, 5], [-30, 26, 4], [30, -26, 4], [44, -4, 3]] as const) kit.next().ball([158, 158, 126], [x, 5.4, z], [r, 2, r]);
  const rise = at({ windup: 8, strike: 3, cast: 7, hurt: -6, dodge: -11, kneel: -12, down: -15 }, stance); const x = -14 + at({ strike: 9, windup: -5, hurt: -5 }, stance);
  const top = 38 + rise * 1.9;
  kit.next().ball(MUDDY, [x, 19 + rise, 0], [26, 19 + rise * 0.9, 23]); kit.next().ball(shade(MUDDY, 0.8), [x - 13, 14 + rise * 0.6, 0], [23, 14 + rise * 0.6, 22]); for (const [px, z, r] of [[-8, 9, 5], [-14, -8, 6], [3, -10, 4], [4, 7, 3.6], [-20, 3, 4]] as const) kit.next().ball(shade(MUDDY, 1.3), [x + px, top - 2 - Math.abs(px + 4) * 0.35, z], [r, r * 0.6, r]); kit.next().ball(accent, [x - 4, top, 0], [5, 2.4, 5]);
  const open = roars(stance); kit.next().ball(MOUTH, [x + 21, Math.max(8, 14 + rise), 0], [7, open ? 9 : 4, 13]); glows(kit, () => { for (const z of [-9, -4.6, 0, 4.6, 9]) kit.next().spike(TOOTH, [x + 27 - Math.abs(z) * 0.4, 15 + rise + (open ? 7 : 3), z], [x + 29 - Math.abs(z) * 0.4, 13 + rise, z], 1.7); });
  beastEyes(kit, shut(stance), [x + 18, 27 + rise * 1.3, 10], 2.8, [250, 216, 90], shade(MUDDY, 0.6));
  // Round and round, and then somebody in the middle.
  for (const [k, [a, out]] of ([[0.55, 1], [-0.6, 1], [1.5, 0.92], [-1.5, 0.92], [2.5, 0.8], [-2.5, 0.8]] as const).entries()) {
    const [c, s] = [Math.cos(a), Math.sin(a)]; const from: V = [x + c * 18, 9, s * 19]; const front = k < 2; const side = s > 0 ? 1 : -1;
    const to: V = down ? [c * 76, 4, s * 62] : front ? at<V>({ windup: [22, 86, side * 34], strike: [68, 28, side * 9], cast: [32, 82, side * 40], hurt: [26, 22, side * 40], kneel: [40, 26, side * 27] }, stance, [48 + sway * side, 44, side * 30]) : k < 4 ? [c * 40 + 14, 30 + sway * side, s * 56] : [c * 74 * out, 8, s * 64 * out];
    const line = down ? bend(9, from, [c * 40, 6, s * 14], [c * 50, 4, s * 66], to) : bend(11, from, [c * 48 + x, front ? 8 : 14, s * 58], front ? add(to, [22, -32, side * 8]) : [c * 78, front ? 20 : 6, s * 44], to);
    kit.next().pipe(k % 2 ? MUDDY : shade(MUDDY, 0.82), line, 8, 2); line.slice(2, -1).forEach((p, n) => { if (n % 2) kit.next().ball([214, 164, 142], add(p, [front ? 4 : 0, front ? 0 : 4.6 - n * 0.3, 0]), 2.2 - n * 0.1); });
  }
};

const BLADE: Rgb = [206, 46, 50];
/** Grass. That is what the last one said, too. */
const redBlades: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const sway = at({ step1: 5, step2: -5, windup: -15, strike: 24, cast: 3, hurt: -15, dodge: -12, use: 7 }, stance); const high = at({ kneel: 0.6, hurt: 0.86, cast: 1.08 }, stance, 1);
  kit.next().ball([72, 42, 54], [0, 2, 0], [44, 5, 40]); for (const [x, z, r] of [[-22, 14, 9], [18, -18, 10], [24, 16, 8]] as const) kit.next().ball([98, 58, 66], [x, 5, z], [r, 4, r]);
  for (let n = 0; n < 46; n++) {
    const t = n * 2.4; const r = Math.sqrt(n / 46) * 36; const from: V = [Math.cos(t) * r, 3, Math.sin(t) * r * 0.94]; const long = (92 - r * 0.9 + ((n * 7) % 5) * 5) * high; const c: Rgb = n % 4 === 0 ? [122, 28, 52] : n % 4 === 1 ? [244, 96, 70] : BLADE;
    const to: V = down ? [from[0] * 2 + Math.cos(t) * 20, 4 + (n % 4) * 2, from[2] * 1.7 + Math.sin(t) * 16] : [from[0] * 1.6 + sway * (long / 80), long, from[2] * 1.6]; const m: V = down ? add(between(from, to, 0.5), [0, 8, 0]) : [from[0] * 1.08 + sway * 0.14, long * 0.52, from[2] * 1.08]; const w = 3.4; const side: V = [-Math.sin(t) * w, 0, Math.cos(t) * w];
    kit.next().sheet(c, [[add(from, side, 0.6), add(from, side, -0.6)], [add(m, side), add(m, side, -1)], [to, to]]);
  }
  // It has fed.
  kit.next().ball(TOOTH, [27, 8, 13], [6.4, 5.4, 5.4]); glows(kit, () => { for (const z of [10.6, 15.4]) kit.next().ball(DARK, [32, 8.6, z], [1.4, 1.8, 1.6]); }); kit.next().bone(TOOTH, [14, 6, 28], [31, 5, 25], 1.7, 1.7);
  for (const [x, y, z] of [[7, 26, 9], [-10, 34, -7], [5, 40, -8]] as V[]) if (!down) kit.next().ball(accent, [x + sway * 0.3, y * high, z], 3);
};

// ---------- in the air ----------

const [PALE, VEIL]: [Rgb, Rgb] = [[244, 248, 255], [186, 216, 246]];
/** As large as a man, and it means no harm. Do not pull at the threads. */
const paleWings: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const beat = down ? 0 : at(BEAT, stance, 0.45);
  placed(kit, stance, { up: 60, low: 14, lean: 0.8, over: 1.45 }, () => {
    for (const s of BOTH) {
      const p = (x: number, y: number, z: number): V => [x - Math.abs(beat) * z * 0.12, y + beat * z * 0.5, s * z];
      const wing = (c: Rgb, edge: V[], root: V) => { kit.next().sheet(c, [edge.map(() => root), edge.map((q) => between(root, q, 0.55)), edge]); for (const q of edge.filter((_, n) => n % 2 === 0)) kit.next().limb(shade(VEIL, 0.8), root, q, 1.2, 0.6); };
      wing(PALE, [p(8, 16, 14), p(6, 27, 34), p(0, 29, 54), p(-4, 17, 60), p(-6, 5, 48), p(-6, -2, 28), p(-4, -4, 8)], [0, 6, s * 4]); wing(VEIL, [p(-4, 2, 12), p(-8, -4, 34), p(-12, -17, 40), p(-13, -27, 30), p(-10, -22, 16), p(-6, -13, 6)], [-3, -1, s * 4]);
      kit.next().ball(accent, p(1.6, 14, 38), [1.6, 5.4, 6]); kit.next().ball([104, 142, 206], p(2.6, 14, 38), [1.6, 2.6, 3]);
      // Silk, that comes off when it is afraid.
      for (const [n, z] of [10, 19, 28, 38].entries()) { const from = p(-9, -18 - (n % 2) * 6, z); const long = (stance === 'cast' ? 32 : 21) - n * 2; kit.next().pipe(PALE, bend(5, from, add(from, [-6, -long * 0.4, s * 3]), add(from, [7, -long * 0.6, -s * 4]), add(from, [stance === 'cast' ? 18 : -2, -long, s * 2])), 0.9, 0.5); }
      kit.next().pipe(PALE, bend(5, [5, 21, s * 2], [12, 34, s * 5], [18, 33, s * 13], [24, 40, s * 17]), 1.1, 0.7); kit.next().ball(PALE, [24, 40, s * 17], 1.9);
      for (const [px, y] of [[3, 3], [1, -4]] as const) kit.next().rod(VEIL, [[px, y, s * 4], [px + 10, y - 5, s * 8], [px + 12, y - 13, s * 7]], 1);
    }
    kit.next().pipe(VEIL, bend(6, [0, 4, 0], [-2, -10, 0], [-7, -22, 0], [-14, -31, 0]), 6, 2.2); kit.next().ball(PALE, [1, 7, 0], [7, 9.4, 7.4]); kit.next().ball(PALE, [5, 18, 0], [7, 6.6, 7]); kit.next().pipe([104, 142, 206], [[11, 16, 0], [15, 12, 0], [13, 9, 0]], 0.9, 0.7);
    glows(kit, () => { for (const s of BOTH) { if (shut(stance)) kit.next().box(DARK, [9, 19, s * 4.6], [3, 1, 4]); else kit.next().ball([40, 58, 110], [8, 19.4, s * 4.6], [3.4, 4, 3.4]); } });
  });
};

const [BLUE, PINK, GOLD]: [Rgb, Rgb, Rgb] = [[54, 128, 216], [214, 62, 156], [250, 206, 60]];
/** Everybody wants one, until it bites. */
const brightBeak: Build = (kit, stance, accent) => {
  const down = stance === 'down'; const beat = down ? -0.2 : at(BEAT, stance, 0.45); const open = roars(stance);
  placed(kit, stance, { up: 50, low: 34, lean: 0.8, over: 1.4 }, () => {
    for (const s of BOTH) {
      const p = (x: number, y: number, z: number): V => [x, y + beat * z * 0.62, s * z];
      for (const [row, c] of [[0, shade(BLUE, 0.7)], [1, BLUE], [2, [120, 206, 236]]] as [number, Rgb][]) for (let n = 0; n < 9 - row * 2; n++) { const q = (n + 0.5) / (9 - row * 2); const from = p(4 - q * 4, 10 + row * 0.8, 9 + q * 32); const to = p(-24 + row * 9 + q * 7, 3 + row * 1.4, 12 + q * 46 - row * 5); kit.next().limb(c, from, to, 3.4, 2.4, 0.4, Math.PI / 2); kit.ball(c, to, [3, 1.2, 2.4]); }
      kit.next().pipe(PINK, [p(5, 11, 7), p(6, 13, 24), p(0, 12, 42)], 4, 1.8);
      kit.next().limb([92, 88, 104], [-2, -12, s * 4], [2, -21, s * 5], 1.8, 1.4); glows(kit, () => { for (const z of [-2.4, 0, 2.4]) kit.next().spike([70, 66, 82], [2, -21, s * 5 + z], [8, -24, s * 5 + z * 1.5], 1.2); });
    }
    for (const z of [-4, 0, 4]) kit.next().limb(z ? BLUE : PINK, [-12, -6, z * 0.6], [-42 + Math.abs(z), -15, z * 1.8], 3.6, 2.6, 0.5); kit.next().ball(BLUE, [-2, 2, 0], [14, 14, 11.4]); kit.next().ball(PINK, [6, 0, 0], [9, 12, 9.4]); kit.next().ball(accent, [9, -8, 0], [6, 6, 7]);
    // A head to carry the beak, and the beak.
    kit.next().ball(BLUE, [9, 19, 0], [10.4, 10, 9.6]); kit.next().ball(GOLD, [13, 17, 0], [8, 8, 8.6]); for (const z of [-4, 0, 4]) kit.next().spike(shade(BLUE, 1.2), [3, 26, z], [-9, 34 - Math.abs(z), z * 1.6], 2.8);
    const gape = open ? 9 : 1.6; const top = bend(7, [17, 21, 0], [30, 28, 0], [44, 22, 0], [48, 8, 0]); swell(kit.next(), [246, 116, 60], top, (q) => 6.6 - q * 5.4); kit.next().pipe(GOLD, top.slice(0, 6).map((q) => add(q, [0, 3.6, 0])), 3, 1.6); kit.ball(DARK, top.at(-1)!, 2);
    kit.next().pipe([222, 80, 96], bend(5, [16, 14 - gape * 0.3, 0], [26, 15 - gape * 0.7, 0], [36, 13 - gape, 0], [42, 9 - gape, 0]), 4.4, 1.4);
    // A saw.
    glows(kit, () => { for (const q of [2, 3, 4, 5]) for (const s of BOTH) kit.next().spike(TOOTH, add(top[q]!, [0, -4.4 + q * 0.4, s * (4 - q * 0.5)]), add(top[q]!, [-1, -8.4 + q * 0.5, s * (3.6 - q * 0.5)]), 1.2); });
    beastEyes(kit, shut(stance), [14, 22, 7.4], 2.6, [250, 250, 250]);
  });
};

// ---------- on two legs ----------

const TAN: Rgb = [206, 180, 144];
const DUSK: Rgb = [112, 88, 78];
/** It would like your buttons. */
const cliffThief: Monster = {
  skin: TAN, legs: [200, 172, 136], arms: [212, 186, 150], leg: 18, trunk: 30, arm: 14, limb: 2.9, shoulders: 9, waist: 8.4, lies: 13, stoop: 0.44, head: 1.3, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    // The face of an owl on the head of a cat.
    kit.ball(TAN, [0, 0, 0], [10, 9.4, 11.4]); for (const s of BOTH) kit.next().ball(shade(TAN, 1.5), [5, 0.4, s * 4.8], [5.4, 7.4, 6.2]);
    kit.next().spike([82, 66, 60], [10.4, -1, 0], [15, -6.4, 0], 2.2); if (open) kit.next().spike([82, 66, 60], [9, -5.4, 0], [13, -9.4, 0], 1.7);
    glows(kit, () => { for (const s of BOTH) { if (hurt) kit.next().box(DARK, [10.6, 1.4, s * 5], [1.6, 1.2, 6]); else { kit.next().ball([250, 190, 70], [8.4, 1.4, s * 5], [3, 4.4, 4.2]); kit.next().ball(DARK, [10.6, 1.4, s * 5.2], [1.5, 3, 2.8]); kit.ball([255, 250, 236], [11.8, 2.8, s * 4.4], 0.8); } } });
    for (const s of BOTH) { kit.next().spike(TAN, [-1, 5, s * 7.4], [-4, 19, s * 13], 5.4, 0.6); kit.next().spike([176, 132, 112], [0.8, 6, s * 7.8], [-2, 16, s * 12.4], 3.2, 0.5); }
  },
  dress(b) {
    // Who lies is turned: x is then the height, and nothing may go far behind the back.
    const { kit, on, trunk, pose } = b; kit.next().ball(shade(TAN, 1.36), on([4, trunk * 0.5, 0]), [5.6, trunk * 0.42, 6.6]); const down = pose === 'down';
    skinWings(kit, DUSK, [150, 116, 98], on([down ? 2 : -5, trunk * 0.86, 5]), down ? 36 : 49, down ? 14 : 32, down ? 0 : at({ idle: 0.55, step1: 0.95, step2: -0.3, windup: 0.95, strike: 0.5, cast: 0.8, hurt: -0.3, dodge: 0.8, kneel: 0.3, use: 0.3 }, pose as Stance, 0.5), down ? 4 : 12, 2.2);
    const tail: V[] = down ? [[-4, 1, 0], [-5, -12, 8], [-5, -22, 14], [-5, -30, 24], [-5, -36, 32]] : [[-5, 1, 0], [-18, -4, 3], [-26, -14, 5], [-34, -9, 8], [-43, -3, 10]];
    kit.next().pipe(TAN, bend(6, on(tail[0]!), on(tail[1]!), on(tail[2]!), on(tail[3]!)), 2.8, 1); kit.next().spike(DUSK, on(tail[3]!), on(tail[4]!), 4, 0.4);
    // The last thing it took.
    kit.next().rod([236, 196, 84], [on([4, trunk * 0.98, -6]), on([9, trunk * 0.7, -2]), on([9, trunk * 0.7, 2]), on([4, trunk * 0.98, 6])], 0.8); kit.next().ball(b.accent, on([9.6, trunk * 0.62, 0]), 2.6);
  },
};

const SOFT: Rgb = [122, 150, 152];
/** Two hundred grams, and most of that is eyes. */
const lampEyes: Monster = {
  skin: SOFT, leg: 17, trunk: 23, arm: 12, limb: 3.2, shoulders: 9.4, waist: 11, stoop: 0.22, head: 1.62, fists: [226, 150, 118],
  face(kit, hurt, open) {
    kit.ball(SOFT, [0, 0, 0], [10.4, 10, 11.4]); kit.next().ball([224, 226, 214], [6, -4.6, 0], [6, 4.4, 6]); kit.next().ball([232, 128, 124], [11.8, -3, 0], [1.6, 1.4, 1.8]); if (open) { maw(kit, 9.4, -7.4, 3, true); fangs(kit, 11.6, -5.4, true, [-1.4, 1.4], 2.4, 0.8); }
    for (const s of BOTH) { kit.next().ball(SOFT, [-3, 5, s * 14.4], [2.6, 8.4, 7.4]); kit.next().ball([246, 152, 78], [-1, 5, s * 14.6], [2, 6.4, 5.6]); glows(kit, () => { if (hurt) return kit.next().box(DARK, [9, 1.6, s * 5.4], [2, 1.2, 8]); kit.next().ball([255, 128, 34], [6.4, 1.6, s * 5.6], [5, 5.8, 5.4]); kit.next().ball(DARK, [10.6, 1.6, s * 5.8], [1.6, 2.8, 2.4]); kit.ball([255, 250, 230], [11.8, 3.2, s * 5.2], 0.9); }); }
    for (const z of [-3, 0, 3]) kit.next().spike(shade(SOFT, 1.3), [-1, 9, z], [-4, 14.6 - Math.abs(z), z * 1.6], 2.2);
  },
  dress({ kit, on, trunk, accent, pose }) {
    kit.next().ball(shade(SOFT, 1.5), on([5, trunk * 0.42, 0]), [7, trunk * 0.42, 8]); const lies = pose === 'down';
    kit.next().pipe(shade(SOFT, 0.74), (lies ? bend(9, on([-7, 2, 0]), on([-8, -14, 6]), on([-7, -30, 14]), on([-7, -26, 30])) : bend(9, on([-7, 2, 0]), on([-34, -8, 4]), on([-36, 26, 8]), on([-20, 34, 12]))), 2, 1.3); kit.next().ball([246, 152, 78], on(lies ? [-6, -26, 30] : [-20, 35, 12]), 4); kit.next().ball(accent, on([10.6, trunk * 0.7, 0]), [1.6, 2.4, 2.4]);
  },
  over({ kit }, arms) { for (const { end } of arms) for (const z of [-2, 0, 2]) kit.next().limb([226, 150, 118], end, add(end, [6, 1, z * 1.6]), 1, 0.8); },
};

const [BOG, MOSS]: [Rgb, Rgb] = [[62, 78, 92], [84, 112, 74]];
/** The swamp went quiet a while ago. */
const bogHulk: Monster = {
  skin: BOG, leg: 28, trunk: 40, arm: 23, limb: 7.4, shoulders: 20, waist: 15, lies: 20, stoop: 0.62, head: 1.05, claws: true, feet: 'claws', armsWide: 1.05,
  face(kit, hurt, open) {
    kit.ball(BOG, [0, 1, 0], [12, 10, 10.6]); longJaws(kit, BOG, 26, 8.6, open, [112, 126, 130]); for (const s of BOTH) { kit.next().spike(shade(BOG, 0.6), [-2, 6, s * 6], [-17, 14, s * 10], 3.6); kit.next().spike(shade(BOG, 0.6), [2, 8, s * 4], [-6, 17, s * 6], 2.6); }
    beastEyes(kit, hurt, [8, 5, 6.6], 2, [130, 240, 220], shade(BOG, 0.5));
  },
  dress(b) {
    const { kit, on, trunk } = b; const lies = b.pose === 'down'; kit.next().ball(BOG, on([-2, trunk * 0.66, 0]), [18, trunk * 0.44, 20]); kit.next().ball([112, 126, 130], on([10, trunk * 0.4, 0]), [7, trunk * 0.36, 11]);
    for (let n = 0; n < 7; n++) { const q = 1.06 - n * 0.17; const from = on([-11 - Math.sin(q * 3) * 5, trunk * q, 0]); kit.next().spike(shade(BOG, 0.56), from, add(from, lies ? [-2, 12, n % 2 ? 8 : -8] : [-12, 13 - n * 2.4, 0]), 4.6, 0.6); for (const s of BOTH) kit.next().ball(shade(BOG, 0.78), on([-10, trunk * q - 3, s * 10]), [6, 4.4, 5]); }
    // What hangs from the trees hangs from it too.
    for (const [q, z, long] of [[0.96, 14, 24], [0.9, -15, 28], [0.7, 18, 20], [0.66, -18, 18], [0.98, 5, 15]] as const) { const from = on([-4, trunk * q, z]); kit.next().pipe(MOSS, [from, add(from, [-3, -long * 0.5, z * 0.12]), add(from, [-2, -long, z * 0.1])], 2.8, 1); } kit.next().ball(b.accent, on([16, trunk * 0.8, 0]), [2, 3.4, 5]);
    kit.next().pipe(BOG, lies ? bend(7, on([-6, 2, 0]), on([-7, -12, 4]), add(b.hips, [-7, -26, 14]), add(b.hips, [-9, -36, 28])) : bend(7, on([-10, 2, 0]), on([-24, 6, 0]), add(b.hips, [-34, 10 - b.hips[1], 5]), add(b.hips, [-46, 9 - b.hips[1], 9])), 8, 1.8);
  },
};

const [BARK, CAP]: [Rgb, Rgb] = [[182, 172, 148], [190, 112, 62]];
/** It has stood here for years. It was waiting for company. */
const capHead: Monster = {
  skin: BARK, leg: 27, trunk: 35, arm: 25, limb: 5, shoulders: 15, waist: 9.6, lies: 18, stoop: 0.4, head: 1.08, claws: true, fists: [142, 128, 102],
  face(kit, hurt, open) {
    kit.ball(BARK, [1, -2, 0], [9.6, 11, 9]); const gape = open ? 9 : hurt ? 3 : 6; kit.next().ball(MOUTH, [7.4, -6, 0], [4.4, gape, 6]); fangs(kit, 10.6, -6 + gape * 0.8, true, [-4, -1.4, 1.4, 4], 4.4, 1.2); fangs(kit, 10.6, -6 - gape * 0.8, false, [-3, 0, 3], 4, 1.2);
    // The cap grew over the eyes. They were no use down here.
    kit.next().limb(shade(CAP, 0.7), [-2, 5, 0], [-2, 9, 0], 19, 22); kit.next().ball(CAP, [-2, 9, 0], [22.6, 9.6, 23]); round(9, (c, s, k) => kit.next().ball(k % 2 ? [236, 190, 132] : shade(CAP, 1.3), [-2 + c * (k % 3 ? 14 : 7), 15 + (k % 3 ? 0 : 3), s * (k % 3 ? 14 : 7)], [3.4, 2, 3.4])); round(12, (c, s) => kit.next().rod([226, 200, 160], [[-2 + c * 8, 5.4, s * 8], [-2 + c * 19, 5, s * 19]], 0.8));
    for (const [x, z] of [[14, 9], [8, -15], [-14, 12], [-13, -12]] as const) kit.next().pipe(shade(CAP, 0.8), [[x, 5, z], [x * 1.05, -4, z * 1.05]], 1.4, 0.7);
  },
  dress(b) {
    const { kit, on, trunk, accent } = b; for (let n = 0; n < 9; n++) { const t = n * 0.7; const c = Math.cos(t), s = Math.sin(t); kit.next().rod(shade(BARK, n % 2 ? 0.66 : 1.2), [on([c * 7, 0, s * 9]), on([c * 9 + 1, trunk * 0.45, s * 12]), on([c * 8, trunk * 0.86, s * 13])], 1.6); }
    for (const [x, q, z, r] of [[-9, 0.86, 7, 5], [-10, 0.6, -6, 6], [-8, 0.36, 5, 4]] as const) { kit.next().ball(CAP, on([x - 3, trunk * q, z]), [r * 1.2, r * 0.5, r]); kit.next().ball([236, 190, 132], on([x - 3, trunk * q + 2, z]), [r * 0.5, 1, r * 0.5]); } kit.next().ball(accent, on([10, trunk * 0.6, 0]), [2, 3, 3]);
    if (b.pose === 'cast') glows(kit, () => { for (const [x, y, z, r] of [[26, 0.9, 6, 5], [32, 1.25, -8, 6], [22, 1.5, 10, 4], [38, 0.75, 2, 4]] as const) kit.next().ball([214, 214, 120], on([x, trunk * y, z]), r); });
  },
  over({ kit, pose, hips }, arms) {
    for (const { end } of arms) for (const z of [-5, 0, 5]) kit.next().pipe([142, 128, 102], [end, add(end, [5, 1, z]), add(end, [11, -5, z * 1.6])], 1.9, 0.9);
    if (pose !== 'down') for (const s of BOTH) for (const [x, z] of [[12, 12], [-10, 14], [2, 20]] as const) kit.next().pipe(shade(BARK, 0.74), [[hips[0] + x * 0.3, 7, s * 7], [hips[0] + x, 2, s * z], [hips[0] + x * 1.5, 1, s * (z + 5)]], 2.4, 0.9);
  },
};

const [INK, SHEEN]: [Rgb, Rgb] = [[46, 50, 66], [104, 118, 150]];
/** It heard you before the door did. */
const blackRibs: Monster = {
  skin: INK, leg: 34, trunk: 33, arm: 21, limb: 4.4, shoulders: 13.4, waist: 8.4, lies: 19, stoop: 0.56, head: 1, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    // Blades from the brow back, and four eyes that do not blink together.
    kit.ball(INK, [0, 0, 0], [12, 8, 8]); kit.next().spike(INK, [6, -1, 0], [22, -5, 0], 7.4); for (const [z, y, x] of [[0, 15, -27], [6, 9, -24], [-6, 9, -24]] as const) kit.next().spike(z ? shade(INK, 1.16) : SHEEN, [3, 5, z * 0.6], [x, y, z * 1.7], 4.4, 0.6);
    kit.next().limb(shade(INK, 0.8), [2, -5, 0], [17, open ? -14 : -8, 0], 5, 2.6); if (open) kit.next().ball(MOUTH, [10, -7, 0], [6, 3, 3.6]); for (const z of [-3, 3]) { fangs(kit, 15, -5, true, [z * 0.8], 4, 1.1); fangs(kit, 11, -5, true, [z * 1.2], 4, 1.1); }
    glows(kit, () => { for (const s of BOTH) for (const [x, y, z, r] of [[9, 3, 5.4, 1.9], [4, 5.4, 6.4, 1.4]] as const) { if (hurt) kit.next().box(DARK, [x, y, s * z], [3, 0.8, 2]); else kit.next().ball([168, 250, 96], [x, y, s * z], r); } });
  },
  dress(b) {
    const { kit, on, trunk, pose } = b; for (let n = 0; n < 6; n++) { const q = 0.94 - n * 0.15; const r = 13 - n * 0.9; for (const s of BOTH) kit.next().rod(SHEEN, [on([-9, trunk * q + 2, s * 2]), on([-3, trunk * q + 1, s * r]), on([7, trunk * q - 3, s * r * 0.72])], 1.6); kit.next().spike(shade(INK, 0.7), on([-8, trunk * q, 0]), on([pose === 'down' ? -9 : -19 + n, trunk * q + 9, 0]), 3, 0.6); }
    kit.next().ball(b.accent, on([9, trunk * 0.72, 0]), [2, 4, 3]); const lies = pose === 'down'; const tail = lies ? bend(11, add(b.hips, [-4, 2, 0]), add(b.hips, [-5, -20, 4]), add(b.hips, [-5, -40, 18]), add(b.hips, [-5, -28, 38])) : bend(11, add(b.hips, [-6, 2, 0]), add(b.hips, [-40, 0, 0]), add(b.hips, [-54, 22, 14]), add(b.hips, pose === 'strike' ? [-24, 54, 16] : [-44, 42, 12])); kit.next().pipe(INK, tail, 4.6, 1.6); tail.forEach((p, n) => { if (n % 2) kit.next().ball(SHEEN, p, 4.6 - n * 0.24); });
    glows(kit, () => kit.next().spike([198, 208, 226], tail.at(-1)!, add(tail.at(-1)!, lies ? [0, 14, 6] : [16, 7, 0]), 3, 0.5));
  },
  over({ kit }, arms) { for (const { from, elbow, end } of arms) { kit.next().ball(SHEEN, add(from, [0, 3, 0]), [6, 4, 5]); kit.next().spike(SHEEN, elbow, add(elbow, add(elbow, end, -1), 0.6), 2.6); } },
};

/** As wide as its photo: a little smaller, for the line around it. */
const smaller = (build: Build): Build => (kit, ...how) => kit.within(new THREE.Matrix4().makeScale(0.96, 0.96, 0.96), () => build(kit, ...how));
export const FAR = {
  'cliff-thief': upright(cliffThief), 'striped-fish': made('scale', stripedFish), 'deep-jaws': made('scale', deepJaws), 'dripping-dark': made('slime', drippingDark), 'lamp-eyes': upright(lampEyes), 'horned-star': made('hide', hornedStar), 'ringed-shell': made('paint', ringedShell), 'stilt-stinger': made('paint', stiltStinger),
  'leafy-lizard': leafyLizard, 'mud-coils': made('slime', mudCoils), 'bog-hulk': made('scale', upright(bogHulk)), 'red-blades': redBlades, 'many-feet': made('paint', manyFeet), 'pale-wings': made('feather', paleWings), 'red-feelers': made('hide', redFeelers), 'bright-beak': brightBeak,
  'cap-head': upright(capHead), 'toothed-tangle': made('hide', toothedTangle), 'plated-back': platedBack, 'bramble-bear': brambleBear, 'yellow-spines': made('scale', yellowSpines), 'folded-hide': smaller(foldedHide), 'digging-legs': made('paint', diggingLegs), 'black-ribs': made('paint', upright(blackRibs)),
} satisfies Record<string, Build>;
export type FarName = keyof typeof FAR;

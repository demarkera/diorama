/**
 * A seraph of clay and wire, burnt out. A robe, a fine face and wings of gilded wire; but the clay of
 * its skin has cracks and a piece of the face is gone, the hair is burnt wire, half of its wings is bare and the rest scorched
 * feathers, and arms, fingers and wings have one joint too many. `crowned`: with a broken ring of wire
 * behind the head and a gold rope in its hands, and no sword.
 */
import * as THREE from 'three';
import type { Look } from '../looks.js';
import { holdWeapon } from './arms.js';
import { buildHead } from './head.js';
import { add, bend, between, cross, unit, type Kit, type V } from './kit.js';
import { loft } from './beast.js';
import { at, type Stance } from './person.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;
type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;
const mixed = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i]! - v) * k)) as Rgb;
const [CLAY, INSIDE, LINEN, SCORCH, SOOT]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[232, 220, 198], [20, 16, 20], [222, 212, 190], [122, 92, 66], [44, 36, 36]];
const LOOK: Look = { build: 'slim', head: 'person', wears: 'nothing', hair: 'bald', beard: 'none', glasses: false, outfit: 'robe', skin: '#e8dcc6', hairColor: '#4a3c34', cloth: '#ded4be' };

/** From a to b with three bones as long as each other: two joints, each bent against the other. */
function threeBones(a: V, b: V, long: number, pole: V): [V, V, V] {
  const way = unit(add(b, a, -1));
  const far = Math.min(Math.hypot(...add(b, a, -1)), long * 2.97);
  const off = unit(add(pole, way, -(pole[0] * way[0] + pole[1] * way[1] + pole[2] * way[2])));
  // Outwards by h, across by 2h, and back by h: h so that all three are `long`.
  let [low, high] = [0, long / 2];
  for (let i = 0; i < 20; i++) { const h = (low + high) / 2; if (2 * Math.sqrt(long * long - h * h) + Math.sqrt(long * long - 4 * h * h) > far) low = h; else high = h; }
  const [h, end] = [low, add(a, way, far)];
  const along = Math.sqrt(long * long - h * h);
  return [add(add(a, way, along), off, h), add(add(end, way, -along), off, -h), end];
}
const clay = (kit: Kit, build: () => void) => kit.as('paint', build);

/** Clay from joint to joint, and in each joint black, with the wire that holds it. */
function clayLimb(kit: Kit, gold: Rgb, points: V[], r: number) {
  clay(kit, () => points.slice(1).forEach((p, i) => { const from = points[i]!; const thin = r * (1 - i * 0.1); kit.next().limb(CLAY, between(from, p, i ? 0.13 : 0), between(from, p, 0.87), thin, thin * 0.82); }));
  for (const p of points.slice(1, -1)) { kit.next().ball(INSIDE, p, r * 0.8); kit.next().rod(gold, [add(p, [r * 0.8, r * 0.7, 0]), add(p, [r * 1.1, 0, 0]), add(p, [r * 0.8, -r * 0.7, 0])], 0.55); }
}

/** A long hand with four bones to a finger. `round`: the way of what it holds; without, the fingers hang, or are spread. */
function longHand(kit: Kit, hand: V, fore: V, side: 1 | -1, round: V | null, spread: boolean) {
  const f = unit(fore);
  let t = add([1, 0, 0], f, -f[0]); if (Math.hypot(...t) < 0.3) t = [0, 1, 0]; t = unit(t);
  const inside = cross(f, t).map((v, _, all) => v * (all[2]! * side > 0 ? -1 : 1)) as V;
  const finger = (points: V[], r: number) => {
    clay(kit, () => { kit.next(); points.slice(1).forEach((p, i) => kit.limb(CLAY, points[i]!, between(points[i]!, p, 0.84), r, r * 0.86)); });
    kit.next(); for (const p of points.slice(1, -1)) kit.ball(INSIDE, p, r * 0.98);
  };
  kit.small(() => {
    if (round) {
      const a = unit(round);
      let out = add(f, a, -(f[0] * a[0] + f[1] * a[1] + f[2] * a[2])); if (Math.hypot(...out) < 0.2) out = [1, 0, 0]; out = unit(out);
      const over = cross(a, out);
      clay(kit, () => kit.next().ball(CLAY, add(hand, out, -2.6), 3.4));
      // Once round the grip, and on: they are too long for it.
      for (let n = 0; n < 4; n++) finger(Array.from({ length: 5 }, (_, k): V => { const q = Math.PI + (k / 4) * 5; return add(add(add(hand, a, (n - 1.5) * 2.3 + k * 0.3), out, Math.cos(q) * 3.1), over, Math.sin(q) * 3.1 * side); }), 1.15);
      return;
    }
    clay(kit, () => { kit.next().limb(CLAY, hand, add(hand, f, 4.6), 2, 3); kit.ball(CLAY, add(hand, f, 4.6), 2.9); });
    const palm = add(hand, f, 5.4);
    for (const [n, u] of [-1.5, -0.5, 0.5, 1.5].entries()) {
      const wide = spread ? 0.36 : 0.13;
      const long = [3.2, 3.8, 4, 3.5][n]!;
      let p = add(palm, t, u * 1.7);
      const points = [p];
      // Out, back in, and out again: that is where the fourth bone shows.
      for (const [k, curl] of [0.1, 0.75, -0.25, 0.7].entries()) { p = add(p, unit(add(add(f, t, u * wide * (k < 2 ? 1 : 0.5)), inside, curl)), long * (1 - k * 0.06)); points.push(p); }
      finger(points, 1.15);
    }
    const thumb = add(hand, add([0, 0, 0], f, 2.6));
    finger([thumb, add(add(thumb, t, 3.2), f, 1.4), add(add(thumb, t, 4.6), f, 4.4), add(add(thumb, t, 3.8), f, 7.4)], 1.2);
  });
}

/** Crooked lines over the head, a round one of these half sizes: `from` and `to` as angles round it and up. */
const HEAD: V = [10.75, 12.55, 10.35];
const onHead = (turn: number, up: number, out = 1): V => [Math.cos(turn) * Math.cos(up) * HEAD[0] * out, Math.sin(up) * HEAD[1] * out, Math.sin(turn) * Math.cos(up) * HEAD[2] * out];
function crack(kit: Kit, points: [turn: number, up: number][], r = 0.42) { kit.next().rod(INSIDE, points.flatMap((p, i) => (i ? [[(points[i - 1]![0] + p[0]) / 2 + 0.05, (points[i - 1]![1] + p[1]) / 2 - 0.04] as const, p] : [p])).map(([a, b]) => onHead(a, b)), r); }

function head(kit: Kit, gold: Rgb, stance: Stance, crowned: boolean) {
  const cries = ['cast', 'hurt', 'strike', 'down'].includes(stance);
  clay(kit, () => buildHead(kit, LOOK, false));
  // The piece that is gone, from the left eye up over the brow: an edge of clay, black behind it, and the wire on which it was.
  const edge = ([[-0.2, 0.32], [-0.26, 0.6], [-0.12, 0.8], [-0.5, 1.02], [-0.72, 0.74], [-1.04, 0.66], [-0.86, 0.36], [-0.98, 0.1], [-0.74, -0.2], [-0.62, -0.08], [-0.46, -0.36], [-0.3, -0.16], [-0.16, 0.02]] as const).map(([a, b]) => onHead(a, b, 1.05));
  kit.next().ball(INSIDE, onHead(-0.46, 0.06, 0.9), [2.9, 3.6, 3.3]);
  for (const [i, p] of edge.entries()) kit.sheet(INSIDE, [[onHead(-0.52, 0.36, 1.07), onHead(-0.52, 0.36, 1.07)], [p, edge[(i + 1) % edge.length]!]]);
  clay(kit, () => kit.next().rod(dark(CLAY, 0.78), [...edge, edge[0]!], 0.55));
  kit.next().rod(gold, [onHead(-0.98, 0.36, 1.08), onHead(-0.56, 0.26, 1.17), onHead(-0.2, 0.3, 1.09)], 0.5);
  kit.next().rod(gold, [onHead(-0.52, 0.98, 1.06), onHead(-0.44, 0.5, 1.13), onHead(-0.47, 0.08, 1.22), onHead(-0.46, -0.3, 1.08)], 0.5);
  // Cracks go down from it and out of the hair; none beside the mouth, where it would be a beard.
  crack(kit, [[-0.72, -0.2], [-0.84, -0.42], [-0.72, -0.62], [-0.86, -0.95]]); crack(kit, [[-0.84, -0.42], [-1.12, -0.5]], 0.34);
  crack(kit, [[0.86, 0.5], [0.98, 0.26], [0.84, 0.04], [0.98, -0.2]], 0.36); crack(kit, [[0.84, 0.04], [0.7, -0.06]], 0.3); crack(kit, [[-0.2, 0.6], [0.04, 0.5], [0.12, 0.62]], 0.34);
  // The jaw falls down as one piece, like that of a doll.
  if (cries) { clay(kit, () => kit.next().ball(dark(CLAY, 0.94), [4.4, -12.4, 0], [5.6, 3.4, 5.4])); kit.next().ball(INSIDE, [7.8, -8.4, 0], [2.6, 2.9, 3]); }
  // At its right the hair is as it was, but for the soot; at its left it burnt down to the wire and one sees the clay.
  const hair = mixed(gold, SOOT, 0.16);
  kit.next().ball(hair, [-1.6, 4.4, 2.2], [11.3, 10.5, 9.4]);
  for (const [y, z, l] of [[10.8, 0.4, 6.4], [10, 5, 6]] as const) kit.ball(hair, [6, y, z], [l, 3.2, 4]);
  kit.ball(hair, [-4.6, -1.5, 3.6], [7.8, 9, 7.4]);
  // It hangs down to the shoulder, and ends black, in single wires.
  const fall = (y: number, k: number): V[] => [-0.15, 0.15, 0.45, 0.75, 1].map((z): V => [-5.5 - (1 - Math.abs(z)) * 6 - k * 0.8, y - (z * 7 % 2) * k * 0.6, z * (11.6 - k * 0.7)]);
  kit.next().sheet(dark(hair, 0.86), [fall(3, 0), fall(-7, 1), fall(-14, 2)]); kit.next().sheet(mixed(gold, SOOT, 0.78), [fall(-13, 2), fall(-17, 2.4), fall(-20, 3)]);
  kit.small(() => {
    for (let n = 0; n < 9; n++) { const p = fall(-18, 2.6)[n % 5]!; const q = add(p, [-1 + chance(n, 11) * 2, 0, (chance(n, 12) - 0.5) * 3]); kit.next().rod(n % 3 ? SOOT : gold, [q, add(q, [chance(n, 13) * 3 - 2, -5, chance(n, 14) * 4 - 2]), add(q, [chance(n, 15) * 5 - 4, -8 - chance(n, 16) * 6, chance(n, 17) * 6 - 3])], 0.5); }
    for (let n = 0; n < 22; n++) {
      // Out of the clay, each its own way; the long ones are bent down by what was once their weight.
      const [a, up] = [-0.75 - chance(n, 21) * 2.3, 0.15 + chance(n, 22) * 1.15];
      const root = onHead(a, up, 0.98);
      const way = unit(root);
      const long = n % 3 ? 5 + chance(n, 23) * 6 : 15 + chance(n, 23) * 9;
      const knee = add(root, [way[0] * 4.6, way[1] * 4 + 1.6, way[2] * 4.6]);
      const wild = (k: number, by: number) => (chance(n, 24 + k) - 0.5) * by;
      const points = n % 3 ? [root, knee, add(knee, [way[0] * long * 0.4 + wild(0, 5), way[1] * 2 + wild(1, 6), way[2] * long * 0.5 + wild(2, 5)])] : [root, knee, add(knee, [wild(0, 3) - 1, -long * 0.45, way[2] * 2.4 + wild(1, 3)]), add(knee, [wild(3, 6) - 2, -long, way[2] * 1.5 + wild(4, 7)])];
      kit.next().rod(chance(n, 29) < 0.4 ? gold : mixed(gold, SOOT, 0.85), points, 0.56);
      // Where it was too hot, the end ran into a bead.
      if (n % 2) kit.ball(SOOT, points.at(-1)!, 1.05);
    }
  });
  if (crowned) ring(kit, gold);
}
/** It was round once. */
function ring(kit: Kit, gold: Rgb) {
  const place = (a: number, r: number, x = -8): V => [x + Math.sin(a * 3) * 0.8, 8 + Math.sin(a) * r, Math.cos(a) * r];
  const arc = (from: number, to: number, r: number, c: Rgb, wide: number) => kit.next().rod(c, Array.from({ length: 13 }, (_, i) => place(from + ((to - from) * i) / 12, r + Math.sin(i * 1.9) * 0.5)), wide);
  arc(0.98, 3.7, 23, gold, 1.15); arc(-0.62, 0.52, 23, dark(gold, 0.8), 1.15);
  arc(1.15, 3.4, 20, dark(gold, 0.66), 0.7); arc(-0.4, 0.3, 20, SOOT, 0.7);
  // At the gap both ends are bent, and one piece hangs by a thread.
  kit.next().pipe(gold, [place(0.98, 23), [-5, 31, 9], [-3, 28, 13]], 1.15, 0.5); kit.next().pipe(dark(gold, 0.8), [place(0.52, 23), [-10, 22, 24], [-14, 21, 28]], 1.15, 0.5);
  for (let n = 0; n < 13; n++) { const a = -0.55 + (n / 12) * 4.1; if (a > 0.5 && a < 1) continue; kit.next().spike(n % 3 ? gold : SOOT, place(a, 22.6), place(a + (n % 2) * 0.05, 28 + chance(n, 31) * 5), 1); }
}

/** How far the wings are raised, as they always were. */
const OPEN: Partial<Record<Stance, number>> = { idle: 0.5, step1: 0.58, step2: 0.44, windup: 0.98, strike: 0.2, cast: 0.92, hurt: 0.16, down: -0.1, dodge: 0.84, kneel: 0.06, use: 0.42 };
function wings(kit: Kit, gold: Rgb, stance: Stance) {
  const up = OPEN[stance] ?? 0.5;
  // Lying they are seen from above: a little smaller, or the tips go out of the photo.
  const [y, deep, by] = stance === 'down' ? [60, -3, 0.92] : [63, -7, 1];
  for (const s of BOTH) {
    const root: V = [deep, y, s * 5];
    // The right wing still has feathers; the left one is nearly all wire.
    const bare = s < 0;
    const place = (turn: number, far: number, back = 0): V => [deep - 4 - back, y + Math.sin(turn) * far * by, s * (5 + Math.cos(turn) * far * by)];
    // Out, up, down again where there should be no joint, and up to the tip.
    const edge = [root, place(up * 1.3 + 0.22, 25), place(up * 1.3 - 0.2, 40), place(up * 1.3 + 0.12, 63)];
    kit.next().as('metal', () => kit.pipe(gold, edge.flatMap((p, i) => (i ? [between(edge[i - 1]!, p, 0.5), p] : [p])), 1.75, 0.75));
    for (const p of edge.slice(1, 3)) kit.next().ball(mixed(gold, SOOT, 0.55), p, 2.4);
    const ribs = [1, 2, 3, 4].map((n) => {
      const turn = up * 1.3 - n * 0.34;
      const far = 59 - n * 7;
      const cut = (bare && n === 2) || (!bare && n === 4) ? 0.62 : 1;
      const kink = ((n + (bare ? 1 : 0)) % 2 ? 1 : -1) * 0.13;
      return [root, place(turn + kink * 0.6, far * 0.42), place(turn - kink, far * 0.68), place(turn + kink * 0.4, far * cut)] as V[];
    });
    ribs.forEach((points, n) => {
      kit.next().rod(mixed(gold, SOOT, 0.12 + (n % 3) * 0.2), points, 0.9);
      kit.next().ball(mixed(gold, SOOT, 0.6), points[2]!, 1.7);
    });
    const on = (rib: V[], q: number): V => (q < 0.42 ? between(rib[0]!, rib[1]!, q / 0.42) : q < 0.68 ? between(rib[1]!, rib[2]!, (q - 0.42) / 0.26) : between(rib[2]!, rib[3]!, (q - 0.68) / 0.32));
    const all = [edge, ...ribs];
    // The wires that held them together; the third of them is torn, and hangs.
    for (const [k, q] of [0.42, 0.68, 0.9].entries()) for (let n = 0; n < 4; n++) {
      const [a, b] = [on(all[n]!, q), on(all[n + 1]!, q)];
      if (chance(n + k * 5, bare ? 41 : 42) < (bare ? 0.45 : 0.2)) { kit.next().rod(SOOT, bend(4, a, add(a, [0, -4, 0]), add(a, [-2, -8, s * 2]), add(a, [1, -11, s * -1])), 0.6); continue; }
      kit.next().rod(mixed(gold, SOOT, 0.4), [a, b], 0.7);
    }
    // Feathers: pale where they are held, black where the fire was.
    all.forEach((rib, r) => {
      for (let n = 0; n < 9; n++) {
        const q = 0.24 + n * 0.09;
        const keeps = bare ? (r === 0 ? n < 3 : r === 1 && n < 2) || chance(n + r * 9, 44) < 0.1 : chance(n + r * 9, 45) < 0.8 - (r === 4 ? 0.5 : 0) && !(r === 0 && n === 5);
        if (!keeps || (r && rib[3] && n > 7)) continue;
        const p = on(rib, q);
        const long = (r ? 11 : 15) + chance(n + r * 9, 46) * 8;
        const turn = up * 1.3 - r * 0.34 - 0.95;
        const way: V = [-0.24, Math.sin(turn), s * Math.cos(turn)];
        const tip = add(add(p, way, long), [chance(n + r * 9, 49) * -3, 0, (chance(n + r * 9, 50) - 0.5) * 5]);
        const c = mixed(LINEN, SCORCH, 0.1 + chance(n + r * 9, 47) * 0.7);
        const wide = 2.7 + chance(n + r * 9, 48) * 1.1;
        const feather = (of: Rgb, a: V, b: V, line: readonly [q: number, wide: number][], deep: number) => kit.as('feather', () => loft(kit.next(), of, line.map(([q, k]) => [between(a, b, q), wide * deep, wide * k] as const), 6));
        feather(c, add(p, [-0.6, 0, 0]), tip, [[0, 0.4], [0.3, 0.95], [0.62, 1], [0.8, 0.6]], 0.2);
        // The fire took it from its end.
        const from = between(p, tip, 0.46 + chance(n, 43) * 0.16);
        const black = mixed(SCORCH, SOOT, 0.45 + chance(n + r * 9, 48) * 0.55);
        for (const k of BOTH) feather(black, from, add(tip, [0, (k > 0 ? 0 : 2.6) * -Math.sin(turn), k * 1.5]), [[0, 0.62], [0.35, 0.72], [0.7, 0.36], [1, 0.06]], 0.28);
      }
    });
  }
}

/** The robe: whole over the chest, and below in strips, each burnt off at another height. */
function robe(kit: Kit, gold: Rgb, stance: Stance, hips: V, on: (p: V) => V) {
  const cloth = (c: Rgb, build: (c: Rgb) => void) => build(c);
  cloth(LINEN, (c) => {
    kit.next().limb(c, on([0, -2, 0]), on([0, 10, 0]), 8.6, 8.4, 0.74); kit.limb(c, on([0, 9, 0]), on([0, 24, 0]), 8.4, 10.8, 0.7); kit.ball(c, on([0, 24, 0]), [7.4, 4.6, 10.6]);
    for (const s of BOTH) kit.next().bone(c, on([0, 24, s * 10]), on([0.5, 18.6, s * 13.6]), 4.6, 4.2);
  });
  // The gold band down the front, as before, and what is left of the girdle.
  kit.next().sheet(mixed(gold, SOOT, 0.12), [[25, 7.4], [13, 7.6], [2, 7.2], [-9, 9.6]].map(([y, x]) => [-2.5, 0, 2.5].map((z): V => on([x! + 0.6 - Math.abs(z) * 0.2, y!, z]))));
  kit.next().limb([72, 50, 38], on([0, 1.6, 0]), on([0, 5, 0]), 9.4, 9.2, 0.8);
  const sway = at({ step1: 5, step2: -5, strike: -9, windup: 4, hurt: 6 }, stance);
  const place = (q: number, turn: number): V => {
    const r = 8.4 + q * 6.8;
    const pleat = 1 + Math.cos(turn * 9) * 0.05 * q;
    return [hips[0] * (1 - q) + Math.cos(turn) * r * 0.86 * pleat - q * q * sway, hips[1] + 3 - q * 40, Math.sin(turn) * r * 1.05 * pleat];
  };
  const MANY = 72;
  // How far down the cloth goes there: the fire ate it from below, in places up to the knee.
  const ends = Array.from({ length: MANY }, (_, n) => { const t = (n % MANY) / MANY; return 0.8 + Math.sin(t * Math.PI * 4 + 0.6) * 0.1 + Math.sin(t * Math.PI * 14 + 1) * 0.05 + (chance(n, 51) - 0.5) * 0.13 - (n > 5 && n < 12 ? 0.2 : 0) - (n > 40 && n < 45 ? 0.24 : 0); });
  const row = (of: (end: number, n: number) => number) => Array.from({ length: MANY + 1 }, (_, i) => { const n = i % MANY; return place(of(ends[n]!, n), (n / MANY) * Math.PI * 2); });
  // `sheet` makes a soft bend between its points: an edge that is torn has to be of single pieces.
  const torn = (c: Rgb, over: V[], under: V[]) => { kit.next(); for (let n = 0; n < MANY; n++) kit.sheet(c, [[over[n]!, over[n + 1]!], [under[n]!, under[n + 1]!]]); };
  const [burns, ash] = [row((end, n) => end - 0.2 - chance(n, 53) * 0.07), row((end, n) => end - 0.1 - chance(n, 54) * 0.05)];
  torn(LINEN, row(() => 0), burns); torn(mixed(LINEN, SCORCH, 0.8), burns, ash); torn(SOOT, ash, row((end) => end));
}

/** Where the hands go, from the shoulders' middle: to the front, up, and to the side. */
const RIGHT: Partial<Record<Stance, V>> = { idle: [11, -33, 17], step1: [4, -34, 17], step2: [15, -31, 16], windup: [-9, 21, 18], strike: [36, -7, 3], cast: [14, -29, 20], hurt: [-6, -26, 23], down: [-2, -12, 37], dodge: [-4, -22, 24], kneel: [18, -30, 12], use: [26, -14, 8] };
const LEFT: Partial<Record<Stance, V>> = { idle: [6, -37, -16], step1: [13, -34, -16], step2: [-3, -36, -17], windup: [20, -16, -19], strike: [-16, -26, -22], cast: [27, 17, -14], hurt: [17, -8, -20], down: [-3, 14, -32], dodge: [18, -14, -18], kneel: [14, -34, -12], use: [24, -18, -8] };
const POINTS: Partial<Record<Stance, V>> = { idle: [0.86, 0.46, 0.12], step1: [0.82, 0.55, 0.2], step2: [0.75, 0.65, 0], windup: [-0.6, 0.78, -0.12], strike: [1, -0.12, -0.12], cast: [0.6, 0.78, 0.2], hurt: [-0.3, 0.92, 0.25], down: [0.1, 0.7, 0.72], dodge: [0.2, 0.96, 0.2], kneel: [0.5, 0.84, 0.2] };

/** The rope: loops in the left hand, and from there to the right one, which throws it. */
function rope(kit: Kit, gold: Rgb, stance: Stance, right: V, left: V) {
  const line = (points: V[], r = 1.25) => { const way = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))); kit.small(() => kit.next().pipe(gold, way.getPoints(points.length * 6).map((p) => p.toArray() as V), r, r)); };
  const loop = (p: V, r: number, turn: number, thick = 1.15) => kit.next().pipe(gold, Array.from({ length: 17 }, (_, i): V => { const a = (i / 16) * Math.PI * 2; return add(p, [Math.sin(a) * r * 0.72 * Math.cos(turn), Math.cos(a) * r - r, Math.sin(a) * r * 0.72 * Math.sin(turn)]); }), thick, thick);
  if (stance === 'down') { for (const r of [7, 9, 11]) kit.next().rod(gold, Array.from({ length: 17 }, (_, i): V => { const a = (i / 16) * Math.PI * 2; return add(left, [-3 + r * 0.12, Math.sin(a) * r, Math.cos(a) * r - 6]); }), 1.15); return; }
  for (const [n, r] of [6.4, 7.6, 8.8, 9.6].entries()) loop(add(left, [0, 1.4, (n - 1.5) * 1.1]), r, 0.25 + n * 0.22);
  line([left, add(between(left, right, 0.3), [6, -9, 0]), add(between(left, right, 0.7), [6, -10, 0]), right]);
  if (stance === 'strike') { line([right, add(right, [14, 4, 0]), add(right, [28, -1, 4]), add(right, [40, 3, 2])]); loop(add(right, [47, 11, 2]), 7.4, 0.5, 1.3); return; }
  if (stance === 'windup') { line([right, add(right, [-6, 15, 1]), add(right, [-20, 16, 1]), add(right, [-27, 6, 3]), add(right, [-20, -3, 4]), add(right, [-10, 3, 3])]); return; }
  const low = -right[1] + 3;
  line([right, add(right, [2, low * 0.4, 2]), add(right, [-1, low * 0.8, 4]), add(right, [6, low, 7]), add(right, [15, low, 3]), add(right, [12, low, -5])]);
}

/** `gold`: the color of its wire. */
export const burntSeraph = (gold: Rgb, crowned = false): Built => (kit, stance) => {
  const down = stance === 'down';
  const lean = at({ step1: 0.1, step2: 0.1, windup: -0.16, strike: 0.36, cast: -0.1, hurt: -0.3, down: -0.06, dodge: -0.26, kneel: 0.3, use: 0.14 }, stance, 0.05);
  const whole = new THREE.Matrix4();
  // It lies on its wings, the head away.
  if (down) whole.makeRotationZ(Math.PI / 2 - 0.04).setPosition(44, 13, 0);
  kit.within(whole, () => {
    const hips: V = [at({ strike: 5, hurt: -4, dodge: -5 }, stance), 40 + at({ strike: -3, kneel: -7 }, stance), 0];
    const on = (p: V): V => add(new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).toArray() as V, hips);
    wings(kit, gold, stance);
    // Feet of clay, which hang: it does not stand on them.
    for (const s of BOTH) {
      const step = at({ step1: 5, step2: -5, strike: -9, hurt: 5, windup: -3 }, stance) * (s > 0 ? 1 : -0.6);
      const [hip, foot]: [V, V] = [add(hips, [0, -2, s * 4.4]), [hips[0] * 0.4 + step, 8.4, s * 4.8]];
      const [a, b, end] = threeBones(hip, foot, 11.4, [1, 0, s * 0.15]);
      clayLimb(kit, gold, [hip, a, b, end], 2.7);
      clay(kit, () => kit.next().limb(CLAY, end, add(end, [4.6, -5.6, 0]), 2.4, 1.5)); kit.next().rod(INSIDE, [add(end, [2.4, 0, 1]), add(end, [3.6, -2.4, 0]), add(end, [5, -3.4, -0.6])], 0.4);
    }
    robe(kit, gold, stance, hips, on);
    const neck = on([0, 27, 0]);
    // The neck is wire: there was clay round it.
    for (const s of BOTH) kit.next().rod(gold, [add(neck, [-0.4, -2, s * 2.2]), add(neck, [1.4, 3, s * 1.4]), add(neck, [1.6, 8, s * 2])], 0.75);
    kit.next().limb(INSIDE, add(neck, [0, -2, 0]), add(neck, [1.6, 7, 0]), 2.4, 2.2);
    const tilt = at({ strike: 0.05, windup: 0.16, down: 0.3, cast: 0.1, hurt: 0.34 }, stance, 0.17);
    kit.within(new THREE.Matrix4().makeTranslation(neck[0] + 2, neck[1] + 13.5, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, 0, at({ hurt: 0.3, cast: 0.2, strike: -0.12, down: 0.14 }, stance)))), () => head(kit, gold, stance, crowned));
    const hands = BOTH.map((s): V => {
      const from = on([0, 23, s * 12.6]);
      const to = add(on([0, 23, 0]), at<V>(s > 0 ? RIGHT : LEFT, stance, (s > 0 ? RIGHT : LEFT).idle!));
      // The upper joint goes back as an elbow does, the lower one the other way.
      const [a, b, hand] = threeBones(from, to, 15, stance === 'cast' && s < 0 ? [0, -1, s * 0.7] : [-1, -0.1, s * 0.75]);
      clayLimb(kit, gold, [from, a, b, hand], 3.1);
      kit.next().limb(mixed(LINEN, SCORCH, 0.35), from, between(from, a, 0.55), 4.7, 5.2); kit.next().limb(SOOT, between(from, a, 0.52), between(from, a, 0.68), 5.2, 4.8);
      const holds = s > 0 ? at<V>(POINTS, stance, POINTS.idle!) : crowned ? ([0, 0.2, 1] as V) : null;
      longHand(kit, hand, add(hand, b, -1), s, crowned && s > 0 ? [0, 0.3, 1] : holds, stance === 'cast' || stance === 'hurt');
      return hand;
    }) as [V, V];
    if (crowned) return rope(kit, gold, stance, hands[0], hands[1]);
    const d = at<V>(POINTS, stance, POINTS.idle!);
    kit.recolored((c) => mixed(c, SOOT, 0.25), () => holdWeapon(kit, 'sword', { hand: hands[0], d, edge: [d[1], -d[0], 0] }, LOOK));
  });
};

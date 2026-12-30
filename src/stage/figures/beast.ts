/** Beasts on four legs: a body by its measures, with a head, a tail and a coat of its own. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, shade } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, between, cross, joint, unit, type Kit, type V } from './kit.js';
import type { Stuff } from './photo.js';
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
  /** What its body, neck, legs and head are made of; without, its color says it. */
  made?: Stuff;
  /** The line of its back and belly, from the rump to the breast. */
  form?: Form;
  /** How its legs end and bend. Without: hooves as hooves, all else as paws. */
  gait?: Gait;
  /** How much finer than the material's own its coat is; a fur without it: 2.4. */
  grain?: number;
  /** Its belly: so much lighter than its coat, 1 as the coat, or a color of its own. */
  belly?: number | Rgb;
  /** So high its neck arches, and so much deeper it is where it leaves the body. */
  crest?: number; throat?: number;
}
/** At the rump, the loin, the middle, the withers and the breast: how far the back is up, the belly down, and how wide, each 1 as a plain body has it. */
export type Form = readonly (readonly [up: number, down: number, wide: number])[];
/** On toes, on hooves, on the whole sole, or on a pillar. */
export type Gait = 'paw' | 'hoof' | 'sole' | 'column';
const PLAIN: Form = [[1, 1, 1], [0.97, 0.94, 0.96], [0.98, 0.99, 0.98], [1, 1, 1], [1, 1, 1]];
const STATIONS = [0, 0.25, 0.55, 0.82, 1];

/** How fine and long the strands of a coat are: the noise of a material lies in the own places of a shape (photo.ts). */
let grain = 1;
export function grained(fine: number, build: () => void) {
  const was = grain;
  grain = fine;
  try { build(); } finally { grain = was; }
}

/**
 * One smooth shape along a line, round at both ends: at each point so deep (in the plane of the line) and so wide
 * (across). No seams and no joints, as two tubes and their balls have. It is one part. Its points are made here and
 * not by `kit.sheet`, which makes four of each in both ways: a coat of locks took three times as long to build.
 */
export function loft(kit: Kit, c: Rgb, line: readonly (readonly [p: V, deep: number, wide: number])[], sides = 8) {
  const way = line.map((_, i) => unit(add(line[Math.min(line.length - 1, i + 1)]![0], line[Math.max(0, i - 1)]![0], -1)));
  let across: V = Math.abs(way[0]![2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const rings = line.map(([p, deep, wide], i) => {
    const t = way[i]!;
    across = unit(add(across, t, -(across[0] * t[0] + across[1] * t[1] + across[2] * t[2])));
    return { p, deep, wide, out: cross(t, across), side: across };
  });
  type Ring = (typeof rings)[number];
  const cap = (r: Ring, t: V, far: number, size: number): Ring => ({ ...r, p: add(r.p, t, far * Math.min(r.deep, r.wide)), deep: r.deep * size, wide: r.wide * size });
  // One ring more between each two, on a soft curve; a thin lock needs none.
  const soft = kit.smooth && sides > 4;
  const at = (i: number) => rings[Math.max(0, Math.min(rings.length - 1, i))]!;
  const half = (i: number): Ring => {
    const mid = (of: (r: Ring) => number) => (9 * (of(at(i)) + of(at(i + 1))) - of(at(i - 1)) - of(at(i + 2))) / 16;
    const v = (of: (r: Ring) => V): V => [mid((r) => of(r)[0]), mid((r) => of(r)[1]), mid((r) => of(r)[2])];
    return { p: v((r) => r.p), deep: Math.max(0.02, mid((r) => r.deep)), wide: Math.max(0.02, mid((r) => r.wide)), out: unit(v((r) => r.out)), side: unit(v((r) => r.side)) };
  };
  const [a, b] = [rings[0]!, rings.at(-1)!];
  const inner = soft ? rings.flatMap((r, i) => (i < rings.length - 1 ? [r, half(i)] : [r])) : rings;
  const all = [cap(a, way[0]!, -0.72, 0.04), cap(a, way[0]!, -0.5, 0.74), ...inner, cap(b, way.at(-1)!, 0.5, 0.74), cap(b, way.at(-1)!, 0.72, 0.04)];
  const round = kit.smooth ? Math.max(8, Math.round(sides * 2.2)) : sides;
  // Built along its own length: paint counts a part by the box round it, which else is huge for one that lies across.
  const axis = new THREE.Vector3(...add(b.p, a.p, -1));
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, axis.lengthSq() > 1 ? axis.normalize() : UP);
  // Where the coat is fine, its places are so much larger and it is made so much smaller again; strands run long.
  const fine = kit.smooth ? grain : 1;
  const own = new THREE.Matrix4().compose(new THREE.Vector3(...a.p), turn, new THREE.Vector3(1 / fine, 1 / Math.max(1, fine * 0.6), 1 / fine));
  const back = own.clone().invert();
  const local = new THREE.Vector3();
  const points = new Float32Array(all.length * (round + 1) * 3);
  let n = 0;
  for (const r of all) for (let k = 0; k <= round; k++) {
    const u = ((k % round) / round) * Math.PI * 2;
    const [deep, wide] = [Math.cos(u) * r.deep, Math.sin(u) * r.wide];
    local.set(r.p[0] + r.out[0] * deep + r.side[0] * wide, r.p[1] + r.out[1] * deep + r.side[1] * wide, r.p[2] + r.out[2] * deep + r.side[2] * wide).applyMatrix4(back).toArray(points, n);
    n += 3;
  }
  const corners: number[] = [];
  for (let r = 0; r < all.length - 1; r++) for (let k = 0; k < round; k++) {
    const i = r * (round + 1) + k;
    corners.push(i, i + 1, i + round + 1, i + 1, i + round + 2, i + round + 1);
  }
  const shape = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3)).setIndex(corners);
  shape.computeVertexNormals();
  // The first and the last point of a ring are one place: one light for both.
  const lean = shape.getAttribute('normal').array as Float32Array;
  for (let r = 0; r < all.length; r++) {
    const [i, j] = [r * (round + 1) * 3, (r * (round + 1) + round) * 3];
    for (let q = 0; q < 3; q++) lean[i + q] = lean[j + q] = lean[i + q]! + lean[j + q]!;
  }
  kit.within(own, () => kit.put(shape, c, [0, 0, 0], [1, 1, 1]));
}
const UP = new THREE.Vector3(0, 1, 0);

export function buildBeast(kit: Kit, b: BeastShape, stance: Stance) {
  const { fur, rump, chest, legs } = b;
  const down = stance === 'down';
  const open = stance === 'windup' || stance === 'strike' || stance === 'cast';
  const low = at({ kneel: 0.3, dodge: 0.16, hurt: 0.1 }, stance);
  const x0 = -b.long / 2 - 9 + at({ windup: 4, strike: 7, hurt: -5, dodge: -8 }, stance);
  const x1 = x0 + b.long;
  const y0 = (b.back - rump) * (1 - low);
  const y1 = (b.back - chest) * (1 - low * (stance === 'dodge' ? 1.8 : 1)) + 1;
  const gait: Gait = b.gait ?? (b.paw === 'hooves' ? 'hoof' : 'paw');
  const whole = new THREE.Matrix4();
  // On its side, the legs away from the body.
  if (down) whole.makeRotationX(Math.PI / 2 - 0.12).setPosition(0, Math.max(rump, chest) * 0.8 + 0.5, -b.back * 0.45);
  // Up on the hind legs, or a little down over the forelegs.
  const pitch = at({ step1: 0.02, step2: -0.02, windup: Math.min(0.42, 24 / b.back), strike: 0.08, cast: 0.05, hurt: -0.05 }, stance);
  if (!down) whole.makeTranslation(x0, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(pitch)).multiply(new THREE.Matrix4().makeTranslation(-x0, 0, 0));

  // The trunk: its line at a place between hips (0) and shoulders (1).
  const form = b.form ?? PLAIN;
  const thickAt = (q: number) => rump + (chest - rump) * Math.max(0, Math.min(1, q));
  const shapeAt = (q: number): [up: number, down: number, wide: number] => {
    const i = Math.max(1, STATIONS.findIndex((s, k) => k > 0 && (q <= s || k === STATIONS.length - 1)));
    const k = Math.max(0, Math.min(1, (q - STATIONS[i - 1]!) / (STATIONS[i]! - STATIONS[i - 1]!)));
    return [0, 1, 2].map((n) => form[i - 1]![n]! + (form[i]![n]! - form[i - 1]![n]!) * k) as [number, number, number];
  };
  const middle = (q: number) => y0 + (y1 - y0) * q;
  const thick = (q: number) => { const [u, d] = shapeAt(q); return (thickAt(q) * (u + d)) / 2; };
  const top = (q: number): V => [x0 + b.long * q, middle(q) + thickAt(q) * shapeAt(q)[0], 0];
  /** A ring of the trunk; `grow`: so much of it, for the ends. */
  const ring = (x: number, q: number, grow: number, lift = 0): [V, number, number] => {
    const [u, d, w] = shapeAt(q);
    const r = thickAt(q);
    return [[x, middle(q) + ((u - d) / 2) * r + lift * r, 0], ((u + d) / 2) * r * grow, w * r * 0.78 * grow];
  };
  const fine = b.grain ?? (b.made === 'fur' ? 2.4 : 1);
  const made = (build: () => void) => grained(fine, () => (b.made ? kit.as(b.made, build) : build()));

  kit.within(whole, () => made(() => {
    const step = at({ step1: 9, step2: -9 }, stance);
    const [hindZ, foreZ] = [rump * 0.52, chest * 0.5];
    const foot = (end: V) => {
      if (gait === 'hoof') {
        kit.next().as('hide', () => {
          kit.limb([52, 42, 38], add(end, [legs * 0.3, -legs * 0.64, 0]), add(end, [-legs * 0.02, legs * 0.5, 0]), legs * 1.08, legs * 0.74);
        });
        return;
      }
      const c = shade(fur, 0.84);
      const wide = gait === 'column' ? 1.16 : 1;
      kit.ball(c, add(end, [legs * 0.45, -legs * 0.1, 0]), [legs * 1.3 * wide, legs * 0.72, legs * 1.08 * wide]);
      if (gait === 'column') {
        kit.kept(() => kit.as('hide', () => { for (const z of [-0.75, -0.25, 0.25, 0.75]) kit.ball([214, 204, 186], add(end, [legs * (1.55 - z * z * 0.5), -legs * 0.34, z * legs * 1.1]), [legs * 0.22, legs * 0.3, legs * 0.24]); }));
        return;
      }
      kit.small(() => { for (const z of [-0.66, 0, 0.66]) kit.next().ball(c, add(end, [legs * (1.32 - Math.abs(z) * 0.3), -legs * 0.24, z * legs]), [legs * 0.62, legs * 0.5, legs * 0.42]); });
      if (b.paw) kit.as('hide', () => { for (const z of [-0.66, 0, 0.66]) kit.spike(b.paw as Rgb, add(end, [legs * (1.7 - Math.abs(z) * 0.3), -legs * 0.2, z * legs]), add(end, [legs * (1.9 - Math.abs(z) * 0.3) + 2.2, -legs * 0.66, z * legs * 1.06]), 1.15); });
    };
    const pillar = gait === 'column';
    for (const [side, s] of [[1, step], [-1, -step]] as const) {
      const c = shade(fur, side > 0 ? 0.94 : 0.88);
      // Hind: the knee ahead, the hock behind and high; who walks on the sole has it low.
      const hip: V = [x0 + 1, y0 + rump * 0.1, side * hindZ];
      const toe: V = [x0 - 2 + (down ? 6 + side * 4 : -s), legs * 0.72, side * (hindZ + 1.5)];
      const high = Math.max(1, hip[1] - toe[1]);
      const [back, up] = pillar ? [1, 0.16] : gait === 'sole' ? [legs * 0.7, 0.13] : gait === 'hoof' ? [high * 0.16, 0.34] : [high * 0.2, 0.3];
      const hockAt: V = [toe[0] - back, toe[1] + high * up, toe[2]];
      const span = Math.hypot(hip[0] - hockAt[0], hip[1] - hockAt[1], hip[2] - hockAt[2]);
      const [knee, hock] = joint(hip, hockAt, span * (pillar ? 0.51 : 0.57), span * (pillar ? 0.51 : 0.54), [1, 0, side * 0.12]);
      const end = add(toe, add(hock, hockAt, -1));
      const thigh = Math.min(rump * 0.6, high * 0.34);
      kit.next();
      loft(kit, c, [
        [add(hip, [0, rump * 0.16, -side * legs * 0.2]), thigh * 0.8, legs * 0.95],
        [add(between(hip, knee, 0.4), [-thigh * 0.12, 0, 0]), pillar ? legs * 1.5 : thigh, legs * 1.45],
        [knee, legs * (pillar ? 1.22 : 1.3), legs * (pillar ? 1.2 : 1.02)],
        [between(knee, hock, 0.45), legs * (pillar ? 1.1 : 0.98), legs * (pillar ? 1.08 : 0.82)],
        [hock, legs * (pillar ? 1.06 : 0.76), legs * (pillar ? 1.04 : 0.66)],
        [between(hock, end, 0.55), legs * (pillar ? 1.1 : gait === 'hoof' ? 0.52 : 0.66), legs * (pillar ? 1.08 : gait === 'hoof' ? 0.5 : 0.64)],
        [end, legs * (pillar ? 1.18 : gait === 'hoof' ? 0.72 : 0.78), legs * (pillar ? 1.15 : gait === 'hoof' ? 0.66 : 0.76)],
      ], 7);
      foot(end);
      // Fore: up from the ground when it rears, the right one out when it strikes.
      const shoulder: V = [x1 - 1, y1 - chest * 0.15, side * foreZ];
      const straight = shoulder[1] - legs * 0.7;
      const reach: V = stance === 'windup' ? [13 + side * 4, straight * 0.42 + side * 5, 1] : stance === 'strike' ? (side > 0 ? [straight * 0.66, straight * 0.62, -2] : [3, 0, 0]) : stance === 'dodge' ? [9, 0, 2] : stance === 'kneel' ? [5, 0, 1] : [down ? 6 - side * 4 : s, 0, 0];
      const long = straight * (1 + low * 0.4);
      const [elbow, hand] = joint(shoulder, [shoulder[0] + reach[0], legs * 0.72 + reach[1], side * (foreZ + 1) + reach[2] * side], long * (pillar ? 0.505 : 0.52), long * (pillar ? 0.505 : 0.52), [stance === 'windup' ? 0.4 : -0.6, stance === 'windup' ? -1 : 0, 0]);
      const blade = Math.min(chest * 0.46, straight * 0.3);
      const wrist = between(elbow, hand, 0.72);
      kit.next();
      loft(kit, c, [
        [add(shoulder, [-chest * 0.06, chest * 0.24, -side * legs * 0.35]), blade * 0.75, legs * 0.8],
        [add(between(shoulder, elbow, 0.36), [0, 0, side * 0.5]), pillar ? legs * 1.45 : blade, legs * 1.34],
        [elbow, legs * (pillar ? 1.2 : 1.12), legs * (pillar ? 1.18 : 0.96)],
        [between(elbow, hand, 0.34), legs * (pillar ? 1.08 : 0.96), legs * (pillar ? 1.06 : 0.84)],
        [wrist, legs * (pillar ? 1.06 : gait === 'hoof' ? 0.76 : 0.72), legs * (pillar ? 1.04 : 0.68)],
        [between(wrist, hand, 0.55), legs * (pillar ? 1.1 : gait === 'hoof' ? 0.52 : 0.68), legs * (pillar ? 1.08 : gait === 'hoof' ? 0.5 : 0.66)],
        [hand, legs * (pillar ? 1.18 : gait === 'hoof' ? 0.72 : 0.78), legs * (pillar ? 1.15 : gait === 'hoof' ? 0.66 : 0.76)],
      ], 7);
      foot(hand);
    }

    // One piece from the rump to the breast, and a paler one under it.
    kit.next();
    // The round of the hips, inside it: paint counts it, as it counted the joints of before (body.ts).
    kit.small(() => kit.ball(fur, [x0, y0, 0], [rump * 0.8, rump * 0.8, rump * 0.62]));
    const along = (q: number, grow = 1, lift = 0) => ring(x0 + b.long * q, q, grow, lift);
    loft(kit, fur, [ring(x0 - rump * 0.72, 0, 0.68), ring(x0 - rump * 0.34, 0, 0.94), along(0), along(0.25), along(0.55), along(0.82), along(1), ring(x1 + chest * 0.45, 1, 0.9), ring(x1 + chest * 0.76, 1, 0.62)], 9);
    const under = (q: number, size: number): [V, number, number] => {
      const [[x, y, z], deep, wide] = along(q);
      return [[x, y - deep * 0.6, z], deep * 0.42 * size, wide * 0.7 * size];
    };
    loft(kit, typeof b.belly === 'object' ? b.belly : shade(fur, b.belly ?? 1.16), [under(0.16, 0.6), under(0.4, 0.95), under(0.7, 1), under(0.98, 0.9)]);
    const head: V = [
      x1 + b.neck[0] + at({ strike: 6, cast: -4, hurt: -4, dodge: 2, use: 5, windup: -2 }, stance),
      down ? y1 + b.neck[1] * 0.4 : Math.max(b.hangs ?? b.thick + 2, y1 + b.neck[1] + at({ windup: 2, strike: -4, cast: 7, hurt: -b.neck[1] * 0.4 - 4, use: -b.back * 0.42 }, stance)),
      0,
    ];
    const from: V = [x1 + chest * 0.1, y1 + chest * 0.14, 0];
    const to: V = add(head, [-b.thick * 0.35, 0, 0]);
    const arch: V = add(between(from, to, 0.5), [-(b.crest ?? 0) * 0.5, b.crest ?? 0, 0]);
    const deep = b.thick * 1.3 * (b.throat ?? 1);
    loft(kit, fur, [[add(from, [-chest * 0.16, -chest * 0.12, 0]), deep * 1.1, b.thick * 1.16], [between(from, arch, 0.55), deep * 0.96, b.thick * 1.03], [arch, (deep + b.thick) * 0.48, b.thick * 0.92], [to, b.thick * 0.9, b.thick * 0.82]]);
    b.coat?.(kit, fur, top, thick);
    b.tail?.(kit, fur, [x0 - rump * 0.86, y0 + rump * 0.34, 0], down ? 0 : step / 2 + at({ strike: 6, windup: 3, hurt: -6 }, stance), stance === 'windup' ? 26 : 0);

    const nod = at({ windup: -0.1, strike: -0.1, cast: 0.6, hurt: -0.25, use: -0.7, down: -0.1 }, stance);
    kit.next().within(new THREE.Matrix4().makeTranslation(...head).multiply(new THREE.Matrix4().makeRotationZ(nod)), () => b.head(kit, fur, { hurt: stance === 'hurt', shut: stance === 'hurt' || down, open }));
  }));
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
      if (shut) return kit.box(DARK, [x, y, z], [r * 1.7, r * 0.5, r * 1.4]);
      kit.as('eye', () => {
        kit.ball(c, [x, y, z], r);
        kit.ball(DARK, [x + r * 0.62, y, z + s * r * 0.35], r * 0.6);
      });
    });
    // A lid of skin over it, which frowns.
    if (brow) kit.ball(brow, [x - r * 0.1, y + r * 0.95, z], [r * 1.35, r * 0.55, r * 1.15]);
  }
};
export const beastTeeth = (kit: Kit, x: number, y: number, z: number, long: number, r = 1.2) => {
  kit.kept(() => kit.as('hide', () => { for (const s of BOTH) kit.spike(TOOTH, [x, y, z * s], [x, y - long, z * s], r); }));
};
export const ear = (kit: Kit, c: Rgb, from: V, to: V, r: number, inner: Rgb = shade(c, 0.6)) => {
  for (const s of BOTH) {
    const [a, b]: [V, V] = [[from[0], from[1], from[2] * s], [to[0], to[1], to[2] * s]];
    const mid = (q: number, x = 0): V => add(between(a, b, q), [x, 0, 0]);
    kit.next();
    loft(kit, c, [[a, r * 0.42, r * 0.78], [mid(0.36), r * 0.4, r * 0.92], [mid(0.72), r * 0.24, r * 0.56], [b, r * 0.07, r * 0.1]], 6);
    loft(kit, inner, [[mid(0.14, r * 0.34), r * 0.12, r * 0.4], [mid(0.42, r * 0.34), r * 0.12, r * 0.52], [mid(0.76, r * 0.22), r * 0.06, r * 0.22]], 6);
  }
};
const roundEar = (kit: Kit, c: Rgb, p: V, r: number, inner: Rgb = shade(c, 0.55)) => {
  for (const s of BOTH) {
    kit.next().ball(c, [p[0], p[1], p[2] * s], [r * 0.56, r, r * 0.96]);
    kit.ball(inner, [p[0] + r * 0.36, p[1] - r * 0.08, p[2] * s], [r * 0.34, r * 0.64, r * 0.6]);
  }
};
/** Upper and lower jaw, `long` from the middle of the head; the lower one falls open. */
const jaws = (kit: Kit, c: Rgb, long: number, r: number, open: boolean, nose: Rgb, under = shade(c, 1.25)) => {
  loft(kit, c, [[[1, 0.4, 0], r * 1.02, r * 1.06], [[long * 0.45, -1.6, 0], r * 0.78, r * 0.82], [[long * 0.78, -2.3, 0], r * 0.6, r * 0.66], [[long, -2.4, 0], r * 0.54, r * 0.56]]);
  kit.next();
  const drop = open ? long * 0.42 : 1.6;
  if (open) loft(kit, MOUTH, [[[3, -r * 0.5, 0], r * 0.4, r * 0.56], [[long * 0.86, -r * 0.5 - drop * 0.5, 0], r * 0.26, r * 0.4]], 6);
  kit.next();
  loft(kit, under, [[[0, -r * 0.5, 0], r * 0.66, r * 0.78], [[long * 0.45, -r * 0.64 - drop * 0.55, 0], r * 0.44, r * 0.56], [[long * 0.84, -r * 0.62 - drop, 0], r * 0.3, r * 0.38]], 7);
  kit.next().as('hide', () => kit.ball(nose, [long + r * 0.46, -1.3, 0], [r * 0.3, r * 0.3, r * 0.42]));
  beastTeeth(kit, long * 0.96, -r * 0.62 - 1.4, r * 0.38, open ? 5 : 2.6);
  if (open) { beastTeeth(kit, long * 0.68, -r * 0.62 - 1, r * 0.5, 3.6); kit.kept(() => kit.as('hide', () => { for (const s of BOTH) kit.spike(TOOTH, [long * 0.82, -r * 0.62 - drop, s * r * 0.26], [long * 0.82, -r * 0.62 - drop + 4.4, s * r * 0.26], 1.1); })); }
};
/** A lock of hair or a tuft of fur: from `a` over `b`, thick where it grows and pointed at `c`. */
export const lock = (kit: Kit, color: Rgb, a: V, b: V, c: V, r: number, flat = 0.55) =>
  loft(kit, color, [[a, r * flat, r], [b, r * flat * 0.8, r * 0.82], [c, r * 0.06, r * 0.1]], 4);
/** Darker and longer fur along the back: a saddle that goes over into the coat, and tufts that lie to the tail. `high`: how far they stand. `drape`: the saddle hangs
 *  so far down the flanks, where the second color of its owner is to be seen. */
const mane = (c: Rgb, n: number, high: number, from = 0, to = 1, drape = 0): NonNullable<BeastShape['coat']> => (kit, _f, top, thick) => {
  const at = (q: number) => from + (to - from) * q;
  const low = drape || 0.6;
  // Draped, it is as dark as the darkest tufts: the shade that paint takes for the second color.
  loft(kit, drape ? shade(c, 0.82) : c, [0, 0.25, 0.5, 0.75, 1].map((q) => [add(top(at(q)), [0, -thick(at(q)) * low * 0.5, 0]), thick(at(q)) * low * 0.5 + 0.5, thick(at(q)) * (drape ? 0.54 + Math.sin(q * Math.PI) * 0.2 : 0.36 + Math.sin(q * Math.PI) * 0.24)]));
  // Its lower edge is ragged: long hair that lies back over the flanks, lock over lock, none as the next. No cloth.
  if (drape) for (let k = 0; k < 8; k++) {
    const q = at((k + 1) / 8.6);
    const r = thick(q);
    for (const s of BOTH) {
      const odd = [1, 0.55, 0.82, 0.4][(k + (s > 0 ? 0 : 2)) % 4]!;
      const root = add(top(q), [3, -r * drape * (0.2 + odd * 0.12), s * r * 0.6]);
      const tip = add(root, [-9 - odd * 5, -r * drape * (0.16 + odd * 0.34), s * r * 0.16]);
      loft(kit.next(), shade(c, k % 2 ? 0.9 : 0.8), [[root, 2.6, 1.6], [add(between(root, tip, 0.5), [0, 1.2, s * r * 0.08]), 2.4, 1.4], [tip, 0.2, 0.1]], 4);
    }
  }
  for (let k = 0; k < n; k++) {
    const q = at(k / (n - 1));
    const h = high * (0.35 + 0.65 * (k / (n - 1)));
    kit.next();
    for (const z of [-0.28, 0.02, 0.28]) {
      const root = add(top(q), [2, -2.2 - Math.abs(z) * 6, z * thick(q)]);
      lock(kit, shade(c, (k + (z > 0.1 ? 1 : 0)) % 2 ? 1.08 : 0.9), root, add(root, [-4, h * 0.5 + 0.8, z * 2]), add(root, [-10, h * 0.8, z * 5]), 2.4);
    }
  }
};
export const brush = (r: number, long: number, tip?: Rgb): NonNullable<BeastShape['tail']> => (kit, f, [x, y, z], sway) => {
  const c = shade(f, 0.86);
  const end: V = [x - long * 0.66, y - long * 0.7, z + sway];
  const line = bend(5, [x + 5, y, z], [x - long * 0.35, y + 3, z], [x - long * 0.5, y - long * 0.2, z + sway * 0.6], end);
  const fat = [0.6, 0.84, 1.18, 1.3, 1.02, 0.5];
  kit.next();
  loft(kit, c, line.map((p, i) => [p, r * fat[i]!, r * fat[i]!]), 10);
  loft(kit, tip ?? shade(c, 0.8), [[line[4]!, r * 1.06, r * 1.06], [end, r * 0.68, r * 0.68], [add(end, [-r * 1.3, -r * 2, sway * 0.3]), r * 0.08, r * 0.08]], 7);
  for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; const [a, b] = [line[2 + (k % 2)]!, line[3 + (k % 2)]!]; lock(kit, shade(c, k % 2 ? 1.1 : 0.92), add(a, [0, Math.cos(t) * r * 0.8, Math.sin(t) * r * 0.8]), add(between(a, b, 0.6), [0, Math.cos(t) * r * 1.3, Math.sin(t) * r * 1.3]), add(b, [-r, Math.cos(t) * r * 1.2 - r, Math.sin(t) * r * 1.2]), r * 0.5); }
};
export const cord = (r: number, long: number, c?: Rgb, tuft?: Rgb): NonNullable<BeastShape['tail']> => (kit, f, [x, y, z], sway) => {
  const points = bend(7, [x + 4, y, z], [x - long * 0.5, y + 2, z], [x - long * 0.35, y - long * 0.7, z + sway], [x - long * 0.75, y - long * 0.62, z + sway * 1.6]);
  kit.next();
  loft(kit, c ?? shade(f, 0.84), points.map((p, i) => [p, r * (1.35 - i * 0.11), r * (1.35 - i * 0.11)]), 8);
  if (tuft) {
    const end = points.at(-1)!;
    const way = unit(add(end, points.at(-2)!, -1));
    kit.next();
    loft(kit, tuft, [[end, r, r], [add(end, way, r * 1.5), r * 1.8, r * 1.8], [add(end, way, r * 3.4), r * 0.1, r * 0.1]], 6);
  }
};

export const dog = (long: number, earUp: number, brow: Rgb, eye: Rgb): BeastShape['head'] => (kit, f, { shut, open }) => {
  kit.ball(f, [-0.6, 0.4, 0], [11, 10, 9.4]);
  jaws(kit, f, long, 6.4, open, DARK);
  // Ruffs at the cheeks.
  for (const s of BOTH) { kit.next(); for (const [y, x] of [[-2, -1], [-5, 1]] as const) lock(kit, shade(f, 1.08), [x, y, s * 6.4], [x - 4, y - 3, s * 9.4], [x - 8, y - 6, s * 9], 4.4); }
  ear(kit, f, [-3, 6, 5.6], [-5.4, 7 + earUp, 7.6], 4.8, [92, 74, 80]);
  beastEyes(kit, shut, [6.8, 3.2, 5.8], 2, eye, brow);
};
export const cat = (more?: (kit: Kit, f: Rgb) => void, fang = 0): BeastShape['head'] => (kit, f, look) => {
  kit.ball(f, [0, 0, 0], [11.6, 11, 11.6]);
  jaws(kit, f, 13, 7, look.open, [96, 52, 56], [240, 230, 212]);
  // The two pads of its whiskers, and its cheeks.
  for (const s of BOTH) {
    kit.next().ball([240, 230, 212], [12.4, -3.6, s * 2.9], [3.6, 3, 3.4]);
    kit.ball(f, [3.4, -3, s * 7.6], [6, 5.6, 4.6]);
  }
  if (fang) { kit.next(); beastTeeth(kit, 13.6, -5, 3.6, fang, 1.7); }
  roundEar(kit, f, [-3, 10, 7.4], 4.2);
  beastEyes(kit, look.shut, [8.6, 3, 5.6], 2, [240, 206, 70], shade(f, 0.7));
  more?.(kit, f);
};
/** Long in the face, with the neck's hair falling to one side. */
export const grazer = (c: { mane?: Rgb; muzzle?: Rgb }, more?: (kit: Kit, f: Rgb) => void): BeastShape['head'] => (kit, f, { shut, open }) => {
  const nose = c.muzzle ?? shade(f, 0.72);
  // One line from the brow to the nose, and the round jaw under it.
  loft(kit, f, [[[-2, 1.5, 0], 8, 6.8], [[4, -0.8, 0], 8.2, 6.2], [[10, -5, 0], 5.4, 4.6], [[15, -8.4, 0], 4.8, 4.5]]);
  kit.ball(f, [2, -3.4, 0], [6.8, 6.4, 6]);
  kit.next().ball(nose, [16.8, open ? -8.4 : -9.6, 0], [4.8, 4.4, 4.7]);
  for (const s of BOTH) kit.kept(() => kit.ball(DARK, [20.2, -8.2, s * 2.6], [1, 1.3, 1]));
  if (open) { kit.next().ball(MOUTH, [15, -12.6, 0], [4.4, 2.2, 3]); kit.next().ball(shade(nose, 0.9), [14.4, -14.4, 0], [4.6, 2, 3.4]); }
  ear(kit, f, [-3.4, 6.4, 4], [-5, 17, 6.4], 3.2);
  beastEyes(kit, shut, [4.6, 1.8, 6.2], 1.8, [60, 38, 26], shade(f, 0.82));
  if (c.mane) {
    const hair = c.mane;
    kit.next();
    loft(kit, hair, [[[1, 9, 0], 2.2, 2.2], [[-5, 8, 0], 3, 3.2], [[-11, 1, 0], 3.2, 3.4], [[-16, -8, 0], 3, 3.2], [[-20, -17, 0], 2.2, 2.4]], 6);
    for (const [x, y] of [[0, 10], [-5, 8.6], [-9, 4], [-12, -1], [-15, -7], [-18, -13]] as const) {
      kit.next();
      for (const z of [-1, 1]) lock(kit, shade(hair, z > 0 ? 1 : 0.9), [x, y, z * 1.4], [x - 5, y - 3, z * 7.4], [x - 9 - (z > 0 ? 2 : 0), y - (z > 0 ? 13 : 9), z * 8], 3.4);
    }
    // And a lock over its brow.
    kit.next();
    lock(kit, hair, [-1, 10, 0], [6, 9, 1], [10, 3.6, 2.6], 2.8);
  }
  more?.(kit, f);
};

const RAT: Rgb = [126, 106, 90];
const WOLF: Rgb = [126, 130, 142];
const BOAR: Rgb = [112, 78, 56];
const BEAR: Rgb = [104, 74, 52];
const CLAW: Rgb = [230, 222, 204];

const wolf: BeastShape = {
  fur: WOLF, long: 47, back: 64, rump: 13, chest: 18, legs: 4.6, paw: [226, 220, 206], neck: [21, 16], thick: 9.4, made: 'fur', crest: 2, throat: 1.14,
  form: [[0.98, 0.9, 0.92], [0.84, 0.62, 0.72], [0.88, 0.9, 0.86], [1.14, 1.16, 1], [1, 1.08, 0.94]],
  head: dog(20, 13, shade(WOLF, 0.66), [255, 204, 70]),
  tail: brush(5.4, 28),
  coat(kit, f, top, thick) {
    mane(shade(f, 0.74), 9, 6, 0.1, 1.12, 0.9)(kit, f, top, thick);
    // The thick fur of neck and chest.
    for (let k = 0; k < 11; k++) {
      const t = (k / 10 - 0.5) * 3;
      const root = add(top(1), [7 + Math.cos(t) * 2, -8 - Math.cos(t) * 8, Math.sin(t) * 10.4]);
      kit.next();
      lock(kit, shade(f, k % 2 ? 1.24 : 1.12), root, add(root, [1, -7, Math.sin(t) * 3]), add(root, [-3, -15, Math.sin(t) * 4]), 4);
    }
  },
};
const bear: BeastShape = {
  fur: BEAR, long: 42, back: 70, rump: 22, chest: 24, legs: 8, paw: [236, 226, 204], neck: [29, 2], thick: 14.6, belly: 1, made: 'fur', gait: 'sole', crest: 3, throat: 1.1,
  form: [[1, 1, 1], [0.96, 1.02, 0.98], [0.96, 1.04, 1], [1.24, 1.06, 1.06], [0.96, 0.96, 0.94]],
  head(kit, f, { shut, open }) {
    // A wide skull that falls in to a long pale snout.
    kit.ball(f, [-1, 0.6, 0], [13.4, 12.6, 13]);
    for (const s of BOTH) kit.ball(f, [2, -3.4, s * 6.6], [8, 7.6, 6]);
    jaws(kit, shade(f, 1.42), 18.4, 7.4, open, DARK, shade(f, 1.36));
    roundEar(kit, f, [-4, 11.8, 9.4], 4.8);
    beastEyes(kit, shut, [10.2, 3.6, 5.8], 1.8, open ? [255, 170, 60] : [236, 214, 170], shade(f, 0.82));
  },
  tail(kit, f, p) { kit.next().ball(shade(f, 0.8), add(p, [1, 0, 0]), [5.4, 5, 5]); },
};
const boar: BeastShape = {
  fur: BOAR, long: 39, back: 57, rump: 16, chest: 22, legs: 4.6, paw: 'hooves', neck: [24, -3], thick: 13, hangs: 27, belly: 1, made: 'fur', throat: 1.2,
  form: [[0.84, 0.86, 0.78], [0.84, 0.86, 0.86], [1.02, 1.04, 0.96], [1.28, 1.08, 1.02], [1, 1, 0.94]],
  head(kit, f, { shut, open }) {
    loft(kit, f, [[[-4, 1, 0], 12.6, 11], [[4, -1, 0], 11, 9.6], [[13, -3.6, 0], 7.6, 6.8], [[21.6, -5.8, 0], 5.4, 5.6]]);
    for (const s of BOTH) kit.ball(f, [3, -6, s * 6], [7, 6, 5]);
    if (open) kit.next().ball(MOUTH, [14, -11.4, 0], [6.6, 3, 4.6]);
    kit.next();
    loft(kit, shade(f, 0.9), [[[2, -8, 0], 4.4, 7], [[11, open ? -14 : -11, 0], 3, 5], [[18, open ? -15 : -10.6, 0], 2.2, 3.4]], 7);
    kit.next().as('hide', () => kit.limb([206, 142, 126], [21.4, -5.7, 0], [24.6, -6.5, 0], 5.8, 6.2));
    for (const s of BOTH) {
      kit.kept(() => kit.as('hide', () => {
        kit.ball(DARK, [24.8, -6.4, s * 2.4], [0.9, 1.7, 1.2]);
        kit.next();
        loft(kit, [248, 243, 226], [[[14, -9, s * 6], 2.3, 2.3], [[18.6, -9.6, s * 9.6], 2, 2], [[21, -5, s * 10.8], 1.5, 1.5], [[20, 3.4, s * 10.4], 0.3, 0.3]], 6);
      }));
    }
    ear(kit, f, [-4, 8, 7], [-7, 21, 11.6], 5, [170, 112, 100]);
    beastEyes(kit, shut, [7.4, 3.6, 7.8], 1.7, [255, 130, 60], shade(f, 0.7));
  },
  tail: cord(1.6, 15),
  coat: mane([64, 44, 36], 10, 11, 0.16, 1.14),
};
/** `bare`: the skin of its tail, ears and paws, where that is no rat's own. */
export const ratOf = (bare?: Rgb): BeastShape => ({
  fur: RAT, long: 38, back: 44, rump: 20, chest: 15, legs: 4, paw: bare ?? [226, 170, 160], neck: [19, 2], thick: 9.4, hangs: 25, made: 'fur',
  form: [[0.96, 0.92, 1], [1.12, 1, 1.06], [1.04, 1, 1], [0.92, 0.92, 0.92], [0.82, 0.86, 0.86]],
  head(kit, f, { shut, open }) {
    // A long pointed face with full cheeks.
    loft(kit, f, [[[-3, 0.6, 0], 9.6, 9.2], [[5, -0.4, 0], 8.4, 8.2], [[15, -2.4, 0], 5, 5], [[25.4, -4, 0], 2.4, 2.4]]);
    for (const s of BOTH) kit.ball(f, [5, -4, s * 5], [6, 5.4, 4.4]);
    kit.next().ball([232, 150, 146], [26.8, -4, 0], 2.6);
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

const HORSE: Form = [[1.08, 0.94, 1.06], [0.93, 0.82, 0.92], [0.93, 0.96, 0.96], [1.1, 1.1, 0.92], [1, 1.12, 0.9]];
/** A collar of hair round the head: long locks behind, shorter and lighter ones before them. */
function lionMane(kit: Kit, c: Rgb) {
  kit.next();
  loft(kit, shade(c, 0.9), [[[1, 0, 0], 11.6, 12], [[-6, -2, 0], 15.6, 15], [[-13, -7, 0], 13, 12], [[-18, -12, 0], 7, 7]], 7);
  for (const [ring, n, x, r, out, back, wide] of [[0, 15, -8, 11.4, 17.4, 10, 5], [1, 14, -4, 11.2, 16, 7, 4.4], [2, 12, -1, 10.6, 13.6, 4, 3]] as const) {
    for (let k = 0; k < n; k++) {
      const t = ((k + ring / 2) / n) * Math.PI * 2;
      // Longer under the chin, where it hangs.
      const low = Math.max(0, -Math.cos(t));
      const far = out + low * 4 + (k % 3) * 1.4;
      if (k % 2 === 0) kit.next();
      lock(kit, shade(c, [0.86, 1.08, 1.3][ring]! * (k % 2 ? 1 : 0.9)), [x, Math.cos(t) * r * 0.8, Math.sin(t) * r * 0.86], [x - back * 0.5, Math.cos(t) * far * 0.86 - low * 2, Math.sin(t) * far * 0.84], [x - back, Math.cos(t) * far - low * 6, Math.sin(t) * far * 0.9], wide);
    }
  }
}

const DEER: Rgb = [150, 104, 66];
const ANTLER: Rgb = [214, 196, 160];
/** By the end of their picture's name: Crit and Run's own first, then those of D&D (monsterSprite.ts, FOUR_LEGS). */
export const BEAST_SHAPES = {
  rat: ratOf(), wolf, boar, bear,
  hyena: { ...wolf, fur: [168, 138, 92], back: 61, chest: 19, rump: 11.4, neck: [21, 12], thick: 10.6, crest: 7, throat: 1.24, form: [[0.8, 0.84, 0.9], [0.86, 0.7, 0.8], [1, 0.92, 0.9], [1.3, 1.12, 1], [1.08, 1.08, 0.96]], tail: brush(3.6, 18, [60, 46, 38]), head: dog(16, 8, [110, 86, 60], [230, 190, 90]), coat(kit, f, top, thick) { mane([92, 70, 50], 11, 10, 0.3, 1.2)(kit, f, top, thick); for (const [q, y, s] of [[0.1, 10, 1], [0.3, 14, 1], [0.5, 9, 1], [0.7, 15, 1], [0.15, 13, -1], [0.4, 8, -1], [0.6, 14, -1]] as const) { const r = thick(q); const z = Math.sqrt(Math.max(0, 1 - (1 - y / r) ** 2)) * r * 0.79; kit.ball([96, 72, 50], add(top(q), [0, -y, s * z]), [2.8 + (y % 3) * 0.5, 2.4, 1.1]); } } },
  lion: { fur: [206, 160, 92], long: 49, back: 62, rump: 14.6, chest: 18.4, legs: 5.4, paw: CLAW, neck: [23, 12], thick: 11, made: 'hide', grain: 3.4, crest: 3, throat: 1.2, form: [[1, 0.86, 0.94], [0.88, 0.72, 0.82], [0.9, 0.9, 0.92], [1.12, 1.12, 1.04], [1.02, 1.1, 1]], tail: cord(2, 36, undefined, [112, 66, 36]), head: cat((kit) => lionMane(kit, [134, 78, 40])) },
  tiger: { fur: [222, 136, 58], long: 52, back: 57, rump: 14.6, chest: 17.6, legs: 5.6, paw: CLAW, neck: [23, 7], thick: 11, made: 'hide', grain: 3.4, throat: 1.1, form: [[1.04, 0.9, 1], [0.92, 0.8, 0.9], [0.94, 0.96, 0.96], [1.1, 1.08, 1.06], [0.98, 1.02, 1]], tail: cord(2.6, 36), head: cat((kit, f) => {
    kit.next();
    for (const x of [2, -3, -8]) kit.limb([44, 32, 30], [x, 10.6 - Math.abs(x) * 0.1, -4], [x, 10.6 - Math.abs(x) * 0.1, 4], 1.2, 1.2);
    for (const s of BOTH) {
      for (const y of [-1, -5]) kit.limb([44, 32, 30], [0, y, s * 11.4], [6, y + 1, s * 10], 1.1, 0.7);
      // The long hair of its cheeks, pale.
      kit.next();
      kit.ball([240, 230, 212], [1, -6, s * 8], [6, 4.6, 4.4]);
    }
  }), coat: stripes([44, 32, 30], 6) },
  sabre: { fur: [178, 132, 84], long: 45, back: 66, rump: 14, chest: 23, legs: 6.8, paw: CLAW, neck: [25, 8], thick: 13.6, made: 'fur', crest: 4, throat: 1.2, form: [[0.9, 0.86, 0.9], [0.84, 0.72, 0.8], [0.96, 0.96, 0.94], [1.22, 1.14, 1.08], [1.04, 1.12, 1.02]], tail: cord(2.6, 14), head: cat(undefined, 15), coat: mane([134, 92, 58], 7, 6, 0.36, 1.15, 0.96) },
  horse: { fur: [142, 92, 58], long: 50, back: 78, rump: 17, chest: 18, legs: 4.6, paw: 'hooves', neck: [26, 26], thick: 9.2, belly: 1, made: 'hide', grain: 3.4, crest: 6, throat: 1.32, form: HORSE, tail: brush(4.6, 32, [54, 40, 34]), head: grazer({ mane: [54, 40, 34] }) },
  unicorn: { fur: [236, 234, 240], long: 49, back: 80, rump: 16, chest: 17, legs: 4.2, paw: 'hooves', neck: [25, 24], thick: 8.6, made: 'hide', grain: 3.4, crest: 8, throat: 1.3, form: HORSE, tail: brush(5, 36, [214, 176, 226]), head: grazer({ mane: [214, 176, 226], muzzle: [226, 196, 204] }, (kit) => {
    // A twisted horn: smaller turns, one on the other.
    kit.next().as('hide', () => {
      kit.spike([246, 220, 140], [5, 7, 0], [18, 22.6, 0], 2.4);
      for (let n = 0; n < 5; n++) { const q = n / 6; kit.ball([232, 196, 104], [5 + 13 * q, 7 + 15.6 * q, 0], 2.5 * (1 - q) + 0.3); }
    });
  }) },
  deer: { fur: DEER, long: 42, back: 71, rump: 13.4, chest: 15.4, legs: 3.4, paw: 'hooves', neck: [20, 27], thick: 7, belly: [214, 196, 160], made: 'hide', grain: 3.4, crest: 4, throat: 1.24, form: [[1.02, 0.86, 0.9], [0.9, 0.68, 0.74], [0.92, 0.9, 0.82], [1.1, 1.08, 0.9], [0.94, 1.04, 0.86]], tail(kit, f, p) { kit.next().spike(shade(f, 0.8), p, add(p, [-8, 1, 0]), 3.6); }, head: grazer({}, (kit) => {
    for (const s of BOTH) { kit.next().pipe(ANTLER, [[-2, 7, s * 3], [-7, 15, s * 9], [-4, 25, s * 14], [2, 30, s * 13]], 1.8, 1); kit.spike(ANTLER, [-6, 14, s * 8.4], [3, 21, s * 8], 1.4); kit.spike(ANTLER, [-4.6, 24, s * 13.6], [-12, 32, s * 17], 1.4); }
  }) },
  goat: { fur: [212, 204, 190], long: 36, back: 55, rump: 13.6, chest: 15, legs: 3.6, paw: 'hooves', neck: [19, 15], thick: 7.6, made: 'fur', throat: 1.2, form: [[0.98, 0.9, 0.9], [0.92, 1.08, 1.08], [0.92, 1.12, 1.1], [1.1, 1.02, 0.96], [0.92, 1, 0.9]], tail(kit, f, p) { kit.next().spike(f, p, add(p, [-7, 6, 0]), 3); }, head: grazer({}, (kit, f) => {
    for (const s of BOTH) kit.next().pipe([120, 104, 86], [[-1, 7, s * 3], [-5, 17, s * 5], [-13, 21, s * 8], [-19, 15, s * 10]], 2.6, 1);
    kit.next().spike(shade(f, 0.86), [14, -12, 0], [11, -23, 0], 3);
  }) },
  elephant: { fur: [140, 138, 144], long: 46, back: 86, rump: 26, chest: 27, legs: 9, paw: null, neck: [31, 8], thick: 16, hangs: 49, made: 'hide', gait: 'column', throat: 1.1, form: [[0.98, 0.86, 1], [1.06, 0.98, 1.08], [1, 1.02, 1.1], [1.14, 0.94, 1.02], [0.96, 0.86, 0.94]], tail: cord(1.6, 26, undefined, [70, 66, 70]), head(kit, f, { shut, open }) {
    // A high double dome, then the root of the trunk.
    loft(kit, f, [[[-4, 6, 0], 13.6, 13], [[4, 2, 0], 14.6, 12.4], [[9, -6, 0], 9, 8.4]]);
    for (const s of BOTH) kit.ball(f, [-2, 12, s * 5], [9, 8, 7.4]);
    const up = open ? 1 : 0;
    const line = bend(9, [8, -3, 0], [22, -8, 0], [up ? 24 : 19, up ? -14 : -30, 0], [up ? 36 : 25, up ? 10 : -43, 0]);
    kit.next();
    loft(kit, f, line.map((p, i) => [p, 7 - i * 0.46, 7 - i * 0.46]), 10);
    for (let i = 2; i < 9; i += 1) kit.ball(shade(f, 0.9), line[i]!, (7 - i * 0.46) * 1.02);
    for (const s of BOTH) {
      kit.kept(() => kit.as('hide', () => { kit.next(); loft(kit, [246, 238, 214], bend(5, [9, -9, s * 7], [17, -18, s * 9.4], [27, -18, s * 9.6], [32, -8, s * 8]).map((p, i) => [p, 2.9 - i * 0.48, 2.9 - i * 0.48]), 8); }));
      // Its ears lie back, wide above and ragged to a point below.
      kit.next();
      loft(kit, shade(f, 0.92), [[[-4, 15, s * 13], 2, 5], [[-7, 6, s * 18.4], 2.6, 13], [[-9, -5, s * 19.6], 2.4, 11.4], [[-7, -18, s * 16], 1.4, 3.6]], 7);
      loft(kit, shade(f, 1.12), [[[-4.6, 9, s * 17], 1.6, 3], [[-6, 2, s * 19.6], 1.8, 8.6], [[-7, -9, s * 19.4], 1.4, 5]], 7);
    }
    beastEyes(kit, shut, [10.6, 2, 9.6], 1.6, [230, 210, 170], shade(f, 0.86));
  } },
  beast: { ...bear, fur: [118, 100, 82], long: 46, back: 62, rump: 15, chest: 21, legs: 6, neck: [24, 9], thick: 12, gait: 'paw', crest: 4, throat: 1.2, form: [[0.92, 0.9, 0.92], [0.86, 0.78, 0.82], [0.96, 0.98, 0.94], [1.26, 1.12, 1.06], [1, 1.06, 0.98]], head: dog(18, 8, [60, 48, 40], [240, 200, 90]), tail: brush(4.4, 24), coat: mane([84, 68, 54], 10, 9, 0.1, 1.15, 0.9) },
} satisfies Record<string, BeastShape>;
export type BeastName = keyof typeof BEAST_SHAPES;

function stripes(c: Rgb, n: number): NonNullable<BeastShape['coat']> {
  return (kit, _f, top, thick) => {
    for (let k = 0; k < n; k++) {
      const q = -0.06 + (1.12 * k) / (n - 1);
      const r = thick(q);
      kit.next();
      loft(kit, c, Array.from({ length: 11 }, (_, i): [V, number, number] => {
        const t = (i / 10 - 0.5) * 3.7;
        const thin = 0.3 + 0.7 * Math.sin((i / 10) * Math.PI);
        return [add(top(q), [Math.sin(i * 1.3 + k) * 1.6, -r + Math.cos(t) * (r + 0.1), Math.sin(t) * (r * 0.79 + 0.1)]), 0.9 * thin, (2.2 - (k % 2) * 0.6) * thin];
      }), 6);
    }
  };
}

/** A D&D animal by its picture. */
export const animalOf = (slug: string): BeastName =>
  /lion/.test(slug) ? 'lion' : /saber/.test(slug) ? 'sabre' : /tiger/.test(slug) ? 'tiger' : /(^|-)(wolf|bear|boar|horse|unicorn|deer|goat|hyena|elephant|rat)/.exec(slug)?.[2] as BeastName | undefined ?? 'beast';

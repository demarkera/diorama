/**
 * A great grey serpent, half in the water, with the face of an old woman: her eyes are shut, her long hair is wet and hangs
 * down to the water, and out of each eye runs a line of water, from the lid to the ground. She does not look at anybody.
 * With a light in them (`shines`) her eyes are open.
 */
import * as THREE from 'three';
import { loft } from './beast.js';
import { add, bend, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { chance } from '../glow.js';
import { cutAtWater, rings } from './inWater.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;
const mixed = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i]! - v) * k)) as Rgb;
const [SKIN, FOLD, LIP, MOUTH, HAIR, WET, WATER] = [[196, 206, 212], [146, 156, 168], [142, 134, 150], [22, 18, 28], [186, 204, 224], [84, 100, 120], [186, 228, 246]] as [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb, Rgb];

/** When she lies down the water stops. */
const isCalm = (stance: Stance) => stance === 'kneel';
/** Where the middle of her head is, how far it is bent down, turned, and laid over to one side. */
interface Held { p: V; nod: number; turn: number; tilt: number }
const HELD: Partial<Record<Stance, Held>> = {
  step1: { p: [22, 87, 5], nod: 0.24, turn: -0.08, tilt: 0.1 }, step2: { p: [18, 90, -5], nod: 0.24, turn: 0.08, tilt: -0.06 },
  windup: { p: [-8, 97, -4], nod: -0.06, turn: 0.16, tilt: 0.16 }, strike: { p: [40, 66, 2], nod: 0.2, turn: 0, tilt: -0.1 },
  cast: { p: [8, 97, 0], nod: -0.46, turn: 0, tilt: 0.05 }, hurt: { p: [-12, 74, -8], nod: 0.66, turn: 0.5, tilt: 0.3 },
  dodge: { p: [-16, 68, 8], nod: 0.4, turn: -0.2, tilt: -0.16 }, kneel: { p: [38, 41, 0], nod: 0.84, turn: 0, tilt: 0.08 }, use: { p: [26, 80, 0], nod: 0.5, turn: 0, tilt: 0.05 },
  down: { p: [40, 15, 2], nod: 0.1, turn: -0.25, tilt: 1.12 },
};
const IDLE: Held = { p: [20, 90, 0], nod: 0.24, turn: 0, tilt: 0.07 };
/** Head and hair are so much larger than those of a person who is as high. */
const LARGE = 1.62;

/** The middle of her head at (0, 0, 0), looking along x; the chin at -15. */
function face(kit: Kit, stance: Stance, light: Rgb | null) {
  const open = at({ cast: 1, windup: 0.4, hurt: 0.6, strike: 0.75 }, stance);
  const line = (c: Rgb, points: V[], r: number) => kit.next().rod(c, points, r);
  kit.as('skin', () => {
    kit.next().ball(SKIN, [-1.6, 3.4, 0], [10.6, 11.4, 9.6]);
    // Brow, cheekbones, the hollow under them, and the jaw as one soft face: no line between them.
    kit.ball(SKIN, [4.4, 6.6, 0], [5.6, 6.4, 7.2]);
    for (const s of BOTH) kit.ball(SKIN, [5.4, -0.9, s * 4.9], [3.8, 2.9, 3.4]);
    kit.limb(SKIN, [2.6, -1, 0], [4.4, -11 - open * 2.6, 0], 7.4, 4.3);
    kit.ball(SKIN, [6.2, -11.8 - open * 3, 0], [3.1, 2.8, 3.3]);
    kit.ball(SKIN, [6.6, -5.4, 0], [3.2, 3, 4.4]);
  });
  // Deep sockets, and a lid over each eye like a shell.
  for (const s of BOTH) {
    kit.next().as('skin', () => kit.ball(FOLD, [7.1, 2.4, s * 4], [2.3, 3, 3.3]));
    if (light) {
      kit.next().as('glow', () => { kit.ball(mixed(light, [70, 90, 100], 0.35), [8.2, 2.1, s * 4.1], [2.2, 2.7, 3.2]); kit.ball(light, [9.1, 2.1, s * 4.1], [2, 2, 2.5]); });
      continue;
    }
    kit.next().as('skin', () => kit.ball(dark(SKIN, 0.98), [8.1, 2.1, s * 4.1], [2, 2.3, 2.8]));
    // Shut: the lashes in an arc that hangs down.
    line([48, 46, 54], [-1, -0.6, 0, 0.6, 1].map((q): V => [9.6 - q * q * 1.1, 0.7 + q * q * 0.9, s * (4.1 + q * 2.7)]), 0.68);
  }
  kit.small(() => {
    // Brows that go up where they meet: that is what grief looks like.
    for (const s of BOTH) kit.next().pipe(mixed(WET, HAIR, 0.45), bend(6, [10.2, 7.9, s * 1.6], [10.2, 7.3, s * 3.4], [9.4, 6.4, s * 5.4], [7.6, 4.2, s * 7.6]), 0.85, 0.35);
    // An old, long nose.
    kit.next().as('skin', () => { loft(kit, SKIN, [[[9, 5, 0], 1.3, 1.3], [[11, 1.4, 0], 1.6, 1.4], [[12.4, -1.8, 0], 1.9, 1.8]], 8); for (const s of BOTH) kit.ball(SKIN, [10.8, -2.5, s * 1.6], [1.5, 1.1, 1.2]); });
    // What the years drew: over the brow, under the eyes, beside the mouth, round the chin.
    for (const [y, w] of [[9.6, 4.6], [11.6, 3.6]] as const) line(FOLD, [-1, -0.4, 0.2, 1].map((q, i): V => [9.5 - q * q * 1.2 - (y - 9.6) * 0.55, y + (i % 2) * 0.5, q * w]), 0.3);
    for (const s of BOTH) {
      line(FOLD, [[9.5, -1.2, s * 3], [9.1, -1.7, s * 4.8], [7.8, -1, s * 6.6]], 0.34);
      line(FOLD, [[10.4, -2.6, s * 2.5], [9.6, -5.2, s * 4.2], [7.8, -8.6, s * 4.6]], 0.4);
      line(FOLD, [[7.6, -4, s * 7.1], [6.6, -7.4, s * 5.9]], 0.34);
    }
    if (open) {
      kit.next().ball(LIP, [8.9, -7.4 - open * 1.2, 0], [1.8, 1.7 + open * 2.6, 2.6]);
      kit.next().ball(MOUTH, [9.7, -7.4 - open * 1.2, 0], [1.5, 1 + open * 2.4, 1.9]);
    } else line(LIP, [-1, -0.5, 0, 0.5, 1].map((q): V => [10 - q * q * 1.6, -7 - q * q * 1.5, q * 3.3]), 0.62);
  });
}

/** The path of her tail and her coils, each piece from water to water. */
function coils(stance: Stance): { line: V[]; r: [number, number] }[] {
  const sway = at({ step1: 1, step2: -1 }, stance);
  // Her tail comes out in front of her, and closes round who stands there.
  const tail: V[] = stance === 'strike' ? bend(12, [4, -6, 46], [40, 76, 74], [98, 58, 34], [70, 14, -20])
    : stance === 'windup' ? bend(12, [-33, -6, 39], [-62, 58, 66], [-22, 96, 72], [-12, 70, 52])
      : stance === 'kneel' ? bend(12, [-43, -6, 28], [-58, 24, 40], [-66, 16, 24], [-59, 0, 6])
        : bend(12, [-28, -6, 38], [-52, 38 + sway * 5, 60], [-80, 34 - sway * 5, 34 + sway * 5], [-76, 24 + sway * 4, 14 + sway * 7]);
  const low = at({ kneel: 0.6, hurt: 0.8 }, stance, 1);
  return [
    // One round her at the water, two that rise behind her.
    { line: bend(12, [30, -8, -30], [44, 22 * low, 18 + sway * 3], [12, 24 * low, 52], [-16, -8, 38]), r: [11.4, 12.4] },
    { line: bend(12, [-16, -9, -24], [-20, (60 + sway * 5) * low, -38], [-46, (56 - sway * 5) * low, -46 + (1 - low) * 5], [-44 - low * 2, -9, -24]), r: [12.6, 9.4] },
    { line: tail, r: [8.6, 1.1] },
  ];
}

const HIDE: Rgb = [138, 160, 168];
/** `shines`: her eyes, when they are open. */
export const weepingSerpent = (shines: Rgb | null = null, color = HIDE): Built => (kit, stance) => {
  // Her coils lie so wide that they would touch the edge of her photo.
  const size = stance === 'down' ? 1 : 0.95;
  kit.within(new THREE.Matrix4().makeScale(size, size, size), () => serpent(shines, color)(kit, stance));
};
const serpent = (shines: Rgb | null, color: Rgb): Built => (kit, stance) => {
  // The light of a photo is warm: a grey that has to stay cold is given a little blue.
  const skin: Rgb = [color[0] * 0.93, color[1] * 0.96, Math.min(255, color[2] * 1.1)];
  const light = isCalm(stance) || stance === 'down' ? null : shines;
  const down = stance === 'down';
  const held = HELD[stance] ?? IDLE;
  const belly = mixed(skin, [196, 212, 224], 0.5);
  const place = new THREE.Matrix4().makeTranslation(...held.p)
    .multiply(new THREE.Matrix4().makeRotationY(-held.turn)).multiply(new THREE.Matrix4().makeRotationX(held.tilt)).multiply(new THREE.Matrix4().makeRotationZ(-held.nod)).multiply(new THREE.Matrix4().makeScale(LARGE, LARGE, LARGE));
  /** A point of the head, in the world. */
  const on = (p: V): V => new THREE.Vector3(...p).applyMatrix4(place).toArray() as V;
  const body = (line: V[], r: [number, number], pale = false) => kit.as('scale', () => {
    const thick = (i: number) => { const q = i / (line.length - 1); return down ? 13 * Math.min(1, 0.58 + q * 1.4, (1 - q) * 1.9 + 0.08) : r[0] + (r[1] - r[0]) * q ** 1.2; };
    kit.next(); loft(kit, skin, line.map((p, i) => [p, thick(i), thick(i)] as const), 10);
    if (pale) loft(kit, belly, line.map((p, i) => [add(p, [thick(i) * 0.4, down ? 2 : -1.4, 0]), thick(i) * 0.68, thick(i) * 0.76] as const), 9);
  });

  const nape = on([-7.5, -5, 0]);
  const root: V = down ? [-26, 7, -20] : [-16, -10, 2];
  const neck = down ? bend(10, nape, [16, 9, -26], [2, 12, -46], root)
    : bend(14, root, [root[0] - 18, held.p[1] * 0.42, root[2]], [nape[0] - 28, nape[1] - 8, nape[2] * 0.5], nape);
  if (down) body([...neck, ...bend(10, root, [-58, 8, 8], [-66, 10, 36], [-26, 9, 36]).slice(1), ...bend(8, [-26, 9, 36], [6, 8, 36], [-8, 5, 56], [-40, 3, 52]).slice(1)], [7.6, 7.6]);
  else {
    body(neck, [13, 7.6], true);
    for (const { line, r } of coils(stance)) body(line, r);
    // The fin of an old eel, in rags: along the coil behind her and the tail.
    const [, back, tail] = coils(stance);
    for (const [line, r, high] of [[back!.line, 11, 9], [tail!.line, 5, 6]] as const) {
      const foot = line.slice(1, -1).map((p, i) => add(p, [0, (r === 5 ? 6.4 - i * 0.55 : r) * 0.7, 0]));
      kit.next().as('hide', () => kit.sheet(dark(skin, 0.7), [foot, foot.map((p, i) => add(p, [-3, high * (i % 2 ? 1 : 0.45) * Math.sin(((i + 0.6) / foot.length) * Math.PI) + 1.6, 0]))]));
    }
    cutAtWater(kit);
  }

  kit.within(place, () => face(kit, stance, light));

  // Her hair hangs by its own weight, however she holds her head: from the parting to both sides, and down her neck.
  const wind = at({ step1: -3, step2: 2, windup: 9, strike: -13, cast: -2, hurt: 12, dodge: 10 }, stance);
  const lay = (root: V, top: V, over: V, out: V, n: number, long: number, r: number) => {
    const color = mixed(HAIR, WET, chance(n, 31) * 0.55);
    const end = Math.max(down ? 1.4 : 2, over[1] - long);
    const p = (q: number, side: number): V => [over[0] + out[0] * q + wind * q * q + Math.sin(n * 2.1 + q * 5) * 1.3 * side, over[1] + (end - over[1]) * q, over[2] + out[2] * q + Math.cos(n * 1.7 + q * 4) * 1.3 * side];
    // On the ground it is spread out like weed, all of it a little the same way.
    const lies = (q: number): V => { const [far, turn] = [q * long * 0.52, 2.4 + (n % 20) * 0.17 + q * (n % 2 ? 1.1 : -0.7)]; return [over[0] + far * Math.cos(turn), Math.max(1.4, over[1] * (1 - q * 2.2)), over[2] + far * Math.sin(turn)]; };
    const points = down ? [root, top, over, lies(0.35), lies(0.7), lies(1)] : [root, top, over, p(0.3, 1), p(0.62, 1), p(1, 1)];
    kit.next();
    loft(kit, color, points.map((q, i) => [q, r * [0.6, 0.9, 1, 0.86, 0.6, 0.14][i]! * 0.7, r * [0.9, 1.1, 1, 0.9, 0.66, 0.14][i]!] as const), 5);
    // Where it ends it drips.
    if (!down && !kit.coarse && n % 4 === 1 && end > 6) kit.next().as('glow', () => kit.ball(WATER, [points[5]![0], end - 4, points[5]![2]], [0.8, 1.5, 0.8]));
  };
  kit.as('hair', () => {
    kit.within(place, () => {
      kit.next().ball(mixed(HAIR, WET, 0.4), [-3.4, 3.4, 0], [9.8, 11.8, 9.8]);
    });
    for (const s of BOTH) for (let n = 0; n < 15; n++) {
      const q = n / 14;
      // From beside the brow (0) round to the nape (1).
      const turn = 1.24 + q * 1.8;
      // The parting goes over the top and down behind.
      const back = 1.15 + q * 1.75;
      const start = on([-3.4 + Math.cos(back) * 9.9, 3.4 + Math.sin(back) * 11.9, s * 0.9]);
      const top = on([-3 + Math.cos(turn + 0.12) * 7.6, 11.4 - q * 4.2, s * Math.sin(turn + 0.12) * 8]);
      const over = on([Math.cos(turn) * 11.2 - 1, 5.4 - q * 3 + chance(n, 33) * 2, s * Math.sin(turn) * 11.6 + s * (n > 11 ? 1.5 : 0)]);
      lay(start, top, over, [-2 - q * 7, 0, s * (4 - q * 3)], n + (s > 0 ? 0 : 20), 44 + chance(n + (s > 0 ? 0 : 20), 34) * 30 - (n === 0 ? 12 : 0), 3.1);
    }
  });

  // The water: out of the lid, over the cheek, and from the jaw straight down.
  if (!kit.coarse && !isCalm(stance)) kit.as('glow', () => {
    const shine = light ? mixed(WATER, light, 0.6) : WATER;
    for (const s of BOTH) {
      const over = ([[9.9, 0.6, 4], [10, -1.6, 4.1], [9.3, -5, 4.5], [8.4, -8.6, 4.1], [8.2, -11.6, 3]] as V[]).map(([x, y, z]) => on([x, y, s * z]));
      kit.next().pipe(shine, new THREE.CatmullRomCurve3(over.map((p) => new THREE.Vector3(...p))).getPoints(12).map((p) => p.toArray() as V), 0.8, 1.2);
      const from = over.at(-1)!;
      if (down) { kit.next().pipe(shine, bend(5, from, add(from, [5, -4, 0]), [from[0] + 10, 1.2, from[2] + 2], [from[0] + 22, 1, from[2] + 8 * s]), 1.2, 0.7); continue; }
      const long = from[1] - 1;
      // It comes off in threads and drops, and so it is seen to run.
      kit.next().limb(shine, from, [from[0], from[1] - long * 0.56, from[2]], 1.2, 0.95);
      for (const [q, r] of [[0.64, 1.25], [0.74, 1.05], [0.83, 1.3], [0.93, 1.05]] as const) kit.next().ball(shine, [from[0], from[1] - long * q, from[2]], [r, r * 2.1, r]);
      rings(kit, [from[0], 0, from[2]], 1.6, 2, 61 + s, shine);
    }
  });
  if (down) return;
  // The last is at the edge of her photo: it has one ring.
  for (const [i, p] of ([root, [27, 0, -27], [-13, 0, 36], [-17, 0, -27], [-43, 0, -25]] as V[]).entries()) rings(kit, p, i === 4 ? 8.8 : 10.9, i === 4 ? 1 : 2, 71 + i * 2);
};


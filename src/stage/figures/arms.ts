/** What the hands hold, as small solid things: from the hand along `d`, with the blade's edge towards `edge`. */
import { shade, STEEL, GOLD, BONE, IRON_NAIL, type Emblem, type Weapon } from '../people.js';
import { weaponDye } from '../dye.js';
import type { Look, Rgb } from '../looks.js';
import { add, cross, figureFrame, Kit, unit, type V } from './kit.js';
import { MORE_ARMS } from './moreArms.js';
import { NIGHT_ARMS } from './nightArms.js';
import { SEA_ARMS } from './seaArms.js';
import { SPACE_ARMS } from './spaceArms.js';
import { TALE_ARMS } from './taleArms.js';
import { WEST_ARMS } from './westArms.js';

export const WOOD: Rgb = [122, 82, 48];
export const GRIP: Rgb = [92, 58, 34];
export const [BLADE, BRIGHT, DULL]: [Rgb, Rgb, Rgb] = [[214, 222, 232], [240, 245, 250], [150, 158, 170]];

export interface Held {
  /** The hand it is in, which way it points, and where its edge looks. */
  hand: V; d: V; edge: V;
  /** The hand on the bow's string. */
  string?: V;
}

/** What a weapon is built with: `d` is the way it points, `way` the same one long; `edge` and `flat` are its other two sides. */
export interface Tools {
  kit: Kit; hand: V; d: V; way: V; edge: V; flat: V;
  /** It is drawn, to shoot. */
  string?: V;
  /** So far along it, so far to the edge, so far off its flat side. */
  at(along: number, out?: number, off?: number): V;
  shaft(from: number, to: number, r?: number, c?: Rgb): void;
  blade(outline: [number, number][], deep?: number, c?: Rgb): void;
  hilt(guard: number, long: number, wide?: number): void;
}

/** Put together when the first is held: those files read this one too, and whichever loads first must not need the others yet. */
const otherArms = () => ({ ...MORE_ARMS, ...WEST_ARMS, ...SEA_ARMS, ...SPACE_ARMS, ...TALE_ARMS, ...NIGHT_ARMS });
let others: ReturnType<typeof otherArms> | undefined;
/** How far a shaft goes on under the hand. */
export const BELOW: Partial<Record<Weapon, number>> = { staff: 43, skullStaff: 43, crook: 41, spear: 35, halberd: 37, greataxe: 33, javelin: 29, quarterstaff: 43, glaive: 37, pike: 37, trident: 35, lance: 22, maul: 31, shockSpear: 35, arcGlaive: 37, pitchfork: 35, scythe: 37, shovel: 31, boatHook: 35, oar: 41, harpoon: 29, shipBell: 42, energySpear: 35, gravityStaff: 43, dockingHook: 37, asteroidDrill: 23, fishingSpear: 35, walkingStick: 45, giantPestle: 29, canoePaddle: 32, greasyPole: 37, whalingLance: 35, curtainPole: 37, watchHook: 35 };

/** `colors`: those that were chosen for it. */
export const holdWeapon = (kit: Kit, weapon: Weapon, held: Held, colors: Pick<Look, 'blade' | 'grip'> = {}) => kit.kept(() => kit.recolored(weaponDye(weapon, colors), () => buildWeapon(kit, weapon, held)));
/** The points of a weapon that is held so, from the hand. */
function pointsOf(weapon: Weapon, d: V, edge: V): ArrayLike<number> {
  const kit = new Kit();
  buildWeapon(kit, weapon, { hand: [0, 0, 0], d, edge });
  return kit.places;
}
const every = (points: ArrayLike<number>, fits: (x: number, y: number, z: number) => boolean) => {
  for (let i = 0; i < points.length; i += 3) if (!fits(points[i]!, points[i + 1]!, points[i + 2]!)) return false;
  return true;
};
/** The way a weapon points when a blow goes on down: no further than the ground lets it. */
export function offTheGround(weapon: Weapon, hand: V, d: V, edgeOf: (d: V) => V): V {
  let way = unit(d);
  for (let n = 0; n < 16 && !every(pointsOf(weapon, way, edgeOf(way)), (_x, y) => hand[1] + y > 1); n++) way = unit(add(way, [0, 0.09, 0]));
  return way;
}
/** In an attack a very long one is held further along it, or its end is out of the photo: the hand's place for that. */
export function heldInPhoto(kit: Kit, weapon: Weapon, hand: V, d: V, edgeOf: (d: V) => V): V {
  const { w, h, under, dot, pitch } = figureFrame(false);
  const [side, top, low] = [(w / 2 - 1.5) * dot, (h - under - 1.5) * dot, (under - 1.5) * dot];
  const [flatly, steep] = [Math.cos(pitch), Math.sin(pitch)];
  const [way, points, m] = [unit(d), pointsOf(weapon, d, edgeOf(unit(d))), kit.at.elements];
  for (let back = 0; back <= 30; back += 1.5) {
    const from = add(hand, way, -back);
    const fits = every(points, (a, b, c) => {
      const [p, q, r] = [from[0] + a, from[1] + b, from[2] + c];
      const [x, y, z] = [m[0]! * p + m[4]! * q + m[8]! * r + m[12]!, m[1]! * p + m[5]! * q + m[9]! * r + m[13]!, m[2]! * p + m[6]! * q + m[10]! * r + m[14]!];
      // From each of the eight sides.
      const deep = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * Math.SQRT1_2);
      return deep < side && y * flatly + deep * steep < top && y * flatly - deep * steep > -low;
    });
    if (fits) return from;
  }
  return hand;
}
function buildWeapon(kit: Kit, weapon: Weapon, { hand, d, edge: towards, string }: Held) {
  const way = unit(d);
  const flat = cross(way, towards); // out of the blade's flat side
  const edge = cross(flat, way);
  /** So far along it, so far to the edge, so far off its flat side. */
  const at = (along: number, out = 0, off = 0): V => add(add(add(hand, way, along), edge, out), flat, off);
  const shaft = (from: number, to: number, r = 1.9, c: Rgb = WOOD) => void kit.limb(c, at(from), at(to), r, r);
  const blade = (outline: [number, number][], deep = 2.2, c = BLADE) => void kit.plate(c, outline, hand, way, edge, deep);
  const hilt = (guard: number, long: number, wide = 8) => {
    kit.next().limb(GRIP, at(-long), at(guard), 1.9, 1.9);
    kit.ball(GOLD, at(-long - 1), 2.4);
    kit.limb(GOLD, at(guard, -wide), at(guard, wide), 2.1, 2.1);
  };
  /** What hangs from a place on it, `long` under it; swung forward it flies out straight. `aside`: out of its flat side. */
  const hangs = (from: V, long: number, aside = 0): V => add(add(from, way[1] < 0.2 ? way : [0, -1, 0], long), flat, aside);
  const skull = (c: V, r: number) => {
    kit.next().ball(BONE, c, r);
    kit.ball(shade(BONE, 0.86), add(c, way, -r * 0.7), [r * 0.6, r * 0.6, r * 0.6]);
    kit.next();
    for (const s of [-1, 1]) kit.ball([90, 240, 120], add(add(c, edge, r * 0.82), flat, s * r * 0.42), r * 0.28);
  };

  switch (weapon) {
    case 'axe':
      kit.next();
      shaft(-14, 40);
      kit.next();
      blade([[1, 24], [12, 19], [18, 33], [13, 47], [1, 42]]);
      blade([[-1, 25], [-8, 22], [-12, 33], [-9, 44], [-1, 41]], 2, DULL);
      kit.limb(GOLD, at(26), at(29), 2.8, 2.8);
      break;
    case 'handaxe':
      kit.next();
      shaft(-9, 25, 1.7);
      kit.next();
      blade([[1, 13], [9, 9], [13, 19], [9, 30], [1, 25]], 2.4);
      kit.limb(DULL, at(14, -1), at(25, -1), 2.7, 2.7);
      break;
    case 'throwingAxe':
      kit.next().rod(WOOD, [at(-9, 2), at(0, 0), at(10, -2), at(20, -1), at(27, 2)], 1.7);
      kit.next();
      blade([[0, 15], [6, 13], [13, 9], [17, 21], [12, 33], [5, 29], [0, 28]], 2.2);
      kit.spike(DULL, at(22, 0), at(25, -10), 2.4);
      break;
    case 'shortsword':
      hilt(5, 3, 6.5);
      kit.next();
      blade([[-3.6, 5], [3.6, 5], [3.4, 25], [0, 33], [-3.4, 25]], 1.8);
      blade([[-0.6, 7], [0.6, 7], [0.6, 24], [-0.6, 24]], 2.4, DULL);
      break;
    case 'flail': {
      kit.next();
      shaft(-12, 21);
      kit.limb(STEEL, at(19), at(23), 2.6, 2.6);
      const ball = hangs(at(23), 15);
      kit.next();
      for (const k of [0.15, 0.4, 0.65]) kit.ball(DULL, add(at(23), add(ball, at(23), -1), k), 1.9);
      kit.next().ball(DULL, ball, 6);
      for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as V[]) kit.spike(STEEL, add(ball, d, 5), add(ball, d, 10), 2.2);
      break;
    }
    case 'throwingKnives':
      for (const lean of [-0.42, 0, 0.42]) {
        const to = unit(add(way, edge, lean));
        kit.next().limb([60, 42, 30], add(hand, to, -2), add(hand, to, 6), 1.4, 1.4);
        kit.plate(BRIGHT, [[-2.3, 6], [2.3, 6], [2, 14], [0, 22], [-2, 14]], hand, to, cross(flat, to), 1.4);
      }
      break;
    case 'sling': {
      const pouch = hangs(hand, 19);
      const middle = add(hand, add(pouch, hand, -1), 0.5);
      kit.next();
      for (const s of [-1, 1]) kit.rod([150, 108, 66], [hand, add(middle, flat, s * 3), pouch], 0.9);
      kit.next().ball(GRIP, pouch, [5, 3.8, 5]);
      kit.ball([168, 164, 156], add(pouch, [0, 1.8, 0]), 3.4);
      break;
    }
    case 'bolas':
      for (const [aside, long] of [[-7, 16], [7, 18], [0, 23]] as const) {
        const ball = hangs(hand, long, aside);
        kit.next().rod([176, 140, 92], [hand, ball], 0.8);
        kit.ball([118, 80, 52], ball, 4);
      }
      break;
    case 'javelin':
      kit.next();
      shaft(-28, 36, 1.4);
      kit.next().spike(BRIGHT, at(35), at(50), 2.6, 0.6);
      kit.limb([160, 60, 50], at(-3), at(3), 1.9, 1.9);
      break;
    case 'handCrossbow': {
      kit.next().limb(WOOD, at(-3), at(16), 2.3, 1.9);
      kit.limb(shade(WOOD, 0.8), at(-2), at(-6, -6), 2, 2.2);
      kit.next();
      const tips = [-1, 1].map((s) => [at(14), at(13, 0, s * 6), at(8, 0, s * 11)]);
      for (const t of tips) kit.rod(STEEL, t, 1.4);
      kit.next().rod([232, 232, 232], [tips[0]![2]!, at(string ? 1 : 6, 1), tips[1]![2]!], 0.6);
      if (string) kit.limb([216, 176, 112], at(1, 2), at(18, 2), 0.8, 0.8);
      break;
    }
    case 'heavyCrossbow': {
      kit.next().limb(WOOD, at(-18), at(31), 3.8, 3);
      kit.limb(shade(WOOD, 0.8), at(-26, -4), at(-12), 5, 3.6);
      kit.limb(DULL, at(-7, 0, -6), at(-7, 0, 6), 1.8, 1.8);
      kit.next();
      const tips = [-1, 1].map((s) => [at(28), at(26, 0, s * 13), at(16, 0, s * 25)]);
      for (const t of tips) kit.rod(STEEL, t, 2.3);
      kit.rod(DULL, [at(30, 0, -3), at(38, 0, -3), at(38, 0, 3), at(30, 0, 3)], 1);
      kit.next().rod([232, 232, 232], [tips[0]![2]!, at(string ? 0 : 12, 1), tips[1]![2]!], 0.7);
      if (string) kit.limb([216, 176, 112], at(0, 3), at(34, 3), 1.1, 1.1);
      break;
    }
    case 'sword':
      hilt(6, 4);
      kit.next();
      blade([[-3.2, 6], [3.2, 6], [2.8, 42], [0, 50], [-2.8, 42]], 1.8);
      blade([[-0.6, 8], [0.6, 8], [0.6, 40], [-0.6, 40]], 2.4, DULL);
      break;
    case 'greatsword':
      hilt(9, 10, 11);
      kit.next();
      blade([[-4, 9], [4, 9], [4, 56], [0, 66], [-4, 56]], 2);
      blade([[-0.8, 12], [0.8, 12], [0.8, 52], [-0.8, 52]], 2.6, DULL);
      break;
    case 'rapier':
      kit.next().limb([60, 42, 30], at(-5), at(5), 1.7, 1.7);
      kit.ball(GOLD, at(6), [4.6, 4.6, 4.6]);
      kit.next().spike(BRIGHT, at(7), at(54), 1.7);
      break;
    case 'dagger':
      kit.next().limb([60, 42, 30], at(-3), at(4), 1.7, 1.7);
      kit.limb(STEEL, at(4.5, -5), at(4.5, 5), 1.6, 1.6);
      kit.next();
      blade([[-2.6, 5], [2.6, 5], [0, 25]], 1.8, BRIGHT);
      break;
    case 'mace':
      kit.next();
      shaft(-12, 30);
      kit.next().ball(DULL, at(34), 7.6);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) kit.spike(STEEL, at(34, a * 6, b * 6), at(34, a * 11.5, b * 11.5), 2.6);
      kit.spike(STEEL, at(40), at(46), 2.6);
      break;
    case 'club':
      kit.next().limb(WOOD, at(-8), at(38), 2.4, 6.6);
      kit.ball(WOOD, at(38), 6.6);
      for (const [k, a, b] of [[24, 5, 0], [30, -5, 1], [34, 1, 6], [27, 1, -5], [38, 6, 0]] as const) kit.ball(STEEL, at(k, a, b), 1.9);
      break;
    case 'sickle': {
      kit.next();
      shaft(-8, 14);
      kit.next();
      const arc = Array.from({ length: 9 }, (_, k): [number, number] => { const t = Math.PI * (1.02 - k * 0.125); return [11 + Math.cos(t) * 12, 18 + Math.sin(t) * 13]; });
      const back = [...arc].reverse().map(([a, b], k): [number, number] => [11 + (a - 11) * (1 - (0.36 * Math.min(k, 6)) / 6), 18 + (b - 18) * (1 - (0.36 * Math.min(k, 6)) / 6)]);
      blade([...arc, ...back], 1.8);
      break;
    }
    case 'staff':
      kit.next();
      shaft(-42, 40, 2.1);
      for (const s of [-1, 1]) kit.rod(GOLD, [at(39), at(44, s * 6), at(52, s * 5)], 1.5);
      kit.next().ball([110, 190, 255], at(47), 5.2);
      kit.ball([225, 245, 255], at(50, 1.5, 2), 2);
      break;
    case 'crook':
      kit.next();
      shaft(-40, 36, 2.1, [104, 74, 48]);
      kit.rod([104, 74, 48], Array.from({ length: 8 }, (_, k) => { const t = Math.PI - k * 0.62; return at(36 + Math.sin(t) * 9, 8 + Math.cos(t) * 8); }), 2);
      kit.next().spike([236, 230, 214], at(26, 2), at(15, 7), 2.6, 0.5);
      kit.spike([90, 170, 90], at(26, -1), at(13, -6), 2.6, 0.5);
      kit.limb([200, 60, 50], at(25), at(28), 2.8, 2.8);
      break;
    case 'skullStaff':
      kit.next();
      shaft(-42, 40, 2.1, [62, 50, 54]);
      for (const s of [-1, 1]) kit.rod([62, 50, 54], [at(38), at(46, 0, s * 9), at(56, 0, s * 7)], 1.7);
      skull(at(48), 6.4);
      break;
    case 'spear':
      kit.next();
      shaft(-34, 42);
      kit.next();
      blade([[-1, 42], [-4.8, 46], [0, 60], [4.8, 46], [1, 42]], 2, BRIGHT);
      kit.limb(GOLD, at(39), at(43), 2.6, 2.6);
      break;
    case 'halberd':
      kit.next();
      shaft(-36, 46, 2.1);
      kit.next();
      blade([[1, 28], [13, 24], [18, 36], [13, 50], [1, 44]], 2.2);
      blade([[-1, 34], [-13, 38], [-1, 44]], 2, DULL);
      kit.spike(BRIGHT, at(45), at(62), 2.8, 0.6);
      break;
    case 'greataxe':
      kit.next();
      shaft(-32, 44, 2.2);
      kit.next();
      for (const s of [1, -1]) blade([[s, 26], [s * 14, 19], [s * 21, 36], [s * 14, 53], [s, 46]], 2.4);
      for (const s of [1, -1]) blade([[s * 14, 19], [s * 21, 36], [s * 14, 53], [s * 17, 36]], 3, BRIGHT);
      kit.spike(STEEL, at(44), at(54), 2.6);
      kit.limb(GOLD, at(26), at(29), 3.2, 3.2);
      break;
    case 'crossbow': {
      kit.next().limb(WOOD, at(-16), at(24), 3, 2.4);
      kit.limb(shade(WOOD, 0.8), at(-22, -3), at(-10), 4, 2.8);
      kit.next();
      const tips = [-1, 1].map((s) => [at(22), at(20, 0, s * 9), at(13, 0, s * 17)]);
      for (const t of tips) kit.rod(STEEL, t, 1.7);
      kit.next().rod([232, 232, 232], [tips[0]![2]!, at(string ? 2 : 10, 1), tips[1]![2]!], 0.6);
      if (string) kit.limb([216, 176, 112], at(2, 2), at(26, 2), 0.9, 0.9);
      break;
    }
    case 'bow':
    case 'longbow': {
      // The belly looks at the string; `edge` is the way of the arrow. Both open as far, and the long one is taller.
      const tall = weapon === 'bow' ? 29 : 39;
      const along = (t: number): V => at(Math.sin(t) * tall, (Math.cos(t) - 1) * 27);
      kit.next();
      kit.rod(WOOD, Array.from({ length: 13 }, (_, k) => along((k - 6) * 0.19)), 1.9);
      const [top, foot] = [along(1.14), along(-1.14)];
      kit.next().rod([240, 240, 240], string ? [top, string, foot] : [top, foot], 0.6);
      if (string) {
        const tip = add(hand, unit(add(hand, string, -1)), 9);
        kit.next().limb([216, 176, 112], string, tip, 0.9, 0.9);
        kit.spike(BRIGHT, tip, add(tip, unit(add(hand, string, -1)), 7), 2.6);
      }
      break;
    }
    case 'none':
      break;
    default:
      (others ??= otherArms())[weapon as keyof ReturnType<typeof otherArms>]({ kit, hand, d, way, edge, flat, at, shaft, blade, hilt, ...(string && { string }) });
  }
}

/** Across and up: what a shield bears, and with which paint. */
const SIGNS: Record<Exclude<Emblem, 'none'>, { paint: Rgb; outline: [number, number][] }> = {
  cross: { paint: [240, 228, 190], outline: [[-1.8, 12], [1.8, 12], [1.8, 5.5], [7.5, 5.5], [7.5, 2], [1.8, 2], [1.8, -12], [-1.8, -12], [-1.8, 2], [-7.5, 2], [-7.5, 5.5], [-1.8, 5.5]] },
  /** A broad head and a shaft that tapers. */
  nail: { paint: IRON_NAIL, outline: [[-7.5, 11], [7.5, 11], [7.5, 7.5], [2.4, 7.5], [1.4, -9], [0, -13], [-1.4, -9], [-2.4, 7.5], [-7.5, 7.5]] },
  boss: { paint: [170, 178, 190], outline: [[-3, 6], [3, 6], [6, 3], [6, -3], [3, -6], [-3, -6], [-6, -3], [-6, 3]] },
};
/** A nail on the chest, where mail has its cross. */
export const nailOn = (kit: Kit, at: V, up: V) => kit.next().plate(IRON_NAIL, SIGNS.nail.outline.map(([a, b]) => [a * 0.8, b * 0.8]), at, up, [0, 0, 1], 1.4);

/** A shield at the hand, with the token's colour, seen from outside along `out`. */
export function holdShield(kit: Kit, hand: V, out: V, color: Rgb, emblem: Emblem = 'cross') {
  const front = unit(out);
  const across = cross([0, 1, 0], front);
  const up = cross(front, across);
  const layer = (c: Rgb, outline: [number, number][], off: number) => kit.next().plate(c, outline, add(hand, front, off), up, across, 1.8);
  layer(shade(STEEL, 0.82), [[-13, 17], [13, 17], [13, -4], [0, -20], [-13, -4]], 5);
  layer(color, [[-10, 14], [10, 14], [10, -3], [0, -16], [-10, -3]], 6.4);
  if (emblem !== 'none') layer(SIGNS[emblem].paint, SIGNS[emblem].outline, 7.6);
  kit.next().limb(GRIP, add(hand, up, -7), add(hand, up, 7), 1.6, 1.6);
}

/** What stops a crowd: tall, of dark glass, with a bar of the holder's color. */
export function holdRiotShield(kit: Kit, hand: V, out: V, color: Rgb) {
  const front = unit(out);
  const across = cross([0, 1, 0], front);
  const up = cross(front, across);
  const layer = (c: Rgb, outline: [number, number][], off: number) => kit.next().plate(c, outline, add(hand, front, off), up, across, 1.6);
  const round = (w: number, low: number, high: number): [number, number][] => [[-w, low + 4], [-w + 4, low], [w - 4, low], [w, low + 4], [w, high - 4], [w - 4, high], [-w + 4, high], [-w, high - 4]];
  layer([58, 66, 78], round(14, -25, 25), 5);
  layer([112, 146, 162], round(11.6, -22.6, 22.6), 6.2);
  layer(color, [[-11.6, -5], [11.6, -5], [11.6, 1], [-11.6, 1]], 7.2);
  layer([176, 206, 218], [[-8.4, 8], [-5, 8], [-1, 18], [-4.4, 18]], 7);
  kit.next().limb(GRIP, add(hand, up, -7), add(hand, up, 7), 1.6, 1.6);
}

/** What there is to stop a bullet in a town of the Wild West: the lid of a stove. */
export function holdStoveLid(kit: Kit, hand: V, out: V, color: Rgb) {
  const front = unit(out);
  const across = cross([0, 1, 0], front);
  const up = cross(front, across);
  const iron: Rgb = [86, 88, 98];
  const round = (r: number): [number, number][] => Array.from({ length: 18 }, (_, n) => { const t = (n / 18) * Math.PI * 2; return [Math.cos(t) * r, Math.sin(t) * r]; });
  const layer = (c: Rgb, r: number, off: number) => kit.next().plate(c, round(r), add(hand, front, off), up, across, 1.8);
  layer(iron, 17, 4.6);
  layer(shade(iron, 1.3), 13.4, 6);
  layer(color, 9.6, 7.2);
  layer(iron, 4, 8.6);
  kit.next();
  for (const [a, b] of round(15.2).filter((_, n) => n % 3 === 0)) kit.ball(STEEL, add(add(add(hand, front, 6), across, a), up, b), 1.2);
  kit.next().limb(GRIP, add(hand, up, -7), add(hand, up, 7), 1.6, 1.6);
}

/** On the back of who shoots with a bow. */
export function quiver(kit: Kit, foot: V, top: V) {
  const way = unit(add(top, foot, -1));
  kit.kept(() => {
    kit.next().limb([110, 69, 39], foot, top, 3.6, 4.2);
    kit.next();
    for (const z of [-1.8, 0.4, 2]) kit.limb([230, 224, 208], add(top, [0, 0, z]), add(add(top, way, 7), [0, 0, z * 1.5]), 0.8, 1.3);
  });
}


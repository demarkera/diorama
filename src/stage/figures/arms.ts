/** What the hands hold, as small solid things: from the hand along `d`, with the blade's edge towards `edge`. */
import { shade, STEEL, GOLD, BONE, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, cross, unit, type Kit, type V } from './kit.js';

const WOOD: Rgb = [122, 82, 48];
const GRIP: Rgb = [92, 58, 34];
const [BLADE, BRIGHT, DULL]: [Rgb, Rgb, Rgb] = [[214, 222, 232], [240, 245, 250], [150, 158, 170]];

export interface Held {
  /** The hand it is in, which way it points, and where its edge looks. */
  hand: V; d: V; edge: V;
  /** The hand on the bow's string. */
  string?: V;
}

/** How far a shaft goes on under the hand. */
export const BELOW: Partial<Record<Weapon, number>> = { staff: 43, skullStaff: 43, crook: 41, spear: 35, halberd: 37, greataxe: 33 };

export function holdWeapon(kit: Kit, weapon: Weapon, { hand, d, edge: towards, string }: Held) {
  const way = unit(d);
  const flat = cross(way, towards); // out of the blade's flat side
  const edge = cross(flat, way);
  /** So far along it, so far to the edge, so far off its flat side. */
  const at = (along: number, out = 0, off = 0): V => add(add(add(hand, way, along), edge, out), flat, off);
  const shaft = (from: number, to: number, r = 1.9, c: Rgb = WOOD) => kit.limb(c, at(from), at(to), r, r);
  const blade = (outline: [number, number][], deep = 2.2, c = BLADE) => kit.plate(c, outline, hand, way, edge, deep);
  const hilt = (guard: number, long: number, wide = 8) => {
    kit.next().limb(GRIP, at(-long), at(guard), 1.9, 1.9);
    kit.ball(GOLD, at(-long - 1), 2.4);
    kit.limb(GOLD, at(guard, -wide), at(guard, wide), 2.1, 2.1);
  };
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
    case 'bow': {
      // The belly looks at the string; `edge` is the way of the arrow.
      const along = (t: number): V => at(Math.sin(t) * 29, (Math.cos(t) - 1) * 27);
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
  }
}

/** A shield at the hand, with the token's colour, seen from outside along `out`. */
export function holdShield(kit: Kit, hand: V, out: V, color: Rgb) {
  const front = unit(out);
  const across = cross([0, 1, 0], front);
  const up = cross(front, across);
  const layer = (c: Rgb, outline: [number, number][], off: number) => kit.next().plate(c, outline, add(hand, front, off), up, across, 1.8);
  layer(shade(STEEL, 0.82), [[-13, 17], [13, 17], [13, -4], [0, -20], [-13, -4]], 5);
  layer(color, [[-10, 14], [10, 14], [10, -3], [0, -16], [-10, -3]], 6.4);
  layer([240, 228, 190], [[-1.8, 12], [1.8, 12], [1.8, 5.5], [7.5, 5.5], [7.5, 2], [1.8, 2], [1.8, -12], [-1.8, -12], [-1.8, 2], [-7.5, 2], [-7.5, 5.5], [-1.8, 5.5]], 7.6);
  kit.next().limb(GRIP, add(hand, up, -7), add(hand, up, 7), 1.6, 1.6);
}

/** On the back of who shoots with a bow. */
export function quiver(kit: Kit, foot: V, top: V) {
  kit.next().limb([110, 69, 39], foot, top, 3.6, 4.2);
  const way = unit(add(top, foot, -1));
  kit.next();
  for (const z of [-1.8, 0.4, 2]) kit.limb([230, 224, 208], add(top, [0, 0, z]), add(add(top, way, 7), [0, 0, z * 1.5]), 0.8, 1.3);
}


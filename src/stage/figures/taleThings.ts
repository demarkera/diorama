/** What stands at a June festival, in a small town, on a ranch, in the rainforest and in a witch's cave: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
import type { Thing } from '../../core/scenery.js';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import type { Shaper, Solid, V } from '../solid.js';
import { around, lathe, ring, slab, up } from './shapes.js';
import { madeOf } from './cityThings.js';

const BOTH = [1, -1] as const;
const OAK: Rgb = [138, 94, 56];
const DARK_OAK: Rgb = [96, 64, 38];
const PALE_OAK: Rgb = [190, 144, 92];
const BARK: Rgb = [120, 88, 60];
const IRON: Rgb = [92, 98, 110];
const DARK_IRON: Rgb = [58, 62, 72];
const TIN: Rgb = [168, 176, 188];
const GOLD: Rgb = [232, 184, 62];
const CREAM: Rgb = [240, 230, 206];
const INK: Rgb = [38, 34, 34];
const RED: Rgb = [200, 52, 44];
const BLUE: Rgb = [48, 104, 178];
const YELLOW: Rgb = [244, 200, 66];
const GREEN: Rgb = [62, 146, 78];
const PINK: Rgb = [232, 110, 150];
const CLAY: Rgb = [184, 96, 58];
/** Redder than any wood, so that its stand keeps its own color. */
const TERRA: Rgb = [196, 90, 48];
const EARTH: Rgb = [164, 104, 70];
const LEAF: Rgb = [70, 140, 60];
const STRAW: Rgb = [226, 192, 104];
const [DEEP, HOT, FLAME]: [Rgb, Rgb, Rgb] = [[222, 78, 28], [246, 142, 42], [255, 218, 100]];
/** The colors of a festival, one after the other. */
const PARTY: readonly Rgb[] = [RED, YELLOW, BLUE, GREEN, PINK, [240, 134, 48]];
const party = (k: number) => PARTY[k % PARTY.length]!;

const eyes = (kit: Shaper, x: number, y: number, z: number, r = 1.7) => { for (const s of BOTH) kit.next().ball(INK, [x, y, s * z], r); };
/** A small flag of paper that hangs from `at`, wide along z, with its notch below. */
const pennant = (kit: Shaper, c: Rgb, [x, y, z]: V, wide: number, high: number) => { slab(kit, c, [x, y - high * 0.34, z], [1.2, high * 0.68, wide]); for (const s of BOTH) kit.limb(c, [x, y - high * 0.6, z + s * wide * 0.3], [x, y - high, z + s * wide * 0.4], wide * 0.2, 0.7); };
const flames = (kit: Shaper, y: number, wide: number, high: number) => {
  around(6, (c, s, k) => { kit.next().spike(DEEP, [c * wide * 0.6, y, s * wide * 0.6], [c * wide * 0.5, y + high * (0.6 + (k % 3) * 0.12), s * wide * 0.5], wide * 0.36); kit.next().spike(HOT, [c * wide * 0.72, y, s * wide * 0.72], [c * wide * 0.66, y + high * 0.44, s * wide * 0.66], wide * 0.24); });
  kit.next().spike(HOT, [0, y, 0], [0, y + high, 0], wide * 0.56); for (const [x, z] of [[8, 7], [9, -6], [-7, 8]] as const) kit.next().spike(FLAME, [x, y, z], [x * 0.7, y + high * 0.68, z * 0.7], wide * 0.24);
};
/** Round and soft: smoke, steam, a crown of leaves. */
export const puffs = (kit: Shaper, c: Rgb, at: readonly (readonly [number, number, number, number])[]) => { for (const [k, [x, y, z, r]] of at.entries()) kit.next().ball(shade(c, 0.9 + (k % 3) * 0.1), [x, y, z], [r, r * 0.86, r]); };
/** A wheel that turns about z. */
export const wheel = (kit: Shaper, x: number, y: number, z: number, r: number, c: Rgb = DARK_OAK) => { ring(kit.next(), c, [x, y, z], r, 'z', 2); for (let k = 0; k < 4; k++) { const [a, b] = [Math.cos(k * 0.785) * r, Math.sin(k * 0.785) * r]; kit.limb(c, [x - a, y - b, z], [x + a, y + b, z], 1.2, 1.2); } kit.next().limb(IRON, [x, y, z - 2.4], [x, y, z + 2.4], 3.4, 3.4); };
/** Four legs, a trunk, a neck: `skin` of who stands along x. */
const legs = (kit: Shaper, c: Rgb, xs: readonly [number, number], z: number, high: number, r: number, foot: Rgb = shade(c, 0.6)) => { for (const x of xs) for (const s of BOTH) { kit.next().limb(c, [x, high, s * z], [x + 1, 4, s * z], r, r * 0.72); kit.next().ball(foot, [x + 2, 2.6, s * z], [r * 1.1, 2.8, r * 0.9]); } };

// ---------- the festival ----------

const bunting: Solid = (kit) => {
  for (const s of BOTH) up(kit, PALE_OAK, 0, s * 48, 0, 214, 2.6);
  const sag = (z: number, low: number) => 208 - low + (z / 48) ** 2 * low;
  for (const [row, low] of [[0, 22], [1, 46]] as const) {
    kit.next().rod(CREAM, [-48, -24, 0, 24, 48].map((z): V => [row * 2, sag(z, low), z]), 0.9);
    for (let k = 0; k < 6; k++) { const z = -40 + k * 16; pennant(kit, party(k + row * 2), [row * 2, sag(z, low), z], 12, 22); }
  }
};
const festivalFire: Solid = (kit) => {
  // Logs in a square, one pair on the other, as it is built for Saint John.
  for (let k = 0; k < 6; k++) for (const s of BOTH) { const [a, b, y] = [30 - k * 1.6, 23 - k * 1.8, 6 + k * 10]; kit.next().limb(shade(BARK, 0.86 + (k % 3) * 0.12), k % 2 ? [-a, y, s * b] : [s * b, y, -a], k % 2 ? [a, y, s * b] : [s * b, y, a], 5.2, 5.2); }
  flames(kit, 34, 20, 96); around(8, (c, s, k) => kit.next().ball(k % 2 ? HOT : INK, [c * 34, 2, s * 34], [4.4, 2.6, 4.4]));
};
const paperBalloon: Solid = (kit) => {
  // A string holds it: one that is on fire and flies away burns the fields.
  kit.next().ball([140, 134, 124], [0, 5, 0], [9, 5, 8]); kit.next().limb([214, 200, 168], [0, 8, 0], [0, 100, 0], 0.9, 0.9);
  for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; const [c, s] = [Math.cos(t), Math.sin(t)]; kit.next().ball(party(k), [c * 11, 150, s * 11], [17, 32, 17]); }
  kit.next().spike(YELLOW, [0, 174, 0], [0, 192, 0], 12); ring(kit.next(), DARK_OAK, [0, 116, 0], 9, 'y', 1.6); flames(kit, 108, 6, 14); kit.next().limb(DARK_OAK, [0, 106, 0], [0, 109, 0], 5, 5);
  for (const s of BOTH) kit.next().rod(CREAM, [[0, 108, s * 8], [2, 90, s * 11], [0, 74, s * 9]], 0.8); for (const [k, y] of [84, 76].entries()) for (const s of BOTH) pennant(kit, party(k + 1), [1, y, s * 9], 7, 11);
};
const popcornCart: Solid = (kit) => {
  for (const x of [-20, 20]) for (const s of BOTH) wheel(kit, x, 13, s * 25, 12, DARK_IRON);
  slab(kit, RED, [0, 36, 0], [62, 24, 44]); slab(kit, YELLOW, [0, 49, 0], [66, 4, 48]); slab(kit, YELLOW, [32, 36, 0], [2, 16, 30]);
  // Behind the glass.
  slab(kit, [150, 200, 220], [0, 69, 0], [48, 34, 36]); puffs(kit, [250, 238, 196], Array.from({ length: 16 }, (_, k) => [25 - (k % 2) * 3, 56 + (k % 4) * 5.4, -14 + ((k * 7) % 5) * 7, 4.6] as const));
  for (const x of [-25, 25]) for (const s of BOTH) up(kit, GOLD, x, s * 19, 50, 90, 1.6);
  slab(kit, RED, [0, 91, 0], [60, 5, 46]); for (let k = 0; k < 6; k++) slab(kit, k % 2 ? CREAM : RED, [32, 86, -19 + k * 7.6], [3, 9, 7.6]); kit.next().spike(YELLOW, [0, 93, 0], [0, 110, 0], 14);
  kit.next().rod(DARK_IRON, [[-32, 44, 18], [-46, 52, 18], [-46, 52, -18], [-32, 44, -18]], 2);
};
const cornPot: Solid = (kit) => {
  for (const [x, z] of [[16, 0], [-12, 16], [-12, -16]] as const) kit.next().limb([146, 138, 130], [x, 0, z], [x, 12, z], 8, 7); flames(kit, 3, 12, 20);
  kit.next(); lathe(kit, TIN, [[14, 24], [18, 29], [50, 29], [53, 31]]); for (const s of BOTH) ring(kit.next(), DARK_IRON, [0, 40, s * 32], 5, 'z', 1.6); kit.next().limb([226, 206, 140], [0, 51, 0], [0, 53.6, 0], 27, 27);
  for (const [k, [x, z, t]] of ([[6, -10, 0.4], [-8, 6, 2.2], [10, 10, 1.2], [-6, -14, 3], [0, 0, 0]] as const).entries()) { const [c, s] = [Math.cos(t), Math.sin(t)]; kit.next().limb(YELLOW, [x - c * 9, 55, z - s * 9], [x + c * 9, 58 + (k % 2) * 5, z + s * 9], 5, 3.4); kit.next().spike(LEAF, [x - c * 7, 55, z - s * 7], [x - c * 19, 60, z - s * 19], 4.4); }
  puffs(kit, [236, 240, 244], [[0, 72, 0, 7], [4, 84, 3, 9], [-2, 98, -2, 10], [3, 112, 2, 7]]);
};
const cakeTable: Solid = (kit) => {
  for (const x of [-20, 20]) for (const s of BOTH) up(kit, OAK, x, s * 40, 0, 40, 3); slab(kit, CREAM, [0, 42, 0], [56, 5, 96]);
  for (let k = 0; k < 8; k++) slab(kit, k % 2 ? RED : CREAM, [28.6, 32, -42 + k * 12], [2, 18, 12]);
  // A corn cake, a cake with a hole, coconut sweets, and a jar.
  slab(kit, [236, 190, 84], [2, 49, -31], [30, 9, 22]); slab(kit, [170, 110, 52], [2, 54, -31], [30, 2, 22]); ring(kit.next(), [128, 74, 44], [4, 50, 2], 9, 'y', 6.4); for (let k = 0; k < 6; k++) kit.next().ball(k % 2 ? CREAM : [150, 92, 50], [-12 + (k % 3) * 11, 47.6, 24 + (k > 2 ? 11 : 0)], [4.6, 3.4, 4.6]);
  kit.next(); lathe(kit, CLAY, [[44, 7], [52, 9], [60, 6], [64, 7]], -14, 6); kit.next().ball(RED, [4, 59, 2], 2.8);
};
const greasedPole: Solid = (kit) => {
  up(kit, PALE_OAK, 0, 0, 0, 226, 7, 5); for (const [y, x, z] of [[40, 6, 2], [84, 5, -3], [130, 4, 4], [170, 3, -3]] as const) kit.next().ball([238, 230, 190], [x, y, z], [3.4, 11, 4]);
  ring(kit.next(), DARK_OAK, [0, 224, 0], 19, 'y', 2); for (const t of [0, 1.57]) kit.next().limb(DARK_OAK, [-Math.cos(t) * 19, 224, -Math.sin(t) * 19], [Math.cos(t) * 19, 224, Math.sin(t) * 19], 1.6, 1.6);
  // What one climbs for: a ham, a purse, sausages.
  kit.next().limb([206, 112, 92], [17, 219, 0], [18, 197, 0], 4, 8.4); kit.next().ball(GOLD, [-10, 210, 15], [6, 8, 6]); for (let k = 0; k < 3; k++) kit.next().ball([176, 62, 48], [-8, 217 - k * 8, -16], [3.4, 5, 3.4]);
  around(4, (c, s, k) => { kit.next().rod(CREAM, [[c * 5, 218, s * 5], [c * 24, 150, s * 24]], 0.7); for (const t of [0.34, 0.66]) pennant(kit, party(k + (t > 0.5 ? 2 : 0)), [c * (5 + 19 * t), 218 - 68 * t, s * (5 + 19 * t)], 8, 13); }, 0.78);
  kit.next().ball(EARTH, [0, 1, 0], [17, 5, 17]);
};
const fishingGame: Solid = (kit) => {
  // Paper fish in a box of sand, each with a ring on its nose.
  for (const s of BOTH) { slab(kit, BLUE, [0, 20, s * 42], [66, 26, 5]); slab(kit, BLUE, [s * 32, 20, 0], [5, 26, 88]); slab(kit, CREAM, [s * 34.6, 24, 0], [1, 6, 78]); } slab(kit, [222, 204, 138], [0, 24, 0], [60, 8, 80]);
  for (const [k, [x, z]] of ([[-14, -28], [10, -16], [-10, 2], [14, 12], [-14, 28], [12, 32]] as const).entries()) { const c = party(k); kit.next().ball(c, [x, 34, z], [3, 9, 6]); kit.next().spike(c, [x, 38, z], [x, 46, z + 7], 3.6); kit.next().spike(c, [x, 38, z], [x, 46, z - 7], 3.6); ring(kit.next(), DARK_IRON, [x, 48, z], 3, 'x', 0.9); }
  for (const [s, c] of [[1, RED], [-1, GREEN]] as const) { kit.next().limb(PALE_OAK, [-32, 30, s * 20], [-4, 88, s * 26], 1.8, 1.2); kit.next().rod(c, [[-4, 88, s * 26], [10, 74, s * 22], [10, 58, s * 20]], 0.8); }
};
const scarecrow: Solid = (kit) => {
  up(kit, OAK, 0, 0, 0, 100, 3.4); kit.next().limb(OAK, [0, 80, -42], [0, 80, 42], 2.8, 2.8); kit.next().ball(BLUE, [0, 68, 0], [13, 20, 16]);
  for (const s of BOTH) { kit.next().limb(BLUE, [0, 80, s * 10], [0, 78, s * 36], 7, 6); for (const d of [-0.5, 0, 0.5]) kit.next().spike(STRAW, [0, 78, s * 34], [d * 12, 72 + d * 6, s * 50], 3); kit.next().limb(EARTH, [0, 50, s * 6], [0, 22, s * 8], 7, 6); for (const d of [-0.5, 0.5]) kit.next().spike(STRAW, [0, 24, s * 8], [d * 12, 10, s * 9], 3); }
  slab(kit, RED, [12, 66, 6], [3, 10, 9]); slab(kit, YELLOW, [12, 56, -7], [3, 9, 8]); for (const z of [-7, 0, 7]) kit.next().spike(STRAW, [6, 82, z], [14, 74, z * 1.3], 3);
  kit.next().ball([224, 202, 156], [1, 97, 0], [12, 13, 12]); eyes(kit, 12, 100, 4.6, 2); kit.next().spike([230, 126, 48], [12, 96, 0], [22, 95, 0], 2.2); kit.next().rod(INK, [[10.6, 91, -5], [12, 89, 0], [10.6, 91, 5]], 0.9);
  kit.next().limb(STRAW, [0, 107, 0], [0, 109, 0], 22, 21); kit.next().limb(STRAW, [0, 109, 0], [0, 121, 0], 11, 8); kit.next().limb(RED, [0, 109, 0], [0, 112, 0], 11.6, 11.2);
};
const festivalDrum: Solid = (kit) => {
  // On its side, on a stand, with its two sticks; the triangle hangs beside it.
  for (const s of BOTH) { kit.next().limb(OAK, [-17, 0, s * 16], [15, 30, s * 16], 2.2, 2.2); kit.next().limb(OAK, [17, 0, s * 16], [-15, 30, s * 16], 2.2, 2.2); }
  kit.next().limb(RED, [-15, 48, 0], [15, 48, 0], 27, 27); for (const x of [-15, 15]) kit.next().limb(PALE_OAK, [x - 2, 48, 0], [x + 2, 48, 0], 28.4, 28.4); kit.next().limb(CREAM, [16, 48, 0], [18.4, 48, 0], 25, 25);
  around(8, (c, s, k) => { const n = ((k + 0.5) / 8) * Math.PI * 2; kit.next().rod(CREAM, [[-15, 48 + c * 28, s * 28], [15, 48 + Math.cos(n) * 28, Math.sin(n) * 28]], 0.9); });
  kit.next().limb(PALE_OAK, [21, 56, -15], [22, 40, 13], 1.6, 1.6); kit.next().ball(CREAM, [22, 39, 14.6], 4);
  up(kit, OAK, -4, 40, 0, 80, 2); kit.next().limb(OAK, [-4, 79, 40], [12, 79, 40], 1.6, 1.6); kit.next().rod(TIN, [[10, 74, 40], [10, 56, 31], [10, 56, 49], [10, 74, 40]], 1.4);
};
const hornSpeakers: Solid = (kit) => {
  up(kit, OAK, 0, 0, 0, 206, 5, 4); for (const y of [30, 70, 110]) kit.next().limb(IRON, [0, y, -6], [0, y, 6], 1.4, 1.4);
  for (const [s, y] of [[1, 186], [-1, 168]] as const) { const way: V = [0.8, -0.1, s * 0.6]; const on = (d: number): V => [way[0] * d, y + way[1] * d, way[2] * d]; kit.next().limb(DARK_IRON, on(0), on(13), 6, 6); kit.next().limb(TIN, on(12), on(36), 6, 21); kit.next().limb(INK, on(35), on(36.4), 17, 17); kit.next().ball(TIN, on(35), 5); }
  kit.next().rod(INK, [[4, 178, 0], [6, 120, 3], [5, 40, 4]], 1); slab(kit, RED, [6, 44, 0], [7, 18, 14]); for (let k = 0; k < 4; k++) pennant(kit, party(k), [2, 158 - k * 13, 6], 9, 12);
};
const hayBales: Solid = (kit) => {
  const bale = (at: V, turn: V = [0, 0, 0]) => { slab(kit, STRAW, at, [32, 24, 52], turn); for (const s of BOTH) slab(kit, [150, 86, 48], [at[0], at[1], at[2] + s * 13], [33, 25, 2], turn); for (let k = 0; k < 6; k++) kit.next().limb(shade(STRAW, k % 2 ? 1.12 : 0.8), [at[0] + 16, at[1] - 9 + k * 3.4, at[2] - 21 + ((k * 17) % 40)], [at[0] + 19, at[1] - 7 + k * 3.4, at[2] - 15 + ((k * 17) % 40)], 1.2, 0.8); };
  bale([14, 12, 0]); bale([-19, 12, 3]); bale([-4, 36, -4], [0, 0.2, 0]);
};

// ---------- the town ----------

const streetPhone: Solid = (kit) => {
  // The egg over the telephone of a Brazilian street.
  up(kit, IRON, -14, 0, 0, 150, 4.4); kit.next().ball(IRON, [-14, 2, 0], [12, 3, 12]);
  const shell: Rgb = [244, 138, 40];
  for (let row = 0; row < 7; row++) { const v = -0.5 + (row / 6) * 1.95; for (let k = 0; k < 11; k++) { const h = Math.PI * 0.42 + (k / 10) * Math.PI * 1.16; kit.next(); kit.ball(row % 2 ? shell : shade(shell, 1.06), [4 + Math.cos(h) * Math.cos(v) * 28, 122 + Math.sin(v) * 36, Math.sin(h) * Math.cos(v) * 30], [8.4, 9, 8.4]); } }
  slab(kit, BLUE, [-13, 112, 0], [12, 30, 20]); slab(kit, INK, [-6.6, 120, 2], [1.4, 8, 12]); for (let k = 0; k < 9; k++) slab(kit, CREAM, [-6.6, 111 - Math.floor(k / 3) * 5, -2 + (k % 3) * 5], [1.6, 3.4, 3.4]);
  kit.next().rod(INK, [[-5, 123, -11], [-2, 114, -12], [-5, 105, -11]], 2.6); kit.next().rod(TIN, [[-5, 104, -11], [-2, 88, -7], [-8, 98, 2]], 1);
};
const icePopCart: Solid = (kit) => {
  wheel(kit, 22, 13, 0, 13, DARK_IRON); for (const s of BOTH) wheel(kit, -16, 13, s * 24, 13, DARK_IRON);
  slab(kit, [92, 196, 196], [0, 41, 0], [56, 34, 42]); slab(kit, CREAM, [0, 59, 0], [60, 4, 46]); slab(kit, CREAM, [28.6, 42, 0], [1.6, 22, 30]); for (const [k, z] of [-9, 0, 9].entries()) { slab(kit, [RED, YELLOW, GREEN][k]!, [30, 45, z], [2, 11, 5]); slab(kit, PALE_OAK, [30, 37, z], [1.4, 5, 1.6]); }
  kit.next().limb(DARK_IRON, [6, 61, 0], [6, 64, 0], 11, 11); kit.next().rod(DARK_IRON, [[-28, 52, 17], [-44, 62, 17], [-44, 62, -17], [-28, 52, -17]], 2);
  // Its shade, in slices of two colors.
  up(kit, TIN, -10, 0, 60, 132, 1.8); around(8, (c, s, k) => { const n = ((k + 1) / 8) * Math.PI * 2; const d = (k + 0.5) / 8 * Math.PI * 2; kit.next(); for (const t of [0.24, 0.5, 0.76, 1]) kit.limb(k % 2 ? CREAM : RED, [-10 + c * 40 * t, 138 - 23 * t, s * 40 * t], [-10 + Math.cos(n) * 40 * t, 138 - 23 * t, Math.sin(n) * 40 * t], 5, 5); kit.limb(k % 2 ? CREAM : RED, [-10, 137, 0], [-10 + Math.cos(d) * 36, 117, Math.sin(d) * 36], 3, 11); }); kit.next().ball(YELLOW, [-10, 139, 0], 3);
};
const dominoTable: Solid = (kit) => {
  for (const x of [-15, 15]) for (const s of BOTH) up(kit, IRON, x, s * 15, 0, 42, 1.8); slab(kit, GREEN, [0, 44, 0], [42, 4, 42]); ring(kit.next(), CREAM, [0, 46, 0], 17, 'y', 0.6);
  for (const [k, [x, z, turned]] of ([[-10, -8, 0], [-4, -8, 1], [2, -5, 0], [2, 3, 0], [8, 6, 1], [-12, 10, 1], [-6, 13, 0]] as const).entries()) { slab(kit, CREAM, [x, 47, z], turned ? [9, 2, 4.6] : [4.6, 2, 9]); kit.next().ball(INK, [x + (turned ? 2 : 0), 48.4, z + (turned ? 0 : 2)], [1, 0.5, 1]); if (k % 2) kit.next().ball(INK, [x - (turned ? 2 : 0), 48.4, z - (turned ? 0 : 2)], [1, 0.5, 1]); }
  for (const [x, z] of [[36, 0], [-36, 0], [0, 36], [0, -36]] as const) { for (let k = 0; k < 3; k++) { const t = k * 2.1; kit.next().limb(OAK, [x + Math.cos(t) * 8, 0, z + Math.sin(t) * 8], [x + Math.cos(t) * 5, 24, z + Math.sin(t) * 5], 1.6, 1.6); } kit.next().limb(RED, [x, 24, z], [x, 27, z], 10, 10); }
  kit.next(); lathe(kit, [126, 74, 40], [[46, 3], [56, 3], [60, 1.4], [64, 1.6]], 14, -14);
};
const streetShrine: Solid = (kit) => {
  slab(kit, CREAM, [0, 30, 0], [38, 60, 42]); slab(kit, BLUE, [0, 6, 0], [42, 12, 46]); slab(kit, BLUE, [0, 62, 0], [42, 5, 46]);
  for (const s of BOTH) slab(kit, CREAM, [0, 90, s * 19], [34, 52, 6]); slab(kit, CREAM, [-14, 90, 0], [6, 52, 40]); slab(kit, [92, 150, 200], [-10, 90, 0], [2, 50, 32]);
  for (const s of BOTH) slab(kit, CLAY, [0, 122, s * 13], [44, 6, 31], [s * 0.5, 0, 0]); slab(kit, BLUE, [2, 137, 0], [4, 16, 3]); slab(kit, BLUE, [2, 139, 0], [4, 3, 10]);
  // A small saint in a blue cloak, two candles, flowers.
  kit.next(); lathe(kit, [58, 92, 168], [[65, 9], [84, 6], [94, 5]]); kit.next().ball([146, 98, 66], [1, 97, 0], 5); ring(kit.next(), GOLD, [-4, 99, 0], 8, 'x', 1.2); kit.next().limb([236, 226, 206], [6, 66, 0], [4, 88, 0], 3, 2.4);
  for (const s of BOTH) { up(kit, [250, 244, 224], 8, s * 12, 65, 74, 2); kit.next().spike(HOT, [8, 74, s * 12], [8, 81, s * 12], 1.8); } for (let k = 0; k < 6; k++) kit.next().ball(party(k), [17, 66, -13 + k * 5.2], 3.2);
};
const clayFilter: Solid = (kit) => {
  for (const x of [-11, 11]) for (const s of BOTH) up(kit, OAK, x, s * 13, 0, 34, 2.2); slab(kit, OAK, [0, 35, 0], [32, 4, 36]);
  kit.next(); lathe(kit, TERRA, [[37, 14], [62, 14.6]]); kit.next(); lathe(kit, shade(TERRA, 1.08), [[63, 14.6], [86, 14]]); ring(kit.next(), shade(TERRA, 0.76), [0, 62.6, 0], 14.8, 'y', 1.4); kit.next().limb(shade(TERRA, 0.9), [0, 86, 0], [0, 90, 0], 15.4, 14); kit.next().ball(shade(TERRA, 0.8), [0, 92, 0], 4);
  kit.next().limb(CREAM, [13, 43, 0], [21, 43, 0], 2, 2); kit.next().limb(CREAM, [20, 44, 0], [20, 39, 0], 1.8, 1.4); kit.next().limb([170, 210, 226], [22, 37, 9], [22, 46, 9], 3.4, 4);
};
const woodStove: Solid = (kit) => {
  slab(kit, CREAM, [0, 26, 0], [52, 52, 90]); slab(kit, RED, [0, 54, 0], [58, 6, 96]); slab(kit, DARK_IRON, [2, 58, 8], [44, 2, 66]); for (const z of [-10, 24]) kit.next().limb(INK, [2, 59, z], [2, 60, z], 13, 13);
  slab(kit, INK, [26, 28, 12], [3, 26, 34]); kit.next().ball(HOT, [27, 20, 12], [3, 6, 13]); for (const z of [4, 12, 20]) kit.next().spike(FLAME, [28, 18, z], [28, 34, z], 4); for (const [k, z] of [6, 14].entries()) kit.next().limb(shade(BARK, 0.9 + k * 0.2), [22, 18, z + 6], [42, 13, z], 3.6, 3.6);
  for (let k = 0; k < 6; k++) kit.next().limb(shade(BARK, 0.9 + (k % 3) * 0.12), [24, 8 + Math.floor(k / 3) * 8, -36 + (k % 3) * 8], [29, 8 + Math.floor(k / 3) * 8, -36 + (k % 3) * 8], 3.8, 3.8);
  up(kit, CREAM, -14, -34, 57, 168, 11, 9); kit.next().limb(RED, [-14, 166, -34], [-14, 170, -34], 11, 11);
  kit.next(); lathe(kit, DARK_IRON, [[60, 12], [66, 15], [78, 14]], 2, 24); kit.next().ball([112, 62, 40], [2, 78, 24], [12, 3, 12]); kit.next(); lathe(kit, TIN, [[60, 10], [74, 8], [80, 5]], 2, -10); kit.next().rod(DARK_IRON, [[2, 78, -18], [2, 90, -10], [2, 78, -2]], 1.6);
};
const mortarPestle: Solid = (kit) => {
  kit.next(); lathe(kit, BARK, [[0, 20], [8, 17], [22, 11], [34, 12], [50, 22], [62, 23]]); kit.next().limb([232, 214, 160], [0, 58, 0], [0, 62.6, 0], 18, 18); ring(kit.next(), PALE_OAK, [0, 62, 0], 21, 'y', 2.4); ring(kit.next(), PALE_OAK, [0, 28, 0], 12, 'y', 1.8);
  kit.next().limb(PALE_OAK, [3, 58, 0], [-13, 124, 10], 5, 3); kit.next().limb(PALE_OAK, [-11, 116, 9], [-16, 138, 12], 5, 6); for (const [x, z] of [[24, 14], [29, -4], [20, -20], [32, 8]] as const) kit.next().ball([232, 200, 110], [x, 1.6, z], 2.2);
};
const milkCans: Solid = (kit) => { for (const [k, [x, z]] of ([[8, -17], [-14, -2], [10, 16]] as const).entries()) { kit.next(); lathe(kit, shade(TIN, 0.94 + k * 0.07), [[0, 14], [4, 15], [34, 15], [44, 8], [51, 8]], x, z); kit.next(); lathe(kit, TIN, [[51, 10], [56, 10]], x, z); ring(kit.next(), BLUE, [x, 22, z], 15.4, 'y', 1.8); for (const s of BOTH) kit.next().rod(IRON, [[x, 38, z + s * 13], [x, 47, z + s * 16], [x, 47, z + s * 8]], 1.4); } };
const bicycle: Solid = (kit) => {
  for (const x of [-31, 31]) { ring(kit.next(), INK, [x, 21, 0], 19, 'z', 2.4, 18); for (let k = 0; k < 4; k++) { const [a, b] = [Math.cos(k * 0.785) * 18, Math.sin(k * 0.785) * 18]; kit.limb(TIN, [x - a, 21 - b, 0], [x + a, 21 + b, 0], 0.6, 0.6); } kit.next().ball(TIN, [x, 21, 0], 3); }
  const pipe = (...at: V[]) => kit.next().rod(BLUE, at, 2.1); pipe([-31, 21, 0], [-14, 52, 0], [22, 54, 0], [-3, 21, 0], [-31, 21, 0]); pipe([-3, 21, 0], [-15, 56, 0]); pipe([31, 21, 0], [20, 66, 0]);
  kit.next().ball(DARK_OAK, [-17, 60, 0], [11, 3, 6]); kit.next().rod(TIN, [[14, 68, 17], [21, 68, 8], [21, 68, -8], [14, 68, -17]], 1.6); for (const s of BOTH) { kit.next().limb(DARK_OAK, [15, 68, s * 14], [9, 67, s * 19], 2.4, 2.4); kit.next().limb(DARK_IRON, [-3 + s * 9, 21 - s * 6, s * 5], [-3 + s * 9, 21 - s * 6, s * 11], 2.4, 2.4); }
  kit.next().limb(TIN, [-3, 21, -3], [-3, 21, 4], 6.4, 6.4); slab(kit, STRAW, [34, 58, 0], [17, 15, 21]); for (const [z, c] of [[-5, RED], [2, YELLOW], [7, GREEN]] as const) kit.next().ball(c, [34, 67, z], 4.4); kit.next().limb(IRON, [-6, 20, 5], [-12, 0, 17], 1.4, 1.4);
};

// ---------- the ranch and the fields ----------

const sugarCane: Solid = (kit) => around(9, (c, s, k) => { const [r, high] = [k % 3 ? 28 : 12, 116 + (k % 4) * 16]; const [x, z] = [c * r, s * r]; for (let j = 0; j < 5; j++) { const [a, b] = [j / 5, (j + 1) / 5]; kit.next().limb(shade([148, 176, 78], j % 2 ? 0.86 : 1.06), [x + c * a * 8, high * a, z + s * a * 8], [x + c * b * 8, high * b, z + s * b * 8], 3.6, 3.2); } for (let j = 0; j < 4; j++) { const t = k + j * 1.6; const [a, b] = [Math.cos(t), Math.sin(t)]; kit.next().rod(shade(LEAF, 0.94 + (j % 3) * 0.15), [[x + c * 8, high - 8, z + s * 8], [x + c * 8 + a * 10, high + 18, z + s * 8 + b * 10], [x + c * 8 + a * 25, high + 4, z + s * 8 + b * 25]], 2.2); } });
const cornStalks: Solid = (kit) => { for (const [k, [x, z]] of ([[-24, -28], [22, -30], [0, -2], [-26, 24], [25, 26]] as const).entries()) { const high = 104 + (k % 3) * 12; up(kit, [118, 152, 66], x, z, 0, high, 3.6, 2.2); for (let j = 0; j < 6; j++) { const t = j * 2.6 + k; const [a, b, y] = [Math.cos(t), Math.sin(t), 20 + j * 14]; kit.next().rod(shade(LEAF, 0.9 + (j % 3) * 0.14), [[x, y, z], [x + a * 13, y + 16, z + b * 13], [x + a * 26, y + 6, z + b * 26]], 2.6); } for (const [y, t] of [[48, k], [66, k + 2.6]] as const) { const [a, b] = [Math.cos(t), Math.sin(t)]; kit.next().limb(YELLOW, [x + a * 4, y, z + b * 4], [x + a * 9, y + 17, z + b * 9], 4.6, 2.4); kit.next().limb([170, 196, 100], [x + a * 4, y - 2, z + b * 4], [x + a * 7, y + 8, z + b * 7], 5.4, 4); } around(5, (a, b) => kit.next().limb([216, 180, 104], [x, high - 2, z], [x + a * 7, high + 15, z + b * 7], 1.2, 0.8)); } };
const coffeeBush: Solid = (kit) => {
  up(kit, BARK, 0, 0, 0, 40, 4.6, 3); const green: Rgb = [44, 108, 54];
  puffs(kit, green, [[0, 34, 0, 26], [-13, 48, 11, 22], [13, 50, -11, 22], [2, 66, 3, 21], [-3, 82, -2, 14]]); for (let k = 0; k < 26; k++) { const t = k * 2.4; const y = 26 + (k * 2.4); const r = 29 - Math.abs(y - 40) * 0.34; kit.next().ball(k % 5 ? RED : [240, 188, 62], [Math.cos(t) * r, y, Math.sin(t) * r], 3.2); }
};
const termiteMound: Solid = (kit) => {
  const c: Rgb = [170, 92, 56]; kit.next(); lathe(kit, c, [[0, 30], [22, 27], [52, 20], [84, 12], [104, 5]]); for (const [x, z, h, r] of [[20, 10, 46, 13], [-16, 18, 62, 13], [8, -20, 54, 12], [-20, -10, 38, 12]] as const) { kit.next().limb(shade(c, 0.92), [x, 0, z], [x * 0.7, h, z * 0.7], r, r * 0.42); kit.next().ball(shade(c, 1.08), [x * 0.7, h, z * 0.7], r * 0.46); }
  for (const [x, y, z] of [[27, 14, -3], [22, 40, 7], [15, 66, -4], [-4, 32, 25], [-24, 36, 3]] as const) kit.next().ball(INK, [x, y, z], [3, 3.4, 3.4]); for (let k = 0; k < 7; k++) kit.next().ball(CREAM, [32 + (k % 3) * 5, 1.4, -13 + k * 4.4], [2.4, 1.3, 1.3]);
};

// ---------- the forest and its river ----------

const umbrellaPine: Solid = (kit, kind) => {
  const high = [238, 212, 252][kind]!; up(kit, BARK, 0, 0, 0, high, 9, 5); for (let k = 0; k < 6; k++) ring(kit.next(), shade(BARK, 0.76), [0, 16 + k * 28, 0], 9.4 - k * 0.6, 'y', 0.9);
  // All arms end at one height, as a candlestick, each with its tuft.
  for (const [row, [y, r, n]] of ([[high - 44, 46, 9], [high - 22, 33, 7]] as const).entries()) around(n, (c, s, k) => { kit.next().rod(shade(BARK, 0.9), [[0, y, 0], [c * r * 0.6, y - 5, s * r * 0.6], [c * r, y + 13, s * r]], 2.4); const g = shade([52, 104, 62], 0.88 + ((k + row) % 3) * 0.16); kit.next().ball(g, [c * r, y + 17, s * r], [13, 7, 13]); kit.ball(shade(g, 1.2), [c * r, y + 22, s * r], [8, 4, 8]); }, kind + row * 0.4);
  kit.next().ball([60, 118, 68], [0, high + 4, 0], [18, 8, 18]); for (const [x, z] of [[16, 9], [-13, -14]] as const) kit.next().ball([150, 98, 54], [x, high - 30, z], [6, 6.6, 6]);
};
const trumpetTree: Solid = (kit, kind) => {
  const lean = [10, -14, 4][kind]!; kit.next().rod([112, 92, 78], [[0, 0, 0], [lean * 0.5, 54, -3], [lean, 104, 2]], 7.4); kit.next().ball([112, 92, 78], [0, 1, 0], [13, 5, 13]); const tone: Rgb = [246, 198, 40];
  around(5, (c, s, k) => { const [x, y, z] = [lean + c * 31, 146 + (k % 3) * 13, s * 31]; kit.next().rod([112, 92, 78], [[lean, 98, 2], [lean + c * 16, 124, s * 16], [x, y, z]], 3.4); puffs(kit, tone, [[x, y + 4, z, 20], [x + c * 9, y - 6, z + s * 9, 13]]); }, kind * 0.7);
  puffs(kit, tone, [[lean, 176, 0, 25], [lean + 14, 158, 12, 19], [lean - 13, 162, -13, 19]]); for (let k = 0; k < 12; k++) kit.next().ball(shade(tone, 0.94 + (k % 3) * 0.1), [Math.cos(k * 2.4) * (12 + k * 2.6), 1.2, Math.sin(k * 2.4) * (12 + k * 2.6)], [4, 1.4, 4]);
};
const clawFlower: Solid = (kit) => {
  around(7, (c, s, k) => { const far = 24 + (k % 2) * 9; const g = shade(LEAF, 0.84 + (k % 3) * 0.17); kit.next().rod(g, [[0, 0, 0], [c * far * 0.4, 46, s * far * 0.4], [c * far, 88 + (k % 3) * 9, s * far]], 2.2); kit.next().ball(g, [c * far * 0.76, 72 + (k % 3) * 6, s * far * 0.76], [5 + Math.abs(c) * 7, 21, 5 + Math.abs(s) * 7]); }, 0.3);
  // Red claws with a yellow edge, one left, one right.
  for (const [x, z, y0] of [[16, -10, 50], [10, 15, 40], [-14, 4, 58]] as const) { up(kit, [96, 150, 70], x, z, 0, y0, 2); for (let j = 0; j < 5; j++) { const s = j % 2 ? 1 : -1; const y = y0 + j * 8.4; kit.next().limb(RED, [x, y, z], [x + 4, y + 9, z + s * (15 - j * 1.6)], 5.4, 1.4); kit.next().limb(YELLOW, [x + 1, y + 4, z], [x + 5, y + 11, z + s * (13 - j * 1.6)], 2, 0.9); } }
};
const hangingVines: Solid = (kit) => {
  kit.next().rod(BARK, [[-6, 236, -49], [2, 226, -16], [-3, 232, 18], [4, 238, 49]], 6);
  for (let k = 0; k < 9; k++) { const z = -42 + k * 10.6; const low = 8 + ((k * 37) % 90); const x = ((k * 5) % 13) - 6; kit.next().rod(shade([84, 122, 56], 0.86 + (k % 3) * 0.14), [[0, 229, z], [x, 160, z + 3], [-x * 0.6, 100, z - 2], [x * 0.5, low, z]], 1.8); for (let y = low; y < 220; y += 21) for (const s of BOTH) kit.next().ball(shade(LEAF, 0.86 + ((k + y) % 3) * 0.14), [x * 0.6 + s * 4, y, z + s * 4], [5, 3, 5]); if (k % 3 === 1) kit.next().ball(PINK, [x * 0.5 + 3, low + 4, z], 5); }
  puffs(kit, LEAF, [[0, 236, -34, 15], [2, 240, -6, 17], [-2, 237, 24, 16], [2, 240, 42, 11]]);
};
const giantLily: Solid = (kit) => {
  // A leaf as wide as a table, with its edge turned up; a child can stand on it.
  for (const [x, z, r] of [[-7, -8, 33], [27, 29, 15]] as const) { kit.next().limb([92, 158, 82], [x, 0.4, z], [x, 2.4, z], r, r); ring(kit.next(), [150, 84, 78], [x, 4, z], r, 'y', 2.4, 18); around(8, (c, s) => kit.next().rod([140, 192, 112], [[x, 2.8, z], [x + c * r * 0.9, 2.8, z + s * r * 0.9]], 0.8)); }
  around(8, (c, s, k) => kit.next().ball(k % 2 ? CREAM : PINK, [29 + c * 6, 6 + (k % 2) * 3, -27 + s * 6], [5, 5, 5])); kit.next().ball(YELLOW, [29, 10, -27], 4);
};
const backwardTracks: Solid = (kit) => { for (const [k, x] of [-36, -12, 12, 36].entries()) { const z = k % 2 ? 11 : -11; kit.next().ball([92, 62, 44], [x, 0.4, z], [9, 2, 5.4]); kit.next().ball([92, 62, 44], [x + 8, 0.4, z], [5, 1, 4]); for (let j = 0; j < 5; j++) kit.next().ball([92, 62, 44], [x - 11 - (j === 2 ? 1 : 0), 0.4, z - 5 + j * 2.5], [1.9, 1, 1.5]); } };
const whirlwind: Solid = (kit) => {
  const dust: Rgb = [206, 176, 134];
  // Dust that goes round: swirls one over the other, each wider than the one below, thick in their middle, with air between.
  const at = (y: number) => [Math.sin(y * 0.045) * 7, 3 + (y / 160) ** 1.2 * 27] as const;
  for (let band = 0; band < 8; band++) { kit.next(); for (let k = 0; k <= 14; k++) { const [t, y] = [band * 2.4 + k * 0.45, 8 + band * 18 + k * 0.85]; const [x, r] = at(y); const thick = 2 + Math.sin(((k + 0.6) / 15.2) * Math.PI) * (3.4 + band * 0.9); kit.ball(shade(dust, 0.94 + (band % 3) * 0.1), [x + Math.cos(t) * r, y, Math.sin(t) * r], [thick * 1.6, thick * 0.85, thick * 1.6]); } }
  around(7, (c, s, k) => kit.next().ball(shade(dust, 0.9 + (k % 2) * 0.12), [c * 19, 3, s * 19], [10, 5, 10]));
  for (const [k, [t, y]] of ([[0.6, 52], [2.9, 100], [4.6, 138]] as const).entries()) { const [x, r] = at(y); kit.next().ball(k % 2 ? LEAF : [190, 110, 50], [x + Math.cos(t) * (r + 9), y, Math.sin(t) * (r + 9)], [5, 1.8, 3.4]); }
};
const whirlBottle: Solid = (kit) => {
  up(kit, BARK, 0, 0, 0, 26, 21, 18); kit.next().limb(PALE_OAK, [0, 26, 0], [0, 28, 0], 18, 18); ring(kit.next(), OAK, [0, 28, 0], 10, 'y', 1);
  const glass: Rgb = [150, 206, 190]; for (let k = 0; k < 10; k++) { const t = k * 1.1; const r = 5 + (k % 5) * 1.3; kit.next().rod(shade([224, 198, 150], 0.9 + (k % 3) * 0.12), [0, 0.7, 1.4].map((d): V => [Math.cos(t + d) * r, 33 + k * 2.7 + d, Math.sin(t + d) * r]), 2); }
  kit.next(); for (const y of [29, 61]) ring(kit, glass, [0, y, 0], y < 40 ? 12 : 11, 'y', 1.6); around(6, (c, s) => kit.next().rod(glass, [[c * 12, 29, s * 12], [c * 12.6, 46, s * 12.6], [c * 11, 61, s * 11], [c * 5, 68, s * 5], [c * 5, 78, s * 5]], 1)); kit.next().limb([176, 128, 80], [0, 76, 0], [0, 85, 0], 5.4, 6.4); ring(kit.next(), RED, [0, 72, 0], 6, 'y', 1.4); slab(kit, CREAM, [12, 66, 0], [1.4, 9, 9], [0, 0, 0.2]); slab(kit, RED, [12.8, 66, 0], [1, 6, 1.6]); slab(kit, RED, [12.8, 66, 0], [1, 1.6, 6]);
};
const fireflies: Solid = (kit) => {
  around(9, (c, s, k) => kit.next().rod(shade(LEAF, 0.7 + (k % 3) * 0.16), [[c * 8, 0, s * 8], [c * 17, 24 + (k % 3) * 8, s * 17], [c * 26, 38 + (k % 4) * 6, s * 26]], 1.8));
  for (const [x, y, z] of [[20, 62, 12], [-16, 78, 20], [4, 96, -18], [28, 88, -16], [-26, 54, -14], [8, 116, 14], [-10, 108, -2], [24, 108, 24]] as const) { kit.next().ball([250, 246, 130], [x, y, z], 4.4); kit.next().ball(INK, [x + 4, y + 2, z], [3, 1.8, 1.8]); for (const s of BOTH) kit.next().ball([198, 222, 168], [x + 2, y + 5, z + s * 4], [2, 1, 4]); }
};
const dugout: Solid = (kit) => {
  // One trunk, made hollow with fire and an axe.
  const c: Rgb = [142, 96, 60]; for (const s of BOTH) kit.next().rod(c, [[-47, 22, 0], [-34, 16, s * 13], [0, 14, s * 17], [34, 16, s * 13], [47, 24, 0]], 6); kit.next().rod(shade(c, 0.72), [[-40, 10, 0], [0, 6, 0], [40, 10, 0]], 11); for (const s of BOTH) kit.next().ball(c, [s * 45, 18, 0], [6, 9, 5]);
  for (const x of [-18, 16]) slab(kit, PALE_OAK, [x, 19, 0], [8, 3, 30]); kit.next().limb(PALE_OAK, [-22, 23, 8], [26, 24, 5], 1.8, 1.8); kit.next().ball(PALE_OAK, [32, 24, 4], [11, 1.8, 6]); kit.next(); lathe(kit, STRAW, [[16, 8], [28, 10], [31, 6]], 1, -6); kit.next().ball([128, 156, 168], [1, 31, -7], [7, 3, 3]);
};

// ---------- the witch's cave ----------

const redCap: Solid = (kit) => {
  up(kit, BARK, 0, 0, 0, 34, 24, 20); kit.next().limb(PALE_OAK, [0, 34, 0], [0, 36, 0], 20, 20); for (const r of [7, 13]) ring(kit.next(), OAK, [0, 36, 0], r, 'y', 0.9); around(4, (c, s) => kit.next().limb(BARK, [c * 18, 10, s * 18], [c * 31, 0, s * 31], 6, 3), 0.4);
  ring(kit.next(), shade(RED, 0.8), [0, 40, 0], 13, 'y', 3); kit.next(); lathe(kit, RED, [[39, 13], [50, 12], [60, 9]]); kit.ball(RED, [0, 60, 0], 9); kit.next().limb(RED, [1, 62, 0], [15, 66, 4], 7.6, 4.4); kit.next().limb(RED, [15, 66, 4], [24, 56, 7], 4.6, 2.4);
  for (const [x, y, z] of [[24, 74, -14], [-18, 78, 12], [12, 88, 16]] as const) { kit.next().limb(FLAME, [x, y - 5, z], [x, y + 5, z], 1, 1); kit.limb(FLAME, [x, y, z - 5], [x, y, z + 5], 1, 1); }
};
const pillowPile: Solid = (kit) => { for (const [k, [x, y, z, t]] of ([[14, 8, -20, 0.1], [12, 8, 20, -0.14], [-18, 8, -4, 0.3], [2, 21, -9, -0.2], [0, 21, 17, 0.24], [-4, 33, 2, 0.1], [2, 45, 4, -0.3]] as const).entries()) { const c = shade([[126, 84, 158], [196, 108, 142], [92, 140, 150], [218, 178, 92], [150, 110, 186], [206, 120, 90], [232, 222, 200]][k] as Rgb, 1); const [a, b] = [Math.cos(t), Math.sin(t)]; kit.next().ball(c, [x, y, z], [17, 7.6, 21]); for (const i of BOTH) for (const j of BOTH) kit.next().ball(shade(c, 0.8), [x + (i * 13 * a - j * 18 * b), y, z + (i * 13 * b + j * 18 * a)], [3.6, 3, 3.6]); } };
const herbRack: Solid = (kit) => {
  for (const s of BOTH) { kit.next().limb(OAK, [-15, 0, s * 43], [0, 146, s * 43], 3, 2.6); kit.next().limb(OAK, [15, 0, s * 43], [0, 146, s * 43], 3, 2.6); } for (const y of [140, 92]) kit.next().limb(OAK, [0, y, -50], [0, y, 50], 2.6, 2.6);
  for (const [k, z] of [-36, -20, -4, 12, 28, 40].entries()) { kit.next().limb(CREAM, [0, 140, z], [0, 132, z], 1, 1); if (k % 3 === 1) for (let j = 0; j < 5; j++) kit.next().ball(CREAM, [(j % 2) * 4 - 2, 130 - j * 6, z], [5, 4.6, 5]); else for (let j = -2; j <= 2; j++) kit.next().limb(shade(k % 3 ? [134, 92, 150] : LEAF, 0.9 + ((j + 2) % 3) * 0.14), [0, 132, z], [j * 2, 107, z + j * 3], 1.8, 3.8); }
  for (const [k, z] of [-32, -8, 14, 34].entries()) { kit.next().limb(CREAM, [0, 92, z], [0, 84, z], 1, 1); kit.next(); lathe(kit, [CLAY, GREEN, [120, 70, 150] as Rgb, GOLD][k]!, [[60, 6], [68, 9], [76, 6], [84, 4]], 0, z); }
};

// ---------- who lives there ----------

const toucan: Solid = (kit) => {
  up(kit, BARK, 0, 0, 0, 62, 5, 4); kit.next().limb(BARK, [-14, 62, 0], [16, 64, 0], 4, 3); for (const s of BOTH) kit.next().limb([86, 120, 170], [2, 65, s * 5], [2, 71, s * 5], 2, 2);
  kit.next().ball([34, 34, 42], [-2, 82, 0], [13, 16, 12]); kit.next().limb([34, 34, 42], [-10, 76, 0], [-24, 54, 0], 6, 4); kit.next().ball(CREAM, [6, 90, 0], [9, 9, 9]); kit.next().ball([34, 34, 42], [2, 98, 0], [10, 9, 9.4]); for (const s of BOTH) { kit.next().ball([34, 34, 42], [-5, 80, s * 10], [11, 11, 4]); kit.next().ball([80, 158, 210], [6, 99, s * 8], [4, 4, 2.4]); kit.next().ball(INK, [7, 99, s * 10], 2); }
  kit.next().rod([238, 124, 36], [[10, 98, 0], [24, 101, 0], [36, 95, 0]], 5.6); kit.next().ball([238, 124, 36], [22, 98, 0], [13, 6.4, 5]); kit.next().ball(INK, [37, 91, 0], [3.4, 5, 3]);
};
const capybara: Solid = (kit) => {
  const c: Rgb = [158, 110, 68]; legs(kit, shade(c, 0.86), [-20, 14], 10, 20, 6); kit.next().ball(c, [-6, 32, 0], [32, 19, 18]); for (let k = 0; k < 8; k++) kit.next().limb(shade(c, 0.86), [-32 + k * 7, 49 - Math.abs(k - 3), (k % 2) * 6 - 3], [-38 + k * 7, 47 - Math.abs(k - 3), (k % 2) * 8 - 4], 2, 1);
  kit.next().limb(c, [18, 38, 0], [32, 44, 0], 14, 12); kit.next().ball(c, [32, 45, 0], [13, 11, 11]); kit.limb(c, [32, 45, 0], [48, 44, 0], 10.4, 8.4); kit.ball(c, [48, 44, 0], [5, 8.4, 8.4]); kit.next().ball(shade(c, 0.72), [50.6, 44, 0], [3.4, 6, 7]); eyes(kit, 40, 53, 9.4, 2.2); for (const s of BOTH) { kit.next().ball(shade(c, 0.8), [28, 56, s * 7], [3.4, 5, 3]); kit.next().ball(INK, [52, 48, s * 3.4], 1.4); }
  // As in life, somebody sits on it.
  kit.next().ball(YELLOW, [-8, 55, 0], [6, 5, 5]); kit.next().ball(YELLOW, [-2, 61, 0], 3.8); kit.next().spike([236, 130, 40], [1, 61, 0], [6, 60, 0], 1.4); kit.next().ball(INK, [0, 62, 2.8], 0.9); kit.next().ball(INK, [0, 62, -2.8], 0.9);
};
const anteater: Solid = (kit) => {
  const [c, dark]: [Rgb, Rgb] = [[132, 116, 100], [52, 46, 46]]; legs(kit, shade(c, 1.2), [-14, 16], 9, 26, 5.4, CREAM); kit.next().ball(c, [0, 38, 0], [26, 14, 13]); for (const s of BOTH) { kit.next().rod(CREAM, [[-10, 46, s * 11], [8, 40, s * 13], [21, 30, s * 11]], 1.8); kit.next().rod(dark, [[-8, 42, s * 12], [9, 35, s * 13.4], [20, 24, s * 11]], 4); }
  kit.next().limb(c, [22, 40, 0], [36, 36, 0], 9, 6); kit.next().limb(c, [34, 37, 0], [58, 20, 0], 6, 2.6); kit.next().ball(INK, [58.6, 19.6, 0], 2.4); kit.next().rod(PINK, [[59, 18, 0], [66, 10, 0], [72, 8, 0]], 0.9); eyes(kit, 38, 37, 5, 1.5); for (const s of BOTH) kit.next().ball(c, [29, 44, s * 6], [3, 4, 2]);
  // Its tail, a brush as long as itself that hangs behind.
  kit.next(); kit.limb(dark, [-22, 42, 0], [-38, 40, 0], 7, 12); kit.ball(dark, [-38, 40, 0], [12, 12, 8]); kit.limb(dark, [-38, 40, 0], [-51, 22, 0], 11, 5);
  for (let k = 0; k < 7; k++) kit.next().spike(shade(dark, 1.3 + (k % 2) * 0.3), [-34 - k * 2.6, 38 - k * 2.8, ((k % 3) - 1) * 6], [-42 - k * 3.4, 16 - k * 1.6, ((k % 3) - 1) * 8], 4);
};
const pinkDolphin: Solid = (kit) => {
  const c: Rgb = [236, 146, 166]; kit.next().rod(c, [[-30, 2, 0], [-20, 24, 0], [0, 38, 0], [20, 30, 0], [28, 18, 0]], 11); for (const at of [[-20, 24, 0], [0, 38, 0], [20, 30, 0]] as V[]) kit.ball(c, at, 11); kit.next().ball(c, [2, 34, 0], [22, 14, 13]); kit.next().ball(c, [27, 20, 0], [12, 13, 11]); kit.next().limb(shade(c, 1.12), [35, 16, 0], [54, 7, 0], 4.6, 2.8); eyes(kit, 33, 22, 9.4, 1.7); kit.next().rod(shade(c, 0.7), [[38, 14, 4], [52, 6, 2.6]], 0.8);
  kit.next().spike(shade(c, 0.88), [-4, 46, 0], [-15, 59, 0], 9); for (const s of BOTH) { kit.next().limb(shade(c, 0.88), [16, 26, s * 10], [6, 12, s * 24], 6, 2); kit.next().ball(CREAM, [30 - s * 4, 2, s * 17], [12, 3, 5]); kit.next().ball(CREAM, [-32, 2, s * 9], [9, 3, 6]); }
  around(12, (a, b, k) => kit.next().ball(k % 2 ? [214, 234, 240] : [120, 178, 200], [a * 38, 1.2, b * 22], [6, 2, 5]));
};
const caiman: Solid = (kit) => {
  const [c, belly]: [Rgb, Rgb] = [[92, 112, 62], [214, 206, 150]]; legs(kit, shade(c, 0.86), [-18, 14], 17, 10, 4.6); kit.next().ball(c, [-3, 13, 0], [26, 10, 15]); kit.next().ball(belly, [-2, 8, 0], [24, 6, 13]); kit.next().rod(c, [[-24, 12, 0], [-37, 9, 7], [-48, 6, 20]], 6); for (let k = 0; k < 9; k++) for (const s of BOTH) kit.next().spike(shade(c, 0.68), [-26 + k * 6, 20, s * 5], [-29 + k * 6, 27, s * 5], 2.4);
  slab(kit, c, [33, 16, 0], [25, 7, 17]); slab(kit, c, [47, 15, 0], [15, 6, 13]); slab(kit, belly, [38, 9, 0], [32, 4, 14], [0, 0, -0.1]); for (let k = 0; k < 6; k++) for (const s of BOTH) kit.next().spike(CREAM, [26 + k * 5, 13, s * (7.6 - k * 0.3)], [26 + k * 5, 8, s * (7.6 - k * 0.3)], 1.3); for (const s of BOTH) { kit.next().ball(c, [24, 22, s * 5.4], 4); kit.next().ball(YELLOW, [26, 23, s * 6.4], 2.4); kit.next().ball(INK, [27.6, 23, s * 7], 1.1); kit.next().ball(shade(c, 0.7), [52, 19, s * 3], 1.8); }
};
const sloth: Solid = (kit) => {
  for (const s of BOTH) up(kit, BARK, 0, s * 42, 0, 112, 5, 4); kit.next().rod(BARK, [[0, 106, -49], [2, 110, 0], [0, 105, 49]], 5); puffs(kit, LEAF, [[0, 116, 44, 12], [2, 114, -45, 11]]);
  // It hangs from the branch, and smiles.
  const c: Rgb = [164, 138, 106]; for (const z of [-19, -10, 13, 21]) { kit.next().limb(c, [3, 76, z * 0.8], [3, 106, z], 5, 4); for (const d of [-2, 2]) kit.next().limb(CREAM, [6, 109, z + d], [-3, 115, z + d], 1.4, 1); } kit.next().ball(c, [3, 70, 2], [13, 14, 25]); kit.next().ball(shade(c, 1.14), [9, 72, 4], [9, 9, 17]);
  kit.next().ball(c, [6, 74, -28], [12, 12, 12]); kit.next().ball([234, 214, 176], [13, 74, -29], [7, 9, 9]); for (const s of BOTH) { kit.next().ball([84, 62, 48], [18, 75, -29 + s * 5], [3, 3, 4]); kit.next().ball(INK, [20.4, 76, -29 + s * 4], 1.7); } kit.next().ball(INK, [21, 71, -29], [2, 2, 2.6]); kit.next().rod(INK, [[19, 68, -34], [20.6, 66, -29], [19, 68, -24]], 0.9);
};
const zebu: Solid = (kit) => {
  const c: Rgb = [226, 218, 206]; legs(kit, c, [-22, 18], 11, 34, 6.4, INK); kit.next().ball(c, [-3, 49, 0], [33, 18, 17]); kit.next().ball(shade(c, 0.9), [14, 70, 0], [13, 14, 9]); kit.next().ball(shade(c, 0.92), [27, 42, 0], [8, 14, 3.4]);
  kit.next().limb(c, [22, 57, 0], [38, 68, 0], 12, 9); kit.next().limb(c, [36, 72, 0], [54, 58, 0], 9, 6.4); kit.next().ball([96, 84, 80], [55, 57, 0], [4.4, 5.4, 6]); eyes(kit, 43, 71, 8, 1.8); for (const s of BOTH) { kit.next().rod([92, 80, 70], [[34, 78, s * 5], [30, 90, s * 14], [36, 101, s * 15]], 2.6); kit.next().limb(shade(c, 0.86), [34, 72, s * 8], [30, 62, s * 22], 4, 3); }
  kit.next().rod(c, [[-35, 56, 0], [-42, 40, 0], [-40, 22, 0]], 2); kit.next().ball(INK, [-40, 19, 0], [3, 6, 3]); ring(kit.next(), [140, 76, 44], [31, 62, 0], 12, 'x', 1.8); kit.next().ball(GOLD, [36, 49, 0], 4);
};
const festivalOx: Solid = (kit) => {
  // Two dancers are under the cloth: their four shoes show.
  for (const x of [-20, 18]) for (const s of BOTH) { kit.next().limb([92, 70, 54], [x, 18, s * 8], [x + 2, 5, s * 8], 4.4, 3.6); kit.next().ball(DARK_OAK, [x + 4, 3, s * 8], [6, 3, 3.6]); }
  kit.next().limb([38, 36, 44], [-34, 52, 0], [28, 52, 0], 21, 21); kit.next().ball([38, 36, 44], [-34, 52, 0], [8, 21, 21]); kit.next().ball([38, 36, 44], [28, 52, 0], [8, 21, 21]);
  for (const s of BOTH) { for (let k = 0; k < 7; k++) { slab(kit, party(k), [-33 + k * 10, 25, s * 19], [10, 18, 3]); kit.next().ball(k % 2 ? CREAM : GOLD, [-33 + k * 10, 36, s * 20.6], 2.4); } for (let k = 0; k < 3; k++) { const [x, y] = [-24 + k * 22, 56]; kit.next().ball(YELLOW, [x, y, s * 21], 3.6); around(6, (a, b) => kit.next().ball(party(k * 2), [x + a * 7, y + b * 7, s * 20.4], 3.4)); } }
  kit.next().limb([38, 36, 44], [30, 58, 0], [52, 66, 0], 11, 9); kit.next().ball([38, 36, 44], [54, 64, 0], [11, 10, 10]); kit.next().ball(PINK, [62, 60, 0], [5, 6, 7]); kit.next().ball(YELLOW, [56, 73, 0], 3.6); around(5, (a, b) => kit.next().ball(CREAM, [57, 73 + a * 5, b * 5], 2.4));
  for (const s of BOTH) { kit.next().ball(CREAM, [59, 68, s * 7.4], 3.4); kit.next().ball(INK, [61.4, 68, s * 8], 1.7); kit.next().rod(CREAM, [[48, 72, s * 7], [46, 84, s * 18], [52, 97, s * 18]], 3); for (const [k, y] of [88, 78].entries()) kit.next().rod(party(k * 2 + 1), [[48, 84, s * 17], [42, y - 6, s * 24], [44, y - 26, s * 25]], 1.2); }
  kit.next().rod([38, 36, 44], [[-40, 62, 0], [-50, 46, 0], [-48, 28, 0]], 2); kit.next().ball(RED, [-48, 25, 0], 5);
};

/** A small person who stands on `foot`, the arms where `hands` are. */
const body = (kit: Shaper, skin: Rgb, y: number, hands: readonly [V, V]) => { kit.next().limb(skin, [0, y, 0], [0, y + 24, 0], 7.4, 10); kit.ball(skin, [0, y + 24, 0], [9, 5, 11]); hands.forEach((at, i) => { const s = i ? -1 : 1; const elbow: V = [at[0] * 0.4, (y + 24 + at[1]) / 2 - 3, (at[2] + s * 14) / 2 + s * 3]; kit.next().limb(skin, [0, y + 24, s * 11], elbow, 3.8, 3.2); kit.next().limb(skin, elbow, at, 3.2, 2.8); kit.next().ball(skin, at, 3.8); }); kit.next().limb(skin, [0, y + 27, 0], [1, y + 32, 0], 3.8, 3.8); kit.next().ball(skin, [2, y + 42, 0], [11.4, 12.4, 11]); for (const s of BOTH) { kit.next().ball(skin, [1, y + 42, s * 11], [2.6, 4, 2.4]); kit.next().ball(CREAM, [11, y + 43.4, s * 4.4], [2.2, 3, 2.8]); kit.next().ball(INK, [12.8, y + 43.4, s * 4.2], 1.5); } kit.next().ball(shade(skin, 0.9), [13, y + 39.4, 0], [2.4, 2, 2.4]); };
const smile = (kit: Shaper, y: number) => kit.next().rod(CREAM, [[10.6, y + 1.4, -4.6], [12.4, y, 0], [10.6, y + 1.4, 4.6]], 1.2);
const saci: Solid = (kit) => {
  // One leg, a red cap, a pipe, and his own wind to stand on.
  const skin: Rgb = [92, 60, 44]; for (let k = 0; k < 8; k++) kit.next().rod(shade([214, 186, 146], 0.88 + (k % 3) * 0.12), [0, 0.6, 1.2, 1.8].map((d): V => [Math.cos(k * 1.3 + d) * (12 + k * 1.7), 3 + k * 2.4 + d, Math.sin(k * 1.3 + d) * (12 + k * 1.7)]), 2.4);
  kit.next().limb(skin, [0, 46, 0], [2, 27, 0], 6, 4.4); kit.next().limb(skin, [2, 27, 0], [0, 10, 0], 4.4, 3.6); kit.next().ball(skin, [4, 8, 0], [8, 3.4, 4.4]); kit.next().limb(RED, [0, 38, 0], [0, 52, 0], 9.4, 8.4); body(kit, skin, 48, [[20, 78, 13], [2, 60, -20]]);
  kit.next(); lathe(kit, RED, [[96, 11.8], [104, 11]]); kit.ball(RED, [1, 104, 0], [11, 7, 11]); kit.next().limb(RED, [-2, 106, 0], [-13, 116, -4], 8, 4.4); kit.next().limb(RED, [-13, 116, -4], [-22, 107, -7], 4.4, 2.2);
  smile(kit, 83.6); kit.next().limb(DARK_OAK, [13, 84, 3], [21, 81, 5], 1.2, 1.2); kit.next().limb(DARK_OAK, [21, 79, 5], [21, 87, 5], 3, 3.8); kit.next().ball([226, 226, 228], [23, 94, 6], 3); kit.next().ball([226, 226, 228], [21, 101, 9], 3.8);
};
const forestBoy: Solid = (kit) => {
  // Hair of fire, green teeth, and feet that point behind him.
  const skin: Rgb = [156, 100, 64]; for (const s of BOTH) { kit.next().limb(skin, [0, 34, s * 6], [2, 18, s * 7], 5.4, 4.2); kit.next().limb(skin, [2, 18, s * 7], [3, 5, s * 7], 4.2, 3.4); kit.next().ball(skin, [-4, 3, s * 7], [9.4, 3.2, 4.4]); for (const d of [-2, 0, 2]) kit.next().ball(shade(skin, 1.14), [-13, 2.6, s * 7 + d], 1.6); }
  around(10, (c, s, k) => kit.next().limb(shade(LEAF, 0.84 + (k % 3) * 0.18), [c * 8, 38, s * 8], [c * 13, 21 + (k % 2) * 4, s * 13], 3.6, 1.6)); body(kit, skin, 36, [[18, 62, 14], [12, 44, -17]]); for (const s of BOTH) kit.next().limb(RED, [12, 71, s * 7.4], [12.2, 74.4, s * 7], 1, 1);
  for (let k = 0; k < 11; k++) { const t = 1.1 + (k / 10) * 4.1; const [c, s] = [Math.cos(t), Math.sin(t)]; kit.next().spike(k % 2 ? DEEP : HOT, [c * 6, 84, s * 8], [c * 15 - 5, 104 - Math.abs(k - 5) * 2.4, s * 18], 6.4); } for (const z of [-6, 0, 6]) { kit.next().spike(DEEP, [2, 86, z], [6, 106 - Math.abs(z), z * 1.5], 6); kit.next().spike(FLAME, [6, 87, z], [10, 98 - Math.abs(z), z * 1.3], 3.4); }
  kit.next().rod([120, 190, 90], [[10.8, 71.6, -4.4], [12.6, 70.4, 0], [10.8, 71.6, 4.4]], 1.4); kit.next().limb(OAK, [12, 2, -19], [12, 92, -19], 2.2, 2); kit.next().spike(IRON, [12, 90, -19], [12, 104, -19], 3); for (const k of [0, 1, 2]) kit.next().limb(party(k), [11, 88, -19], [4, 80 - k * 3, -19 + (k - 1) * 6], 1.6, 0.8);
};

export const TALE_BUILDS = madeOf({
  bunting, festivalFire, paperBalloon, popcornCart, cornPot, cakeTable, greasedPole, fishingGame, scarecrow, festivalDrum, hornSpeakers, hayBales, festivalOx,
  streetPhone, icePopCart, dominoTable, streetShrine, clayFilter, woodStove, mortarPestle, milkCans, bicycle, sugarCane, cornStalks, coffeeBush, termiteMound,
  umbrellaPine, trumpetTree, clawFlower, hangingVines, giantLily, backwardTracks, whirlwind, whirlBottle, fireflies, dugout, redCap, pillowPile, herbRack,
  toucan, capybara, anteater, pinkDolphin, caiman, sloth, zebu, saci, forestBoy,
} satisfies Partial<Record<Thing, Solid>>, [
  ['wood', [OAK, DARK_OAK, PALE_OAK, BARK]],
  ['metal', [IRON, DARK_IRON, TIN, GOLD]],
  ['leaf', [LEAF]],
], {
  festivalFire: [['glow', [DEEP, HOT, FLAME]]],
  paperBalloon: [['glow', [DEEP, HOT, FLAME]], ['stone', [[140, 134, 124]]]],
  popcornCart: [['slime', [[150, 200, 220]]], ['paint', [RED, YELLOW]]],
  cornPot: [['glow', [DEEP, HOT, FLAME]], ['stone', [[146, 138, 130]]], ['hide', [YELLOW]], ['cloth', [[236, 240, 244]]]],
  cakeTable: [['stone', [CLAY]], ['slime', [RED]]],
  greasedPole: [['metal', [GOLD]], ['hide', [[206, 112, 92], [176, 62, 48]]], ['stone', [EARTH]]],
  fishingGame: [['stone', [[222, 204, 138]]]],
  scarecrow: [['wood', [STRAW]]],
  festivalDrum: [['hide', [CREAM]], ['metal', [TIN]]],
  hayBales: [['wood', [STRAW]]],
  streetPhone: [['hide', [[244, 138, 40]]]],
  dominoTable: [['fur', [GREEN]]],
  streetShrine: [['stone', [CLAY]], ['glow', [HOT]]],
  clayFilter: [['stone', [TERRA]], ['slime', [[170, 210, 226]]]],
  woodStove: [['glow', [HOT, FLAME]], ['metal', [[112, 62, 40]]]],
  mortarPestle: [['hide', [[232, 200, 110], [232, 214, 160]]]],
  bicycle: [['paint', [BLUE]], ['wood', [STRAW]]],
  cornStalks: [['hide', [YELLOW]], ['fur', [[216, 180, 104]]]],
  coffeeBush: [['leaf', [[44, 108, 54]]], ['slime', [RED]]],
  termiteMound: [['stone', [[170, 92, 56]]]],
  umbrellaPine: [['leaf', [[52, 104, 62], [60, 118, 68]]], ['wood', [[150, 98, 54]]]],
  trumpetTree: [['wood', [[112, 92, 78]]], ['leaf', [[246, 198, 40]]]],
  clawFlower: [['hide', [RED, YELLOW]]],
  hangingVines: [['leaf', [[84, 122, 56]]]],
  giantLily: [['leaf', [[92, 158, 82], [140, 192, 112], [150, 84, 78]]]],
  backwardTracks: [['stone', [[92, 62, 44]]]],
  whirlwind: [['fur', [[206, 176, 134]]], ['leaf', [LEAF, [190, 110, 50]]]],
  whirlBottle: [['slime', [[150, 206, 190]]]],
  fireflies: [['glow', [[250, 246, 130]]], ['slime', [[198, 222, 168]]]],
  dugout: [['wood', [[142, 96, 60], STRAW]], ['slime', [[128, 156, 168]]]],
  redCap: [['glow', [FLAME]]],
  herbRack: [['stone', [CLAY, GREEN, [120, 70, 150], GOLD]]],
  toucan: [['feather', [[34, 34, 42], CREAM, [80, 158, 210]]], ['stone', [[238, 124, 36]]], ['hide', [[86, 120, 170]]], ['eye', [INK]]],
  capybara: [['fur', [[158, 110, 68]]], ['feather', [YELLOW]], ['eye', [INK]]],
  anteater: [['fur', [[132, 116, 100], [52, 46, 46], CREAM]], ['hide', [PINK]], ['eye', [INK]]],
  pinkDolphin: [['slime', [[236, 146, 166], CREAM, [214, 234, 240], [120, 178, 200]]], ['eye', [INK]]],
  caiman: [['scale', [[92, 112, 62]]], ['hide', [[214, 206, 150]]], ['stone', [CREAM]], ['eye', [INK, YELLOW]]],
  sloth: [['fur', [[164, 138, 106], [234, 214, 176], [84, 62, 48]]], ['stone', [CREAM]], ['eye', [INK]]],
  zebu: [['fur', [[226, 218, 206]]], ['stone', [[92, 80, 70]]], ['hide', [[96, 84, 80]]], ['leather', [[140, 76, 44]]], ['eye', [INK]]],
  festivalOx: [['stone', [CREAM]], ['metal', [GOLD]], ['leather', [DARK_OAK]], ['eye', [INK]]],
  saci: [['skin', [[92, 60, 44]]], ['wood', [DARK_OAK]], ['cloth', [[214, 186, 146], [226, 226, 228]]], ['eye', [INK]]],
  forestBoy: [['skin', [[156, 100, 64]]], ['glow', [DEEP, HOT, FLAME]], ['eye', [INK]]],
  icePopCart: [['paint', [[92, 196, 196], CREAM]]],
  milkCans: [['paint', [BLUE]]],
});

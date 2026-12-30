/** What stands in a foggy street, a haunted house, a cult's cellar, a theater, a fair at night and a mad laboratory: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
import type { Thing } from '../../core/scenery.js';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import type { Shaper, Solid, V } from '../solid.js';
import { around, lathe, ring, slab, up } from './shapes.js';
import { madeOf } from './cityThings.js';
import { puffs, wheel } from './taleThings.js';

const BOTH = [1, -1] as const;
const OAK: Rgb = [138, 94, 56];
const DARK_OAK: Rgb = [92, 60, 38];
const IRON: Rgb = [92, 98, 110];
const DARK_IRON: Rgb = [56, 60, 70];
const TIN: Rgb = [168, 176, 188];
const GOLD: Rgb = [226, 180, 66];
const CREAM: Rgb = [240, 230, 206];
const WHITE: Rgb = [236, 238, 240];
const INK: Rgb = [34, 32, 38];
const RED: Rgb = [178, 38, 44];
const BLUE: Rgb = [52, 96, 168];
const GREEN: Rgb = [70, 132, 92];
const PURPLE: Rgb = [92, 62, 122];
const PINK: Rgb = [226, 134, 146];
const COPPER: Rgb = [196, 112, 62];
const STONE: Rgb = [140, 138, 134];
const FOG: Rgb = [206, 212, 218];
const BONE: Rgb = [232, 224, 200];
const FAIR: readonly Rgb[] = [[204, 52, 48], [238, 188, 62], [58, 118, 184], [84, 156, 92], [214, 108, 154]];
const fair = (k: number) => FAIR[k % FAIR.length]!;

/** A wax candle with its flame, its foot at `at`. */
const candle = (kit: Shaper, [x, y, z]: V, high: number, r = 2.6) => { kit.next().limb(CREAM, [x, y, z], [x, y + high, z], r, r * 0.9); kit.next().spike([250, 176, 62], [x, y + high, z], [x, y + high + r * 3.4, z], r * 0.8); };
/** A frame of four bars round a picture that looks along x. */
const frame = (kit: Shaper, c: Rgb, x: number, [low, high]: readonly [number, number], half: number, thick: number) => { for (const y of [low, high]) slab(kit, c, [x, y, 0], [thick, thick, half * 2 + thick]); for (const s of BOTH) slab(kit, c, [x, (low + high) / 2, s * half], [thick, high - low, thick]); };
/** A cloth that hangs from `top` to `low`, in folds along z. */
const folds = (kit: Shaper, c: Rgb, x: number, [low, top]: readonly [number, number], half: number, n: number) => { for (let k = 0; k < n; k++) { const z = -half + ((k + 0.5) / n) * half * 2; kit.next().limb(shade(c, k % 2 ? 0.82 : 1.06), [x + (k % 2 ? -2 : 2), low, z], [x, top, z], (half / n) * 1.35, (half / n) * 1.1); } };
const bird = (kit: Shaper, c: Rgb, breast: Rgb, y: number) => {
  // An owl: a barrel with two moons for a face.
  kit.next().ball(c, [0, y + 18, 0], [12, 19, 13]); kit.next().ball(breast, [4, y + 14, 0], [10, 13, 9]); kit.next().ball(c, [1, y + 38, 0], [12, 11, 13]);
  for (const s of BOTH) { kit.next().ball(c, [-3, y + 18, s * 11], [9, 16, 4]); kit.next().ball(CREAM, [9, y + 39, s * 5], [4, 6, 5.6]); kit.next().ball(GOLD, [12, y + 39, s * 5], 3.4); kit.next().ball(INK, [14.6, y + 39, s * 5], 1.7); kit.next().spike(c, [2, y + 45, s * 8], [1, y + 56, s * 11], 4); kit.next().limb(GOLD, [5, y - 1, s * 5], [9, y - 1, s * 5], 2, 1.6); }
  kit.next().spike([210, 150, 60], [11, y + 36, 0], [16, y + 31, 0], 2.4);
};

// ---------- the foggy street ----------

const fogBank: Solid = (kit) => puffs(kit, FOG, [[-28, 15, -34, 25], [14, 14, -42, 22], [34, 14, -8, 23], [-6, 24, 0, 32], [-39, 15, 14, 22], [22, 17, 28, 26], [-14, 14, 42, 22], [42, 8, 45, 13], [3, 46, -11, 17], [17, 42, 17, 14]]);
const postBox: Solid = (kit) => {
  kit.next(); lathe(kit, INK, [[0, 21], [9, 20]]); kit.next(); lathe(kit, RED, [[9, 17], [88, 17]]); kit.next(); lathe(kit, RED, [[88, 22], [95, 21], [101, 13], [104, 3]]); kit.next(); lathe(kit, shade(RED, 0.78), [[84, 18.4], [88, 18.4]]);
  slab(kit, INK, [16.4, 78, 0], [3, 4, 18]); slab(kit, CREAM, [16.6, 60, 0], [2, 14, 13]); for (const y of [64, 60, 56]) slab(kit, INK, [17.8, y, 0], [0.8, 1.2, 9]); kit.next().limb(GOLD, [16, 40, 6], [18.4, 40, 6], 2.4, 2.4);
};
const chestnutOven: Solid = (kit) => {
  for (const s of BOTH) wheel(kit, 0, 14, s * 27, 13, DARK_IRON); for (const x of [-18, 18]) up(kit, DARK_IRON, x, 0, 0, 26, 2.4);
  kit.next(); lathe(kit, DARK_IRON, [[24, 18], [28, 23], [62, 23], [66, 27]]); slab(kit, INK, [21, 42, 0], [6, 15, 18]); kit.next().ball([246, 142, 42], [23, 38, 0], [3, 5, 7]); kit.next().ball([255, 214, 96], [25, 37, 0], [2, 3, 4]);
  for (let k = 0; k < 16; k++) { const [t, r] = [k * 2.4, Math.sqrt(k / 16) * 21]; kit.next().ball(shade([122, 66, 38], 0.8 + (k % 3) * 0.2), [Math.cos(t) * r, 68, Math.sin(t) * r], [4.6, 3.8, 4.6]); }
  kit.next().rod(IRON, [[-22, 62, 16], [-42, 60, 16], [-42, 60, -16], [-22, 62, -16]], 2); up(kit, DARK_IRON, -16, 0, 64, 112, 4, 4); kit.next().limb(DARK_IRON, [-16, 114, 0], [-16, 119, 0], 8, 1); puffs(kit, FOG, [[-14, 126, 3, 6], [-10, 136, 6, 8]]);
};
const pram: Solid = (kit) => {
  for (const x of [-18, 18]) for (const s of BOTH) wheel(kit, x, 13, s * 16, 12, TIN); for (const s of BOTH) kit.next().rod(DARK_IRON, [[-26, 34, s * 13], [-18, 13, s * 13], [18, 13, s * 13], [26, 34, s * 13]], 1.4);
  kit.next().ball(INK, [0, 44, 0], [33, 17, 17]); slab(kit, CREAM, [0, 52, 0], [54, 4, 28]); slab(kit, PINK, [12, 55, 0], [30, 4, 26]);
  // Its hood is up, and something looks out.
  for (let k = 0; k < 4; k++) kit.next().limb(shade(INK, 1.2 + (k % 2) * 0.5), [-24 + k * 6, 54, 0], [-28 + k * 9, 76 - k, 0], 16, 14 - k); for (const s of BOTH) kit.next().ball(GOLD, [4.6, 64, s * 5], 1.6);
  kit.next().rod(TIN, [[-28, 48, 13], [-44, 70, 13], [-44, 70, -13], [-28, 48, -13]], 1.8);
};
const pennyBicycle: Solid = (kit) => {
  ring(kit.next(), DARK_IRON, [12, 41, 0], 39, 'z', 2.2, 20); for (let k = 0; k < 6; k++) { const [a, b] = [Math.cos(k * 0.5236) * 39, Math.sin(k * 0.5236) * 39]; kit.limb(TIN, [12 - a, 41 - b, 0], [12 + a, 41 + b, 0], 0.7, 0.7); }
  ring(kit.next(), DARK_IRON, [-37, 11, 0], 9, 'z', 2); kit.next().limb(TIN, [-37, 11, -3], [-37, 11, 3], 2.4, 2.4);
  kit.next().rod(RED, [[13, 88, 0], [-6, 84, 0], [-24, 62, 0], [-34, 30, 0], [-37, 11, 0]], 2.4); for (const s of BOTH) { kit.next().limb(RED, [12, 41, s * 4], [13, 88, s * 2], 1.6, 1.6); kit.next().limb(DARK_IRON, [12, 41, s * 3], [12 + s * 6, 41 - s * 8, s * 9], 1.4, 1.4); slab(kit, INK, [12 + s * 6, 41 - s * 8, s * 11], [8, 2, 5]); kit.next().rod(TIN, [[13, 91, 0], [18, 92, s * 12], [14, 88, s * 18]], 1.6); kit.next().ball(INK, [13, 87, s * 19], [2.4, 2.4, 3.4]); }
  kit.next().ball(DARK_OAK, [-4, 90, 0], [10, 3.4, 6]);
};
const policeLamp: Solid = (kit) => {
  kit.next(); lathe(kit, DARK_IRON, [[0, 13], [6, 12], [9, 7], [20, 5], [24, 3.4], [128, 3]]); ring(kit.next(), DARK_IRON, [0, 122, 0], 6, 'y', 2);
  slab(kit, DARK_IRON, [0, 130, 0], [18, 4, 18]); slab(kit, [86, 152, 236], [0, 146, 0], [21, 28, 21]); for (const x of [-11, 11]) for (const s of BOTH) up(kit, DARK_IRON, x, s * 11, 130, 162, 1.8); slab(kit, WHITE, [11, 146, 0], [1.6, 8, 17]);
  slab(kit, DARK_IRON, [0, 163, 0], [27, 4, 27]); kit.next().spike(DARK_IRON, [0, 164, 0], [0, 180, 0], 12); kit.next().ball(GOLD, [0, 181, 0], 2.6);
};
const barrelOrgan: Solid = (kit) => {
  for (const s of BOTH) wheel(kit, -4, 15, s * 24, 14, RED); up(kit, OAK, 18, 0, 0, 30, 2.6); slab(kit, OAK, [0, 32, 0], [44, 5, 44]);
  slab(kit, GREEN, [0, 60, 0], [36, 52, 40]); slab(kit, GOLD, [0, 88, 0], [42, 5, 46]); slab(kit, GOLD, [0, 36, 0], [40, 4, 44]);
  for (let k = 0; k < 7; k++) kit.next().limb(k % 2 ? GOLD : shade(GOLD, 0.84), [19, 56, -15 + k * 5], [19, 72 + Math.abs(3 - k) * 3, -15 + k * 5], 2.2, 2.2); slab(kit, CREAM, [18.6, 46, 0], [2, 9, 30]); for (const z of [-9, 0, 9]) kit.next().ball(RED, [20, 46, z], 2.8);
  kit.next().rod(DARK_IRON, [[0, 58, 20], [0, 58, 29], [9, 67, 29], [9, 67, 36]], 1.8); kit.next().ball(OAK, [9, 67, 37], 3); kit.next(); lathe(kit, TIN, [[90, 7], [94, 8], [101, 8]], 6, -10); for (const s of BOTH) kit.next().limb(OAK, [-16, 40, s * 17], [-42, 48, s * 17], 2, 2);
};

// ---------- the haunted house ----------

const velvetCurtain: Solid = (kit) => {
  kit.next().limb(GOLD, [0, 214, -48], [0, 214, 48], 2.6, 2.6); for (const s of BOTH) kit.next().ball(GOLD, [0, 214, s * 47], 4.4);
  folds(kit, RED, 0, [7, 212], 47, 12); slab(kit, GOLD, [1, 5, 0], [9, 5, 95]); slab(kit, shade(RED, 0.74), [2, 204, 0], [10, 14, 95]); for (let k = 0; k < 9; k++) kit.next().spike(GOLD, [6, 198, -43 + k * 10.8], [6, 188, -43 + k * 10.8], 3.4);
};
const grandClock: Solid = (kit) => {
  slab(kit, DARK_OAK, [0, 12, 0], [30, 24, 40]); slab(kit, OAK, [0, 76, 0], [23, 108, 28]); slab(kit, INK, [12, 78, 0], [2, 78, 17]); slab(kit, OAK, [0, 152, 0], [29, 46, 40]); slab(kit, DARK_OAK, [0, 177, 0], [34, 6, 46]);
  for (const s of BOTH) { slab(kit, DARK_OAK, [0, 186, s * 11], [26, 14, 16], [s * 0.5, 0, 0]); kit.next().ball(GOLD, [6, 183, s * 21], 3); } kit.next().ball(GOLD, [0, 199, 0], 4);
  kit.next().limb(GOLD, [14, 153, 0], [16, 153, 0], 17, 17); kit.next().limb(CREAM, [16, 153, 0], [17.4, 153, 0], 14.4, 14.4); for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; kit.next().ball(INK, [17.6, 153 + Math.cos(t) * 11.4, Math.sin(t) * 11.4], 1.1); }
  // Thirteen minutes to thirteen.
  kit.next().limb(INK, [18.4, 153, 0], [18.4, 160, 1.6], 1.2, 0.8); kit.next().limb(INK, [18.4, 153, 0], [18.4, 154, -10.4], 1, 0.7);
  kit.next().limb(GOLD, [14, 116, 0], [14.4, 62, 5], 1, 1); kit.next().limb(GOLD, [14, 58, 5.4], [16.4, 58, 5.4], 7, 7);
};
const oldPortrait: Solid = (kit) => {
  slab(kit, [66, 54, 48], [-32, 88, 0], [3, 132, 72]); frame(kit, GOLD, -30, [20, 156], 38, 9); for (const s of BOTH) for (const y of [20, 156]) kit.next().ball(shade(GOLD, 1.1), [-26, y, s * 38], 7);
  // A lady in black. Her eyes go along with whoever passes.
  for (let k = 0; k < 5; k++) slab(kit, INK, [-29.5, 40 + k * 13, 0], [4, 13.4, 58 - k * 9]); kit.next().ball(INK, [-29, 86, 0], [4, 15, 20]); kit.next().ball(WHITE, [-27, 101, 0], [3, 4, 9]); kit.next().ball([70, 62, 64], [-29, 122, 0], [3, 19, 17]); kit.next().ball([226, 206, 184], [-27, 119, 0], [3.4, 14, 10.6]);
  for (const s of BOTH) { kit.next().ball(WHITE, [-23.6, 122, s * 4.4], [1.6, 2.6, 3]); kit.next().ball(INK, [-22.2, 122, s * 4.4 + 1.2], 1.5); } kit.next().limb(RED, [-23.6, 111, -3], [-23.6, 111, 3], 1, 1); slab(kit, GOLD, [-25, 8, 0], [3, 8, 26]);
};
const tallMirror: Solid = (kit) => {
  for (const s of BOTH) { up(kit, DARK_OAK, 0, s * 30, 4, 120, 3); kit.next().limb(DARK_OAK, [-17, 2, s * 30], [17, 2, s * 30], 3, 3); kit.next().ball(GOLD, [0, 123, s * 30], 4.4); kit.next().ball(GOLD, [0, 84, s * 28], 3.4); } kit.next().limb(DARK_OAK, [0, 14, -30], [0, 14, 30], 2.2, 2.2);
  kit.next().ball(GOLD, [0, 88, 0], [3.4, 68, 27]); kit.next().ball([176, 206, 216], [1.8, 88, 0], [3.4, 62, 22]); for (const [y, z] of [[112, -6], [104, -1], [66, 6]] as const) kit.next().limb(WHITE, [5, y - 9, z - 5], [5, y + 9, z + 5], 1.3, 1.3); kit.next().ball(GOLD, [0, 158, 0], [4, 7, 8]);
};
const sheetChair: Solid = (kit) => {
  kit.next().ball(WHITE, [-12, 62, 0], [17, 36, 29]); kit.next().ball(WHITE, [4, 34, 0], [30, 17, 31]); for (const s of BOTH) kit.next().ball(shade(WHITE, 0.94), [4, 44, s * 27], [26, 13, 10]);
  around(14, (c, s, k) => kit.next().limb(shade(WHITE, k % 2 ? 0.8 : 1), [c * 37, 1, s * 39], [c * 25, 34, s * 29], 6.4, 7)); kit.next().rod(shade(WHITE, 0.76), [[4, 74, -13], [10, 58, -7], [18, 48, -8]], 1.3); kit.next().rod(shade(WHITE, 0.76), [[3, 78, 12], [10, 60, 10], [20, 49, 13]], 1.3);
};
const dollHouse: Solid = (kit) => {
  slab(kit, DARK_OAK, [0, 30, 0], [52, 5, 78]); for (const x of [-20, 20]) for (const s of BOTH) up(kit, DARK_OAK, x, s * 34, 0, 28, 3);
  slab(kit, [186, 204, 214], [-2, 60, 0], [36, 55, 64]); slab(kit, WHITE, [-2, 59, 0], [38, 3, 67]); for (const s of BOTH) slab(kit, BLUE, [-2, 98, s * 18], [44, 5, 45], [s * 0.68, 0, 0]); slab(kit, BLUE, [15, 88, 0], [3, 7, 58]); slab(kit, COPPER, [-8, 112, 20], [8, 20, 8]);
  for (const [y, z] of [[72, -20], [72, 0], [72, 20], [46, -20], [46, 20]] as const) { slab(kit, WHITE, [16, y, z], [2, 17, 13]); slab(kit, [250, 208, 104], [17.4, y, z], [1.4, 13, 9]); slab(kit, WHITE, [18, y, z], [1, 13, 1.4]); } slab(kit, RED, [17, 44, 0], [2, 22, 11]); kit.next().ball(GOLD, [18.6, 44, 3], 1.3);
  // At one window somebody small stands.
  kit.next().ball(INK, [18.6, 70, 20], [1, 5, 2.6]); kit.next().ball(INK, [18.6, 76, 20], 2.2);
};
const rockingHorse: Solid = (kit) => {
  for (const s of BOTH) { kit.next().rod(RED, [[-44, 16, s * 15], [-24, 5, s * 15], [0, 2, s * 15], [24, 5, s * 15], [44, 16, s * 15]], 2.8); for (const [x, foot] of [[-15, -24], [15, 25]] as const) kit.next().limb(WHITE, [x, 40, s * 9], [foot, 7, s * 15], 5, 3); } for (const x of [-24, 24]) kit.next().limb(RED, [x, 6, -15], [x, 6, 15], 2.2, 2.2);
  kit.next().ball(WHITE, [0, 47, 0], [25, 13, 12]); kit.next().limb(WHITE, [17, 52, 0], [30, 76, 0], 10, 6.6); kit.next().limb(WHITE, [30, 78, 0], [45, 69, 0], 7.4, 4.6); for (const s of BOTH) { kit.next().spike(WHITE, [27, 82, s * 4], [26, 92, s * 5], 2.8); kit.next().ball(INK, [35, 79, s * 6], 1.7); kit.next().rod(GOLD, [[42, 70, s * 5], [28, 66, s * 8], [8, 62, s * 5]], 1); }
  for (const [x, y] of [[23, 84], [18, 76], [13, 67]] as const) kit.next().ball([150, 104, 62], [x, y, 0], [5, 6.6, 4]); kit.next().limb([150, 104, 62], [-23, 52, 0], [-36, 32, 0], 4, 6); for (const [x, y, z] of [[-8, 52, 10], [6, 44, 11], [-14, 44, 11], [-8, 52, -10], [8, 45, -11]] as const) kit.next().ball(STONE, [x, y, z], 3);
  kit.next().ball(RED, [-1, 58, 0], [12, 5, 10]); slab(kit, GOLD, [-1, 48, 0], [5, 23, 25]);
};
const gramophone: Solid = (kit) => {
  up(kit, DARK_OAK, 0, 0, 0, 44, 4, 4); around(3, (c, s) => kit.next().limb(DARK_OAK, [0, 12, 0], [c * 22, 1, s * 22], 3, 2.4)); kit.next().limb(OAK, [0, 44, 0], [0, 48, 0], 28, 28);
  slab(kit, OAK, [-2, 57, 0], [34, 17, 34]); slab(kit, DARK_OAK, [-2, 49.6, 0], [38, 3, 38]); kit.next().limb(INK, [-2, 66, 0], [-2, 68, 0], 14, 14); kit.next().limb(RED, [-2, 68, 0], [-2, 68.6, 0], 4.6, 4.6); kit.next().rod(DARK_IRON, [[-2, 56, 17], [-2, 56, 24], [5, 51, 24], [5, 51, 29]], 1.5);
  // The horn listens as much as it plays.
  kit.next().rod(GOLD, [[-4, 70, 4], [-16, 72, 0], [-18, 88, 0], [-8, 98, 0]], 2.6); kit.next().limb(GOLD, [-9, 98, 0], [12, 106, 0], 3.6, 10); kit.next().limb(shade(GOLD, 0.9), [12, 106, 0], [26, 111, 0], 10, 24); kit.next().limb(shade(GOLD, 0.5), [26, 111, 0], [27, 111.4, 0], 20, 20); kit.next().ball(INK, [27, 111, 0], [2, 7, 7]);
};
const teaTable: Solid = (kit) => {
  up(kit, DARK_OAK, 0, 0, 0, 34, 5, 4); kit.next().limb(DARK_OAK, [0, 0, 0], [0, 4, 0], 17, 12); kit.next().limb(CREAM, [0, 37, 0], [0, 41, 0], 36, 36); around(12, (c, s, k) => kit.next().spike(shade(CREAM, k % 2 ? 0.86 : 0.96), [c * 33, 39, s * 33], [c * 36, 22, s * 36], 8));
  kit.next().ball(BLUE, [-7, 50, 0], [10, 9, 10]); kit.next().ball(WHITE, [-7, 59, 0], [5, 2.6, 5]); kit.next().ball(GOLD, [-7, 63, 0], 2); kit.next().rod(BLUE, [[2, 47, 0], [9, 51, 0], [13, 57, 0]], 2); kit.next().rod(BLUE, [[-15, 55, 0], [-23, 54, 0], [-22, 45, 0], [-16, 45, 0]], 1.6);
  for (const [x, z] of [[19, 14], [17, -17], [-17, 22]] as const) { kit.next().limb(WHITE, [x, 41, z], [x, 42.6, z], 7, 8); kit.next().limb(WHITE, [x, 42, z], [x, 50, z], 3.4, 5.4); kit.next().limb([120, 70, 40], [x, 49.6, z], [x, 50.4, z], 4.2, 4.2); }
  kit.next().limb(WHITE, [-8, 41, -23], [-8, 43, -23], 11, 12); for (const [x, z] of [[-13, -24], [-4, -27], [-7, -18]] as const) { kit.next().ball(PINK, [x, 46, z], [4.4, 3.6, 4.4]); kit.next().ball(RED, [x, 50, z], 1.6); }
};
const coatStand: Solid = (kit) => {
  up(kit, DARK_OAK, 0, 0, 4, 162, 3.4, 2.6); around(4, (c, s) => { kit.next().limb(DARK_OAK, [0, 12, 0], [c * 20, 1.6, s * 20], 3, 2.4); kit.next().rod(DARK_OAK, [[0, 148, 0], [c * 10, 144, s * 10], [c * 15, 154, s * 15]], 1.8); }, 0.78); kit.next().ball(DARK_OAK, [0, 165, 0], 4.4);
  // A long coat, a scarf, a tall hat: at night, nearly somebody.
  kit.next().limb([82, 112, 84], [5, 58, 0], [3, 124, 0], 17, 9); kit.next().ball([82, 112, 84], [3, 128, 0], [8, 9, 17]); for (const s of BOTH) kit.next().limb(shade([82, 112, 84], 0.86), [5, 128, s * 16], [8, 82, s * 20], 5.4, 5); kit.next().limb(INK, [20, 64, 0], [11, 124, 0], 0.9, 0.9); for (const y of [80, 96, 112]) kit.next().ball(GOLD, [18.6 - (y - 70) * 0.13, y, 3], 1.5); kit.next().limb(RED, [4, 132, 0], [4, 138, 0], 10, 8); kit.next().limb(RED, [11, 134, 7], [15, 104, 9], 3.4, 4);
  kit.next().limb(INK, [2, 168, 0], [2, 170, 0], 15, 15); kit.next().limb(INK, [2, 170, 0], [2, 188, 0], 10, 10.6); kit.next().limb(PURPLE, [2, 170, 0], [2, 174, 0], 10.8, 10.8);
};
const stuffedOwl: Solid = (kit) => { kit.next(); lathe(kit, DARK_OAK, [[0, 20], [5, 20], [8, 9], [44, 6], [50, 18], [55, 18]]); slab(kit, GOLD, [18, 52, 0], [2, 5, 14]); kit.next().limb(OAK, [0, 55, 0], [0, 62, 0], 8, 7); bird(kit, [150, 116, 82], [208, 184, 146], 62); };
const cobwebs: Solid = (kit) => {
  const mid: V = [0, 118, 6]; const ends: V[] = [[0, 206, -44], [0, 214, 2], [0, 206, 46], [0, 128, 47], [0, 52, 42], [0, 6, 4], [0, 46, -40], [0, 124, -47]];
  const on = (k: number, t: number): V => { const e = ends[k % 8]!; return [0, mid[1] + (e[1] - mid[1]) * t, mid[2] + (e[2] - mid[2]) * t]; };
  ends.forEach((e) => kit.next().rod(FOG, [mid, e], 1.1)); for (const t of [0.2, 0.4, 0.62, 0.84]) for (let k = 0; k < 8; k++) { const [a, b] = [on(k, t), on(k + 1, t)]; kit.next().rod(FOG, [a, [0, ((a[1] + b[1]) / 2) * 0.88 + mid[1] * 0.12, ((a[2] + b[2]) / 2) * 0.88 + mid[2] * 0.12], b], 0.9); }
  kit.next().rod(FOG, [on(5, 0.5), [2, 48, 12]], 0.7); kit.next().ball(INK, [3, 44, 12], [5, 7, 6]); for (const s of BOTH) for (const d of [-6, 0, 6]) kit.next().rod(INK, [[3, 44 + d * 0.4, 12], [4, 48 + d, 12 + s * 9], [4, 40 + d, 12 + s * 13]], 0.9); for (const s of BOTH) kit.next().ball(RED, [7.4, 41, 12 + s * 2], 1.2);
};
const spiritTable: Solid = (kit) => {
  up(kit, DARK_OAK, 0, 0, 0, 34, 6, 5); kit.next().limb(PURPLE, [0, 36, 0], [0, 41, 0], 38, 38); around(14, (c, s, k) => kit.next().limb(shade(PURPLE, k % 2 ? 0.8 : 1), [c * 38, 9, s * 38], [c * 35, 38, s * 35], 7.6, 6.4)); around(14, (c, s) => kit.next().ball(GOLD, [c * 42, 7, s * 42], 2.6));
  // The board with its letters, and the small heart that moves by itself.
  slab(kit, [208, 166, 104], [2, 43, 0], [32, 3, 46]); for (const row of [0, 1]) for (let k = 0; k < 9; k++) slab(kit, INK, [-4 + row * 7 - (4 - Math.abs(4 - k)) * 0.9, 45, -16 + k * 4], [3.4, 0.8, 1.6]); for (const s of BOTH) kit.next().ball(INK, [-9, 45, s * 17], [3, 0.8, 3]); kit.next().ball(CREAM, [12, 46.4, 3], [5.6, 2, 4.6]); kit.next().spike(CREAM, [9, 46.4, 3], [1, 46.4, 1], 4);
  for (const [x, z, high] of [[-24, -14, 15], [-25, 13, 20], [20, -26, 11]] as const) candle(kit, [x, 41, z], high);
};
const clawBath: Solid = (kit) => {
  for (const x of [-15, 15]) for (const s of BOTH) { kit.next().limb(GOLD, [x * 0.8, 16, s * 24], [x, 3, s * 28], 4, 3); kit.next().ball(GOLD, [x * 1.1, 3, s * 29], [5, 3, 4.6]); }
  kit.next().ball(WHITE, [0, 32, 0], [27, 21, 44]); const rim = (at: number, r: number, wide: number, c: Rgb) => { for (let k = 0; k < 18; k++) { const [a, b] = [(k / 18) * Math.PI * 2, ((k + 1) / 18) * Math.PI * 2]; kit.limb(c, [Math.cos(a) * r, at, Math.sin(a) * wide], [Math.cos(b) * r, at, Math.sin(b) * wide], 3, 3); } }; kit.next(); rim(46, 26, 43, WHITE);
  kit.next().ball([62, 78, 74], [0, 47, 0], [23, 3, 40]); kit.next().rod(GOLD, [[-6, 46, -44], [-6, 66, -44], [-6, 68, -36], [-6, 62, -33]], 2.4); for (const s of BOTH) kit.next().ball(GOLD, [-6 + s * 8, 57, -43], 3.2);
  // It is not empty.
  for (const [z, high] of [[14, 13], [22, 9]] as const) kit.next().ball([102, 138, 116], [3, 48, z], [4, high * 0.6, 5]); for (const s of BOTH) { kit.next().ball(GOLD, [8, 51, 14 + s * 3], 1.9); kit.next().ball(INK, [9.6, 51, 14 + s * 3], 0.9); }
};

// ---------- the cellar of those who sing ----------

const musicStand: Solid = (kit) => { up(kit, DARK_IRON, 0, 0, 14, 72, 2.2, 1.8); around(3, (c, s) => kit.next().limb(DARK_IRON, [0, 20, 0], [c * 19, 1, s * 19], 1.8, 1.8)); slab(kit, DARK_OAK, [-1, 86, 0], [3, 26, 40], [0, 0, 0.35]); slab(kit, DARK_OAK, [7, 74, 0], [9, 3, 40]); for (const s of BOTH) { slab(kit, CREAM, [2, 87, s * 9], [2, 22, 16], [0, 0, 0.35]); for (let k = 0; k < 3; k++) { slab(kit, INK, [4.6 - k * 2.4, 80 + k * 6.4, s * 9], [1, 1, 13], [0, 0, 0.35]); kit.next().ball(INK, [5.4 - k * 2.4, 82 + k * 6.4, s * 9 - 3 + k * 3], 1.3); } } kit.next().limb(WHITE, [9, 78, 13], [14, 82, -7], 1, 0.6); };
const candleHeap: Solid = (kit) => {
  kit.next().ball(CREAM, [0, 1, 0], [38, 4, 38]); kit.next().ball(shade(CREAM, 0.92), [-4, 4, 3], [25, 8, 25]);
  for (let k = 0; k < 19; k++) { const [t, r] = [k * 2.4, Math.sqrt(k / 19) * 34]; const high = 40 - r * 0.8 + ((k * 7) % 5) * 5; kit.next().ball(CREAM, [Math.cos(t) * r, 5, Math.sin(t) * r], [6, 4, 6]); candle(kit, [Math.cos(t) * r, 4, Math.sin(t) * r], high, 3.6); }
};
const robeRack: Solid = (kit) => {
  for (const s of BOTH) { up(kit, DARK_OAK, -8, s * 43, 0, 146, 3); kit.next().limb(DARK_OAK, [-22, 2, s * 43], [8, 2, s * 43], 3, 3); } kit.next().limb(DARK_OAK, [-8, 142, -46], [-8, 142, 46], 3, 3);
  for (const [k, z] of [-28, 0, 28].entries()) { const c = shade(PURPLE, [0.86, 1.06, 0.94][k]!); const low = [16, 10, 20][k]!; kit.next().rod(DARK_IRON, [[-6, 142, z], [2, 138, z], [2, 132, z]], 1.2); kit.next().limb(c, [2, low, z], [2, 104, z], 13, 9); kit.next().ball(c, [2, 106, z], [9, 9, 13]); kit.next().ball(c, [0, 122, z], [10, 13, 10]); kit.next().ball(INK, [6, 121, z], [5, 9, 6]); for (const s of BOTH) kit.next().limb(shade(c, 0.86), [3, 106, z + s * 11], [7, 62, z + s * 12], 4.6, 6); kit.next().rod(GOLD, [[12, 68, z - 5], [13, 66, z], [13, 42, z + 2]], 1.3); }
};
const deepIdol: Solid = (kit) => {
  const c: Rgb = [84, 128, 112]; slab(kit, STONE, [0, 10, 0], [66, 20, 66]); slab(kit, shade(STONE, 0.86), [0, 25, 0], [54, 10, 54]); for (const z of [-18, -6, 6, 18]) kit.next().ball(c, [33, 10, z], [2, 4, 3]);
  // It sits with its hands on its knees and looks bored.
  kit.next().ball(c, [-4, 56, 0], [22, 27, 24]); for (const s of BOTH) { kit.next().limb(c, [-2, 40, s * 15], [22, 50, s * 18], 9, 7); kit.next().limb(c, [22, 50, s * 18], [24, 32, s * 18], 7, 6); kit.next().limb(c, [-4, 74, s * 22], [6, 58, s * 29], 7, 5.6); kit.next().limb(c, [6, 58, s * 29], [22, 56, s * 19], 5.6, 4.6); for (const [y, z] of [[108, 34], [92, 38]] as const) kit.next().spike(shade(c, 0.8), [-16, 74, s * 12], [-26, y, s * z], 6); }
  kit.next().ball(c, [2, 98, 0], [19, 21, 18]); for (const s of BOTH) { kit.next().ball(GOLD, [17, 101, s * 8], [3.4, 3, 4.6]); kit.next().ball(INK, [20, 101, s * 8], [1, 2.4, 1.2]); kit.next().limb(shade(c, 0.8), [18, 105, s * 3], [16, 106, s * 14], 2.2, 2.2); }
  for (let k = 0; k < 6; k++) { const z = -10 + k * 4; kit.next().rod(shade(c, k % 2 ? 0.88 : 1.12), [[17, 91, z], [24, 82, z * 1.2], [23, 70, z * 1.3 + (k % 2 ? 3 : -3)], [27, 62 + (k % 3) * 4, z * 1.4]], 2.5); }
};
const wineRack: Solid = (kit) => {
  frame(kit, DARK_OAK, 0, [4, 128], 40, 6); slab(kit, shade(DARK_OAK, 0.6), [-11, 66, 0], [3, 122, 80]); for (const s of BOTH) slab(kit, DARK_OAK, [-3, 66, s * 40], [20, 128, 6]); for (const y of [4, 35, 66, 97, 128]) slab(kit, DARK_OAK, [-3, y, 0], [20, 4, 80]); for (const z of [-13.4, 13.4]) slab(kit, DARK_OAK, [-3, 66, z], [20, 124, 3.4]);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { if ((row * 6 + k) % 7 === 4) continue; const c: Rgb = [[52, 92, 62], [112, 40, 52], [70, 66, 44]][(row + k) % 3] as Rgb; const [y, z] = [14 + row * 31 + (k % 2) * 2, -33 + k * 13.2]; kit.next().limb(c, [-6, y, z], [6, y, z], 5.4, 5.4); kit.next().limb(c, [6, y, z], [15, y, z], 2.4, 2.2); kit.next().ball(GOLD, [15, y, z], 2.5); }
};
const standingCoffin: Solid = (kit) => {
  const shape = (wide: number, low: number, high: number): [number, number][] => [[-17 * wide, low], [17 * wide, low], [31 * wide, 118], [19 * wide, high], [-19 * wide, high], [-31 * wide, 118]];
  const board = (c: Rgb, x: number, outline: [number, number][], deep: number) => kit.next().plate(c, outline, [x, 0, 0], [0, 1, 0], [0, 0, 1], deep);
  board(DARK_OAK, -16, shape(1, 2, 176), 5); board(RED, -12, shape(0.86, 7, 171), 4);
  const corners = shape(1, 2, 176);
  corners.forEach(([z0, y0], i) => { const [z1, y1] = corners[(i + 1) % corners.length]!; kit.next().box(OAK, [-5, (y0 + y1) / 2, (z0 + z1) / 2], [25, Math.hypot(y1 - y0, z1 - z0) + 3, 4], [Math.atan2(z1 - z0, y1 - y0), 0, 0]); });
  // Its lid leans beside it, and the cushion has a dent.
  kit.next().ball(CREAM, [-8, 142, 0], [4, 10, 16]); kit.next().ball(shade(CREAM, 0.84), [-4.6, 142, 0], [2, 6, 8]); for (const y of [40, 72, 104]) for (const z of [-9, 9]) kit.next().ball(GOLD, [-9, y, z], 1.7);
  const lean: V = [-14, 144, -4];
  kit.next().plate(shade(OAK, 0.9), [[-7, 0], [7, 0], [13, 100], [8, 148], [-8, 148], [-13, 100]], [18, 1, 37], lean, [0, 0, 1], 4);
  slab(kit, GOLD, [12.4, 86, 34.6], [2, 30, 3], [0, 0, 0.097]); slab(kit, GOLD, [11.8, 92, 34.4], [2, 3, 13], [0, 0, 0.097]);
};
const chainedBook: Solid = (kit) => {
  slab(kit, STONE, [0, 6, 0], [48, 12, 52]); slab(kit, shade(STONE, 0.9), [0, 32, 0], [30, 42, 34]); slab(kit, STONE, [0, 55, 0], [42, 6, 48]);
  slab(kit, [98, 58, 46], [2, 62, 0], [30, 4, 40], [0, 0, 0.12]); slab(kit, CREAM, [2, 67, 0], [27, 8, 36], [0, 0, 0.12]); slab(kit, [98, 58, 46], [2, 73, 0], [30, 4, 40], [0, 0, 0.12]); kit.next().ball(GOLD, [2, 76, 0], [8, 3, 10]); kit.next().ball(WHITE, [3, 78, 0], [5, 2.6, 7]); kit.next().ball(GREEN, [4, 80, 0], [2.6, 1.4, 3]); kit.next().ball(INK, [4.6, 81, 0], [1, 1, 1.6]);
  // The chain is not there to keep thieves out.
  for (const s of BOTH) for (let k = 0; k < 9; k++) { const t = k / 8; ring(kit.next(), DARK_IRON, [6 + t * 18, 76 - t * 62 + Math.sin(t * Math.PI) * 5, s * (11 + t * 14)], 3.2, k % 2 ? 'x' : 'z', 1.2, 8); } slab(kit, TIN, [19, 70, 0], [5, 12, 11]); kit.next().ball(INK, [22, 69, 0], [1, 2.4, 1.6]);
};
const wetArm: Solid = (kit) => {
  const c: Rgb = [120, 74, 128]; kit.next().ball([40, 54, 62], [0, 0.6, 0], [40, 2.4, 40]); around(7, (x, z, k) => kit.next().ball(k % 2 ? STONE : shade(STONE, 0.8), [x * 32, 4, z * 32], [8, 6, 8]));
  const at = (t: number): V => [Math.sin(t * 3.6) * 17 + t * 8, 4 + t * 118 - t ** 4 * 14, Math.sin(t * 2.4 + 0.5) * 10 - 5]; const n = 13;
  for (let k = 0; k < n; k++) { const [a, b] = [at(k / n), at((k + 1) / n)]; const r = (t: number) => 14 - t * 10.4; kit.next().limb(c, a, b, r(k / n), r((k + 1) / n)); kit.next().ball(PINK, [a[0] + r(k / n) * 0.86, a[1] + 3, a[2] + (k % 2 ? 3.4 : -3.4) * (1 - k / n / 1.6)], [2.6, 4 - k * 0.17, 4 - k * 0.17]); }
  kit.next().rod(c, [at(1), [16, 100, 6], [22, 92, 8], [27, 98, 5]], 3);
};

// ---------- the theater ----------

const redSeats: Solid = (kit) => {
  for (const s of BOTH) { const z = s * 22; kit.next().ball(RED, [-17, 54, z], [6, 27, 19]); slab(kit, RED, [-17, 42, z], [11, 38, 36]); slab(kit, shade(RED, 1.16), [4, 28, z], [33, 9, 35]); slab(kit, DARK_OAK, [2, 21, z], [35, 5, 37]); for (const [y, d] of [[64, 0], [52, -8], [52, 8]] as const) kit.next().ball(GOLD, [-10.6, y, z + d], 1.6); }
  for (const z of [-43, 0, 43]) { slab(kit, DARK_IRON, [-4, 21, z], [32, 42, 4]); kit.next().limb(GOLD, [-18, 44, z], [16, 44, z], 3.4, 3.4); kit.next().ball(GOLD, [16, 44, z], 4.2); }
};
const footlights: Solid = (kit) => { slab(kit, DARK_OAK, [0, 3, 0], [20, 6, 94]); for (let k = 0; k < 6; k++) { const z = -40 + k * 16; kit.next().ball(GOLD, [8, 13, z], [5, 12, 8]); kit.next().ball([255, 236, 170], [1, 12, z], [4.6, 7, 4.6]); } };
const limelight: Solid = (kit) => {
  around(3, (c, s) => kit.next().limb(DARK_IRON, [0, 88, 0], [c * 30, 1, s * 30], 2.4, 2)); up(kit, DARK_IRON, 0, 0, 40, 100, 2.6); for (const s of BOTH) kit.next().rod(DARK_IRON, [[0, 98, 0], [0, 102, s * 17], [0, 118, s * 17]], 2);
  kit.next().limb(DARK_IRON, [-20, 124, 0], [12, 116, 0], 14, 14); kit.next().limb(GOLD, [12, 116, 0], [16, 115, 0], 16, 16); kit.next().limb([255, 244, 204], [16, 115, 0], [18, 114.5, 0], 13.4, 13.4); kit.next().limb(DARK_IRON, [-6, 134, 0], [-6, 146, 0], 5, 6); for (const [y, z] of [[134, 0], [116, 18], [116, -18]] as const) slab(kit, INK, [22, y, z], [13, z ? 25 : 2, z ? 2 : 25]);
};
const harp: Solid = (kit) => {
  slab(kit, GOLD, [0, 5, 0], [28, 10, 46]); kit.next().limb(GOLD, [0, 8, 26], [0, 148, 26], 4.4, 4); kit.next().ball(GOLD, [0, 152, 26], [6, 7, 7]); for (const y of [16, 136]) ring(kit.next(), shade(GOLD, 0.8), [0, y, 26], 5, 'y', 1.8);
  kit.next().limb(OAK, [0, 12, 18], [0, 116, -30], 9, 5.4); kit.next().rod(GOLD, [[0, 146, 26], [0, 138, 12], [0, 122, 2], [0, 122, -14], [0, 130, -26], [0, 122, -33], [0, 114, -30]], 4.4);
  for (let k = 0; k < 9; k++) { const z = 20 - k * 5.2; const t = (18 - z) / 48; kit.next().limb(k % 4 ? WHITE : RED, [0, 16 + t * 104, z], [0, 124 + Math.abs(k - 5) * 2.6, z], 0.8, 0.8); }
};
const costumeRack: Solid = (kit) => {
  for (const s of BOTH) { up(kit, TIN, -6, s * 43, 6, 142, 2.2); kit.next().limb(TIN, [-22, 6, s * 43], [10, 6, s * 43], 2.2, 2.2); for (const x of [-22, 10]) kit.next().ball(INK, [x, 3, s * 43], 3.4); } kit.next().limb(TIN, [-6, 140, -44], [-6, 140, 44], 2.2, 2.2);
  for (let k = 0; k < 7; k++) { const z = -36 + k * 12; const c = fair(k * 2 + 1); const low = 36 + ((k * 5) % 4) * 12; kit.next().rod(DARK_IRON, [[-6, 140, z], [-6, 134, z]], 1.2); kit.next().limb(c, [-6, low, z], [-6, 112, z], 11, 5.4); kit.next().ball(c, [-6, 120, z], [14, 9, 5.4]); kit.next().ball(k % 2 ? GOLD : WHITE, [4, 118, z], [4, 7, 4]); if (k % 3 === 1) for (let j = 0; j < 3; j++) kit.next().ball(GOLD, [5, 100 - j * 16, z], 2); }
  // Two faces look out from under it: one laughs, one cries.
  for (const s of BOTH) { kit.next().ball(s > 0 ? GOLD : WHITE, [14, 18, s * 17], [4, 14, 11]); for (const d of BOTH) kit.next().ball(INK, [18, 22, s * 17 + d * 4], [1, 2, 2.6]); kit.next().rod(INK, [[17.6, s > 0 ? 14 : 9, s * 17 - 5], [18.4, s > 0 ? 10 : 13, s * 17], [17.6, s > 0 ? 14 : 9, s * 17 + 5]], 1.3); }
};

// ---------- the fair at night ----------

const puppetBooth: Solid = (kit) => {
  for (let k = 0; k < 8; k++) slab(kit, k % 2 ? CREAM : RED, [0, 42, -33 + k * 9.4], [40, 84, 9.4]); slab(kit, INK, [-8, 112, 0], [22, 58, 70]); for (const s of BOTH) { up(kit, GOLD, 18, s * 36, 84, 144, 3); folds(kit, BLUE, 14, [86, 140], 7, 3); slab(kit, RED, [-4, 112, s * 37], [34, 58, 4]); }
  slab(kit, GOLD, [16, 85, 0], [13, 5, 80]); for (const s of BOTH) { kit.next().limb(BLUE, [13, 90, s * 27], [13, 142, s * 32], 6.4, 5); } slab(kit, RED, [0, 145, 0], [44, 8, 82]); kit.next().spike(RED, [0, 148, 0], [0, 176, 0], 36); kit.next().ball(GOLD, [0, 177, 0], 4); for (let k = 0; k < 7; k++) kit.next().spike(GOLD, [22, 142, -33 + k * 11], [22, 131, -33 + k * 11], 5);
  // The two in it have fought since 1662.
  for (const [z, c, hat] of [[-12, GREEN, RED], [12, PINK, WHITE]] as const) { kit.next().limb(c, [12, 88, z], [12, 104, z], 7, 5); kit.next().ball([240, 200, 166], [13, 111, z], 7); kit.next().spike([232, 150, 130], [18, 111, z], [26, 109, z], 2.6); kit.next().spike(hat, [12, 115, z], [9, 130, z], 7); kit.next().limb(c, [13, 100, z], [17, 106, z * 0.3], 2.4, 2); }
};
const strengthTest: Solid = (kit) => {
  slab(kit, RED, [0, 5, 0], [58, 10, 50]); slab(kit, BLUE, [-14, 112, 0], [9, 206, 24]); for (const s of BOTH) slab(kit, GOLD, [-12, 112, s * 12], [11, 206, 3]); for (let k = 0; k < 9; k++) slab(kit, k > 6 ? RED : CREAM, [-8.6, 34 + k * 20, 0], [2, 3, 13 - (k % 2) * 5]); slab(kit, CREAM, [-8, 112, 0], [2, 170, 3]);
  kit.next().ball(RED, [-6, 78, 0], [4, 5, 6]); kit.next(); lathe(kit, GOLD, [[208, 13], [212, 11], [220, 9], [226, 4]], -8, 0); for (const s of BOTH) kit.next().ball(fair(1), [-10, 200, s * 18], 4); kit.next().limb(INK, [17, 10, 0], [17, 16, 0], 10, 9); kit.next().limb(OAK, [18, 19, 6], [30, 12, 44], 2.2, 2.2); kit.next().limb(OAK, [10, 24, 2], [27, 15, 8], 8, 8);
};
const balloons: Solid = (kit) => {
  slab(kit, OAK, [0, 9, 0], [20, 18, 20]); for (const y of [4, 13]) slab(kit, shade(OAK, 0.8), [0, y, 0], [22, 3, 22]);
  for (const [k, [x, y, z]] of ([[0, 158, 0], [16, 138, -18], [-14, 140, -20], [18, 134, 18], [-18, 136, 20], [2, 118, 32], [4, 116, -34], [22, 112, 2]] as const).entries()) { const c = fair(k); kit.next().rod(WHITE, [[0, 18, 0], [x * 0.3, 70, z * 0.3], [x, y - 16, z]], 0.7); kit.next().ball(c, [x, y, z], [13, 16, 13]); kit.next().spike(c, [x, y - 13, z], [x, y - 20, z], 3); kit.next().ball(WHITE, [x + 8, y + 7, z - 4], [3, 4, 3]); }
};
const oddMirror: Solid = (kit) => {
  slab(kit, RED, [0, 6, 0], [30, 12, 76]); const half = (y: number) => 26 + Math.sin(y * 0.075) * 8;
  for (let k = 0; k < 15; k++) { const y = 16 + k * 9; slab(kit, RED, [-3, y, 0], [7, 9.4, half(y) * 2 + 12]); slab(kit, [184, 210, 220], [1, y, 0], [3, 9.4, half(y) * 2]); if (k % 2 === 0) for (const s of BOTH) kit.next().ball([255, 226, 130], [3, y, s * (half(y) + 3.4)], 2.8); }
  // Whoever looks in has a very long neck.
  kit.next().ball(PURPLE, [2.6, 30, 0], [2, 24, 13]); kit.next().limb([232, 196, 166], [3.6, 52, -2], [3.6, 104, 5], 3.4, 3); kit.next().ball([232, 196, 166], [3.8, 112, 5], [2, 11, 7]); for (const s of BOTH) kit.next().ball(INK, [5.8, 114, 5 + s * 3], 1.2); kit.next().ball(GOLD, [-3, 156, 0], [5, 9, 20]);
};
const fairLights: Solid = (kit) => {
  for (const s of BOTH) { up(kit, DARK_OAK, 0, s * 48, 0, 206, 2.6); kit.next().ball(GOLD, [0, 208, s * 48], 4); } const y = (z: number) => 178 + (z / 48) ** 2 * 24; kit.next().rod(INK, [-48, -32, -16, 0, 16, 32, 48].map((z): V => [0, y(z), z]), 0.9);
  for (let k = 0; k < 7; k++) { const z = -39 + k * 13; kit.next().limb(INK, [0, y(z), z], [0, y(z) - 5, z], 2.2, 2.2); kit.next().ball(k % 2 ? [255, 232, 160] : [255, 190, 96], [0, y(z) - 11, z], [5, 6.6, 5]); }
};
const jackBox: Solid = (kit) => {
  slab(kit, BLUE, [0, 19, 0], [40, 38, 40]); for (const y of [2, 37]) slab(kit, GOLD, [0, y, 0], [43, 4, 43]); for (const s of BOTH) { slab(kit, GOLD, [0, 19, s * 20.4], [16, 16, 1.6], [0, 0, 0.785]); } slab(kit, RED, [20.4, 19, 0], [1.6, 18, 18], [0.785, 0, 0]); slab(kit, BLUE, [-27, 52, 0], [4, 36, 40], [0, 0, 0.35]);
  kit.next(); kit.rod(TIN, Array.from({ length: 37 }, (_, k): V => [Math.cos(k * 0.785) * 8 + k * 0.1, 38 + k * 1.1, Math.sin(k * 0.785) * 8]), 1.6);
  const [x, y] = [4, 92]; kit.next().limb(CREAM, [x, 78, 0], [x, 82, 0], 15, 13); kit.next().ball(WHITE, [x, y, 0], [12, 13, 12]); kit.next().ball(RED, [x + 12, y - 1, 0], 3.4); for (const s of BOTH) { kit.next().ball(INK, [x + 10, y + 4, s * 5], [2, 3, 2]); kit.next().ball(RED, [x - 2, y + 4, s * 12], 6); kit.next().limb(RED, [x, 80, s * 8], [x + 10, 72, s * 26], 4, 3.4); kit.next().ball(WHITE, [x + 11, 71, s * 28], 4.4); } kit.next().rod(RED, [[x + 9, y - 6, -6], [x + 11, y - 9, 0], [x + 9, y - 6, 6]], 1.4); kit.next().spike(PURPLE, [x, y + 9, 0], [x - 5, y + 34, 4], 10); kit.next().ball(GOLD, [x - 5, y + 34, 4], 3.6);
};

// ---------- the laboratory ----------

const sparkCoil: Solid = (kit) => {
  slab(kit, DARK_OAK, [0, 6, 0], [60, 12, 60]); for (const x of [-22, 22]) for (const s of BOTH) kit.next().ball(GOLD, [x, 14, s * 22], 3.4); kit.next(); lathe(kit, DARK_IRON, [[12, 17], [20, 16]]); for (let k = 0; k < 15; k++) kit.next().limb(k % 2 ? COPPER : shade(COPPER, 0.78), [0, 20 + k * 6, 0], [0, 26 + k * 6, 0], 12, 12);
  up(kit, TIN, 0, 0, 108, 132, 4); ring(kit.next(), TIN, [0, 134, 0], 17, 'y', 7.6, 14); kit.next().ball(TIN, [0, 140, 0], 9);
  for (const [k, end] of ([[44, 104, 14], [-20, 176, 36], [12, 178, -38], [36, 164, 12], [-34, 118, -26]] as V[]).entries()) { const [a, b]: V[] = [[0, 142, 0], end]; const at = (t: number, off: number): V => [a![0] + (b![0] - a![0]) * t + off, a![1] + (b![1] - a![1]) * t + off * 0.8, a![2] + (b![2] - a![2]) * t - off]; kit.next().rod(k % 2 ? [196, 222, 255] : [150, 190, 255], [at(0.25, 0), at(0.45, 5), at(0.62, -5), at(0.82, 4), at(1, 0)], 1.8); }
};
const strapTable: Solid = (kit) => {
  for (const s of BOTH) { kit.next().limb(DARK_IRON, [-20, 0, s * 16], [6, 52, s * 16], 3, 3); kit.next().limb(DARK_IRON, [26, 0, s * 16], [0, 52, s * 16], 3, 3); } ring(kit.next(), RED, [2, 40, 25], 10, 'z', 2.2); const tilt: V = [0, 0, -0.42]; const on = (d: number, high: number, z: number): V => [d * 0.913 + high * 0.407, 60 - d * 0.407 + high * 0.913, z];
  slab(kit, TIN, on(0, 0, 0), [88, 5, 42], tilt); slab(kit, WHITE, on(-32, 5, 0), [16, 6, 26], tilt); for (const d of [-14, 10, 31]) { slab(kit, OAK, on(d, 4, 0), [7, 4, 46], tilt); slab(kit, GOLD, on(d, 7, 5), [9, 2, 8], tilt); } for (const s of BOTH) kit.next().limb(DARK_IRON, on(-40, 4, s * 19), on(-40, 15, s * 19), 3, 4);
  kit.next().rod(RED, [on(-40, 13, 19), [-46, 70, 32], [-30, 24, 38], [-20, 1, 42]], 1.5);
};
const brainJar: Solid = (kit) => {
  kit.next(); lathe(kit, DARK_OAK, [[0, 22], [5, 22], [8, 8], [36, 7], [42, 24], [47, 24]]); kit.next(); lathe(kit, GOLD, [[47, 20], [53, 20]]); kit.next(); lathe(kit, [140, 206, 168], [[53, 18], [90, 18], [94, 14]]); kit.next(); lathe(kit, GOLD, [[94, 16], [100, 15], [103, 4]]);
  // It thinks, and it doesn't like what it sees.
  kit.next().ball(PINK, [7, 75, 0], [14, 11.6, 15]); for (const [a, b] of [[80, -7], [84, 0], [80, 7], [72, -10], [72, 10]] as const) kit.next().rod(shade(PINK, 0.74), [[19, a - 4, b - 3], [21, a, b], [19.4, a + 3, b + 3]], 1.1); for (const s of BOTH) { kit.next().ball(WHITE, [21, 74, s * 5], 3.6); kit.next().ball(INK, [24, 74, s * 5], 1.6); }
  for (const [y, z] of [[60, -12], [88, 9], [64, 12]] as const) kit.next().ball(WHITE, [14, y, z], 1.7); kit.next().rod(RED, [[0, 102, 0], [-6, 112, 8], [-18, 104, 18], [-22, 50, 16]], 1.6);
};
const bigLever: Solid = (kit) => {
  slab(kit, DARK_IRON, [-20, 62, 0], [14, 124, 64]); slab(kit, IRON, [-12, 62, 0], [3, 116, 57]); for (const s of BOTH) for (const y of [8, 116]) kit.next().ball(TIN, [-10, y, s * 25], 2.4);
  for (const s of BOTH) { kit.next().limb(GOLD, [-11, 100, s * 14], [-8, 100, s * 14], 10, 10); kit.next().limb(CREAM, [-8, 100, s * 14], [-7, 100, s * 14], 8, 8); kit.next().limb(RED, [-6, 98, s * 14], [-6, 105, s * 14 + 3], 1, 0.7); } slab(kit, INK, [-9, 54, 0], [3, 58, 9]); for (const y of [30, 78]) slab(kit, COPPER, [-6, y, 0], [7, 6, 20]);
  kit.next().limb(TIN, [-6, 50, 0], [22, 72, 0], 3.6, 3); kit.next().limb(RED, [22, 72, -10], [22, 72, 10], 4.6, 4.6); for (const [k, z] of [-20, 20].entries()) kit.next().ball(k ? [120, 210, 110] : [240, 90, 70], [-8, 72, z], 4); slab(kit, GOLD, [-9, 14, 0], [2, 9, 40]); kit.next().rod(INK, [[-20, 122, 18], [-20, 146, 18], [-20, 146, -4], [-22, 160, -10]], 2);
};
const blackboard: Solid = (kit) => {
  for (const s of BOTH) { up(kit, OAK, 0, s * 41, 4, 132, 3); kit.next().limb(OAK, [-18, 3, s * 41], [18, 3, s * 41], 3, 3); } slab(kit, [44, 66, 60], [0, 86, 0], [4, 72, 74]); frame(kit, OAK, 0, [48, 124], 39, 6); slab(kit, OAK, [6, 46, 0], [8, 3, 70]);
  const chalk = (...points: [number, number][]) => kit.next().rod(WHITE, points.map(([y, z]): V => [3, y, z]), 0.9); for (const [y, wide] of [[114, 26], [106, 18], [98, 23]] as const) for (let k = 0; k < wide / 4; k++) chalk([y + (k % 2) * 2, -32 + k * 4], [y + 3 - (k % 3) * 2, -30 + k * 4]);
  // A man of chalk, with a flash over his head.
  ring(kit.next(), WHITE, [3, 92, 15], 5, 'x', 0.9); chalk([87, 15], [68, 15]); chalk([80, 6], [82, 15], [80, 24]); chalk([57, 9], [68, 15], [57, 21]); chalk([118, 20], [109, 13], [109, 18], [101, 14]); chalk([64, -31], [84, -31]); chalk([64, -31], [64, -5]); chalk([66, -29], [70, -20], [82, -9]); for (const z of [-20, -10]) slab(kit, WHITE, [7, 49, z], [3, 2.6, 6]);
};
const boneMan: Solid = (kit) => {
  kit.next().limb(DARK_IRON, [-6, 0, 0], [-6, 4, 0], 20, 18); up(kit, DARK_IRON, -9, 0, 4, 142, 1.8); kit.next().rod(DARK_IRON, [[-9, 142, 0], [0, 146, 0], [0, 138, 0]], 1.5);
  kit.next().ball(BONE, [1, 126, 0], [10, 11, 9.4]); slab(kit, BONE, [5, 115, 0], [9, 6, 9]); for (const s of BOTH) kit.next().ball(INK, [9, 126, s * 4], [2.4, 3.4, 2.8]); kit.next().spike(INK, [10.6, 118, 0], [10.6, 122, 0], 1.6); for (const z of [-3, 0, 3]) slab(kit, INK, [9.8, 114.6, z], [0.8, 4, 0.8]);
  for (let k = 0; k < 9; k++) kit.next().ball(BONE, [-2, 108 - k * 6, 0], [3, 2.6, 3.4]); for (let k = 0; k < 5; k++) kit.next().rod(BONE, [[-2, 104 - k * 6, 0], [3, 102 - k * 6, 11 - k * 0.6], [9, 98 - k * 6, 5], [9, 98 - k * 6, -5], [3, 102 - k * 6, -11 + k * 0.6], [-2, 104 - k * 6, 0]], 1.4); kit.next().ball(BONE, [-1, 56, 0], [6, 5, 11]);
  for (const s of BOTH) { kit.next().rod(BONE, [[-1, 105, s * 4], [0, 105, s * 14], [0, 82, s * 18], [6, 60, s * 17]], 1.9); kit.next().ball(BONE, [7, 56, s * 17], [2.6, 5, 3]); kit.next().rod(BONE, [[-1, 54, s * 8], [2, 32, s * 8], [-1, 8, s * 8]], 2.4); kit.next().ball(BONE, [4, 6, s * 8], [8, 2.6, 3.4]); }
  // Somebody gave him a bow tie.
  for (const s of BOTH) kit.next().spike(RED, [10, 107, s * 8], [10, 107, 0], 4.4); kit.next().ball(RED, [11, 107, 0], 2.2);
};
const jarShelf: Solid = (kit) => {
  for (const s of BOTH) slab(kit, OAK, [-14, 70, s * 41], [22, 140, 4]); slab(kit, shade(OAK, 0.6), [-24, 70, 0], [3, 138, 80]); for (const y of [6, 40, 74, 108, 140]) slab(kit, OAK, [-14, y, 0], [22, 4, 82]);
  const kinds: readonly Rgb[] = [[122, 186, 118], [214, 160, 74], [120, 160, 206], [196, 112, 132], [168, 180, 96]];
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4; k++) { const [y, z, high] = [8 + row * 34, -29 + k * 19.4, 16 + ((row + k * 2) % 3) * 4]; const c = kinds[(row * 3 + k) % 5]!; kit.next().limb(c, [-10, y, z], [-10, y + high, z], 7.4, 7.4); kit.next().limb(DARK_IRON, [-10, y + high, z], [-10, y + high + 3, z], 6, 6); if ((row + k) % 3 === 0) { kit.next().ball(WHITE, [-3, y + high * 0.5, z], 4); kit.next().ball(INK, [0.4, y + high * 0.5, z], 1.8); } else slab(kit, CREAM, [-2.6, y + 8, z], [1, 6, 8]); }
};
const pharaohCase: Solid = (kit) => {
  slab(kit, [206, 180, 132], [-6, 5, 0], [44, 10, 56]); const half = (y: number) => (y < 100 ? 15 + (y / 100) * 11 : y < 118 ? 26 : 26 - ((y - 118) / 52) * 10);
  for (let k = 0; k < 13; k++) { const y = 16 + k * 8; kit.next().limb(k % 3 === 1 ? BLUE : GOLD, [-4, y, 0], [-4, y + 8.4, 0], half(y) * 0.92, half(y + 8) * 0.92, ); } kit.next().ball(GOLD, [-4, 122, 0], [21, 12, 25]);
  // The headcloth in blue and gold, a calm face, the crossed arms.
  for (let k = 0; k < 6; k++) kit.next().limb(k % 2 ? BLUE : GOLD, [-5, 126 + k * 6, 0], [-5, 132.4 + k * 6, 0], 21 - k * 1.3, 20 - k * 1.8); kit.next().ball(shade(GOLD, 1.12), [7, 142, 0], [10, 14, 11]); for (const s of BOTH) { kit.next().ball(WHITE, [16, 145, s * 4.6], [1.6, 1.8, 3.2]); kit.next().ball(INK, [17.2, 145, s * 4.6], 1.4); kit.next().limb(INK, [15.6, 149, s * 2], [14, 149.6, s * 9], 0.9, 0.9); kit.next().limb(shade(GOLD, 0.84), [14, 112, s * 19], [22, 96, -s * 8], 4.6, 4); for (const y of [124, 116]) kit.next().limb(BLUE, [6, y, s * 18], [9, y + 8, s * 15], 5, 5); }
  kit.next().limb(INK, [15.6, 135, -3], [15.6, 135, 3], 0.9, 0.9); kit.next().limb(BLUE, [15, 131, 0], [17, 118, 0], 2.8, 2.2); kit.next().limb(RED, [20, 92, 9], [22, 118, 14], 1.8, 1.8); for (let k = 0; k < 4; k++) slab(kit, RED, [18 - k * 1.4, 78 - k * 16, 0], [4, 6, 6]);
};

// ---------- what flies at night ----------

const bat: Solid = (kit) => {
  const c: Rgb = [98, 72, 122]; const y = 78; kit.next().ball(c, [0, y, 0], [8, 10, 8]); kit.next().ball(c, [4, y + 11, 0], 7.6); for (const s of BOTH) {
    kit.next().spike(c, [2, y + 15, s * 4], [1, y + 29, s * 9], 4.4); kit.next().ball(GOLD, [10.6, y + 12, s * 3], 1.9); kit.next().ball(INK, [12.2, y + 12, s * 3], 0.9); kit.next().spike(WHITE, [10, y + 7, s * 2], [10.6, y + 2, s * 2], 1.2);
    // Its wing is one skin, held by long fingers, with a bay between each two.
    const [wing, arm]: V[] = [[-1, y + 22, s * 24], [-1, y + 14, s * 45]];
    kit.next().plate(shade(c, 0.76), [[5, 6], [24, 22], [45, 14], [39, 0], [33, 4], [28, -10], [21, -2], [14, -11], [5, -6]], [-1, y, 0], [0, 1, 0], [0, 0, s], 1.6);
    kit.next().rod(c, [[0, y + 4, s * 6], wing!, arm!], 1.8);
    for (const [a, z] of [[-10, 28], [-11, 14]] as const) kit.next().limb(c, wing!, [-1, y + a, s * z], 1.4, 0.7); }
  for (const s of BOTH) kit.next().limb(c, [-1, y - 8, s * 3], [0, y - 15, s * 4], 1.4, 1);
};
const owl: Solid = (kit) => { up(kit, OAK, -2, 0, 0, 58, 5, 4); kit.next().limb(OAK, [-2, 58, -26], [-2, 60, 26], 4, 3.4); kit.next().limb(OAK, [-2, 30, 0], [-3, 44, 17], 2.6, 1.6); bird(kit, [206, 196, 178], WHITE, 64); };
const moth: Solid = (kit) => {
  const c: Rgb = [198, 178, 138]; const y = 72; kit.next().ball(shade(c, 0.7), [0, y, 0], [5, 15, 5]); kit.next().ball(WHITE, [1, y + 12, 0], [6, 5.4, 6.4]); kit.next().ball(shade(c, 0.7), [3, y + 19, 0], 4.6); for (const s of BOTH) {
    kit.next().rod(shade(c, 0.6), [[4, y + 22, s * 2], [6, y + 31, s * 9], [8, y + 33, s * 15]], 1); kit.next().ball(INK, [6.4, y + 20, s * 3], 1.5); kit.next().ball(c, [-2, y + 12, s * 23], [2.6, 15, 20]); kit.next().ball(shade(c, 0.86), [-3, y - 9, s * 17], [2.4, 13, 14]);
    // The eye on each wing looks at you.
    kit.next().ball(DARK_OAK, [0, y + 13, s * 26], [1.8, 7, 7.4]); kit.next().ball(GOLD, [1.4, y + 13, s * 26], [1.4, 4.6, 5]); kit.next().ball(INK, [2.6, y + 13, s * 26], [1, 2.4, 2.6]); kit.next().ball(DARK_OAK, [-1, y - 11, s * 18], [1.8, 4, 4]); }
};

export const NIGHT_BUILDS = madeOf({
  fogBank, postBox, chestnutOven, pram, pennyBicycle, policeLamp, barrelOrgan,
  velvetCurtain, grandClock, oldPortrait, tallMirror, sheetChair, dollHouse, rockingHorse, gramophone, teaTable, coatStand, stuffedOwl, cobwebs, spiritTable, clawBath,
  musicStand, candleHeap, robeRack, deepIdol, wineRack, standingCoffin, chainedBook, wetArm,
  redSeats, footlights, limelight, harp, costumeRack, puppetBooth, strengthTest, balloons, oddMirror, fairLights, jackBox,
  sparkCoil, strapTable, brainJar, bigLever, blackboard, boneMan, jarShelf, pharaohCase, bat, owl, moth,
} satisfies Partial<Record<Thing, Solid>>, [
  ['wood', [OAK, DARK_OAK]],
  ['metal', [IRON, DARK_IRON, TIN, GOLD, COPPER]],
  ['stone', [STONE]],
], {
  chestnutOven: [['glow', [[246, 142, 42], [255, 214, 96]]], ['hide', [[122, 66, 38]]]],
  pram: [['leather', [INK]]],
  pennyBicycle: [['paint', [RED]], ['leather', [DARK_OAK]]],
  policeLamp: [['glow', [[86, 152, 236], WHITE]]],
  postBox: [['paint', [RED, INK]]],
  tallMirror: [['slime', [[176, 206, 216], WHITE]]],
  dollHouse: [['glow', [[250, 208, 104]]], ['wood', [[186, 204, 214], WHITE, BLUE]]],
  rockingHorse: [['wood', [WHITE, RED]], ['fur', [[150, 104, 62]]]],
  teaTable: [['slime', [BLUE, WHITE, [120, 70, 40]]]],
  stuffedOwl: [['feather', [[150, 116, 82], [208, 184, 146], CREAM]], ['eye', [INK]]],
  spiritTable: [['glow', [[250, 176, 62]]], ['wood', [[208, 166, 104]]]],
  clawBath: [['slime', [WHITE, [62, 78, 74], [102, 138, 116]]]],
  candleHeap: [['glow', [[250, 176, 62]]], ['hide', [CREAM]]],
  deepIdol: [['stone', [[84, 128, 112]]]],
  wineRack: [['slime', [[52, 92, 62], [112, 40, 52], [70, 66, 44]]]],
  chainedBook: [['leather', [[98, 58, 46]]], ['slime', [WHITE, GREEN, INK]]],
  wetArm: [['slime', [[120, 74, 128], PINK, [40, 54, 62]]]],
  footlights: [['glow', [[255, 236, 170]]]],
  limelight: [['glow', [[255, 244, 204]]]],
  balloons: [['slime', [[204, 52, 48], [238, 188, 62], [58, 118, 184], [84, 156, 92], [214, 108, 154]]]],
  oddMirror: [['slime', [[184, 210, 220]]], ['glow', [[255, 226, 130]]]],
  fairLights: [['glow', [[255, 232, 160], [255, 190, 96]]]],
  sparkCoil: [['glow', [[196, 222, 255], [150, 190, 255]]]],
  brainJar: [['slime', [[140, 206, 168], PINK, WHITE]], ['eye', [INK]]],
  blackboard: [['stone', [[44, 66, 60], WHITE]]],
  boneMan: [['stone', [BONE]]],
  jarShelf: [['slime', [[122, 186, 118], [214, 160, 74], [120, 160, 206], [196, 112, 132], [168, 180, 96]]]],
  pharaohCase: [['metal', [[226, 180, 66]]], ['stone', [[206, 180, 132]]]],
  bat: [['fur', [[98, 72, 122]]], ['eye', [GOLD, INK]]],
  owl: [['feather', [[206, 196, 178], WHITE]], ['eye', [INK]]],
  moth: [['fur', [[198, 178, 138], WHITE]], ['eye', [INK]]],
});

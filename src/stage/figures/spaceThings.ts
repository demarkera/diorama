/** What stands in a station, on a ship between the stars and on a far planet: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
import type { Thing } from '../../core/scenery.js';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import type { Shaper, Solid, V } from '../solid.js';
import { around, lathe, ring, slab, up } from './shapes.js';
import { madeOf } from './cityThings.js';

const BOTH = [1, -1] as const;
const DARK: Rgb = [56, 59, 66];
const STEEL: Rgb = [130, 137, 152];
const WHITE: Rgb = [238, 234, 222];
const ORANGE: Rgb = [222, 120, 48];
const BRASS: Rgb = [214, 168, 66];
const RED: Rgb = [204, 50, 48];
const INK: Rgb = [30, 28, 36];
const LAMP: Rgb = [226, 255, 248];
const [CYAN, VIOLET, LIME, AMBER]: [Rgb, Rgb, Rgb, Rgb] = [[84, 222, 246], [184, 112, 248], [140, 236, 96], [255, 196, 78]];
const STEAM: Rgb = [214, 222, 230];
const DUST: Rgb = [156, 152, 144];
const LEAF: Rgb = [40, 150, 128];
const BERRY: Rgb = [206, 74, 158];

/** A screen that looks to the front, in a dark frame. */
const screen = (kit: Shaper, c: Rgb, [x, y, z]: V, high: number, wide: number, lean = 0) => { slab(kit, DARK, [x, y, z], [5, high + 6, wide + 6], [0, 0, lean]); slab(kit, c, [x + 2.4, y, z], [2, high, wide], [0, 0, lean]); };
/** One cloud: what hangs in the air and has no seams. */
const puffs = (kit: Shaper, c: Rgb, all: readonly (readonly [number, number, number, number])[]) => { kit.next(); for (const [x, y, z, r] of all) { kit.ball(c, [x, y, z], r); kit.ball(shade(c, 0.95), [x - r * 0.4, y - r * 0.3, z + r * 0.7], r * 0.72); kit.ball(c, [x + r * 0.2, y + r * 0.2, z - r * 0.7], r * 0.66); } };
/** Buttons in a row across, on something that lies flat. */
const buttons = (kit: Shaper, x: number, y: number, from: number, n: number, colors: readonly Rgb[]) => { for (let k = 0; k < n; k++) kit.next().ball(colors[k % colors.length]!, [x, y, from + k * 9], [3, 2, 3]); };
const star = (kit: Shaper, c: Rgb, [x, y, z]: V, r: number) => { kit.next(); for (let k = 0; k < 5; k++) { const t = Math.PI / 2 + k * 1.2566; kit.limb(c, [x, y, z], [x, y + Math.sin(t) * r, z + Math.cos(t) * r], r * 0.34, r * 0.08); } };

// ---------- on board ----------

const captainChair: Solid = (kit) => {
  kit.next(); lathe(kit, DARK, [[0, 24], [6, 22], [10, 8], [30, 7]]);
  slab(kit, STEEL, [0, 34, 0], [46, 10, 48]); slab(kit, RED, [2, 42, 0], [42, 9, 38]);
  slab(kit, STEEL, [-24, 72, 0], [10, 74, 48], [0, 0, 0.14]); slab(kit, RED, [-17, 72, 0], [8, 60, 36], [0, 0, 0.14]); slab(kit, RED, [-23, 112, 0], [12, 14, 28], [0, 0, 0.14]);
  for (const s of BOTH) { slab(kit, STEEL, [0, 58, s * 27], [40, 8, 11]); slab(kit, DARK, [12, 63, s * 27], [16, 3, 9]); for (const [k, c] of [CYAN, AMBER, LIME].entries()) kit.next().ball(c, [7 + k * 5, 65.4, s * 27], 1.9); }
  star(kit, BRASS, [-17.6, 113, 0], 7);
};
const helmConsole: Solid = (kit) => {
  slab(kit, STEEL, [-4, 20, 0], [40, 40, 74]); slab(kit, ORANGE, [16.6, 20, 0], [2, 7, 74]); slab(kit, DARK, [0, 3, 0], [44, 6, 78]);
  slab(kit, WHITE, [4, 46, 0], [52, 8, 92], [0, 0, -0.16]); slab(kit, DARK, [5, 51, 0], [42, 3, 84], [0, 0, -0.16]);
  for (const [z, c] of [[-28, LIME], [28, AMBER]] as const) { buttons(kit, 16, 51.6, z - 9, 3, [c, RED, CYAN]); buttons(kit, 7, 53.4, z - 9, 3, [WHITE, c]); }
  // Two horns to steer with.
  up(kit, DARK, 8, 0, 50, 66, 3.4); kit.next().rod(ORANGE, [[8, 78, -13], [8, 67, -11], [8, 65, 0], [8, 67, 11], [8, 78, 13]], 2.8);
  for (const z of [-31, 0, 31]) screen(kit, z ? CYAN : [48, 132, 190], [-18, 74, z], 26, z ? 22 : 30, 0.2);
  kit.next().ball(AMBER, [-13, 76, -3], [2, 5, 5]); ring(kit.next(), LAMP, [-12, 75, 0], 10, 'x', 0.9);
};
const starChart: Solid = (kit) => {
  kit.next(); lathe(kit, STEEL, [[0, 30], [8, 26], [14, 14], [36, 14], [42, 40], [50, 42]]); kit.next().limb(DARK, [0, 50, 0], [0, 52, 0], 37, 37);
  ring(kit.next(), CYAN, [0, 53, 0], 33, 'y', 1.6, 20);
  // The sun, and what goes round it, in light.
  kit.next().ball(AMBER, [0, 92, 0], 10);
  for (const [r, y, t, c, big] of [[20, 90, 0.6, [232, 132, 92], 4.4], [30, 95, 2.6, CYAN, 5.8], [40, 89, 4.4, VIOLET, 5]] as [number, number, number, Rgb, number][]) {
    ring(kit.next(), [92, 170, 214], [0, y, 0], r, 'y', 0.8, 22); kit.next().ball(c, [Math.cos(t) * r, y, Math.sin(t) * r], big);
    if (big > 5.5) ring(kit.next(), LAMP, [Math.cos(t) * r, y, Math.sin(t) * r], 10, 'y', 1, 12);
  }
};
const cryoPod: Solid = (kit) => {
  slab(kit, DARK, [-4, 5, 0], [56, 10, 62]);
  slab(kit, WHITE, [-16, 90, 0], [30, 166, 58], [0, 0, 0.05]); kit.next().ball(WHITE, [-18, 172, 0], [16, 14, 28]);
  // Someone sleeps behind the frost.
  kit.next().limb([96, 172, 206], [0, 32, 0], [-8, 146, 0], 21, 21); kit.ball([96, 172, 206], [-8, 146, 0], 21); kit.ball([96, 172, 206], [0, 32, 0], 21);
  kit.next().limb([58, 104, 142], [17, 50, 0], [12, 108, 0], 8, 10); kit.next().ball([224, 178, 148], [11, 130, 0], [5, 11, 9]); for (const s of BOTH) kit.next().limb(INK, [16, 131, s * 2], [16, 131, s * 5.6], 0.9, 0.9);
  for (const [y, z] of [[26, 13], [30, -14], [158, 12], [152, -15], [20, 0]] as const) kit.next().ball(LAMP, [12 - y * 0.05, y, z], [7, 9, 8]);
  for (const s of BOTH) kit.next().rod(STEEL, [[4, 14, s * 25], [0, 90, s * 26], [-6, 164, s * 22]], 3.4);
  slab(kit, ORANGE, [22, 11, 0], [10, 5, 40]); for (const [z, c] of [[-12, LIME], [0, LIME], [12, CYAN]] as const) kit.next().ball(c, [27, 13, z], 2.4);
};
const reactor: Solid = (kit) => {
  kit.next(); lathe(kit, DARK, [[0, 42], [10, 42], [18, 32], [28, 28]]); kit.next(); lathe(kit, DARK, [[200, 26], [212, 32], [224, 36], [236, 36]]);
  kit.next().limb([96, 232, 250], [0, 28, 0], [0, 200, 0], 13, 13); kit.next().limb(LAMP, [9, 34, 0], [9, 194, 0], 5, 5);
  for (const [k, y] of [54, 90, 126, 162].entries()) { ring(kit.next(), k % 2 ? STEEL : ORANGE, [0, y, 0], 24, 'y', 5, 16); }
  around(4, (c, s) => { kit.next().rod(STEEL, [[c * 34, 14, s * 34], [c * 38, 60, s * 38], [c * 38, 168, s * 38], [c * 32, 222, s * 32]], 4.4); kit.next().ball(ORANGE, [c * 39, 112, s * 39], 7); }, Math.PI / 4);
  slab(kit, WHITE, [40, 20, 0], [9, 30, 30], [0, 0, 0.3]); kit.next().spike(INK, [46, 14, 0], [44, 30, 0], 4);
};
const fuelTanks: Solid = (kit) => {
  slab(kit, DARK, [0, 5, 0], [48, 10, 88]);
  for (const s of BOTH) {
    kit.next().limb(WHITE, [0, 22, s * 22], [0, 96, s * 22], 20, 20); kit.ball(WHITE, [0, 96, s * 22], [20, 14, 20]); kit.next().limb(ORANGE, [0, 52, s * 22], [0, 68, s * 22], 20.8, 20.8);
    up(kit, STEEL, 0, s * 22, 108, 118, 5); ring(kit.next(), RED, [0, 120, s * 22], 8, 'y', 2.2);
    slab(kit, DARK, [20, 82, s * 22], [3, 12, 12]); kit.next().spike(AMBER, [22, 77, s * 22], [22, 88, s * 22], 4);
  }
  kit.next().rod(STEEL, [[14, 18, -22], [27, 14, -10], [27, 14, 10], [14, 18, 22]], 3.4);
};
const suitRack: Solid = (kit) => {
  slab(kit, DARK, [-6, 4, 0], [38, 8, 60]); slab(kit, STEEL, [-20, 66, 0], [6, 124, 12]); kit.next().rod(STEEL, [[-18, 96, -26], [-14, 104, 0], [-18, 96, 26]], 3);
  for (const s of BOTH) {
    kit.next().limb(WHITE, [-4, 58, s * 9], [-2, 18, s * 11], 10, 9.4); kit.next().ball(DARK, [3, 13, s * 11], [13, 7, 9]); kit.next().limb(ORANGE, [-3, 36, s * 10], [-3, 40, s * 10], 10.6, 10.6);
    kit.next().limb(WHITE, [-6, 96, s * 20], [0, 60, s * 27], 8.4, 7.4); kit.next().ball(DARK, [1, 53, s * 28], 7.4);
  }
  kit.next().ball(WHITE, [-4, 80, 0], [18, 25, 22]); slab(kit, STEEL, [13, 80, 0], [8, 18, 20]); for (const [z, c] of [[-5, RED], [0, LIME], [5, CYAN]] as const) kit.next().ball(c, [17.6, 84, z], 1.9);
  kit.next().limb(STEEL, [-4, 100, 0], [-4, 106, 0], 15, 14); kit.next().ball(WHITE, [-4, 121, 0], 19); kit.next().ball(AMBER, [5, 121, 0], [13, 11, 13]); kit.next().ball(LAMP, [16.6, 126, 5], [1.6, 3, 3]);
};
const cargoBox: Solid = (kit) => {
  slab(kit, STEEL, [0, 36, 0], [70, 64, 82]); for (const y of [20, 36, 52]) for (const s of BOTH) slab(kit, shade(STEEL, 0.8), [s * 35.4, y, 0], [2, 5, 66]);
  for (const x of BOTH) for (const z of BOTH) slab(kit, ORANGE, [x * 33, 36, z * 39], [10, 72, 10]);
  for (const y of [6, 66]) for (const s of BOTH) { slab(kit, ORANGE, [s * 33, y, 0], [8, 8, 72]); slab(kit, ORANGE, [0, y, s * 39], [58, 8, 8]); }
  slab(kit, DARK, [36.4, 44, 14], [3, 18, 24]); kit.next().ball(LIME, [38.4, 48, 8], 2.2); slab(kit, WHITE, [36.6, 38, -18], [2, 14, 20]);
};
const coffeeMachine: Solid = (kit) => {
  slab(kit, STEEL, [-4, 22, 0], [52, 44, 60]); slab(kit, DARK, [0, 46, 0], [60, 5, 66]);
  // The one that will escape: chrome, a tap, and steam.
  slab(kit, RED, [-12, 80, 0], [28, 60, 44]); kit.next().ball(RED, [-12, 110, 0], [14, 12, 22]); slab(kit, DARK, [4, 74, 0], [4, 34, 34]); slab(kit, STEEL, [6, 52, 0], [30, 5, 38]);
  kit.next().limb(STEEL, [2, 92, 0], [12, 90, 0], 4, 4); kit.limb(STEEL, [12, 90, 0], [12, 80, 0], 3.4, 2.6);
  kit.next(); lathe(kit, WHITE, [[55, 6], [57, 8], [68, 9]], 12); kit.next().limb([92, 58, 38], [12, 66, 0], [12, 68.6, 0], 7.4, 7.4); ring(kit.next(), WHITE, [12, 62, 11], 4, 'x', 1.4, 8);
  for (const [k, z] of [-3, 3].entries()) kit.next().rod(LAMP, [[12, 74, z], [14, 80, z + 2], [11, 86, z - 2 + k], [13, 92, z + 1]], 1.1);
  kit.next().ball(AMBER, [3, 104, -10], 3); kit.next().ball(LIME, [3, 104, 0], 3); kit.next().ball(CYAN, [3, 104, 10], 3);
  up(kit, STEEL, -12, 0, 120, 128, 4);
};
const toolCart: Solid = (kit) => {
  for (const x of [-20, 20]) for (const s of BOTH) kit.next().limb(DARK, [x, 6, s * 26 - 2], [x, 6, s * 26 + 2], 6, 6);
  slab(kit, RED, [0, 36, 0], [48, 48, 62]); for (const [k, y] of [20, 34, 48].entries()) { slab(kit, shade(RED, 0.8), [24.6, y, 0], [2, 11, 54]); slab(kit, STEEL, [26.4, y + 2, 0], [3, 3, 24 - k * 3]); }
  slab(kit, DARK, [0, 62, 0], [50, 5, 64]); for (const s of BOTH) slab(kit, RED, [0, 68, s * 31], [50, 9, 4]);
  kit.next().rod(STEEL, [[-22, 58, -24], [-36, 74, -24], [-36, 74, 24], [-22, 58, 24]], 3);
  // A wrench, a driver and a box of screws.
  kit.next().limb(STEEL, [-8, 67, -22], [4, 67, 8], 3, 3); for (const s of BOTH) kit.next().limb(STEEL, [4, 67, 8], [6 + s * 6, 67, 16], 3.4, 2.4);
  kit.next().limb(ORANGE, [14, 68, -18], [14, 68, -4], 4, 4); kit.limb(STEEL, [14, 68, -4], [14, 68, 10], 1.8, 1.6); slab(kit, BRASS, [-8, 70, 20], [16, 10, 14]);
};
const laserTurret: Solid = (kit) => {
  around(3, (c, s) => { kit.next().limb(DARK, [0, 30, 0], [c * 34, 4, s * 34], 6, 4.4); kit.next().ball(DARK, [c * 36, 4, s * 36], [9, 4, 9]); }, Math.PI);
  kit.next(); lathe(kit, STEEL, [[26, 13], [42, 15], [48, 22], [54, 22]]);
  kit.next().ball(WHITE, [-4, 70, 0], [25, 18, 22]); kit.next().limb(ORANGE, [-4, 70, -23], [-4, 70, 23], 8, 8);
  for (const s of BOTH) { kit.next().limb(STEEL, [12, 72, s * 11], [48, 74, s * 11], 5, 4); kit.next().limb(DARK, [30, 73, s * 11], [36, 73.4, s * 11], 6.4, 6.4); kit.next().ball(RED, [49, 74, s * 11], 4); }
  kit.next().ball(RED, [18, 80, 0], [4, 4.4, 4.4]); up(kit, DARK, -16, 0, 86, 104, 1.6); kit.next().ball(RED, [-16, 105, 0], 3);
};
const escapePod: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, DARK, [0, 7, s * 26], [64, 14, 12]); kit.next().limb(STEEL, [-14, 12, s * 26], [-10, 38, s * 20], 4, 4); kit.next().limb(STEEL, [14, 12, s * 26], [10, 38, s * 20], 4, 4); }
  kit.next().ball(WHITE, [0, 78, 0], [40, 50, 42]); ring(kit.next(), ORANGE, [0, 78, 0], 42, 'y', 5, 20);
  // Its hatch, with a round window.
  kit.next().limb(STEEL, [31, 84, 0], [41, 86, 0], 25, 22); kit.next().limb([60, 122, 168], [40, 86, 0], [43, 86.6, 0], 16, 15); kit.next().ball(LAMP, [43, 93, 6], [1.8, 4, 4]);
  around(8, (c, s) => kit.next().ball(DARK, [40, 85 + c * 20, s * 20], 2.2));
  kit.next(); lathe(kit, DARK, [[126, 9], [134, 12], [140, 6]]); kit.next().ball(RED, [0, 144, 0], 5); slab(kit, AMBER, [38, 50, 0], [5, 6, 22], [0, 0, -0.5]);
};
const steamPipes: Solid = (kit) => {
  for (const [z, r, c] of [[-30, 8, STEEL], [-8, 10, ORANGE], [16, 7, STEEL], [34, 6, [96, 142, 106]]] as [number, number, Rgb][]) { kit.next().limb(c, [-20, 0, z], [-20, 236, z], r, r); for (const y of [34, 118, 200]) kit.next().limb(DARK, [-20, y, z], [-20, y + 8, z], r + 2.4, r + 2.4); }
  kit.next().rod(STEEL, [[-20, 74, 16], [2, 74, 16], [6, 62, 16], [6, 0, 16]], 6);
  up(kit, DARK, 6, 16, 58, 66, 9); kit.next().limb(DARK, [-10, 158, -8], [2, 158, -8], 4, 4); ring(kit.next(), RED, [3, 158, -8], 15, 'x', 3); for (const t of [0, 1.05, 2.1]) kit.next().limb(RED, [3, 158 + Math.cos(t) * 14, -8 + Math.sin(t) * 14], [3, 158 - Math.cos(t) * 14, -8 - Math.sin(t) * 14], 1.8, 1.8);
  // It leaks a little.
  puffs(kit, STEAM, [[13, 78, 20, 6], [20, 84, 24, 8], [27, 93, 27, 8], [31, 102, 29, 6]]);
  kit.next().limb(WHITE, [-12, 96, 34], [-9, 96, 34], 9, 9); kit.next().limb(RED, [-8.4, 96, 34], [-8.4, 102, 38], 1.4, 1);
};
const orbLamp: Solid = (kit) => {
  kit.next(); lathe(kit, STEEL, [[0, 22], [6, 21], [12, 10], [18, 8]]); ring(kit.next(), CYAN, [0, 13, 0], 13, 'y', 2.2, 14);
  // It holds itself up.
  kit.next().ball([255, 246, 214], [0, 140, 0], 19); ring(kit.next(), BRASS, [0, 140, 0], 26, 'y', 2.6, 18); for (const s of BOTH) kit.next().ball(STEEL, [0, 140, s * 26], 4.4);
  for (const [y, r] of [[44, 9], [70, 6.4], [94, 4]] as const) ring(kit.next(), CYAN, [0, y, 0], r, 'y', 1.2, 10);
};
const growShelf: Solid = (kit) => {
  for (const x of BOTH) for (const z of BOTH) up(kit, WHITE, x * 18, z * 40, 0, 172, 3.4);
  for (const [k, y] of [22, 76, 130].entries()) {
    slab(kit, STEEL, [0, y, 0], [44, 7, 86]); slab(kit, [92, 64, 46], [0, y + 4.4, 0], [36, 3, 78]);
    for (let j = 0; j < 4; j++) {
      const z = -30 + j * 20; const green = shade(LEAF, 0.9 + ((j + k) % 3) * 0.2);
      if (k === 1) { up(kit, green, 0, z, y + 5, y + 20, 1.8); for (const [x, b, c] of [[5, 13, 0], [-5, 18, 3], [2, 22, -4]] as const) kit.next().ball(RED, [x, y + b, z + c], 4.4); kit.next().ball(green, [0, y + 26, z], [8, 5, 8]); }
      else around(5, (c, s) => kit.next().limb(green, [0, y + 5, z], [c * 11, y + 17 + (j % 2) * 5, z + s * 9], 3, 1.6), j);
    }
    slab(kit, VIOLET, [0, y + 47, 0], [30, 3, 76]);
  }
  slab(kit, WHITE, [0, 180, 0], [44, 7, 86]);
};

// ---------- the station ----------

const ticketMachine: Solid = (kit) => {
  slab(kit, DARK, [0, 4, 0], [38, 8, 42]); slab(kit, STEEL, [0, 48, 0], [24, 82, 30]);
  slab(kit, ORANGE, [0, 104, 0], [34, 42, 46], [0, 0, 0.1]); screen(kit, CYAN, [15, 112, 0], 16, 32, 0.1); for (const z of [-9, -3, 3, 9]) slab(kit, INK, [19.6, 112.4, z], [2, 9, 3], [0, 0, 0.1]);
  kit.next().ball(RED, [20, 94, -12], [3, 5, 5]);
  // The ticket: number 4,012.
  slab(kit, DARK, [19, 92, 8], [3, 3, 15]); kit.next().box(WHITE, [25, 82, 8], [2, 22, 12], [0, 0, 0.5]); kit.next().box(WHITE, [33, 64, 9], [2, 18, 12], [0, 0, -0.2]); slab(kit, INK, [27.4, 80, 8], [1, 2, 8], [0, 0, 0.5]);
  up(kit, STEEL, 0, 0, 126, 136, 3); kit.next().ball(AMBER, [0, 140, 0], 6);
};
const parkingSign: Solid = (kit) => {
  kit.next(); lathe(kit, DARK, [[0, 20], [5, 19], [9, 6]]); up(kit, STEEL, 0, 0, 8, 124, 4);
  slab(kit, [36, 92, 186], [0, 160, 0], [8, 72, 64]);
  for (const s of BOTH) {
    const x = s * 5.4;
    kit.next(); for (const [a, b] of [[[-30, 126], [30, 126]], [[30, 126], [30, 194]], [[30, 194], [-30, 194]], [[-30, 194], [-30, 126]]] as const) kit.limb(CYAN, [x, a[1], a[0]], [x, b[1], b[0]], 1.8, 1.8);
    kit.next(); const at = (across: number, y: number): V => [x, y, -s * across];
    const p: V[] = [at(-10, 138), at(-10, 184), at(6, 184), at(14, 178), at(14, 168), at(6, 161), at(-10, 161)]; for (let k = 1; k < p.length; k++) kit.limb(LAMP, p[k - 1]!, p[k]!, 4, 4);
  }
  kit.next().ball(AMBER, [0, 200, 0], [5, 5, 5]);
};
const cone: Solid = (kit) => {
  for (const [x, z, k] of [[6, -14, 1], [-10, 18, 1]] as const) { slab(kit, shade(ORANGE, 0.84), [x, 2.4, z], [30, 5, 30]); kit.next(); lathe(kit, ORANGE, [[4, 12], [18, 9]], x, z); lathe(kit, WHITE, [[18, 9], [28, 6.8]], x, z); lathe(kit, ORANGE, [[28, 6.8], [46 * k, 2.8]], x, z); }
};
const beacon: Solid = (kit) => {
  kit.next(); lathe(kit, DARK, [[0, 20], [6, 19], [10, 13]]); kit.next(); kit.limb(RED, [0, 10, 0], [0, 17, 0], 11, 9); kit.ball(RED, [0, 17, 0], [9, 7, 9]);
  kit.next().ball([255, 178, 160], [3, 20, 3], [3, 3, 3]); around(4, (c, s) => kit.next().rod(STEEL, [[c * 15, 8, s * 15], [c * 13, 22, s * 13], [0, 28, 0]], 1.4), 0.78);
};
const eggChair: Solid = (kit) => {
  kit.next(); lathe(kit, STEEL, [[0, 22], [4, 20], [8, 5], [20, 5]]);
  // An egg with an oval hole in its front: what is inside comes a little out of the shell, and a rim goes round it.
  kit.next().ball(WHITE, [-2, 70, 0], [30, 50, 32]);
  kit.next().ball(shade(WHITE, 0.62), [12, 70, 0], [18, 34, 22]);
  kit.next().rod(WHITE, Array.from({ length: 25 }, (_, k): V => { const t = (k / 24) * Math.PI * 2; const [y, z] = [Math.cos(t) * 31, Math.sin(t) * 19]; return [-1.4 + 30 * Math.sqrt(1 - (y / 50) ** 2 - (z / 32) ** 2), 70 + y, z]; }), 3.4);
  kit.next().ball(ORANGE, [21, 45, 0], [11, 8, 16]); kit.next().ball(shade(ORANGE, 0.9), [23, 64, 0], [7, 15, 14]);
};
const foldingChair: Solid = (kit) => {
  for (const s of BOTH) { kit.next().limb(STEEL, [18, 0, s * 22], [-12, 44, s * 22], 2.6, 2.6); kit.next().limb(STEEL, [-18, 0, s * 22], [14, 44, s * 22], 2.6, 2.6); kit.next().limb(STEEL, [-12, 40, s * 22], [-24, 92, s * 22], 2.6, 2.6); slab(kit, WHITE, [0, 62, s * 23], [36, 4, 7]); }
  for (let k = 0; k < 5; k++) { slab(kit, k % 2 ? WHITE : RED, [1, 44, -16 + k * 8], [32, 3, 7.6]); slab(kit, k % 2 ? WHITE : RED, [-20, 76, -16 + k * 8], [3, 30, 7.6], [0, 0, 0.22]); }
};
const planetModel: Solid = (kit) => {
  slab(kit, [116, 76, 46], [0, 22, 0], [46, 44, 46]); slab(kit, [146, 98, 60], [0, 46, 0], [54, 6, 54]); kit.next().limb(BRASS, [0, 48, 0], [0, 54, 0], 13, 9); up(kit, BRASS, 0, 0, 54, 74, 2.6);
  kit.next().ball(AMBER, [0, 84, 0], 12);
  for (const [r, y, t, c, big] of [[24, 78, 0.8, [222, 112, 76], 5.4], [34, 92, 3, [84, 150, 206], 7], [42, 82, 5, [198, 158, 108], 8.4]] as [number, number, number, Rgb, number][]) {
    const p: V = [Math.cos(t) * r, y, Math.sin(t) * r]; kit.next().rod(BRASS, [[0, 66, 0], [p[0], 66, p[2]], [p[0], y, p[2]]], 1.5); kit.next().ball(c, p, big); if (big > 8) ring(kit.next(), BRASS, p, 13, 'y', 1.6, 14);
  }
};
const energyFence: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, DARK, [0, 4, s * 45], [24, 8, 10]); slab(kit, STEEL, [0, 50, s * 45], [11, 92, 9]); slab(kit, ORANGE, [0, 98, s * 45], [13, 8, 10]); }
  for (const y of [22, 42, 62, 82]) { kit.next().limb(CYAN, [0, y, -41], [0, y, 41], 2.6, 2.6); for (const s of BOTH) kit.next().ball(LAMP, [0, y, s * 40], 4); }
};
const satellite: Solid = (kit) => {
  slab(kit, BRASS, [0, 66, 0], [32, 44, 30]); for (const y of [54, 78]) slab(kit, shade(BRASS, 0.76), [0, y, 0], [33, 3, 31]);
  for (const s of BOTH) { kit.next().limb(STEEL, [0, 66, s * 15], [0, 66, s * 22], 3, 3); slab(kit, [42, 74, 146], [0, 66, s * 35], [4, 40, 25], [0, 0, 0.5]); for (const z of [29, 41]) slab(kit, [124, 164, 220], [0, 66, s * z], [5, 40, 1.4], [0, 0, 0.5]); for (const x of BOTH) kit.next().limb(STEEL, [x * 10, 46, s * 10], [x * 22, 0, s * 20], 2.4, 2); }
  kit.next().limb(STEEL, [0, 88, 0], [4, 98, 0], 3, 3); kit.next().limb(WHITE, [4, 98, 0], [14, 110, 0], 5, 19); kit.next().limb(DARK, [13, 109, 0], [15, 111, 0], 16, 16); kit.next().limb(STEEL, [12, 107, 0], [27, 125, 0], 1.6, 1.4); kit.next().ball(RED, [28, 126, 0], 3.4);
};

// ---------- a far planet ----------

const eyePlant: Solid = (kit) => {
  around(6, (c, s, k) => kit.next().rod(shade(LEAF, 0.8 + (k % 2) * 0.3), [[c * 5, 3, s * 5], [c * 20, 17, s * 20], [c * 36, 6, s * 36]], 4.4), 0.3);
  for (const [bend, high, z, r] of [[[8, 60, 0], 116, 0, 15], [[-6, 40, 20], 74, 30, 9.4], [[-4, 34, -18], 62, -28, 8]] as [V, number, number, number][]) {
    const top: V = [high * 0.1, high, z]; kit.next().rod(LEAF, [[0, 3, z * 0.2], bend, [top[0] - 6, high - r, z]], r * 0.4);
    kit.next().ball(WHITE, top, r); kit.next().ball(BERRY, [top[0] + r * 0.72, high, z], [r * 0.46, r * 0.62, r * 0.62]); kit.next().ball(INK, [top[0] + r * 1.02, high, z], [r * 0.22, r * 0.34, r * 0.34]);
    around(5, (c, s) => kit.next().spike(shade(LEAF, 1.2), [top[0] - r * 0.5, high + c * r * 0.6, z + s * r * 0.6], [top[0] + r * 0.1, high + c * r * 1.5, z + s * r * 1.5], r * 0.26));
  }
};
const bubbleTree: Solid = (kit, kind) => {
  const c = ([[122, 206, 226], [226, 132, 200], [236, 186, 92]] as Rgb[])[kind]!; const bark: Rgb = [116, 82, 142];
  const [high, lean] = [[178, 14], [206, -18], [150, 8]][kind] as [number, number];
  kit.next().rod(bark, [[0, 0, 0], [lean * 0.2, high * 0.4, 6], [lean, high, 0]], 9); around(5, (a, b) => kit.next().limb(bark, [0, 12, 0], [a * 24, 1, b * 24], 6, 2.6), kind);
  around(5, (a, b, k) => { const to: V = [lean + a * (34 + (k % 2) * 6), high + 12 + (k % 3) * 14, b * (34 + (k % 2) * 6)]; const r = 18 + (k % 3) * 4; kit.next().rod(bark, [[lean, high - 10, 0], [lean + a * 18, high - 4, b * 18], [to[0], to[1] - r, to[2]]], 3.6); kit.next().ball(c, to, r); kit.next().ball(LAMP, [to[0] + r * 0.6, to[1] + r * 0.62, to[2] + r * 0.3], r * 0.2); }, kind * 0.5);
  kit.next().ball(shade(c, 1.1), [lean, high + 40, 0], 28); kit.next().ball(LAMP, [lean + 16, high + 56, 9], 5);
};
const curlFern: Solid = (kit) => {
  around(6, (c, s, k) => {
    const [far, high, r] = [16 + (k % 2) * 8, 54 + (k % 3) * 13, 12 - (k % 2) * 2]; const green = k % 2 ? BERRY : LEAF;
    // Up, and rolled in at its end.
    const curl = Array.from({ length: 10 }, (_, i): V => { const t = Math.PI - i * 0.62; const q = r * (1 - i * 0.075); const out = far + r + Math.cos(t) * q; return [c * out, high + Math.sin(t) * q, s * out]; });
    kit.next().rod(shade(green, 0.9 + (k % 3) * 0.14), [[c * 3, 2, s * 3], [c * far * 0.7, high * 0.5, s * far * 0.7], ...curl], 3.4);
  });
};
const glowShrooms: Solid = (kit) => {
  for (const [x, z, high, r, c] of [[-4, 4, 128, 32, [120, 216, 236]], [18, -26, 82, 21, [194, 138, 244]], [16, 28, 58, 16, [120, 216, 236]], [-24, -22, 40, 11, [194, 138, 244]]] as [number, number, number, number, Rgb][]) {
    kit.next().rod([226, 220, 206], [[x, 0, z], [x + 3, high * 0.5, z - 2], [x, high, z]], r * 0.22); kit.next().limb(shade(c, 0.7), [x, high - r * 0.1, z], [x, high, z], r * 0.86, r * 0.96);
    kit.next(); kit.ball(c, [x, high + 1, z], [r, r * 0.6, r]); around(5, (a, b, k) => kit.next().ball(LAMP, [x + a * r * 0.62, high + r * 0.46, z + b * r * 0.62], r * (0.1 + (k % 2) * 0.05)), z);
  }
};
const strangeEggs: Solid = (kit) => {
  kit.next().ball([112, 88, 128], [0, 2, 0], [40, 9, 40]); around(7, (c, s, k) => kit.next().rod([142, 106, 158], [[c * 12, 7, s * 12], [c * 28, 8, s * 28], [c * 42, 1, s * 42]], 3 + (k % 2)), 0.2);
  for (const [x, z, high, open] of [[6, 2, 27, 1], [-16, 19, 21, 0], [-14, -20, 23, 0], [22, -23, 17, 0], [22, 25, 16, 0]] as const) {
    kit.next().ball([148, 176, 96], [x, 6 + high * 0.86, z], [high * 0.66, high, high * 0.66]);
    for (const [a, b] of [[0.5, 0.4], [0.62, -0.3], [0.3, 0.05]] as const) kit.next().ball([196, 214, 126], [x + high * 0.56, 6 + high * (0.4 + a), z + b * high], high * 0.13);
    if (open) { around(4, (c, s) => kit.next().spike([176, 200, 112], [x + c * 8, 6 + high * 1.6, z + s * 8], [x + c * 21, 10 + high * 1.96, z + s * 21], 7), 0.6); kit.next().ball(BERRY, [x, 6 + high * 1.68, z], [11, 5, 11]); }
  }
};
const meteorite: Solid = (kit) => {
  const [rock, hot]: [Rgb, Rgb] = [[92, 82, 84], [255, 138, 48]];
  around(9, (c, s, k) => kit.next().ball(k % 2 ? DUST : shade(DUST, 0.86), [c * 37, 3, s * 37], [12, 8 + (k % 3) * 2, 12])); kit.next().ball([66, 56, 56], [0, 0, 0], [32, 4, 32]);
  kit.next().ball(rock, [0, 24, 0], [28, 25, 26]); for (const [x, y, z, r] of [[15, 34, 12, 12], [-14, 36, -10, 14], [10, 14, -18, 12], [-10, 16, 19, 11]] as const) kit.next().ball(shade(rock, 1.14), [x, y, z], r);
  kit.next().rod(hot, [[27, 18, -14], [28, 27, -4], [25, 34, 4], [28, 24, 15]], 2.2); kit.next().rod(hot, [[12, 47, -9], [4, 50, 2], [-8, 49, 8]], 2.2);
  puffs(kit, [176, 174, 178], [[-4, 56, 4, 6], [-1, 65, 6, 8], [3, 75, 8, 9], [0, 85, 7, 7], [-3, 92, 5, 5]]);
};
const crystalSpires: Solid = (kit) => {
  const c: Rgb = [112, 196, 238];
  for (const [x, z, high, r, lx, lz] of [[-4, 0, 196, 15, 6, -5], [16, 20, 128, 11, 16, 15], [14, -22, 146, 11, 12, -18], [-22, 20, 96, 9, -14, 13], [-20, -20, 74, 9, -16, -12], [30, -2, 62, 8, 14, 1]] as const) {
    const top: V = [x + lx, high * 0.8, z + lz]; kit.next().limb(r > 12 ? c : shade(c, 0.86), [x, 0, z], top, r, r * 0.92); kit.spike(shade(c, 1.24), top, [x + lx * 1.25, high, z + lz * 1.25], r * 0.94);
    kit.next().limb(LAMP, [x + r * 0.84, high * 0.12, z + 2], [x + lx + r * 0.7, high * 0.7, z + lz + 2], 1.6, 1.2);
  }
  kit.next().ball([104, 98, 122], [0, 1, 0], [40, 9, 40]);
};
const monolith: Solid = (kit) => {
  slab(kit, DUST, [0, 3, 0], [50, 8, 78]); slab(kit, [46, 50, 58], [0, 122, 0], [22, 236, 58]);
  // Signs that nobody can read.
  for (const [k, y] of [196, 164, 132, 100, 68].entries()) { const z = (k % 2) * 8 - 4; ring(kit.next(), VIOLET, [11.6, y, z], 7, 'x', 1.7, k % 2 ? 4 : 10); kit.next().limb(VIOLET, [11.6, y, z + 7], [11.6, y + (k % 3) * 5 - 5, z + 18], 1.7, 1.7); if (k % 2) kit.next().ball(VIOLET, [11.6, y, z - 14], 2.4); }
  for (const [x, z] of [[24, 34], [22, -36], [-20, 32]] as const) kit.next().ball(shade(DUST, 0.9), [x, 3, z], [13, 7, 13]);
};
const moonFlag: Solid = (kit) => {
  kit.next().ball(DUST, [0, 2, -22], [17, 7, 17]); up(kit, STEEL, 0, -22, 4, 172, 2.8); kit.next().ball(BRASS, [0, 174, -22], 4.4); kit.next().limb(STEEL, [0, 166, -22], [0, 166, 38], 1.8, 1.8);
  const wave = (k: number) => Math.sin(k * 0.9) * 2.4;
  for (let k = 0; k < 6; k++) kit.box([44, 82, 160], [wave(k), 145, -15 + k * 10], [3, 38, 10.6], [0, -Math.cos(k * 0.9) * 0.2, 0]);
  // A planet with a ring.
  for (const s of BOTH) { kit.next().ball(ORANGE, [s * 4, 146, 8], [2.4, 9.4, 9.4]); kit.next().limb(WHITE, [s * 6, 140, -8], [s * 6, 152, 24], 1.7, 1.7); for (const [y, z] of [[158, -10], [132, 30], [156, 32], [134, -9]] as const) kit.next().ball(LAMP, [s * 4, y, z], 1.7); }
  for (const [x, z] of [[24, 6], [32, 20], [18, 26]] as const) { kit.next().ball(shade(DUST, 0.76), [x, 0.5, z], [8, 1.4, 4.4]); }
};
const spaceProbe: Solid = (kit) => {
  around(4, (c, s) => { kit.next().rod(STEEL, [[c * 13, 40, s * 13], [c * 28, 26, s * 28], [c * 33, 4, s * 33]], 2.8); kit.next().limb(BRASS, [c * 33, 0, s * 33], [c * 33, 4, s * 33], 9, 6); }, 0.78);
  kit.next(); lathe(kit, BRASS, [[34, 16], [42, 24], [58, 24], [64, 16]]); kit.next().ball(WHITE, [0, 68, 0], [18, 14, 18]); kit.next().limb(INK, [15, 70, 0], [20, 71, 0], 7, 7); kit.next().ball(CYAN, [20, 71, 0], [3, 4.4, 4.4]);
  kit.next().rod(STEEL, [[18, 50, 12], [36, 56, 18], [42, 34, 20]], 2.4); for (const s of BOTH) kit.next().limb(DARK, [42, 34, 20], [44, 24, 20 + s * 5], 1.8, 1.4);
  up(kit, STEEL, -8, -6, 78, 112, 1.6); kit.next().ball(RED, [-8, 113, -6], 3.6); kit.next().limb(WHITE, [-6, 80, 12], [-2, 92, 16], 3, 13);
};
const crater: Solid = (kit) => {
  kit.next().limb([92, 88, 84], [0, 0, 0], [0, 1.6, 0], 34, 34); kit.next().limb([116, 111, 105], [-5, 1.4, 4], [-5, 2, 4], 22, 22);
  around(16, (c, s, k) => kit.next().ball(k % 3 ? [184, 178, 168] : [164, 158, 150], [c * 38, 1, s * 38], [8.4, 4.4, 8.4]));
};
const steamVent: Solid = (kit) => {
  kit.next(); lathe(kit, [142, 98, 86], [[0, 38], [12, 28], [26, 17], [34, 13]]); kit.next().limb(INK, [0, 33, 0], [0, 34.6, 0], 9.4, 9.4); kit.next().limb([255, 150, 70], [0, 34, 0], [0, 35, 0], 5.4, 5.4);
  for (const [x, z, r] of [[26, 20, 9], [-28, 14, 8], [6, -30, 9]] as const) kit.next().ball([122, 84, 76], [x, 3, z], [r, r * 0.7, r]);
  puffs(kit, STEAM, [40, 50, 61, 74, 88, 102, 116, 129].map((y, k) => [Math.sin(k * 1.2) * 5, y, Math.cos(k * 0.9) * 5, [6, 8, 10, 12, 14, 13, 11, 7][k]!] as const));
};

// ---------- who lives there ----------

const jellyClerk: Solid = (kit) => {
  // Blue, see-through, and proud of its hat.
  const c: Rgb = [92, 156, 230];
  for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; kit.next().ball(shade(c, 0.86 + (k % 2) * 0.12), [Math.cos(t) * 23, 6, Math.sin(t) * 23], [11, 7, 11]); }
  kit.next(); lathe(kit, c, [[4, 27], [26, 25], [58, 22]]); kit.ball(c, [0, 58, 0], [22, 24, 22]);
  for (const [y, z, r] of [[30, 13, 3.4], [22, -10, 4.4], [44, -14, 2.6]] as const) kit.next().ball(shade(c, 1.34), [21, y, z], [2.6, r, r]);
  for (const s of BOTH) { kit.next().ball(WHITE, [19, 62, s * 8], [5, 7, 6]); kit.next().ball(INK, [23.4, 62, s * 7.4], [1.8, 3, 2.6]); kit.next().rod(shade(c, 0.92), [[4, 44, s * 22], [16, 32, s * 30], [27, 36, s * 24]], 5); }
  kit.next().rod(INK, [[21.4, 49, -6], [22.6, 47, 0], [21.4, 49, 6]], 1.3);
  kit.next().limb([42, 52, 92], [0, 81, 0], [0, 85, 0], 13, 12); kit.next().limb([42, 52, 92], [0, 85, 0], [0, 94, 0], 9.4, 11); kit.next().limb(INK, [8, 83, 0], [17, 81, 0], 6, 5); kit.next().ball(BRASS, [10.6, 89, 0], 3);
  slab(kit, WHITE, [31, 40, -22], [2, 17, 13], [0, 0, 0.4]);
};
const helperRobot: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, DARK, [0, 9, s * 19], [40, 18, 11]); for (const x of [-11, 0, 11]) kit.next().limb(STEEL, [x, 9, s * 24], [x, 9, s * 26], 4.4, 4.4); }
  kit.next(); lathe(kit, WHITE, [[16, 17], [22, 22], [58, 22], [64, 18]]); kit.next().limb(ORANGE, [0, 50, 0], [0, 56, 0], 22.6, 22.6);
  slab(kit, DARK, [20, 36, 0], [6, 18, 22]); buttons(kit, 24, 40, -6, 2, [LIME, RED]); kit.next().limb(CYAN, [23.4, 31, -8], [23.4, 31, 8], 1.7, 1.7);
  kit.next(); kit.limb(STEEL, [0, 64, 0], [0, 68, 0], 9, 9); kit.next().ball(WHITE, [0, 78, 0], [19, 14, 19]); slab(kit, INK, [13, 79, 0], [14, 10, 25]); for (const s of BOTH) kit.next().ball(CYAN, [20.4, 80, s * 6.4], [1.8, 3.4, 3.4]);
  up(kit, STEEL, -6, 0, 90, 104, 1.5); kit.next().ball(RED, [-6, 105, 0], 3.4);
  for (const s of BOTH) { kit.next().rod(STEEL, [[0, 54, s * 23], [8, 42, s * 31], [24, 44, s * 28]], 3); kit.next().ball(ORANGE, [26, 44, s * 28], 4.6); }
  slab(kit, STEEL, [28, 51, 28], [22, 2.4, 22]); kit.next(); lathe(kit, RED, [[52, 4], [60, 5]], 28, 28);
};
const fluffHopper: Solid = (kit) => {
  const fur: Rgb = [222, 148, 92];
  for (const s of BOTH) kit.next().ball(shade(fur, 0.76), [10, 4, s * 9], [11, 4, 6]);
  kit.next().ball(fur, [0, 21, 0], [19, 18, 19]); around(12, (c, s, k) => kit.next().limb(shade(fur, 0.88 + (k % 3) * 0.12), [c * 13, 15 + (k % 4) * 7, s * 13], [c * 22, 12 + (k % 4) * 8, s * 22], 5, 1.4), 0.4);
  for (const s of BOTH) { kit.next().ball(WHITE, [16.4, 25, s * 6.6], [4.6, 6, 5.6]); kit.next().ball(INK, [20, 25, s * 6], [1.8, 3.4, 3]); kit.next().rod(shade(fur, 0.8), [[0, 36, s * 5], [-2, 47, s * 9], [3, 53, s * 13]], 1.5); kit.next().ball(LIME, [3, 54, s * 13.4], 3); }
  kit.next().ball([96, 52, 60], [20, 16, 0], [1.6, 1.8, 3]);
};
const spaceSlug: Solid = (kit) => {
  const [c, belly]: [Rgb, Rgb] = [[154, 198, 82], [232, 216, 148]];
  kit.next().rod(belly, [[-6, 3, -40], [0, 3, 0], [6, 3, 40]], 9); kit.next(); for (let k = 0; k < 8; k++) kit.ball(c, [-5 + k * 1.6, 10 + Math.sin(k * 0.45) * 7, -36 + k * 10], [11 + Math.sin(k * 0.45) * 4, 10 + Math.sin(k * 0.45) * 5, 9]);
  for (const [k, z] of [-28, -12, 4, 20].entries()) kit.next().ball(VIOLET, [-3 + k * 3, 25 + Math.sin(k + 0.6) * 3, z], [5, 3.4, 5]);
  kit.next().ball(shade(c, 1.12), [8, 16, 40], [11, 12, 9]); for (const s of BOTH) { kit.next().limb(c, [8 + s * 5, 24, 42], [9 + s * 9, 40, 46], 2.6, 2.2); kit.next().ball(WHITE, [9 + s * 9, 43, 47], 5); kit.next().ball(INK, [10 + s * 9, 43, 51], 2.4); }
  for (const [x, z, r] of [[-12, -46, 5], [-2, -48, 4]] as const) kit.next().ball(shade(LIME, 0.9), [x, 0.6, z], [r, 1.4, r]);
};

export const SPACE_BUILDS = madeOf({
  captainChair, helmConsole, starChart, cryoPod, reactor, fuelTanks, suitRack, cargoBox, coffeeMachine, toolCart, laserTurret, escapePod, steamPipes, orbLamp, growShelf, ticketMachine, parkingSign, cone, beacon, eggChair, foldingChair, planetModel, energyFence, satellite,
  eyePlant, bubbleTree, curlFern, glowShrooms, strangeEggs, meteorite, crystalSpires, monolith, moonFlag, spaceProbe, crater, steamVent, jellyClerk, helperRobot, fluffHopper, spaceSlug,
} satisfies Partial<Record<Thing, Solid>>, [
  ['glow', [CYAN, VIOLET, LIME, AMBER, LAMP]],
  ['metal', [STEEL, BRASS]],
], {
  captainChair: [['leather', [RED]], ['metal', [DARK]]],
  helmConsole: [['glow', [[48, 132, 190]]], ['paint', [WHITE, ORANGE, RED]]],
  parkingSign: [['paint', [[36, 92, 186]]], ['metal', [DARK]]],
  energyFence: [['paint', [ORANGE]], ['metal', [DARK]]],
  starChart: [['glow', [[232, 132, 92], [92, 170, 214]]]],
  cryoPod: [['paint', [WHITE, ORANGE]], ['slime', [LAMP, [96, 172, 206]]], ['skin', [[224, 178, 148]]]],
  reactor: [['glow', [[96, 232, 250]]], ['metal', [DARK]], ['paint', [ORANGE, WHITE]]],
  suitRack: [['slime', [AMBER]], ['paint', [WHITE, ORANGE]]],
  coffeeMachine: [['paint', [RED, WHITE]], ['slime', [[92, 58, 38]]]],
  laserTurret: [['paint', [WHITE, ORANGE]], ['metal', [DARK]], ['glow', [RED]]],
  escapePod: [['paint', [WHITE, ORANGE]], ['slime', [[60, 122, 168]]], ['glow', [RED]]],
  steamPipes: [['paint', [ORANGE, [96, 142, 106], RED]], ['metal', [DARK]], ['cloth', [STEAM]]],
  orbLamp: [['glow', [[255, 246, 214]]]],
  growShelf: [['paint', [WHITE]], ['leaf', [LEAF]], ['stone', [[92, 64, 46]]], ['hide', [RED]]],
  cone: [['paint', [ORANGE, WHITE]]],
  beacon: [['glow', [RED, [255, 178, 160]]]],
  eggChair: [['paint', [WHITE]], ['leather', [ORANGE]]],
  foldingChair: [['metal', [STEEL]]],
  planetModel: [['wood', [[116, 76, 46], [146, 98, 60]]], ['stone', [[222, 112, 76], [84, 150, 206], [198, 158, 108]]]],
  satellite: [['glow', [RED]], ['scale', [[42, 74, 146]]], ['paint', [WHITE]]],
  eyePlant: [['leaf', [LEAF]], ['slime', [WHITE, BERRY, INK]]],
  bubbleTree: [['wood', [[116, 82, 142]]], ['slime', [[122, 206, 226], [226, 132, 200], [236, 186, 92]]]],
  curlFern: [['leaf', [LEAF, BERRY]]],
  glowShrooms: [['glow', [[120, 216, 236], [194, 138, 244]]], ['hide', [[226, 220, 206]]]],
  strangeEggs: [['slime', [[148, 176, 96], [196, 214, 126], BERRY]], ['hide', [[112, 88, 128], [142, 106, 158], [176, 200, 112]]]],
  meteorite: [['stone', [DUST, [92, 82, 84], [66, 56, 56]]], ['glow', [[255, 138, 48]]], ['cloth', [[176, 174, 178]]]],
  crystalSpires: [['glow', [[112, 196, 238]]], ['stone', [[104, 98, 122]]]],
  monolith: [['stone', [DUST, [46, 50, 58]]]],
  moonFlag: [['stone', [DUST]], ['cloth', [[44, 82, 160], ORANGE, WHITE]]],
  spaceProbe: [['slime', [INK]], ['glow', [RED]], ['paint', [WHITE]]],
  crater: [['stone', [[92, 88, 84], [116, 111, 105], [184, 178, 168]]]],
  steamVent: [['stone', [[142, 98, 86], [122, 84, 76]]], ['glow', [[255, 150, 70]]], ['cloth', [STEAM]]],
  jellyClerk: [['slime', [[92, 156, 230]]], ['eye', [INK]]],
  helperRobot: [['paint', [WHITE, ORANGE]], ['glow', [RED]]],
  fluffHopper: [['fur', [[222, 148, 92]]], ['eye', [INK]]],
  spaceSlug: [['slime', [[154, 198, 82], [232, 216, 148]]], ['eye', [INK]]],
  fuelTanks: [['paint', [WHITE, ORANGE, RED]]],
  toolCart: [['paint', [RED, ORANGE]]],
  ticketMachine: [['paint', [ORANGE]]],
  cargoBox: [['paint', [ORANGE, WHITE]]],
});

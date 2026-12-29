/** What stands on a pirate's ship, on an island and in a cave of the sea: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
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
const IRON: Rgb = [92, 98, 110];
const DARK_IRON: Rgb = [58, 62, 72];
const GOLD: Rgb = [232, 184, 62];
const BRASS: Rgb = [206, 160, 62];
const PAPER: Rgb = [236, 224, 194];
const INK: Rgb = [38, 34, 34];
const RED: Rgb = [178, 48, 42];
const ROPE: Rgb = [198, 168, 116];
const SAND: Rgb = [217, 200, 132]; // Of no stuff that is painted (dye.ts): what lies on it is.
const STONE: Rgb = [142, 138, 126];
const LEAF: Rgb = [74, 142, 62];
const BAMBOO: Rgb = [206, 176, 92];
const SHELL: Rgb = [242, 218, 204];
const CORAL: Rgb = [226, 92, 92];

const eyes = (kit: Shaper, x: number, y: number, z: number, r = 1.7) => { for (const s of BOTH) kit.next().ball(INK, [x, y, s * z], r); };
/** A leaf as long as an arm, with its fingers to both sides: from `at`, that way, and down at its end. */
const frond = (kit: Shaper, c: Rgb, [x, y, z]: V, turn: number, long: number, rise: number, fall: number) => {
  const on = (t: number): V => [x + Math.cos(turn) * long * t, y + rise * Math.sin(t * Math.PI * 0.8) - fall * t * t, z + Math.sin(turn) * long * t];
  const rib = [0, 0.25, 0.5, 0.75, 1].map(on);
  kit.next().rod(shade(c, 0.8), rib, 1.7);
  for (let k = 1; k < 9; k++) {
    const t = k / 9; const [a, b, d] = on(t); const wide = long * 0.4 * Math.sin(Math.min(1, t * 1.3 + 0.16) * Math.PI * 0.86);
    for (const s of BOTH) kit.limb(k % 2 ? c : shade(c, 1.14), [a, b, d], [a + Math.cos(turn + s * 0.95) * wide, b - wide * 0.52, d + Math.sin(turn + s * 0.95) * wide], 3, 0.8);
  }
};
const coin = (kit: Shaper, x: number, y: number, z: number, k: number) => kit.limb(shade(GOLD, 0.9 + (k % 4) * 0.1), [x, y, z], [x + (k % 3) * 0.6, y + 1.8, z + ((k * 2) % 3) * 0.6], 4, 4);
const coconut = (kit: Shaper, [x, y, z]: V, r = 8.4) => { kit.next().ball([112, 74, 44], [x, y, z], r); for (const [a, b] of [[0.3, 0.3], [0.3, -0.3], [-0.24, 0]] as const) kit.next().ball([58, 38, 26], [x + r * 0.9, y + a * r, z + b * r], r * 0.17); };

// ---------- the island ----------

const palmTree: Solid = (kit, kind) => {
  const [high, lean] = [[236, 26], [198, -30], [262, 12]][kind] as [number, number];
  const bend = (t: number): V => [lean * 0.3 * t, high * t, lean * t * t];
  const bark: Rgb = [150, 116, 78];
  for (let k = 0; k < 9; k++) { const [a, b] = [bend(k / 9), bend((k + 1) / 9)]; kit.next().limb(shade(bark, k % 2 ? 0.9 : 1.04), a, b, 9.6 - k * 0.55, 7.8 - k * 0.5); }
  kit.next().ball(bark, [0, 2, 0], [14, 5, 14]);
  const top = bend(1);
  around(8, (_, __, k) => frond(kit, shade(LEAF, 0.86 + (k % 3) * 0.14), top, (k / 8) * Math.PI * 2 + kind * 0.4, 60 - (k % 2) * 8, 20 + (k % 3) * 7, 44 + (k % 2) * 12));
  for (const [x, z] of [[7, 5], [-5, 7], [2, -8]] as const) coconut(kit, [top[0] + x, top[1] - 8, top[2] + z], 6);
};
const jungleFern: Solid = (kit) => { around(9, (_, __, k) => frond(kit, shade(LEAF, 0.8 + (k % 3) * 0.16), [0, 5, 0], (k / 9) * Math.PI * 2 + 0.2, 42 + (k % 2) * 6, 46 + (k % 3) * 9, 22 + (k % 2) * 10)); };
const bananaPlant: Solid = (kit) => {
  const stem: Rgb = [148, 164, 84];
  up(kit, stem, 0, 0, 0, 96, 9, 6.4);
  for (const s of [0.4, 2.2, 4]) kit.next().limb(shade(stem, 0.84), [Math.cos(s) * 7, 2, Math.sin(s) * 7], [Math.cos(s) * 5, 76, Math.sin(s) * 5], 3.4, 2);
  // Long whole leaves, that bend over.
  around(7, (c, s, k) => {
    const [far, lift] = [44 + (k % 2) * 6, 62 + (k % 3) * 12]; const green = shade(LEAF, 0.94 + (k % 3) * 0.13);
    const mid: V = [c * far * 0.5, 92 + lift, s * far * 0.5]; const end: V = [c * far, 92 + lift * 0.34, s * far];
    kit.next().rod(shade(green, 1.2), [[0, 92, 0], [c * far * 0.2, 92 + lift * 0.7, s * far * 0.2], mid, [c * far * 0.8, 92 + lift * 0.84, s * far * 0.8], end], 1.5);
    // Its blade, wide in the middle and pointed, on both halves of the bent rib.
    for (const [from, to, outline] of [[[c * far * 0.2, 92 + lift * 0.7, s * far * 0.2], mid, [[2, 0], [13, 0.4], [17, 1], [-17, 1], [-13, 0.4], [-2, 0]]], [mid, end, [[17, 0], [15, 0.55], [7, 0.95], [-7, 0.95], [-15, 0.55], [-17, 0]]]] as [V, V, [number, number][]][]) {
      const along: V = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]; const long = Math.hypot(...along);
      kit.next().plate(green, outline.map(([a, b]): [number, number] => [a, b * long]), from, along, [-s, 0, c], 1.4);
    }
  });
  for (let row = 0; row < 3; row++) around(5, (c, s) => kit.next().limb([242, 206, 72], [16 + c * 6, 84 - row * 11, 8 + s * 6], [16 + c * 9, 94 - row * 11, 8 + s * 9], 3, 2.2), row * 0.6);
  kit.next().limb([138, 52, 84], [16, 58, 8], [17, 44, 9], 5.4, 2);
};
const driftwood: Solid = (kit) => {
  const pale: Rgb = [176, 160, 136];
  kit.next().rod(pale, [[8, 9, -46], [-4, 11, -18], [4, 12, 12], [-6, 20, 40]], 8);
  kit.next().limb(pale, [-6, 20, 40], [-10, 34, 48], 6, 2);
  kit.next().limb(shade(pale, 0.86), [0, 14, 4], [22, 38, 16], 4.4, 1.6); kit.next().limb(shade(pale, 0.86), [-2, 14, -14], [-20, 34, -26], 4, 1.4); kit.next().limb(shade(pale, 0.9), [12, 26, 10], [26, 28, 4], 2.4, 1);
  for (const s of BOTH) kit.next().rod(shade(pale, 0.72), [[12 - s, 14 + s * 3, -38], [4, 16 + s * 3, -10], [10, 16 + s * 3, 14]], 1);
  for (const [x, z] of [[18, -20], [-18, 16], [16, 34]] as const) kit.next().ball(SAND, [x, 1, z], [13, 3, 10]);
};
const shells: Solid = (kit) => {
  // A star of the sea, a fan and a horn.
  around(5, (c, s) => kit.next().limb([232, 126, 66], [16, 4, -20], [16 + c * 17, 2.4, -20 + s * 17], 5.4, 2), 0.3);
  kit.next().ball([244, 158, 92], [16, 5.4, -20], 4);
  for (let k = -3; k <= 3; k++) kit.next().limb(k % 2 ? [236, 178, 164] : SHELL, [-24, 3, 20], [-24 + Math.cos(k * 0.36) * 24, 6, 20 + Math.sin(k * 0.36) * 24], 1.6, 4.4);
  for (let k = 0; k < 6; k++) kit.next().ball(k % 2 ? SHELL : [200, 164, 140], [20 - k * 4.6, 7 - k * 0.7, 27 + k * 2.2], 8.4 - k * 1.2);
  for (const [x, z] of [[-20, -24], [-8, -6], [34, 8]] as const) kit.next().ball(SAND, [x, 0.6, z], [9, 2, 7]);
};
const stoneHead: Solid = (kit) => {
  const dark = shade(STONE, 0.72);
  slab(kit, STONE, [-3, 50, 0], [40, 100, 50]);
  slab(kit, STONE, [-4, 120, 0], [42, 54, 46]);
  slab(kit, shade(STONE, 0.9), [-4, 150, 0], [36, 12, 42]);
  // Its brow, its long nose, its chin.
  slab(kit, shade(STONE, 1.1), [19, 126, 0], [14, 12, 50]);
  kit.next().limb(shade(STONE, 1.08), [20, 124, 0], [27, 88, 0], 5, 8.4);
  slab(kit, shade(STONE, 1.06), [18, 74, 0], [13, 5, 28]); slab(kit, dark, [18.4, 69.4, 0], [10, 3.4, 26]); slab(kit, shade(STONE, 1.04), [18, 64.6, 0], [13, 5, 26]);
  slab(kit, shade(STONE, 1.04), [16, 52, 0], [14, 15, 38]);
  for (const s of BOTH) { slab(kit, dark, [18.6, 112, s * 13], [4, 13, 13]); slab(kit, shade(STONE, 0.94), [-3, 98, s * 26], [15, 46, 7]); }
  for (const [x, y, z, r] of [[14, 154, 12, 8], [-14, 156, -8, 10], [16, 20, -20, 9]] as const) kit.next().ball([104, 140, 74], [x, y, z], [r, r * 0.4, r]);
};
const totemPole: Solid = (kit) => {
  const face = (y: number, c: Rgb, wing: boolean) => {
    kit.next().limb(c, [0, y, 0], [0, y + 62, 0], 21, 21);
    for (const s of BOTH) { kit.next().limb(PAPER, [14, y + 42, s * 9.4], [20, y + 42, s * 9.4], 7, 6.4); kit.next().ball(INK, [21, y + 42, s * 9.4], 3.2); }
    kit.next().limb(BRASS, [18, y + 36, 0], [31, y + 27, 0], 6, 2.4);
    slab(kit, INK, [18.6, y + 15, 0], [6, 10, 25]); for (const z of [-8, 0, 8]) slab(kit, PAPER, [21, y + 17.4, z], [3, 5, 5]);
    if (wing) for (const s of BOTH) for (let k = 0; k < 4; k++) kit.next().limb(k % 2 ? RED : BRASS, [0, y + 44 - k * 7, s * 18], [-3, y + 52 - k * 13, s * (48 - k * 5)], 4.4, 3);
  };
  up(kit, DARK_OAK, 0, 0, 0, 12, 25);
  face(12, [92, 132, 82], false); face(78, [186, 88, 44], true); face(144, [74, 124, 148], false);
  kit.next().limb(DARK_OAK, [0, 206, 0], [0, 213, 0], 24, 24);
  around(7, (c, s, k) => kit.next().limb(k % 2 ? RED : BRASS, [c * 12, 212, s * 12], [c * 20, 240 - Math.abs(s) * 6, s * 20], 4, 1.4));
};
const bambooTorch: Solid = (kit) => {
  for (let k = 0; k < 5; k++) { up(kit, shade(BAMBOO, k % 2 ? 0.94 : 1.06), 0, 0, k * 27, k * 27 + 26, 4.6); kit.next().limb(shade(BAMBOO, 0.7), [0, k * 27 + 25, 0], [0, k * 27 + 28, 0], 5.6, 5.6); }
  around(6, (c, s) => kit.next().limb(BAMBOO, [c * 4, 128, s * 4], [c * 12, 156, s * 12], 2.4, 2.2));
  kit.next(); lathe(kit, DARK_OAK, [[134, 4], [150, 9.6], [154, 9.6]]);
  ring(kit.next(), ROPE, [0, 140, 0], 8, 'y', 1.8);
  for (const [r, y0, y1, c] of [[8.4, 154, 184, [240, 124, 40]], [5.4, 156, 174, [255, 214, 96]]] as [number, number, number, Rgb][]) { kit.next().ball(c, [0, y0 + 3, 0], [r, 7, r]); kit.spike(c, [0, y0 + 5, 0], [2, y1, 1], r * 0.94); }
  kit.next().ball(SAND, [0, 0, 0], [14, 5, 14]);
};
const treasureMark: Solid = (kit) => {
  for (const s of BOTH) kit.next().limb(RED, [-27, 1.6, -27 * s], [27, 1.6, 27 * s], 6.4, 5.4);
  for (const [x, z] of [[-40, 6], [-34, -10], [38, -8]] as const) kit.next().ball(shade(SAND, 0.94), [x, 0.6, z], [10, 2.6, 7]);
};
const messageBottle: Solid = (kit) => {
  const glass: Rgb = [92, 158, 118];
  kit.next().ball(SAND, [-4, 1, 0], [32, 5, 36]);
  kit.next().limb(glass, [0, 11, -24], [0, 13, 10], 10, 10); kit.limb(glass, [0, 13, 10], [0, 14, 20], 10, 4.4); kit.limb(glass, [0, 14, 20], [0, 15, 32], 4.2, 4.2);
  kit.next().limb([176, 126, 76], [0, 15, 32], [0, 15.4, 38], 4, 4.6);
  kit.next().limb(PAPER, [6, 15.6, -18], [6, 17, 7], 5.6, 5.6); kit.next().limb(RED, [6.4, 16, -7], [6.4, 16.2, -4], 6.2, 6.2);
};

// ---------- the cave and the sea ----------

const coral: Solid = (kit, kind) => {
  const c = ([CORAL, [236, 138, 74], [196, 96, 172]] as Rgb[])[kind]!;
  const branch = (at: V, way: number, high: number, r: number, left: number) => {
    const to: V = [at[0] + Math.cos(way) * high * 0.42, at[1] + high, at[2] + Math.sin(way) * high * 0.52];
    kit.next().limb(shade(c, 0.86 + left * 0.1), at, to, r, r * 0.74); kit.ball(shade(c, 1.1), to, r * 0.8);
    if (left) for (const s of BOTH) branch(to, way + s * 1.05, high * 0.66, r * 0.7, left - 1);
  };
  for (const [k, way] of [0.4, 2.3, 4.3].entries()) branch([Math.cos(way) * 9, 2, Math.sin(way) * 11], way, 30 + ((k + kind) % 3) * 5, 5.4, 2);
  kit.next().ball(STONE, [0, 3, 0], [24, 8, 26]);
  around(7, (a, b, k) => { kit.next().limb(shade(c, k % 2 ? 0.9 : 1.1), [a * 6, 6, b * 6], [a * 23, 19 + (k % 3) * 5, b * 25], 5, 3.4); kit.ball(shade(c, 1.16), [a * 23, 19 + (k % 3) * 5, b * 25], 4.4); }, 0.2);
  if (kind) { kit.next().ball(shade(c, 0.9), [22, 10, 22], [12, 11, 12]); around(6, (a, b) => kit.next().ball(shade(c, 1.14), [22 + a * 9, 15, 22 + b * 9], 2)); }
};
const seaweed: Solid = (kit) => {
  for (const [k, [x, z]] of ([[0, 0], [10, 16], [-12, 14], [14, -14], [-10, -18], [2, 28], [0, -30]] as const).entries()) {
    const [high, green] = [78 + ((k * 13) % 5) * 12, shade([92, 126, 54], 0.86 + (k % 3) * 0.16)];
    kit.next().rod(green, Array.from({ length: 7 }, (_, i): V => [x + Math.sin(i * 1.1 + k) * 5, (i / 6) * high, z + Math.cos(i * 1.2 + k * 2) * 6]), 2.2);
    for (let i = 1; i < 7; i++) { const s = i % 2 ? 1 : -1; const [a, y, b] = [x + Math.sin(i * 1.1 + k) * 5, (i / 6) * high, z + Math.cos(i * 1.2 + k * 2) * 6]; kit.next().limb(shade(green, 1.16), [a, y, b], [a + 4, y + 9, b + s * 12], 4, 1.2); }
  }
};
const giantClam: Solid = (kit) => {
  const [out, lip]: Rgb[] = [[128, 146, 158], [106, 72, 164]];
  const half = (tip: number, c: Rgb) => { for (let k = -3; k <= 3; k++) { const a = k * 0.36; const lip: V = [Math.cos(a) * 27, tip - Math.abs(k) * 1.8, Math.sin(a) * 50]; kit.next().limb(shade(c, k % 2 ? 0.88 : 1.08), [-26, 13, k * 2.6], lip, 6, 11.6); kit.ball(shade(c, k % 2 ? 0.88 : 1.08), lip, 11.6); } };
  half(12, out!); half(80, shade(out!, 1.1));
  kit.next().ball(lip!, [-4, 21, 0], [27, 9, 34]);
  for (let k = -3; k <= 3; k++) { const a = k * 0.36; kit.next().ball(shade(lip!, 1.24), [Math.cos(a) * 26, 24, Math.sin(a) * 45], [6, 4, 7.4]); }
  kit.next().ball([250, 244, 236], [12, 33, 0], 9); kit.next().ball([255, 255, 255], [18, 37, 3], 2.4);
};
const fishingNet: Solid = (kit) => {
  for (const s of BOTH) { up(kit, DARK_OAK, 0, s * 42, 0, 124, 4, 3.4); kit.next().ball(DARK_OAK, [0, 124, s * 42], 4.6); }
  const on = (y: number, t: number): V => [Math.sin(t * Math.PI) * 5, y - Math.sin(t * Math.PI) * 20 * (y / 112), -42 + t * 84];
  for (const y of [112, 88, 64, 40]) kit.next().rod(y === 112 ? OAK : ROPE, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => on(y, t)), y === 112 ? 2 : 1.3);
  for (let k = 1; k < 9; k++) kit.next().rod(ROPE, [112, 88, 64, 40].map((y) => on(y, k / 9)), 1.2);
  for (const t of [0.14, 0.4, 0.66, 0.9]) { const [x, y, z] = on(112, t); kit.next().ball(RED, [x + 3, y - 2, z], 5); }
  kit.next().ball([112, 156, 186], [7, 58, 9], [4, 7, 13]); kit.spike([112, 156, 186], [7, 58, 20], [7, 58, 32], 6); kit.next().ball(INK, [10.4, 60, 0], 1.4);
};
const divingSuit: Solid = (kit) => {
  const cloth: Rgb = [178, 150, 104];
  slab(kit, DARK_OAK, [0, 4, 0], [44, 8, 48]); up(kit, DARK_OAK, -13, 0, 4, 104, 3.4);
  for (const s of BOTH) { kit.next().limb(cloth, [0, 54, s * 9], [0, 14, s * 11], 9, 8.4); kit.next().ball(DARK_IRON, [6, 11, s * 11], [14, 7, 8]); kit.next().limb(cloth, [0, 88, s * 18], [6, 58, s * 28], 7.6, 6.4); kit.next().ball(DARK_OAK, [8, 53, s * 28], 6.4); }
  kit.next().ball(cloth, [0, 72, 0], [16, 24, 21]);
  slab(kit, DARK_IRON, [15, 72, 0], [5, 15, 18]);
  kit.next().limb(BRASS, [0, 90, 0], [0, 98, 0], 21, 17);
  kit.next().ball(BRASS, [0, 113, 0], 19);
  for (const [x, z] of [[17, 0], [4, 17], [4, -17]] as const) { const long = Math.hypot(x, z); const [a, b] = [x / long, z / long]; kit.next().limb(shade(BRASS, 0.8), [a * 15, 114, b * 15], [a * 21, 114, b * 21], 9, 9); kit.next().limb([116, 170, 190], [a * 21, 114, b * 21], [a * 22, 114, b * 22], 6.4, 6.4); }
  kit.next().rod(DARK_IRON, [[-14, 122, 4], [-28, 112, 10], [-26, 70, 24], [-8, 30, 38], [10, 6, 38]], 2.8);
};

// ---------- on board ----------

const hammock: Solid = (kit) => {
  for (const s of BOTH) { up(kit, OAK, 0, s * 46, 0, 94, 4.6, 4); kit.next().ball(DARK_OAK, [0, 95, s * 46], 5.4); }
  const cloth: Rgb = [226, 210, 172];
  const at = (t: number) => 84 - Math.sin(t * Math.PI) * 44;
  for (let k = 0; k < 9; k++) { const [t, n] = [0.12 + k * 0.0845, 0.12 + (k + 1) * 0.0845]; const wide = 7 + Math.sin(((k + 0.5) / 9) * Math.PI) * 15; for (const x of [-1, -0.34, 0.34, 1]) kit.limb(k % 2 ? RED : cloth, [x * wide, at(t) + Math.abs(x) * wide * 0.4, -46 + t * 92], [x * wide, at(n) + Math.abs(x) * wide * 0.4, -46 + n * 92], 5.6, 5.6); }
  for (const s of BOTH) for (const x of [-9, 0, 9]) kit.next().limb(ROPE, [0, 84, s * 44], [x, at(0.12) + 3, s * 35], 1.3, 1.1);
  kit.next().ball(PAPER, [0, 60, -25], [13, 6, 9]);
};
const chartTable: Solid = (kit) => {
  for (const x of [-28, 28]) for (const s of BOTH) up(kit, DARK_OAK, x, s * 38, 0, 46, 4.4);
  slab(kit, OAK, [0, 49, 0], [72, 6, 94]);
  slab(kit, PAPER, [2, 53, 4], [54, 1.6, 68], [0, 0.06, 0]);
  // An island, the way there, and the red cross.
  for (const [x, z, a, b] of [[-8, -12, 9, 13], [10, 22, 7, 10], [-14, 24, 5, 6]] as const) kit.next().ball([126, 152, 92], [x, 53.4, z], [a, 1.6, b]);
  for (const [x, z] of [[14, -14], [16, -4], [13, 6], [6, 11], [-3, 12]] as const) kit.next().ball(INK, [x, 54.4, z], 1.5);
  for (const s of BOTH) kit.next().limb(RED, [-15, 54.6, 19 - s * 5], [-7, 54.6, 19 + s * 5], 1.6, 1.6);
  for (const z of [-32, 40]) kit.next().limb(shade(PAPER, 0.9), [-26, 55, z], [28, 55, z - 3], 3, 3);
  kit.next().limb(BRASS, [22, 53, -36], [22, 57, -36], 7.4, 7.4); kit.next().limb([240, 236, 226], [22, 57, -36], [22, 57.8, -36], 6, 6); kit.next().limb(RED, [17, 58.4, -36], [27, 58.4, -35], 1, 0.6);
  up(kit, PAPER, -24, -34, 52, 66, 3.4); kit.next().spike([255, 214, 90], [-24, 66, -34], [-24, 75, -34], 2.4);
};
const barrelTable: Solid = (kit) => {
  kit.next(); lathe(kit, OAK, [[0, 21], [14, 25], [30, 27], [46, 25], [58, 21]]);
  for (const y of [9, 49]) kit.next().limb(IRON, [0, y - 2.4, 0], [0, y + 2.4, 0], y > 20 ? 25.4 : 24.6, y > 20 ? 25 : 25.4);
  kit.next().limb(DARK_OAK, [0, 58, 0], [0, 64, 0], 41, 41); kit.next().limb(PALE_OAK, [0, 64, 0], [0, 65.4, 0], 38, 38);
  for (const [x, z] of [[18, 12], [-12, -18]] as const) { kit.next().limb(OAK, [x, 65, z], [x, 80, z], 6.4, 6); kit.next().ball(PAPER, [x, 80.6, z], [6.4, 3, 6.4]); ring(kit.next(), OAK, [x, 73, z + 8], 4.4, 'x', 1.4, 8); }
  up(kit, [74, 112, 84], -14, 16, 65, 82, 5.6); kit.limb([74, 112, 84], [-14, 82, 16], [-14, 94, 16], 2.4, 2);
  for (const [x, z] of [[14, -14], [18, -9]] as const) slab(kit, PAPER, [x, 68, z], [5, 5, 5], [0, x, 0]);
};
const treasureHeap: Solid = (kit) => {
  kit.next().ball(shade(GOLD, 0.8), [0, 2, 0], [42, 28, 42]); kit.next().ball(shade(GOLD, 0.92), [-6, 14, 6], [26, 26, 26]);
  for (let k = 0; k < 44; k++) { const [t, r] = [k * 2.4, 12 + (k % 11) * 3]; const y = Math.sqrt(Math.max(0, 1 - (r / 44) ** 2)) * 31; kit.next(); coin(kit, Math.cos(t) * r, y, Math.sin(t) * r, k); }
  // A crown, a cup, and stones between the coins.
  kit.next().limb([250, 214, 96], [6, 40, 4], [6, 48, 4], 10, 11); around(6, (c, s, k) => { kit.next().spike([250, 214, 96], [6 + c * 10, 47, 4 + s * 10], [6 + c * 12, 58, 4 + s * 12], 3.6); if (k % 2) kit.next().ball(RED, [6 + c * 11, 44, 4 + s * 11], 2.4); });
  kit.next(); lathe(kit, [206, 212, 222], [[26, 6], [28, 2], [37, 2], [40, 7], [51, 8.4]], 16, -20);
  for (const [x, y, z, c] of [[32, 16, 14, [206, 52, 62]], [26, 14, 32, [64, 132, 206]], [38, 9, -10, [78, 178, 102]], [-30, 18, -18, [206, 52, 62]], [4, 23, -30, [64, 132, 206]]] as [number, number, number, Rgb][]) kit.next().ball(c, [x, y, z], [4.4, 5, 4.4]);
};
const openChest: Solid = (kit) => {
  slab(kit, OAK, [0, 20, 0], [46, 36, 74]);
  for (const s of BOTH) slab(kit, BRASS, [0, 20, s * 26], [48, 38, 6]);
  slab(kit, BRASS, [0, 37, 0], [48, 4, 76]);
  slab(kit, INK, [0, 38.4, 0], [38, 3, 66]);
  // Its lid, open to the back.
  for (const [k, c] of [OAK, shade(OAK, 1.1), OAK].entries()) kit.next().box(c, [-26 - k * 5, 48 + k * 12, 0], [7, 16, 74], [0, 0, 0.24 + k * 0.16]);
  for (const s of BOTH) kit.next().rod(BRASS, [[-22, 40, s * 26], [-26, 56, s * 26], [-34, 82, s * 26]], 3.4);
  kit.next().ball(shade(GOLD, 0.84), [0, 36, 0], [20, 12, 33]);
  for (let k = 0; k < 24; k++) { const [t, r] = [k * 2.4, 3 + (k % 8) * 2.4]; kit.next(); coin(kit, Math.cos(t) * r * 0.86, 45 - r * 0.24, Math.sin(t) * r * 1.6, k); }
  for (const [x, z, c] of [[10, 12, [206, 52, 62]], [6, -16, [64, 132, 206]]] as [number, number, Rgb][]) kit.next().ball(c, [x, 48, z], 4.4);
  slab(kit, DARK_IRON, [24, 28, 0], [3, 14, 12]); kit.next().ball(GOLD, [26, 27, 0], 2.6);
  for (const [k, [x, z]] of ([[36, 18], [40, -10], [33, -26]] as const).entries()) { kit.next(); coin(kit, x, 0.4, z, k); }
};
const coconuts: Solid = (kit) => {
  for (const [x, y, z] of [[14, 9, -16], [16, 9, 6], [-8, 9, -8], [-6, 9, 14], [4, 22, -2]] as const) coconut(kit, [x, y, z], 10);
};
const cannonballs: Solid = (kit) => {
  slab(kit, OAK, [0, 3, 0], [58, 6, 58]);
  for (const s of BOTH) { slab(kit, DARK_OAK, [s * 28, 7, 0], [4, 6, 58]); slab(kit, DARK_OAK, [0, 7, s * 28], [58, 6, 4]); }
  for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - row; i++) for (let j = 0; j < 3 - row; j++) kit.next().ball(shade(DARK_IRON, 0.9 + ((i + j) % 2) * 0.16), [(i - (2 - row) / 2) * 17, 14 + row * 12, (j - (2 - row) / 2) * 17], 8.6);
};
const limeCrate: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, PALE_OAK, [0, 10, s * 32], [48, 9, 4]); slab(kit, PALE_OAK, [0, 24, s * 32], [48, 9, 4]); slab(kit, PALE_OAK, [s * 24, 10, 0], [4, 9, 66]); slab(kit, PALE_OAK, [s * 24, 24, 0], [4, 9, 66]); for (const x of [-22, 22]) slab(kit, OAK, [x, 16, s * 30], [6, 32, 6]); }
  slab(kit, DARK_OAK, [0, 8, 0], [44, 12, 60]);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) kit.next().ball(shade([140, 184, 62], 0.9 + ((i * 2 + j) % 3) * 0.12), [-14 + i * 14, 27 + ((i + j) % 2) * 3, -22 + j * 14.6], [7.4, 7, 8]);
  kit.next().limb([214, 232, 130], [6, 37, 4], [9, 41, 4], 6.4, 6.4);
};
const rigging: Solid = (kit) => {
  // From the ship's side up to a mast: wide at its foot, narrow at its top.
  const at = (y: number, s: number): V => [-(y / 270) * 34, y, s * (42 - (y / 270) * 32)];
  slab(kit, DARK_OAK, [2, 5, 0], [14, 10, 96]);
  for (const s of [1, 0.34, -0.34, -1]) { kit.next().limb(shade(ROPE, 0.78), at(14, s), at(272, s), 2.2, 1.8); kit.next().limb(DARK_OAK, [at(12, s)[0], 10, at(12, s)[2]], [at(20, s)[0], 21, at(20, s)[2]], 5, 5); }
  for (let y = 34; y < 266; y += 21) { const [a, b] = [at(y, 1), at(y, -1)]; kit.next().rod(ROPE, [a, [a[0] + 1, y - 2, 0], b], 1.7); }
};
const pirateFlag: Solid = (kit) => {
  up(kit, OAK, 0, -30, 0, 262, 4, 3); kit.next().ball(GOLD, [0, 264, -30], 5.4);
  kit.next().ball(STONE, [0, 4, -30], [17, 9, 15]);
  const wave = (t: number) => Math.sin(t * 5) * 6 * t;
  for (let k = 0; k < 8; k++) kit.limb(INK, [wave(k / 8), 218, -27 + k * 9.6], [wave((k + 1) / 8), 218, -27 + (k + 1) * 9.6], 2, 2);
  for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8; kit.box(shade([54, 44, 66], 0.94 + (k % 2) * 0.12), [wave(t), 221 - k * 0.5, -25 + k * 9.6], [3, 62, 10.4], [0, -Math.cos(t * 5) * 0.4, 0]); }
  // The skull and two bones, seen from both sides.
  for (const s of BOTH) {
    const x = s * 6;
    for (const d of BOTH) { kit.next().limb([238, 232, 216], [x, 206, 8 - d * 19], [x, 228, 8 + d * 19], 2.4, 2.4); for (const [y, z] of [[206, 8 - d * 19], [228, 8 + d * 19]] as const) kit.next().ball([238, 232, 216], [x, y, z], 3.8); }
    kit.next().ball([244, 240, 226], [x, 226, 8], [4, 12, 12]); kit.next().ball([244, 240, 226], [x, 214, 8], [4, 6, 7.4]);
    for (const d of BOTH) kit.next().ball(INK, [x + s * 3.4, 226, 8 + d * 4.6], [1.6, 3.6, 3.2]);
  }
};
const figurehead: Solid = (kit) => {
  // A woman of the sea in paint and gold, as she looks out from the bow.
  const [skin, tail, hair]: Rgb[] = [[214, 164, 120], [56, 132, 144], GOLD];
  slab(kit, DARK_OAK, [-16, 40, 0], [18, 80, 24]); slab(kit, OAK, [-20, 96, 0], [16, 66, 17], [0, 0, -0.18]);
  kit.next().rod(tail!, [[-4, 6, 0], [6, 24, 0], [2, 48, 0], [6, 70, 0], [8, 88, 0]], 10); for (const s of BOTH) kit.next().limb(shade(tail!, 1.2), [-2, 8, 0], [10, 4, s * 28], 7, 2);
  for (let k = 0; k < 4; k++) ring(kit.next(), GOLD, [5, 30 + k * 13, 0], 11, 'y', 1.4);
  kit.next().ball(skin!, [10, 104, 0], [10, 18, 14]);
  for (const s of BOTH) { kit.next().ball(GOLD, [18, 106, s * 6], [5, 5.6, 6]); kit.next().rod(skin!, [[8, 116, s * 13], [-4, 100, s * 22], [-12, 118, s * 18]], 4); }
  kit.next().limb(skin!, [12, 118, 0], [16, 130, 0], 5, 5); kit.next().ball(skin!, [19, 140, 0], [10, 11, 9.4]);
  kit.next().ball(hair!, [13, 146, 0], [12, 10, 12]); for (const s of BOTH) kit.next().rod(hair!, [[12, 146, s * 9], [2, 130, s * 14], [-6, 110, s * 12]], 5);
  eyes(kit, 27.6, 142, 4, 1.4); kit.next().ball(RED, [28.4, 135, 0], [1.4, 1.4, 2.8]);
  kit.next().limb(GOLD, [14, 153, 0], [14, 158, 0], 10, 11); around(5, (c, s) => kit.next().spike(GOLD, [14 + c * 9, 157, s * 9], [14 + c * 11, 167, s * 11], 3));
};
const shipLantern: Solid = (kit) => {
  slab(kit, OAK, [0, 5, 0], [28, 10, 28]); up(kit, DARK_OAK, 0, 0, 10, 112, 4.6, 4);
  kit.next(); lathe(kit, BRASS, [[110, 6], [116, 15], [120, 15]]);
  kit.next().limb([255, 232, 176], [0, 120, 0], [0, 146, 0], 11, 13);
  around(6, (c, s) => kit.next().limb(BRASS, [c * 12, 118, s * 12], [c * 14.4, 148, s * 14.4], 1.6, 1.6));
  kit.next(); lathe(kit, BRASS, [[147, 17], [150, 17], [160, 6], [163, 3]]); ring(kit.next(), BRASS, [0, 167, 0], 4.6, 'z', 1.4, 8);
};
const deckHatch: Solid = (kit) => {
  slab(kit, [30, 26, 26], [0, 1, 0], [76, 2, 76]);
  for (const s of BOTH) { slab(kit, OAK, [s * 41, 4, 0], [9, 8, 92]); slab(kit, OAK, [0, 4, s * 41], [92, 8, 9]); }
  for (const p of [-27, -9, 9, 27]) { slab(kit, PALE_OAK, [p, 5, 0], [6, 4, 78]); slab(kit, PALE_OAK, [0, 5.4, p], [78, 4, 6]); }
  for (const s of BOTH) ring(kit.next(), IRON, [s * 40, 9, 0], 5, 'y', 1.6, 8);
};
const mopBucket: Solid = (kit) => {
  kit.next(); lathe(kit, OAK, [[0, 13], [28, 17]]); for (const y of [6, 22]) kit.next().limb(IRON, [0, y - 1.6, 0], [0, y + 1.6, 0], y > 9 ? 17 : 14.6, y > 9 ? 17.4 : 15.2);
  kit.next().limb([128, 184, 204], [0, 26, 0], [0, 28.6, 0], 16, 16); for (const [x, z, r] of [[6, 5, 5], [-6, 7, 4], [3, -8, 6]] as const) kit.next().ball([244, 248, 250], [x, 29, z], [r, r * 0.6, r]);
  kit.next().rod(IRON, [[0, 27, -17], [6, 38, -11], [8, 42, 0], [6, 38, 11], [0, 27, 17]], 1.4);
  kit.next().limb(PALE_OAK, [-8, 34, -6], [-24, 112, -20], 2.4, 2.2);
  around(8, (c, s) => kit.next().limb([232, 224, 204], [-7, 38, -5], [-4 + c * 12, 24, -3 + s * 12], 3, 2.2));
};

// ---------- animals ----------

/** Red, blue and gold, as those of the tales. `perch`: how high its feet are. */
const bird = (kit: Shaper, perch: number) => {
  const [body, wing, beak]: Rgb[] = [[70, 164, 74], [48, 112, 186], [240, 196, 72]];
  const y = perch;
  for (const s of BOTH) { kit.next().limb([120, 112, 104], [1, y, s * 4], [0, y + 7, s * 4], 1.8, 1.8); kit.next().limb([120, 112, 104], [5, y + 0.6, s * 4], [-3, y + 0.6, s * 4], 1.6, 1.6); }
  kit.next().ball(body!, [-2, y + 19, 0], [10, 15, 9.6]);
  for (const [k, c] of ([RED, wing!, GOLD] as Rgb[]).entries()) kit.next().limb(c, [-8, y + 12, (k - 1) * 3], [-17 - k * 1.4, y - 20 + k * 5, (k - 1) * 5], 4, 1.8);
  for (const s of BOTH) { kit.next().ball(wing!, [-4, y + 19, s * 9], [8.6, 13, 3.4]); kit.next().ball(RED, [-1, y + 26, s * 9.6], [6, 5, 3.4]); kit.next().limb(GOLD, [-7, y + 14, s * 9.6], [-12, y + 2, s * 7], 3, 1.2); }
  kit.next().ball(body!, [2, y + 38, 0], [9.4, 9, 8.8]);
  for (const s of BOTH) { kit.next().ball([246, 242, 230], [7.4, y + 39, s * 5.4], [4, 4.4, 3.4]); kit.next().ball(INK, [10.4, y + 40, s * 6.4], 1.8); }
  kit.next().ball(beak!, [12, y + 37, 0], [6, 5.4, 4]); kit.next().spike(beak!, [15, y + 38, 0], [15, y + 28, 0], 4); kit.next().ball([64, 56, 52], [11, y + 32, 0], [3.4, 2, 3]);
};
const parrot: Solid = (kit) => {
  slab(kit, OAK, [0, 3, 0], [34, 6, 34]); up(kit, DARK_OAK, -2, 0, 6, 74, 3.6, 3.2);
  kit.next().limb(OAK, [0, 76, -22], [0, 76, 22], 3.4, 3.4); for (const s of BOTH) { kit.next().ball(DARK_OAK, [0, 76, s * 23], 4.4); }
  kit.next().limb(BRASS, [3, 78, 16], [3, 84, 16], 4, 6);
  bird(kit, 79);
  kit.next(); around(4, (_, __, k) => kit.spike([70, 164, 74], [-2 - k * 2.4, 124, 0], [-8 - k * 4, 134 - k * 2, 0], 2.6));
};
/** He sits on a map on the best stool of the house, and will not get up. */
const hatParrot: Solid = (kit) => {
  for (let k = 0; k < 4; k++) { const [a, b] = [Math.cos(k * 1.57 + 0.78), Math.sin(k * 1.57 + 0.78)]; kit.next().limb(DARK_OAK, [a * 17, 0, b * 17], [a * 12, 40, b * 12], 3, 3); }
  kit.next().limb(OAK, [0, 39, 0], [0, 45, 0], 21, 21); kit.next().limb(RED, [0, 45, 0], [0, 48, 0], 18, 17);
  slab(kit, PAPER, [3, 49.4, 0], [30, 1.6, 40], [0, 0.2, 0]); kit.next().limb(shade(PAPER, 0.86), [4, 51, 20], [14, 50, 16], 2.4, 2.4);
  for (const s of BOTH) kit.next().limb(RED, [12, 51, -14 - s * 3], [17, 51, -14 + s * 3], 1.2, 1.2);
  bird(kit, 51);
  // His hat, with the skull he likes.
  const y = 97;
  for (const [ax, az, bx, bz] of [[13, 0, -6, 11], [13, 0, -6, -11], [-6, 11, -6, -11]] as const) kit.next().rod([54, 48, 60], [[ax + 2, y + 1, az], [(ax + bx) / 2 + 2, y + 5, (az + bz) / 2], [bx + 2, y + 1, bz]], 3.2);
  kit.next().ball([54, 48, 60], [2, y + 3, 0], [8, 8, 8]); kit.next().ball([244, 240, 226], [9.4, y + 5, 0], [1.6, 2.8, 2.8]); for (const s of BOTH) kit.next().limb(GOLD, [15, y + 4, 0], [-4, y + 4.6, s * 11], 1.2, 1.2);
};
const seagull: Solid = (kit) => {
  const [white, grey, bill]: Rgb[] = [[246, 240, 226], [150, 158, 170], [240, 176, 52]];
  up(kit, DARK_OAK, -2, 0, 0, 20, 8, 7.4); kit.next().limb(ROPE, [-2, 11, 0], [-2, 15, 0], 9, 9);
  for (const s of BOTH) { kit.next().limb(bill!, [0, 20, s * 4], [-1, 30, s * 4], 1.6, 1.6); kit.next().ball(bill!, [2.4, 21, s * 4], [5, 1.4, 3]); }
  kit.next().ball(white!, [0, 38, 0], [17, 11, 10]); kit.next().limb(white!, [-14, 40, 0], [-26, 40, 0], 5, 3);
  for (const s of BOTH) { kit.next().ball(grey!, [-4, 41, s * 8], [18, 7, 4]); kit.next().limb([52, 52, 60], [-20, 42, s * 5], [-32, 42, s * 2.4], 3.4, 1.4); }
  kit.next().limb(white!, [10, 42, 0], [13, 53, 0], 7, 6); kit.next().ball(white!, [14, 56, 0], [8, 7.4, 7]);
  kit.next().limb(bill!, [20, 55, 0], [30, 54, 0], 3, 1.8); kit.next().ball(RED, [28, 52.6, 0], 1.3); eyes(kit, 19, 58, 4.4, 1.5);
};
const crab: Solid = (kit) => {
  const red: Rgb = [220, 86, 54];
  for (const s of BOTH) for (let k = 0; k < 3; k++) { const x = 6 - k * 9; kit.next().rod(shade(red, 0.84), [[x, 11, s * 14], [x - 2, 19, s * 26], [x - 3, 0.6, s * 34]], 2); }
  kit.next().ball(red, [0, 14, 0], [15, 9, 21]); kit.next().ball(shade(red, 1.16), [2, 18, 0], [11, 6, 16]);
  for (const s of BOTH) {
    kit.next().rod(red, [[11, 12, s * 16], [22, 12, s * 24], [28, 18, s * 20]], 3.2); kit.next().ball(red, [31, 21, s * 17], [7, 7, 6]);
    for (const d of BOTH) kit.next().spike(d > 0 ? shade(red, 1.16) : red, [34, 23 + d * 2, s * 15], [42, 27 + d * 4, s * 9], 3.2);
    kit.next().limb(red, [11, 20, s * 5], [13, 29, s * 6], 1.6, 1.6); kit.next().ball([250, 246, 236], [13.6, 31, s * 6], 3.6); kit.next().ball(INK, [16.4, 31.4, s * 6], 1.7);
  }
};
const monkey: Solid = (kit) => {
  const [fur, face]: Rgb[] = [[130, 84, 50], [226, 184, 142]];
  for (const s of BOTH) { kit.next().rod(fur!, [[-4, 12, s * 8], [10, 24, s * 14], [11, 3, s * 13]], 4.4); kit.next().ball(face!, [15, 3, s * 13], [7, 3, 4]); }
  kit.next().ball(fur!, [-3, 24, 0], [12, 18, 12]); kit.next().ball(face!, [6, 23, 0], [5, 12, 8]);
  kit.next().rod(fur!, [[-12, 10, 0], [-28, 12, 8], [-34, 30, 12], [-26, 44, 10], [-20, 38, 8]], 2.8);
  kit.next().ball(fur!, [2, 50, 0], [12, 12, 12.6]); kit.next().ball(face!, [9.4, 47, 0], [6.4, 8, 9]); kit.next().ball(shade(face!, 1.06), [13, 43, 0], [5, 4.4, 6]);
  for (const s of BOTH) { kit.next().ball(fur!, [1, 52, s * 13], [3, 6, 5]); kit.next().ball(face!, [2.6, 52, s * 14], [2, 4, 3.4]); }
  eyes(kit, 15, 50, 4, 1.8); kit.next().ball(INK, [18, 45, 0], [1, 1, 1.8]);
  // What it took from somebody.
  kit.next().rod(fur!, [[2, 36, 11], [14, 30, 16], [22, 38, 9]], 3.6); kit.next().rod(fur!, [[2, 36, -11], [14, 28, -14], [22, 36, -5]], 3.6);
  kit.next().limb(GOLD, [23, 40, 2], [26, 40, 2], 7, 7);
};
const seaTurtle: Solid = (kit) => {
  const [skin, shell]: Rgb[] = [[124, 158, 96], [122, 92, 54]];
  for (const s of BOTH) { kit.next().ball(skin!, [16, 6, s * 26], [9, 3, 17]); kit.next().ball(skin!, [-22, 4, s * 19], [9, 3, 9]); }
  kit.next().ball([224, 206, 150], [0, 9, 0], [29, 6, 24]); kit.next().ball(shell!, [0, 12, 0], [29, 16, 24]);
  kit.next(); kit.ball(shade(shell!, 1.24), [0, 24, 0], [9, 5, 8]);
  around(6, (c, s, k) => kit.next().ball(shade(shell!, k % 2 ? 1.18 : 0.88), [c * 17, 19, s * 14.4], [7, 5, 6]));
  kit.next().limb(skin!, [26, 12, 0], [34, 15, 0], 6, 6); kit.next().ball(skin!, [40, 16, 0], [8.4, 7, 7]); eyes(kit, 45, 18, 4.6, 1.5); kit.next().spike(skin!, [-28, 7, 0], [-38, 4, 0], 3);
};

export const SEA_BUILDS = madeOf({
  palmTree, jungleFern, bananaPlant, driftwood, shells, stoneHead, totemPole, bambooTorch, treasureMark, messageBottle, coral, seaweed, giantClam, fishingNet, divingSuit, hammock, chartTable, barrelTable,
  treasureHeap, openChest, coconuts, cannonballs, limeCrate, rigging, pirateFlag, figurehead, shipLantern, deckHatch, mopBucket, parrot, hatParrot, seagull, crab, monkey, seaTurtle,
} satisfies Partial<Record<Thing, Solid>>, [
  ['wood', [OAK, DARK_OAK, PALE_OAK]],
  ['metal', [IRON, DARK_IRON, GOLD, BRASS]],
  ['stone', [STONE]],
  ['leaf', [LEAF]],
], {
  palmTree: [['wood', [[150, 116, 78]]], ['hide', [[112, 74, 44]]]],
  bananaPlant: [['hide', [[242, 206, 72], [138, 52, 84]]]],
  driftwood: [['wood', [[176, 160, 136]]]],
  shells: [['stone', [SHELL, [236, 178, 164], [200, 164, 140]]], ['hide', [[232, 126, 66], [244, 158, 92]]]],
  totemPole: [['wood', [[92, 132, 82], [186, 88, 44], [74, 124, 148], PAPER, RED, BRASS]]],
  bambooTorch: [['wood', [BAMBOO]], ['glow', [[240, 124, 40], [255, 214, 96]]]],
  messageBottle: [['slime', [[92, 158, 118]]], ['wood', [[176, 126, 76]]]],
  coral: [['stone', [CORAL, [236, 138, 74], [196, 96, 172]]]],
  seaweed: [['slime', [[92, 126, 54]]]],
  giantClam: [['stone', [[128, 146, 158]]], ['slime', [[106, 72, 164], [250, 244, 236], [255, 255, 255]]]],
  fishingNet: [['scale', [[112, 156, 186]]], ['wood', [RED]]],
  divingSuit: [['slime', [[116, 170, 190]]]],
  chartTable: [['glow', [[255, 214, 90]]], ['leaf', [[126, 152, 92]]]],
  barrelTable: [['slime', [[74, 112, 84]]]],
  treasureHeap: [['metal', [[250, 214, 96], [206, 212, 222]]], ['slime', [RED, [206, 52, 62], [64, 132, 206], [78, 178, 102]]]],
  openChest: [['slime', [[206, 52, 62], [64, 132, 206]]]],
  coconuts: [['fur', [[112, 74, 44]]]],
  cannonballs: [['metal', [DARK_IRON]]],
  limeCrate: [['hide', [[140, 184, 62], [214, 232, 130]]]],
  figurehead: [['wood', [[214, 164, 120], [56, 132, 144]]]],
  shipLantern: [['glow', [[255, 232, 176]]]],
  mopBucket: [['slime', [[128, 184, 204], [244, 248, 250]]], ['fur', [[232, 224, 204]]]],
  parrot: [['feather', [[70, 164, 74], [48, 112, 186], RED, GOLD]], ['stone', [[240, 196, 72], [64, 56, 52]]], ['eye', [INK]]],
  hatParrot: [['feather', [[70, 164, 74], [48, 112, 186], RED]], ['stone', [[240, 196, 72], [64, 56, 52]]], ['eye', [INK]]],
  seagull: [['feather', [[246, 240, 226], [150, 158, 170], [52, 52, 60]]], ['hide', [[240, 176, 52]]], ['eye', [INK]]],
  crab: [['hide', [[220, 86, 54]]], ['eye', [INK]]],
  monkey: [['fur', [[130, 84, 50]]], ['hide', [[226, 184, 142]]], ['eye', [INK]]],
  seaTurtle: [['hide', [[124, 158, 96], [224, 206, 150]]], ['scale', [[122, 92, 54]]], ['eye', [INK]]],
});

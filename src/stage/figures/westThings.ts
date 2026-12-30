/** What stands in a town of the Wild West, in its saloon, its mine and its desert: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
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
const STEEL: Rgb = [150, 156, 168];
const BRASS: Rgb = [206, 160, 62];
const PAPER: Rgb = [236, 224, 194];
const INK: Rgb = [38, 34, 34];
const RED: Rgb = [178, 48, 42];
const WATER: Rgb = [92, 150, 186];
const CACTUS: Rgb = [82, 132, 74];
const PINK: Rgb = [226, 84, 122];
const DUST: Rgb = [186, 156, 108];
const BONE: Rgb = [232, 224, 200];
const HIDE: Rgb = [150, 86, 48];

/** A round clock face that looks to the front (`s` 1) or to the back. */
const clockFace = (kit: Shaper, [x, y, z]: V, r: number, s = 1) => {
  kit.next().limb(BRASS, [x - s * 1.4, y, z], [x + s * 1.4, y, z], r + 2.6, r + 2.6);
  kit.next().limb(PAPER, [x, y, z], [x + s * 2.2, y, z], r, r);
  kit.next();
  around(12, (c, d, k) => kit.ball(INK, [x + s * 2.4, y + c * r * 0.84, z + d * r * 0.84], k % 3 ? r * 0.05 : r * 0.1));
  kit.next().limb(INK, [x + s * 3, y, z], [x + s * 3, y + r * 0.72, z + s * r * 0.08], r * 0.07, r * 0.05);
  kit.next().limb(INK, [x + s * 3.2, y, z], [x + s * 3.2, y + r * 0.5, z + s * r * 0.1], r * 0.1, r * 0.07);
  kit.next().ball(BRASS, [x + s * 3.4, y, z], r * 0.12);
};
const wheels = (kit: Shaper) => { for (const x of [-24, 24]) for (const s of BOTH) { kit.next().limb(DARK_IRON, [x, 13, s * 28], [x, 13, s * 34], 13, 13); kit.next().limb(STEEL, [x, 13, s * 34], [x, 13, s * 36], 5, 5); } };

const cactus: Solid = (kit, kind) => {
  const arm = (y: number, z: number, top: number, r = 8.6) => { const s = Math.sign(z); kit.next().rod(CACTUS, [[0, y, s * 8], [0, y + 3, z * 0.7], [0, y + 14, z], [0, top, z]], r); kit.ball(CACTUS, [0, top, z], r); for (const q of [-0.5, 0.5]) kit.next().limb(shade(CACTUS, 0.72), [r * 0.88, y + 18, z + q * r], [r * 0.88, top - 1, z + q * r], 0.9, 0.9); };
  const high = [186, 142, 204][kind]!;
  kit.next().limb(CACTUS, [0, 0, 0], [0, high, 0], 13, 13.6);
  kit.ball(CACTUS, [0, high, 0], 13.6);
  around(10, (c, s) => kit.next().limb(shade(CACTUS, 0.72), [c * 13, 2, s * 13], [c * 13.6, high, s * 13.6], 1.1, 1.1));
  if (kind !== 1) arm(kind ? 104 : 76, 34, kind ? 156 : 142);
  if (kind !== 2) arm(kind ? 60 : 98, -33, kind ? 104 : 158);
  const tops: V[] = kind === 0 ? [[0, 201, 0], [0, 152, 34], [0, 168, -33]] : kind === 1 ? [[0, 157, 0], [0, 114, -33]] : [[0, 219, 0], [0, 166, 34]];
  for (const [x, y, z] of tops) { kit.next(); around(5, (c, s) => kit.ball(PINK, [x + c * 4, y, z + s * 4], [3.4, 2.6, 3.4])); kit.ball([244, 206, 92], [x, y + 1.6, z], 2.2); }
};
const pricklyPear: Solid = (kit) => {
  const pads: [V, V, number][] = [[[0, 13, 0], [6, 14, 12], 1], [[-6, 14, -19], [6, 12, 11], 0.86], [[-5, 12, 20], [6, 12, 11], 0.9], [[0, 37, 9], [5, 13, 10.6], 1.1], [[-3, 36, -13], [5, 12, 10], 0.98], [[-6, 33, 27], [5, 10, 9], 1.04], [[0, 57, 1], [4.6, 10.6, 9], 1.14], [[-3, 55, 20], [4.4, 9, 7.6], 1.08]];
  for (const [at, size, k] of pads) {
    kit.next().ball(shade(CACTUS, k), at, size);
    for (const [y, z] of [[0.5, 0], [0, 0.5], [0, -0.5], [-0.5, 0]] as const) kit.next().ball([224, 222, 178], [at[0] + size[0] * 0.84, at[1] + y * size[1], at[2] + z * size[2]], 0.9);
  }
  for (const [x, y, z] of [[0, 69, 1], [-3, 65, 20], [-2, 48, -20], [0, 65, -6], [-6, 43, 33]] as const) kit.next().ball(PINK, [x, y, z], [3.6, 4.6, 3.6]);
};
const tumbleweed: Solid = (kit) => {
  const [c, light]: Rgb[] = [[150, 118, 70], [198, 166, 108]];
  kit.next().ball(shade(c!, 0.72), [0, 27, 0], 17);
  for (let k = 0; k < 15; k++) {
    const [a, b, r] = [k * 1.94, k * 1.13, 23 + (k % 4) * 2];
    kit.next().rod(k % 2 ? c! : light!, Array.from({ length: 9 }, (_, i): V => {
      const t = (i / 8) * Math.PI * 1.7;
      const [p, q] = [Math.cos(t) * r, Math.sin(t) * r];
      const y = q * Math.cos(b);
      const d = q * Math.sin(b);
      return [p * Math.cos(a) - d * Math.sin(a), 29 + y, p * Math.sin(a) + d * Math.cos(a)];
    }), 1.5);
  }
};
/** Red stone in layers, the hard ones wider: what the wind leaves standing. */
const rockSpire: Solid = (kit, kind) => {
  const layers = [[34, 31, 33, 27, 28, 21, 22, 17, 25, 22], [38, 36, 30, 33, 25, 26, 19], [30, 32, 26, 22, 24, 17, 15, 19, 24, 26, 20]][kind]!;
  let y = 0;
  layers.forEach((r, i) => {
    const high = 15 + ((i * 7 + kind * 5) % 9);
    const [x, z] = [Math.sin(i * 1.7 + kind) * 3.4, Math.cos(i * 2.3 + kind) * 3.4];
    kit.next().limb(i % 3 === 2 ? DUST : shade([176, 98, 62], 0.88 + ((i * 5) % 4) * 0.08), [x, y, z], [x, y + high, z], r, r * 0.93);
    y += high;
  });
  for (const [x, z, r] of [[34, 18, 9], [28, -28, 11], [-30, 30, 8]] as const) kit.next().ball(shade([176, 98, 62], 0.92), [x, r * 0.5, z], [r, r * 0.8, r]);
};
const waterTrough: Solid = (kit) => {
  for (const z of [-34, 34]) for (const s of BOTH) kit.next().box(DARK_OAK, [s * 15, 12, z], [6, 24, 7], [0, 0, s * 0.16]);
  slab(kit, OAK, [0, 17, 0], [32, 5, 92]);
  for (const s of BOTH) { slab(kit, OAK, [s * 17, 29, 0], [5, 24, 94], [0, 0, -s * 0.1]); slab(kit, shade(OAK, 0.84), [0, 29, s * 45], [34, 24, 5]); }
  slab(kit, WATER, [0, 36, 0], [30, 2, 85]);
  for (const s of BOTH) for (const z of [-25, 25]) slab(kit, IRON, [s * 19.6, 29, z], [2, 25, 4], [0, 0, -s * 0.1]);
};
const handPump: Solid = (kit) => {
  slab(kit, [150, 142, 128], [0, 5, 0], [54, 10, 54]);
  slab(kit, PALE_OAK, [0, 12, 0], [40, 4, 40]);
  kit.next();
  lathe(kit, IRON, [[14, 10], [20, 7], [66, 7], [70, 10], [92, 10], [96, 5]]);
  // The spout, and its handle up at the back.
  kit.next().rod(IRON, [[8, 82, 0], [24, 82, 0], [29, 74, 0]], 4.4);
  kit.next().limb(DARK_IRON, [0, 94, 0], [0, 106, 0], 2.4, 2.4);
  kit.next().rod(DARK_IRON, [[8, 103, 0], [-14, 107, 0], [-34, 98, 0], [-42, 74, 0]], 2.8);
  kit.next().ball(RED, [-42, 72, 0], 4.4);
  kit.next().limb(OAK, [30, 14, 0], [30, 30, 0], 9, 11);
  kit.next().limb(WATER, [30, 29, 0], [30, 30.6, 0], 9.6, 9.6);
};
const telegraphPole: Solid = (kit) => {
  up(kit, OAK, 0, 0, 0, 286, 6.4, 4.8);
  for (const y of [262, 238]) {
    slab(kit, DARK_OAK, [5, y, 0], [6, 7, 84]);
    for (const z of [-36, -19, 19, 36]) { kit.next().limb(IRON, [5, y + 3, z], [5, y + 8, z], 1.4, 1.4); kit.next().limb([108, 178, 158], [5, y + 7, z], [5, y + 15, z], 4, 2.8); }
  }
  for (const s of BOTH) kit.next().limb(IRON, [7, 236, s * 24], [6, 216, 0], 1.6, 1.6);
  for (let k = 0; k < 5; k++) kit.next().limb(IRON, [0, 40 + k * 32, k % 2 ? 4 : -4], [0, 40 + k * 32, k % 2 ? 13 : -13], 1.4, 1.4);
  kit.next().ball(DUST, [0, 0, 0], [15, 5, 15]);
};
const porchPost: Solid = (kit) => {
  slab(kit, OAK, [0, 9, 0], [20, 18, 20]);
  kit.next();
  lathe(kit, PALE_OAK, [[18, 9], [22, 6], [60, 6.6], [64, 8.4], [68, 6.6], [206, 5.6], [212, 8.6], [218, 6]]);
  slab(kit, OAK, [0, 226, 0], [16, 18, 16]);
  // Cut brackets under the beam of the roof.
  for (const s of BOTH) { kit.next().rod(PALE_OAK, [[0, 200, s * 6], [0, 214, s * 14], [0, 226, s * 28], [0, 232, s * 45]], 2.8); kit.next().ball(PALE_OAK, [0, 224, s * 14], 3.6); }
  slab(kit, OAK, [0, 239, 0], [14, 10, 100]);
};
const trackBuffer: Solid = (kit) => {
  for (const s of BOTH) {
    slab(kit, IRON, [-6, 4, s * 27], [80, 6, 5]);
    slab(kit, DARK_OAK, [4, 34, s * 27], [12, 68, 12]);
    kit.next().limb(DARK_OAK, [0, 58, s * 27], [-42, 6, s * 27], 5, 5);
    kit.next().limb(DARK_IRON, [22, 56, s * 27], [32, 56, s * 27], 5, 5);
    kit.next().limb(IRON, [32, 56, s * 27], [36, 56, s * 27], 11, 10);
  }
  slab(kit, OAK, [14, 56, 0], [16, 22, 92]);
  for (const z of [-20, 0, 20]) slab(kit, z ? [232, 226, 210] : RED, [22.6, 56, z * 0.62], [1.6, 21, 12]);
  for (const s of BOTH) slab(kit, RED, [22.6, 56, s * 43], [1.6, 21, 6]);
  for (const x of [-30, -4]) slab(kit, DARK_OAK, [x, 2, 0], [12, 4, 88]);
};
const cardTable: Solid = (kit) => {
  kit.next();
  lathe(kit, DARK_OAK, [[0, 22], [4, 20], [8, 7], [30, 6], [36, 14]]);
  kit.next().limb(OAK, [0, 36, 0], [0, 43, 0], 43, 43);
  kit.next().limb([58, 112, 74], [0, 42, 0], [0, 44, 0], 37, 37);
  // Four hands of cards, the chips between them, and one glass.
  around(4, (c, s, k) => { for (const j of [-1, 0, 1]) kit.next().box(j ? PAPER : [246, 238, 220], [c * 27 - s * j * 6, 45 + j * 0.4, s * 27 + c * j * 6], [6, 0.8, 8], [0, -Math.atan2(s, c) + j * 0.3, 0]); if (k % 2) kit.next().limb(DARK_OAK, [c * 12 + 4, 44, s * 12], [c * 12 + 4, 50, s * 12], 3.4, 3.4); }, 0.5);
  for (const [x, z, n, c] of [[-5, 4, 5, RED], [4, -4, 3, PAPER], [-4, -7, 7, [56, 92, 150]], [6, 6, 2, RED]] as [number, number, number, Rgb][]) kit.next().limb(c, [x, 44, z], [x, 44 + n * 1.5, z], 4, 4);
};
const rockingChair: Solid = (kit) => {
  for (const s of BOTH) {
    kit.next().rod(DARK_OAK, [[-46, 13, s * 21], [-26, 4, s * 21], [0, 1.6, s * 21], [24, 4, s * 21], [38, 11, s * 21]], 2.8);
    kit.next().limb(OAK, [20, 4, s * 21], [20, 58, s * 21], 2.8, 2.6);
    kit.next().limb(OAK, [-17, 4, s * 21], [-33, 106, s * 21], 2.8, 2.6);
    kit.next().limb(PALE_OAK, [26, 59, s * 21], [-25, 61, s * 21], 3.4, 3);
  }
  slab(kit, PALE_OAK, [1, 38, 0], [44, 5, 46]);
  for (const z of [-14, -7, 0, 7, 14]) kit.next().limb(OAK, [-21, 40, z], [-31, 94, z], 1.6, 1.6);
  slab(kit, PALE_OAK, [-32, 98, 0], [5, 16, 46], [0, 0, 0.16]);
  slab(kit, RED, [2, 42, 0], [36, 5, 38]);
};
const safe: Solid = (kit) => {
  for (const x of [-22, 22]) for (const s of BOTH) kit.next().ball(DARK_IRON, [x, 5, s * 26], 6);
  slab(kit, IRON, [0, 52, 0], [58, 86, 68]);
  slab(kit, shade(IRON, 0.76), [29, 52, 0], [3, 76, 58]);
  slab(kit, shade(IRON, 1.12), [31, 52, 0], [2.4, 68, 50]);
  for (const y of [32, 72]) kit.next().limb(DARK_IRON, [31, y - 7, 27], [31, y + 7, 27], 2.8, 2.8);
  for (const [y, z] of [[84, 23], [84, -23], [20, 23], [20, -23]] as const) kit.next().ball(BRASS, [32.4, y, z], 2.6);
  // The dial and the wheel that opens it.
  kit.next().limb(BRASS, [32, 66, 0], [35, 66, 0], 7, 7);
  kit.next().limb(INK, [35, 66, 0], [36, 66, 0], 3, 3);
  ring(kit.next(), BRASS, [38, 42, 0], 10, 'x', 1.8);
  for (const t of [0, 1, 2]) kit.next().limb(BRASS, [38, 42 + Math.cos(t * 1.047) * 13, Math.sin(t * 1.047) * 13], [38, 42 - Math.cos(t * 1.047) * 13, -Math.sin(t * 1.047) * 13], 1.5, 1.5);
  slab(kit, BRASS, [0, 96, 0], [60, 3, 70]);
};
const dynamite: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, OAK, [0, 18, s * 32], [48, 36, 4]); slab(kit, OAK, [s * 24, 18, 0], [4, 36, 68]); }
  slab(kit, DARK_OAK, [0, 20, 0], [44, 30, 60]);
  for (const y of [9, 27]) slab(kit, PALE_OAK, [26.6, y, 0], [2, 5, 68]);
  slab(kit, PAPER, [27, 18, 0], [2, 11, 38]);
  slab(kit, RED, [28.2, 18, 0], [1, 5, 30]);
  for (let row = 0; row < 3; row++) for (let k = 0; k < 5; k++) kit.next().limb(shade(RED, 0.9 + ((k + row) % 3) * 0.1), [-14 + row * 14, 32, -23 + k * 11.5], [-14 + row * 14, 49 + ((k * 3 + row) % 4) * 1.6, -23 + k * 11.5], 5.2, 5.2);
  for (const [x, z] of [[-14, -11.5], [0, 11.5], [14, -11.5], [14, 23]] as const) kit.next().rod(PAPER, [[x, 51, z], [x + 2, 60, z + 2], [x + 7, 63, z + 1], [x + 9, 59, z - 1]], 1);
};
const suitcases: Solid = (kit) => {
  const trunk = (c: Rgb, [x, y, z]: V, [w, h, d]: V) => {
    slab(kit, c, [x, y, z], [w, h, d]);
    for (const s of BOTH) slab(kit, shade(DARK_OAK, 0.9), [x, y, z + s * d * 0.28], [w + 1.6, h + 1.6, 4.4]);
    for (const s of BOTH) kit.next().ball(BRASS, [x + w / 2 + 0.6, y + h * 0.18, z + s * d * 0.28], 2.2);
    kit.next().rod(DARK_OAK, [[x + w / 2, y + h * 0.1, z - 7], [x + w / 2 + 4, y - 1, z - 5], [x + w / 2 + 4, y - 1, z + 5], [x + w / 2, y + h * 0.1, z + 7]], 1.4);
  };
  trunk(HIDE, [-6, 16, 0], [46, 32, 82]);
  trunk([84, 110, 96], [-10, 43, -8], [36, 22, 56]);
  trunk(DUST, [28, 13, 24], [18, 26, 36]);
  kit.next().limb([70, 60, 56], [-10, 54, 24], [-10, 56, 24], 14, 14);
  kit.next().limb([84, 72, 66], [-10, 56, 24], [-10, 66, 24], 9, 8.4);
};
const piano: Solid = (kit) => {
  slab(kit, OAK, [-16, 60, 0], [34, 116, 92]);
  slab(kit, DARK_OAK, [-14, 119, 0], [42, 5, 96]);
  slab(kit, shade(OAK, 1.14), [1.6, 86, 0], [2, 40, 82]);
  for (const s of BOTH) { slab(kit, DARK_OAK, [12, 34, s * 42], [8, 60, 7]); slab(kit, OAK, [10, 62, s * 44], [26, 13, 5]); }
  slab(kit, DARK_OAK, [10, 58, 0], [28, 5, 84]);
  slab(kit, [240, 234, 218], [15, 62, 0], [15, 3, 82]);
  for (let k = 0; k < 13; k++) if (k % 7 !== 2 && k % 7 !== 6) slab(kit, INK, [11.4, 64.4, -37 + k * 6.2], [9, 2, 3.2]);
  slab(kit, PAPER, [5, 80, 8], [2, 18, 13], [0, 0, 0.16]);
  slab(kit, PAPER, [5, 80, -7], [2, 18, 13], [0, 0, 0.16]);
  for (const s of BOTH) { kit.next().limb(BRASS, [4, 84, s * 32], [12, 86, s * 32], 1.4, 1.4); kit.next().limb(PAPER, [12, 86, s * 32], [12, 98, s * 32], 2.6, 2.4); }
  for (const z of [-6, 6]) slab(kit, BRASS, [8, 4, z], [14, 2.4, 5]);
};
const spittoon: Solid = (kit) => {
  kit.next();
  lathe(kit, BRASS, [[0, 11], [3, 13], [10, 18], [17, 17], [23, 9], [26, 9], [33, 19]]);
  kit.next().limb(shade(BRASS, 1.2), [0, 32.4, 0], [0, 34, 0], 20, 20);
  kit.next().limb([74, 52, 28], [0, 33.4, 0], [0, 34.6, 0], 16, 14);
};
const wantedBoard: Solid = (kit) => {
  for (const s of BOTH) up(kit, DARK_OAK, 0, s * 38, 0, 158, 5, 4.6);
  for (let k = 0; k < 5; k++) slab(kit, shade(OAK, k % 2 ? 0.94 : 1.08), [2, 76 + k * 16, 0], [6, 15, 92]);
  for (const s of BOTH) slab(kit, DARK_OAK, [0, 163, s * 24], [26, 5, 54], [s * 0.32, 0, 0]);
  const paper = (y: number, z: number, high: number, wide: number, turn: number) => {
    slab(kit, PAPER, [6, y, z], [1.4, high, wide], [turn, 0, 0]);
    slab(kit, RED, [7, y + high * 0.36, z], [1.2, high * 0.12, wide * 0.74], [turn, 0, 0]);
    kit.next().ball([146, 112, 82], [7, y + high * 0.05, z], [1.4, high * 0.17, wide * 0.19]);
    slab(kit, INK, [7.2, y + high * 0.18, z], [1.2, high * 0.05, wide * 0.6], [turn, 0, 0]);
    for (const d of [0.24, 0.36]) slab(kit, [122, 104, 84], [7, y - high * d, z], [1.2, high * 0.05, wide * 0.62], [turn, 0, 0]);
  };
  paper(116, 22, 48, 34, 0.05); paper(108, -20, 42, 31, -0.07); paper(82, -2, 14, 18, 0.1);
};
const townClock: Solid = (kit) => {
  slab(kit, IRON, [0, 6, 0], [44, 12, 44]);
  kit.next();
  lathe(kit, DARK_IRON, [[12, 15], [20, 10], [26, 6], [92, 6], [96, 9], [102, 6], [176, 5], [182, 11], [188, 11]]);
  kit.next().limb(DARK_IRON, [-9, 216, 0], [9, 216, 0], 29, 29);
  for (const s of BOTH) clockFace(kit, [s * 9.4, 216, 0], 23, s);
  for (const s of BOTH) kit.next().rod(DARK_IRON, [[0, 180, s * 6], [0, 184, s * 20], [0, 192, s * 26]], 2.4);
  kit.next().spike(BRASS, [0, 244, 0], [0, 262, 0], 5);
};
const wheeledClock: Solid = (kit) => {
  wheels(kit);
  slab(kit, OAK, [0, 26, 0], [86, 8, 54]);
  for (const s of BOTH) { slab(kit, IRON, [0, 36, s * 28], [84, 14, 4]); slab(kit, IRON, [s * 42, 36, 0], [4, 14, 56]); }
  // Its house, the face, the bell under a small roof.
  slab(kit, DARK_OAK, [0, 36, 0], [48, 12, 50]);
  slab(kit, OAK, [0, 86, 0], [40, 92, 44]);
  for (const x of [-20, 20]) for (const s of BOTH) slab(kit, PALE_OAK, [x, 86, s * 22], [5, 92, 5]);
  clockFace(kit, [21, 102, 0], 18);
  slab(kit, DARK_OAK, [21, 60, 0], [2, 22, 22]);
  kit.next().limb(BRASS, [23, 66, 0], [23, 54, 0], 1, 1); kit.next().limb(BRASS, [22.6, 53, 0], [24, 53, 0], 4, 4);
  slab(kit, PALE_OAK, [0, 134, 0], [50, 5, 54]);
  for (const x of [-15, 15]) for (const s of BOTH) up(kit, OAK, x, s * 16, 136, 160, 2);
  kit.next();
  lathe(kit, BRASS, [[140, 10.4], [142, 9], [150, 6.4], [156, 2]]);
  kit.next().limb(DARK_OAK, [0, 160, 0], [0, 184, 0], 31, 2);
  for (const [z, turn] of [[25, 0.5], [-25, -0.4]] as const) kit.next().rod(DUST, [[34, 34, z], [22, 70, z * 0.98], [0, 80 + turn * 8, z * 0.94], [-24, 70, z * 0.98], [-36, 34, z]], 1.4);
};
const saddleRack: Solid = (kit) => {
  for (const x of [-26, 26]) for (const s of BOTH) kit.next().limb(DARK_OAK, [x, 0, s * 23], [x, 62, s * 3], 3.2, 3);
  for (const s of BOTH) kit.next().limb(DARK_OAK, [-26, 22, s * 16], [26, 22, s * 16], 2.2, 2.2);
  kit.next().limb(OAK, [-40, 64, 0], [40, 64, 0], 6.4, 6.4);
  // A striped blanket under the saddle; the horn looks to the front.
  for (const [k, c] of ([RED, PAPER, RED, [70, 104, 128], RED] as Rgb[]).entries()) kit.next().rod(c, [[-20 + k * 9, 38, 23], [-20 + k * 9, 58, 17], [-20 + k * 9, 72, 0], [-20 + k * 9, 58, -17], [-20 + k * 9, 38, -23]], 5);
  kit.next().ball(HIDE, [-2, 76, 0], [22, 7, 13]);
  kit.next().ball(HIDE, [-19, 84, 0], [6, 11, 14]);
  kit.next().ball(HIDE, [14, 80, 0], [6, 9, 11]);
  kit.next().limb(shade(HIDE, 0.7), [15, 84, 0], [18, 95, 0], 2.8, 2.6); kit.next().ball(HIDE, [18.6, 96, 0], [4.6, 2.8, 4.6]);
  for (const s of BOTH) {
    kit.next().ball(shade(HIDE, 0.84), [-2, 56, s * 21], [13, 17, 4.6]);
    kit.next().limb(shade(HIDE, 0.6), [0, 44, s * 24], [0, 28, s * 25], 2.2, 2.2);
    kit.next().rod(DARK_IRON, [[-6, 28, s * 25], [-6, 18, s * 25], [6, 18, s * 25], [6, 28, s * 25], [-6, 28, s * 25]], 1.7);
  }
};
const mineWinch: Solid = (kit) => {
  for (const s of BOTH) {
    for (const x of [-24, 24]) kit.next().limb(DARK_OAK, [x, 0, s * 34], [0, 84, s * 34], 4.4, 4);
    slab(kit, DARK_OAK, [0, 3, s * 34], [66, 6, 9]);
    kit.next().limb(IRON, [0, 66, s * 30], [0, 66, s * 39], 6, 6);
  }
  kit.next().limb(OAK, [0, 66, -30], [0, 66, 30], 9, 9);
  for (let k = 0; k < 7; k++) ring(kit.next(), [198, 168, 116], [0, 66, -15 + k * 5], 10.4, 'z', 2.6);
  kit.next().limb([198, 168, 116], [11, 66, 0], [11, 24, 0], 1.8, 1.8);
  kit.next().limb(OAK, [11, 4, 0], [11, 22, 0], 9, 11);
  for (const y of [7, 18]) kit.next().limb(IRON, [11, y - 1, 0], [11, y + 1, 0], y > 9 ? 11.2 : 10, y > 9 ? 11.2 : 10);
  kit.next().rod(IRON, [[0, 66, 40], [0, 66, 45], [16, 50, 45]], 2.4);
  kit.next().limb(PALE_OAK, [16, 50, 44], [16, 50, 50], 3, 3);
};
const goldSluice: Solid = (kit) => {
  // It goes down from the left of who looks at it.
  const at = (q: number) => 28 + (0.5 - q) * 22;
  const long = (c: Rgb, x: number, lift: number, size: V) => kit.next().box(c, [x, at(0.5) + lift, 0], size, [-0.23, 0, 0]);
  for (const [z, top] of [[36, 34], [-32, 19]] as const) for (const s of BOTH) kit.next().limb(DARK_OAK, [s * 20, 0, z], [s * 14, top, z], 3.2, 3);
  long(OAK, 0, 0, [30, 4, 96]);
  long(OAK, -16, 7, [4, 16, 96]); long(OAK, 16, 3, [4, 8, 96]);
  long(WATER, 0, 4, [27, 3, 95]);
  for (let k = 0; k < 6; k++) { const z = 34 - k * 13; kit.next().box(PALE_OAK, [0, at(0.5) + 6 + z * 0.232, z], [28, 5, 3]); }
  for (let k = 0; k < 9; k++) { const z = 28 - k * 8; kit.next().ball([238, 190, 66], [Math.sin(k * 2.4) * 10, at(0.5) + 6 + z * 0.232, z], 1.8 + (k % 3) * 0.6); }
  kit.next().limb(IRON, [26, 1, -26], [26, 5, -26], 9, 13);
  for (const [x, z] of [[24, -28], [30, -24], [27, -30]] as const) kit.next().ball([238, 190, 66], [x, 5.4, z], 2.2);
};
const cowSkull: Solid = (kit) => {
  kit.next().ball(BONE, [-4, 13, 0], [13, 10, 12]);
  kit.limb(BONE, [2, 11, 0], [28, 5, 0], 8.6, 5.4);
  for (const s of BOTH) {
    kit.next().ball(INK, [5, 15, s * 7.4], [4, 3.4, 3]);
    kit.next().rod(shade(BONE, 0.82), [[-7, 17, s * 9], [-8, 20, s * 20], [-5, 27, s * 29]], 3);
    kit.spike(shade(BONE, 0.66), [-5, 27, s * 29], [1, 38, s * 33], 3);
    kit.next().ball(INK, [31.6, 6, s * 2.4], [1.6, 1.4, 1.2]);
  }
  for (const [x, z] of [[-24, 18], [-18, -22], [20, 22]] as const) kit.next().ball(DUST, [x, 1.4, z], [6, 2.4, 5]);
};
const railSignal: Solid = (kit) => {
  slab(kit, IRON, [0, 5, 0], [30, 10, 30]);
  up(kit, [228, 222, 206], 0, 0, 10, 232, 4.8, 4);
  for (let k = 0; k < 6; k++) kit.next().limb(DARK_IRON, [0, 30 + k * 26, -8], [0, 30 + k * 26, 8], 1.3, 1.3);
  // Its arm says stop, with the lamp under it.
  kit.next().box(RED, [6, 212, -20], [3, 15, 56]);
  kit.next().box([240, 234, 218], [7.8, 212, -36], [1, 15, 7]);
  slab(kit, DARK_IRON, [2, 184, 0], [16, 22, 16]);
  kit.next().limb([255, 92, 70], [10, 184, 0], [13, 184, 0], 6.6, 6.6);
  slab(kit, DARK_IRON, [2, 197, 0], [20, 3, 20]);
  kit.next().spike(IRON, [0, 230, 0], [0, 250, 0], 5);
};

// ---------- animals ----------

const eyes = (kit: Shaper, x: number, y: number, z: number, r = 1.7) => { for (const s of BOTH) kit.next().ball(INK, [x, y, s * z], r); };
const hornedHare: Solid = (kit) => {
  const [fur, light]: Rgb[] = [[176, 146, 104], [240, 232, 214]];
  kit.next().ball(fur!, [-6, 16, 0], [15, 13, 11]);
  kit.next().ball(shade(fur!, 0.88), [-12, 13, 0], [10, 11, 12.6]);
  kit.next().ball(light!, [-21, 17, 0], 5);
  for (const s of BOTH) { kit.next().ball(fur!, [-6, 3, s * 8], [10, 3, 3.6]); kit.next().limb(fur!, [6, 14, s * 5], [9, 2, s * 5.4], 3, 2.6); }
  kit.next().ball(fur!, [9, 28, 0], [9, 8.4, 7.6]);
  kit.next().ball(light!, [15, 25, 0], [4.6, 4, 4.8]); kit.next().ball([206, 128, 124], [19, 26.6, 0], 1.3);
  eyes(kit, 14, 30.6, 5.8);
  for (const s of BOTH) {
    kit.next().limb(fur!, [4, 34, s * 4], [-8, 50, s * 9], 3.6, 2.2); kit.ball(fur!, [-8, 50, s * 9], 2.2);
    // The horns of a small deer.
    const horn: Rgb = [128, 84, 48];
    kit.next().rod(horn, [[8, 35, s * 3], [6, 44, s * 6], [7, 53, s * 12], [11, 60, s * 13]], 1.6);
    kit.next().spike(horn, [6, 44, s * 6], [14, 50, s * 6], 1.6); kit.next().spike(horn, [7, 53, s * 12], [2, 60, s * 17], 1.6);
  }
};
const prairieWolf: Solid = (kit) => {
  const [fur, light]: Rgb[] = [[172, 138, 92], [232, 218, 190]];
  for (const [x, z] of [[-17, 6], [-15, -6], [14, 6], [17, -6]] as const) { kit.next().limb(fur!, [x, 25, z], [x + (x < 0 ? -3 : 1), 12, z], 4, 2.6); kit.limb(shade(fur!, 0.88), [x + (x < 0 ? -3 : 1), 12, z], [x + 1, 2, z], 2.4, 2); kit.ball(shade(fur!, 0.8), [x + 3, 2, z], [4, 2, 2.8]); }
  kit.next().ball(fur!, [-13, 31, 0], [13, 9, 8]); kit.ball(fur!, [2, 31, 0], [15, 8.6, 7.6]); kit.ball(fur!, [14, 33, 0], [10, 10.4, 8.4]);
  kit.next().ball(light!, [15, 28, 0], [8, 8, 6.4]);
  kit.next().ball(shade(fur!, 0.72), [-2, 38, 0], [20, 3.4, 4.6]);
  kit.next().limb(fur!, [18, 36, 0], [27, 47, 0], 7.4, 5.4);
  kit.next().ball(fur!, [29, 49, 0], [7.6, 6.8, 7]); kit.limb(fur!, [33, 47, 0], [44, 44, 0], 4.4, 2.6);
  kit.next().limb(light!, [33, 44.6, 0], [42, 42.6, 0], 3.2, 2); kit.next().ball(INK, [45.6, 44.6, 0], 1.9);
  eyes(kit, 34.6, 51, 4);
  for (const s of BOTH) { kit.next().spike(fur!, [26, 53, s * 4], [24, 66, s * 6.6], 4.4); kit.next().spike([112, 76, 58], [27.4, 54, s * 4.2], [26, 62, s * 6], 2.4); }
  kit.next().limb(fur!, [-24, 32, 0], [-37, 18, 2], 3, 5.4); kit.limb(fur!, [-37, 18, 2], [-42, 8, 3], 5.4, 2.4); kit.next().ball(INK, [-42, 7, 3], 2.8);
};
const vulture: Solid = (kit) => {
  const [plume, bare]: Rgb[] = [[84, 66, 48], [206, 118, 104]];
  const branch: Rgb = [118, 112, 104];
  // On a dead branch, its wings half open to the sun.
  up(kit, branch, -2, 0, 0, 26, 5, 4);
  kit.next().limb(branch, [2, 24, -22], [-2, 27, 24], 3.4, 2.8);
  for (const s of BOTH) { kit.next().limb([176, 152, 112], [0, 34, s * 5], [1, 28, s * 5], 1.6, 1.6); kit.next().limb([176, 152, 112], [5, 29, s * 5], [-3, 29, s * 5], 1.4, 1.4); }
  kit.next().ball(plume!, [-4, 46, 0], [12, 14, 11]);
  kit.next().limb(plume!, [-12, 40, 0], [-26, 24, 0], 7, 5);
  for (const s of BOTH) {
    // Long feathers side by side, each with a rounded end, and the short ones over their roots.
    for (let k = 0; k < 6; k++) {
      const [from, to]: V[] = [[-5, 61 + (k < 3 ? k : 5 - k) * 1.6, s * (11 + k * 5.6)], [-9 - (k % 2), 32 - k * 0.6 + (k > 3 ? 8 : 0), s * (14 + k * 6.8)]];
      const along: V = [to![0] - from![0], to![1] - from![1], to![2] - from![2]]; const long = Math.hypot(...along);
      kit.next().plate(shade(plume!, k % 2 ? 0.82 : 0.98), [[-3.2, 0], [3.2, 0], [4.4, long * 0.7], [2.6, long * 0.95], [0, long], [-2.6, long * 0.95], [-4.4, long * 0.7]], from!, along, [0, -along[2], along[1]], 1.8 + (k % 2) * 0.4);
    }
    kit.next().rod(shade(plume!, 1.12), [[-3, 56, s * 9], [-4, 66, s * 24], [-6, 60, s * 40]], 4.4);
  }
  kit.next();
  around(9, (c, s) => kit.ball([232, 226, 212], [4 + c * 5, 58, s * 7], 3.4));
  kit.next().rod(bare!, [[4, 60, 0], [11, 67, 0], [12, 73, 0]], 3.2); kit.ball(bare!, [14, 76, 0], [6, 5, 4.6]);
  kit.next().limb([224, 204, 156], [18, 76, 0], [24, 75, 0], 2.8, 2); kit.next().spike([224, 204, 156], [24, 75.6, 0], [25.6, 69, 0], 2);
  eyes(kit, 17, 77.6, 3.4, 1.2);
};
const armadillo: Solid = (kit) => {
  const [shell, skin]: Rgb[] = [[150, 124, 92], [206, 144, 112]];
  for (const x of [-12, 11]) for (const s of BOTH) { kit.next().limb(skin!, [x, 11, s * 8], [x + 1, 2, s * 9], 3.4, 3); kit.ball(skin!, [x + 3, 2, s * 9], [4, 2, 3]); }
  for (let k = 0; k < 9; k++) { const q = k / 8 - 0.5; const r = 17 * Math.sqrt(1 - q * q * 2.3); kit.next().limb(shade(shell!, k % 2 ? 0.86 : 1.06), [q * 50 - 2.6, 15, 0], [q * 50 + 2.6, 15, 0], r, r * 0.985); }
  kit.next().ball(skin!, [28, 17, 0], [8, 6.4, 6]); kit.limb(skin!, [31, 16, 0], [43, 10, 0], 4.6, 2);
  kit.next().ball(shell!, [27, 21, 0], [7.4, 4, 5.4]);
  for (const s of BOTH) kit.next().limb(skin!, [23, 21, s * 4], [20, 31, s * 7], 2.4, 1.6);
  eyes(kit, 34, 18.4, 3.8, 1.3);
  kit.next().limb(shell!, [-26, 13, 0], [-37, 7, 2], 5, 3); kit.spike(shell!, [-37, 7, 2], [-49, 3, 7], 3);
};

export const WEST_BUILDS = madeOf({
  cactus, pricklyPear, tumbleweed, rockSpire, waterTrough, handPump, telegraphPole, porchPost, trackBuffer, cardTable, rockingChair, safe, dynamite, suitcases, piano, spittoon,
  wantedBoard, townClock, wheeledClock, saddleRack, mineWinch, goldSluice, cowSkull, railSignal, hornedHare, prairieWolf, vulture, armadillo,
} satisfies Partial<Record<Thing, Solid>>, [
  ['wood', [OAK, DARK_OAK, PALE_OAK]],
  ['metal', [IRON, DARK_IRON, STEEL, BRASS]],
  ['slime', [WATER]],
  ['leather', [HIDE]],
  ['stone', [DUST, BONE]],
], {
  tumbleweed: [['wood', [[150, 118, 70], [198, 166, 108]]]],
  rockSpire: [['stone', [[176, 98, 62]]]],
  handPump: [['stone', [[150, 142, 128]]]],
  telegraphPole: [['slime', [[108, 178, 158]]]],
  cardTable: [['fur', [[58, 112, 74]]]],
  mineWinch: [['cloth', [[198, 168, 116]]]],
  goldSluice: [['metal', [[238, 190, 66]]]],
  cowSkull: [['stone', [BONE]]],
  railSignal: [['glow', [[255, 92, 70]]], ['wood', [[228, 222, 206]]]],
  hornedHare: [['fur', [[176, 146, 104], [240, 232, 214]]], ['wood', [[128, 84, 48]]], ['eye', [INK]]],
  prairieWolf: [['fur', [[172, 138, 92], [232, 218, 190], [112, 76, 58]]], ['eye', [INK]]],
  vulture: [['feather', [[84, 66, 48], [232, 226, 212]]], ['hide', [[206, 118, 104], [176, 152, 112]]], ['stone', [[224, 204, 156]]], ['wood', [[118, 112, 104]]], ['eye', [INK]]],
  armadillo: [['scale', [[150, 124, 92]]], ['hide', [[206, 144, 112]]], ['eye', [INK]]],
});

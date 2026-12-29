/** What stands in a city, a bar, a lab and a server room: built once, photographed in 3D (built.ts) and painted flat (solid.ts). */
import type { Thing } from '../../core/scenery.js';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import type { Shaper, Solid, V } from '../solid.js';
import type { Stuff } from './photo.js';
import { around, lathe, ring, slab, up } from './shapes.js';

/** Which colors of a drawing are of which stuff (photo.ts): each of them, and its lighter and darker shades. */
export type Made = readonly (readonly [Stuff, readonly Rgb[]])[];
const isShade = (c: Rgb, of: Rgb) => { for (let k = 0.56; k < 1.37; k += 0.02) if (shade(of, k).every((v, i) => Math.abs(v - c[i]!) < 4)) return true; return false; };
const stuffIn = (table: Made, c: Rgb) => table.find(([, colors]) => colors.some((of) => isShade(c, of)))?.[0];
/**
 * The same builders, with what their parts are made of: `own` of one thing is asked before `all` of the file, and what a
 * builder says itself with `as` wins over both. The colors are those before any paint.
 */
export function madeOf<T extends Record<string, Solid>>(builds: T, all: Made, own: Partial<Record<keyof T, Made>> = {}): T {
  return Object.fromEntries(Object.entries(builds).map(([name, build]) => {
    const table = [...(own[name] ?? []), ...all];
    const known = new Map<string, Stuff | undefined>();
    return [name, (kit: Shaper, kind: number) => {
      let said = 0;
      const put = (c: Rgb, part: () => void) => {
        const key = String(c);
        if (!known.has(key)) known.set(key, stuffIn(table, c));
        const stuff = known.get(key);
        if (said || !stuff) part();
        else kit.as(stuff, part);
      };
      const by: Shaper = {
        next: () => { kit.next(); return by; },
        as: (stuff, part) => { said++; try { kit.as(stuff, part); } finally { said--; } },
        ball: (c, at, r) => put(c, () => kit.ball(c, at, r)),
        box: (c, at, size, turn) => put(c, () => kit.box(c, at, size, turn)),
        limb: (c, a, b, r1, r2) => put(c, () => kit.limb(c, a, b, r1, r2)),
        spike: (c, a, b, r) => put(c, () => kit.spike(c, a, b, r)),
        rod: (c, points, r) => put(c, () => kit.rod(c, points, r)),
        plate: (c, outline, at, over, across, deep) => put(c, () => kit.plate(c, outline, at, over, across, deep)),
      };
      build(by, kind);
    }];
  })) as T;
}

const BOTH = [1, -1] as const;
const DARK: Rgb = [58, 61, 68];
const STEEL: Rgb = [128, 134, 146];
const LIGHT_STEEL: Rgb = [176, 182, 192];
// Warm enough that a color for the metal leaves it alone.
const WHITE: Rgb = [238, 234, 222];
const LAMP: Rgb = [246, 248, 252];
const GLASS: Rgb = [188, 206, 212];
const [PINK, CYAN, VIOLET, GREEN]: Rgb[] = [[255, 70, 170], [70, 214, 244], [178, 104, 250], [84, 220, 112]];
const RED: Rgb = [196, 44, 50];
const YELLOW: Rgb = [232, 186, 44];
const ORANGE: Rgb = [220, 122, 44];
const RUST: Rgb = [142, 82, 52];
const SKIN: Rgb = [196, 142, 106];

/** Lines on both faces of a sign: [across, high] from the left of who looks at its front. */
const neon = (kit: Shaper, c: Rgb, x: number, points: [number, number][], r = 3.2) => { for (const s of BOTH) { kit.next(); for (let i = 1; i < points.length; i++) kit.limb(c, [s * x, points[i - 1]![1], -points[i - 1]![0]], [s * x, points[i]![1], -points[i]![0]], r, r); } };
/** A screen that looks to the front, with lines on it. */
const screen = (kit: Shaper, c: Rgb, [x, y, z]: V, high: number, wide: number, lean = 0) => {
  slab(kit, DARK, [x, y, z], [5, high + 7, wide + 7], [0, 0, lean]);
  slab(kit, c, [x + 2.6, y, z], [2, high, wide], [0, 0, lean]);
};

const ledLight: Solid = (kit) => {
  slab(kit, DARK, [-20, 4, 0], [26, 8, 26]);
  up(kit, DARK, -20, 0, 8, 256, 5, 3.6);
  slab(kit, DARK, [8, 259, 0], [66, 6, 13]);
  slab(kit, LAMP, [16, 254, 0], [46, 5, 10]);
  slab(kit, LAMP, [16, 262.4, 0], [44, 1, 9]);
};
const neonSign: Solid = (kit, kind) => {
  slab(kit, DARK, [0, 4, 0], [34, 8, 40]);
  up(kit, DARK, 0, 0, 8, 128, 4.4);
  slab(kit, [44, 46, 54], [0, 162, 0], [7, 88, 84]);
  const hoop = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 10): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
  neon(kit, kind === 1 ? PINK! : CYAN!, 5, [[-37, 122], [37, 122], [37, 202], [-37, 202], [-37, 122]], 2.2);
  if (kind === 0) { neon(kit, PINK!, 6, [[-26, 164], [24, 164]], 5); neon(kit, PINK!, 6, [[4, 188], [26, 164], [4, 140]], 5); }
  // A glass with a straw.
  if (kind === 1) { neon(kit, CYAN!, 6, [[-24, 190], [24, 190], [0, 160], [-24, 190]], 3.6); neon(kit, CYAN!, 6, [[0, 160], [0, 134]], 3.6); neon(kit, CYAN!, 6, [[-14, 133], [14, 133]], 3.6); neon(kit, YELLOW, 7, [[4, 172], [18, 199]], 2.6); }
  // A bowl, two sticks and steam.
  if (kind === 2) { neon(kit, PINK!, 6, [[-28, 160], ...hoop(0, 160, 27, 26, Math.PI, Math.PI * 2), [-28, 160]], 3.8); neon(kit, CYAN!, 6, [[-2, 163], [22, 196]], 2.8); neon(kit, CYAN!, 6, [[8, 163], [30, 190]], 2.8); neon(kit, LAMP, 6, [[-16, 168], [-11, 176], [-17, 184], [-12, 194]], 2.4); }
};
const lightTube: Solid = (kit) => {
  kit.next();
  lathe(kit, DARK, [[0, 20], [5, 20], [9, 11], [14, 9]]);
  kit.next().limb(VIOLET!, [0, 14, 0], [0, 142, 0], 6.6, 6.6);
  kit.next().limb(DARK, [0, 142, 0], [0, 150, 0], 8.4, 7);
};
const paperLanterns: Solid = (kit) => {
  kit.next().limb(DARK, [0, 0, 0], [0, 5, 0], 19, 17);
  up(kit, DARK, 0, 0, 5, 214, 3.6);
  kit.next().rod(DARK, [[0, 206, -37], [0, 214, 0], [0, 206, 37]], 2.4);
  for (const [k, [y, z]] of ([[176, -32], [150, 2], [172, 34]] as const).entries()) {
    kit.next().rod(DARK, [[k === 1 ? 8 : 0, 210, z], [k === 1 ? 14 : 0, y + 20, z]], 1.4);
    const x = k === 1 ? 14 : 0;
    kit.next().ball([224, 76, 62], [x, y, z], [18, 20, 18]);
    for (const h of [-9, 0, 9]) kit.next().limb([184, 48, 44], [x, y + h - 0.8, z], [x, y + h + 0.8, z], h ? 16.6 : 18.6, h ? 16.6 : 18.6);
    for (const s of BOTH) kit.next().limb(DARK, [x, y + s * 18, z], [x, y + s * 22, z], 8, 8);
  }
};
const fireBarrel: Solid = (kit) => {
  kit.next().limb(RUST, [0, 0, 0], [0, 88, 0], 29, 29);
  for (const y of [3, 31, 60, 88]) kit.next().limb(y === 88 ? STEEL : shade(STEEL, 0.7), [0, y - 2.4, 0], [0, y + 2.4, 0], 31, 31);
  around(8, (c, s, k) => kit.next().ball(k % 2 ? [255, 150, 44] : [255, 196, 84], [c * 28.4, k % 2 ? 20 : 44, s * 28.4], [5, 6, 5]));
  kit.next().limb([48, 40, 38], [0, 89, 0], [0, 91, 0], 26, 26);
  for (let k = 0; k < 9; k++) kit.next().ball(k % 3 ? [255, 128, 40] : [255, 206, 92], [Math.cos(k * 2.4) * 7 * (k % 4), 92, Math.sin(k * 2.4) * 7 * (k % 4)], 5.4);
};
const trafficLight: Solid = (kit) => {
  slab(kit, DARK, [0, 4, 0], [28, 8, 28]);
  up(kit, DARK, 0, 0, 8, 158, 4.6);
  slab(kit, YELLOW, [0, 199, 0], [22, 82, 32]);
  for (const [y, c] of [[225, [88, 26, 30]], [199, [98, 58, 30]], [173, [96, 238, 128]]] as [number, Rgb][]) {
    kit.next().limb([30, 31, 36], [11, y, 0], [13, y, 0], 12, 12);
    kit.next().ball(c, [13, y, 0], [4, 9.4, 9.4]);
    slab(kit, DARK, [18, y + 11.6, 0], [15, 2.4, 25]);
  }
};
const vending: Solid = (kit) => {
  slab(kit, RED, [-4, 90, 0], [56, 180, 78]);
  slab(kit, [40, 42, 50], [25, 110, 9], [3, 112, 54]);
  slab(kit, [150, 206, 246], [26, 110, 9], [3, 106, 48]);
  for (let row = 0; row < 4; row++) {
    slab(kit, shade(STEEL, 0.8), [28, 64 + row * 26, 9], [3, 3, 48]);
    for (let k = 0; k < 4; k++) kit.next().limb([[70, 176, 92], [238, 206, 92], WHITE, [70, 176, 92]][(k + row) % 4] as Rgb, [28.6, 66 + row * 26, -8 + k * 11.4], [28.6, 82 + row * 26, -8 + k * 11.4], 4.2, 4.2);
  }
  slab(kit, [40, 42, 50], [25, 30, 0], [4, 20, 56]);
  slab(kit, LIGHT_STEEL, [25, 112, -28], [3, 26, 12]);
  slab(kit, LAMP, [25, 172, 0], [3, 9, 66]);
};
const arcade: Solid = (kit) => {
  const PURPLE: Rgb = [108, 62, 158];
  slab(kit, PURPLE, [-14, 82, 0], [44, 164, 62]);
  slab(kit, PURPLE, [14, 34, 0], [34, 68, 62]);
  for (const s of BOTH) { slab(kit, shade(PURPLE, 0.72), [-4, 82, s * 33], [64, 164, 5]); slab(kit, PINK!, [-4, 82, s * 36], [50, 4, 1.4]); }
  slab(kit, [34, 34, 42], [10, 112, 0], [6, 54, 56], [0, 0, -0.3]);
  slab(kit, [60, 200, 242], [14, 113, 0], [3, 42, 46], [0, 0, -0.3]);
  // Two little ones on it, one after the other.
  for (const [y, z] of [[120, 10], [106, -9]] as const) slab(kit, [244, 246, 120], [y > 110 ? 13.6 : 18, y, z], [3, 9, 9], [0, 0, -0.3]);
  slab(kit, [48, 46, 58], [26, 74, 0], [34, 7, 60], [0, 0, -0.16]);
  for (const s of BOTH) { kit.next().limb(DARK, [26, 76, s * 16], [27, 90, s * 16], 1.8, 1.8); kit.next().ball(s > 0 ? RED : GREEN!, [27, 92, s * 16], 4.6); for (const x of [22, 32]) kit.next().ball(YELLOW, [x, 79, s * 16 - 11], 2.8); }
  slab(kit, PINK!, [10, 156, 0], [6, 17, 56]);
  slab(kit, [30, 30, 38], [32, 36, 0], [3, 22, 16]);
};
const hologram: Solid = (kit) => {
  kit.next();
  lathe(kit, DARK, [[0, 34], [7, 34], [12, 26]]);
  ring(kit.next(), CYAN!, [0, 12, 0], 23, 'y', 2.4);
  // Light cannot be seen through here: some of its rays, and a small world with its ring over them.
  around(6, (c, s) => kit.next().limb([116, 206, 250], [c * 21, 13, s * 21], [c * 32, 84, s * 32], 1, 0.7));
  for (const [y, r] of [[48, 26], [84, 32]] as const) ring(kit.next(), [70, 168, 232], [0, y, 0], r, 'y', 1, 16);
  kit.next().ball([64, 160, 232], [0, 130, 0], 24);
  for (const [y, r] of [[116, 20.4], [130, 24.6], [144, 20.4]] as const) ring(kit.next(), [150, 222, 255], [0, y, 0], r, 'y', 1.1, 16);
  kit.next().rod([190, 236, 255], Array.from({ length: 17 }, (_, i): V => { const t = (i / 16) * Math.PI * 2; return [Math.cos(t) * 37, 130 + Math.sin(t) * 13, Math.sin(t) * 37]; }), 2.2);
};
const computerDesk: Solid = (kit) => {
  slab(kit, [142, 146, 152], [0, 42, 0], [58, 5, 94]);
  for (const s of BOTH) slab(kit, [104, 108, 114], [-2, 20, s * 42], [48, 40, 5]);
  slab(kit, [88, 91, 97], [-10, 21, -28], [36, 36, 24]);
  for (const s of BOTH) { up(kit, DARK, -16, s * 21, 44, 60, 2.6); screen(kit, s > 0 ? [64, 206, 246] : [72, 188, 236], [-14, 74, s * 22], 26, 36); for (const y of [80, 74, 68]) slab(kit, [214, 244, 255], [-10, y, s * 22 + (y % 4) * 3], [1.4, 2, y === 74 ? 24 : 16]); }
  slab(kit, DARK, [12, 46, 6], [14, 3, 38]);
  for (let k = 0; k < 7; k++) slab(kit, LIGHT_STEEL, [12, 47.6, -9 + k * 5], [9, 1, 3]);
  kit.next().limb(WHITE, [10, 44, -32], [10, 55, -32], 4, 5);
};
const wallScreen: Solid = (kit) => {
  for (const s of BOTH) { slab(kit, DARK, [0, 3, s * 32], [44, 6, 8]); up(kit, DARK, -3, s * 32, 6, 90, 3.4); }
  slab(kit, DARK, [0, 132, 0], [8, 112, 96]);
  slab(kit, [28, 68, 130], [4.4, 132, 0], [2, 100, 86]);
  for (const y of [100, 120, 140, 160]) slab(kit, [52, 110, 184], [5.6, y, 0], [1, 1.6, 82]);
  const at: [number, number][] = [[-36, 98], [-22, 118], [-8, 108], [8, 142], [20, 134], [36, 168]];
  kit.next();
  for (let i = 1; i < at.length; i++) kit.limb([128, 226, 255], [7, at[i - 1]![1], -at[i - 1]![0]], [7, at[i]![1], -at[i]![0]], 2.6, 2.6);
  for (const [a, y] of at) kit.next().ball([224, 246, 255], [7.4, y, -a], 3.8);
};
const trashCan: Solid = (kit) => {
  const CAN: Rgb = [74, 118, 88];
  kit.next();
  lathe(kit, CAN, [[0, 22], [64, 27]]);
  around(10, (c, s) => kit.next().limb(shade(CAN, 0.76), [c * 22, 6, s * 22], [c * 26.4, 58, s * 26.4], 1.8, 1.8));
  kit.next().limb(shade(CAN, 1.2), [0, 62, 0], [0, 66, 0], 29, 29);
  kit.next().limb([34, 34, 36], [0, 66, 0], [0, 67, 0], 25, 25);
  for (const [x, z, c] of [[8, 9, WHITE], [12, -8, [204, 184, 132]], [2, -14, WHITE]] as [number, number, Rgb][]) kit.next().ball(c, [x, 68, z], [9, 7, 8]);
  // Its lid, slid to the back.
  kit.next().limb(STEEL, [-14, 76, 0], [-19, 79, 0], 29, 27);
  kit.next().limb(LIGHT_STEEL, [-18, 79, 0], [-20, 84, 0], 8, 6);
};
const motorbike: Solid = (kit) => {
  const TYRE: Rgb = [38, 39, 44];
  for (const x of [-38, 38]) {
    ring(kit.next(), TYRE, [x, 24, 0], 18, 'z', 7.4);
    kit.next().limb(LIGHT_STEEL, [x, 24, -5], [x, 24, 5], 11, 11);
    kit.next().limb(DARK, [x, 24, -6], [x, 24, 6], 5, 5);
  }
  slab(kit, STEEL, [-2, 30, 0], [34, 22, 18]);
  for (const s of BOTH) { kit.next().rod(LIGHT_STEEL, [[4, 20, s * 11], [-22, 18, s * 13], [-50, 28, s * 13]], 3.4); kit.next().limb(DARK, [38, 24, s * 9], [22, 70, s * 8], 2.8, 2.8); }
  kit.next().ball(RED, [6, 52, 0], [26, 15, 13]);
  slab(kit, shade(RED, 0.86), [-28, 50, 0], [32, 13, 17], [0, 0, 0.18]);
  kit.next().ball(DARK, [-18, 58, 0], [18, 6, 10]);
  kit.next().ball(RED, [30, 62, 0], [15, 17, 13]);
  kit.next().ball(LAMP, [42, 58, 0], [5, 6, 7]);
  slab(kit, GLASS, [30, 80, 0], [3, 18, 17], [0, 0, 0.6]);
  kit.next().rod(DARK, [[16, 77, -25], [22, 75, -9], [22, 75, 9], [16, 77, 25]], 2.6);
  slab(kit, [230, 48, 52], [-46, 56, 0], [3, 6, 12]);
};
const barrier: Solid = (kit) => {
  const CONCRETE: Rgb = [154, 153, 147];
  slab(kit, CONCRETE, [0, 7, 0], [50, 14, 100]);
  kit.next();
  for (const s of BOTH) kit.plate(CONCRETE, [[-50, 0], [50, 0], [50, 24], [-50, 24]], [s * 20, 14, 0], [s * -0.55, 1, 0], [0, 0, 1], 5);
  slab(kit, CONCRETE, [0, 26, 0], [36, 26, 100]);
  slab(kit, CONCRETE, [0, 54, 0], [17, 40, 100]);
  for (const s of BOTH) for (let k = 0; k < 4; k++) kit.next().plate(YELLOW, [[-7, 0], [5, 0], [13, 15], [1, 15]], [s * 9, 52, -38 + k * 25], [0, 1, 0], [0, 0, 1], 1.6);
  slab(kit, shade(CONCRETE, 1.12), [0, 74, 0], [15, 2, 100]);
};
const roofVent: Solid = (kit) => {
  slab(kit, shade(STEEL, 0.76), [0, 5, 0], [82, 10, 82]);
  slab(kit, STEEL, [0, 46, 0], [70, 74, 70]);
  for (const y of [26, 40, 54, 68]) { slab(kit, [44, 46, 54], [0, y, 0], [72, 6, 56]); slab(kit, [44, 46, 54], [0, y, 0], [56, 6, 72]); slab(kit, LIGHT_STEEL, [0, y - 4, 0], [74, 2, 58]); slab(kit, LIGHT_STEEL, [0, y - 4, 0], [58, 2, 74]); }
  slab(kit, LIGHT_STEEL, [0, 88, 0], [82, 9, 82]);
  slab(kit, STEEL, [0, 93, 0], [60, 3, 60]);
};
const airCon: Solid = (kit) => {
  for (const s of BOTH) slab(kit, DARK, [0, 3, s * 32], [44, 6, 8]);
  slab(kit, WHITE, [0, 47, 0], [44, 82, 88]);
  slab(kit, shade(WHITE, 0.84), [0, 87, 0], [47, 4, 91]);
  kit.next().limb([44, 46, 52], [22, 46, 10], [23.4, 46, 10], 31, 31);
  around(5, (c, s) => kit.next().plate(STEEL, [[-5, 3], [5, 3], [9, 27], [-7, 27]], [24.4, 46, 10], [0, c, s], [0, -s, c], 1.6));
  for (const r of [31, 21, 11]) ring(kit.next(), LIGHT_STEEL, [26, 46, 10], r, 'x', 1.3, 16);
  kit.next().ball(DARK, [26, 46, 10], [3, 6, 6]);
  for (const y of [30, 40, 50, 60]) slab(kit, STEEL, [22.4, y, -32], [1.6, 3, 14]);
};
const dish: Solid = (kit) => {
  around(3, (c, s) => { kit.next().limb(STEEL, [c * 30, 0, s * 30], [0, 66, 0], 2.8, 2.8); kit.next().ball(DARK, [c * 30, 2, s * 30], 4); }, 1);
  kit.next().ball(DARK, [0, 68, 0], 7);
  // Slices of a bowl that looks up and to the front.
  const way: V = [0.74, 0.67, 0];
  const at = (d: number): V => [way[0] * d, 76 + way[1] * d, 0];
  for (const [a, b, r1, r2] of [[0, 5, 10, 26], [5, 12, 26, 38], [12, 21, 38, 46]] as const) kit.next().limb(WHITE, at(a), at(b), r1, r2);
  kit.next().limb([206, 204, 198], at(21), at(21.6), 42, 42);
  kit.next().limb([184, 182, 178], at(21.7), at(22), 22, 22);
  for (const s of BOTH) kit.next().limb(DARK, [way[0] * 21 - 18 * way[1], 76 + way[1] * 21 + 18 * way[0], s * 24], at(54), 1.5, 1.5);
  kit.next().limb(DARK, at(46), at(58), 5, 5);
};
const securityCamera: Solid = (kit) => {
  kit.next().limb(DARK, [-10, 0, 0], [-10, 5, 0], 14, 12);
  up(kit, STEEL, -10, 0, 5, 206, 3.4);
  slab(kit, STEEL, [0, 200, 0], [22, 4, 5]);
  slab(kit, WHITE, [16, 208, 0], [46, 20, 20], [0, 0, -0.24]);
  slab(kit, shade(WHITE, 0.82), [16, 220, 0], [54, 3, 24], [0, 0, -0.24]);
  kit.next().limb([36, 38, 46], [38, 203, 0], [45, 201, 0], 8, 8);
  kit.next().ball([120, 160, 200], [45, 201, 0], [3, 4.6, 4.6]);
  kit.next().ball([240, 40, 46], [37, 212, 6], 2.8);
};
const bottleShelf: Solid = (kit) => {
  const WOOD: Rgb = [82, 53, 37];
  const bottle = (n: number, y: number, z: number) => {
    const [c, tall] = [[[62, 160, 92], [228, 164, 40], [58, 150, 214], [206, 58, 66], [168, 96, 214]][(n * 3) % 5] as Rgb, 15 + ((n * 7) % 4) * 2.6];
    kit.next().limb(c, [8, y, z], [8, y + tall, z], 4.4, 4);
    kit.limb(c, [8, y + tall, z], [8, y + tall + 9, z], 2, 1.6);
  };
  slab(kit, shade(WOOD, 0.8), [-18, 88, 0], [6, 176, 90]);
  for (const s of BOTH) slab(kit, WOOD, [0, 88, s * 45], [40, 176, 6]);
  for (const [row, y] of [6, 50, 94, 138].entries()) {
    slab(kit, shade(WOOD, 1.3), [0, y, 0], [38, 5, 86]);
    if (y === 6) { slab(kit, WOOD, [12, 28, 0], [8, 40, 84]); for (const s of BOTH) kit.next().ball(YELLOW, [17, 30, s * 6], 2.4); continue; }
    for (let k = 0; k < 7; k++) bottle(k + row, y + 3, -34 + k * 11.4);
  }
  slab(kit, shade(WOOD, 1.3), [0, 178, 0], [42, 5, 94]);
  for (let k = 0; k < 5; k++) bottle(k, 181, -32 + k * 16);
};
const djDesk: Solid = (kit) => {
  slab(kit, DARK, [4, 36, 0], [44, 72, 94]);
  slab(kit, [46, 48, 56], [-4, 75, 0], [58, 6, 98]);
  for (const [k, z] of [-34, -20, -6, 8, 22, 36].entries()) slab(kit, [PINK!, CYAN!, VIOLET!][k % 3]!, [27, 36, z - 1], [2, 14 + ((k * 5) % 4) * 11, 8]);
  for (const s of BOTH) {
    kit.next().limb([24, 25, 30], [-4, 78, s * 28], [-4, 81, s * 28], 19, 19);
    kit.next().limb(s > 0 ? PINK! : CYAN!, [-4, 81, s * 28], [-4, 82, s * 28], 7, 7);
    kit.next().rod(LIGHT_STEEL, [[-22, 84, s * 28 + 18], [-14, 84, s * 28 + 15], [-6, 83, s * 28 + 9]], 1.5);
  }
  slab(kit, STEEL, [-4, 80, 0], [34, 5, 15]);
  for (let k = 0; k < 6; k++) kit.next().ball([PINK!, YELLOW, GREEN!][k % 3]!, [-14 + Math.floor(k / 2) * 10, 83, k % 2 ? 4 : -4], 2.4);
  // What one hears of it: a pair of cups on a band.
  kit.next().rod([30, 31, 36], [[14, 80, -8], [12, 90, -8], [12, 96, 0], [12, 90, 8], [14, 80, 8]], 2);
};
const speakers: Solid = (kit) => {
  for (const [y, high, z] of [[46, 92, 0], [124, 64, 0]] as const) {
    slab(kit, DARK, [0, y, z], [52, high - 2, 66]);
    slab(kit, [44, 46, 53], [26.6, y, z], [2, high - 10, 58]);
  }
  for (const [y, r] of [[28, 21], [70, 14], [124, 22]] as const) {
    ring(kit.next(), y === 70 ? CYAN! : PINK!, [28, y, 0], r, 'x', 2, 16);
    kit.next().limb(LIGHT_STEEL, [27, y, 0], [29, y, 0], r - 2, r - 3);
    kit.next().ball([54, 57, 64], [29, y, 0], [3.4, r * 0.42, r * 0.42]);
  }
};
const sofa: Solid = (kit) => {
  const WINE: Rgb = [138, 36, 56];
  for (const x of [-24, 24]) for (const z of [-40, 40]) up(kit, LIGHT_STEEL, x, z, 0, 14, 3);
  slab(kit, WINE, [0, 24, 0], [62, 20, 94]);
  for (const s of BOTH) slab(kit, shade(WINE, 1.18), [7, 38, s * 20], [46, 12, 38]);
  for (const s of BOTH) slab(kit, shade(WINE, 1.06), [-24, 58, s * 21], [15, 42, 41], [0, 0, 0.12]);
  for (const s of BOTH) { slab(kit, WINE, [0, 40, s * 43], [62, 30, 12]); kit.next().limb(shade(WINE, 1.16), [-30, 55, s * 43], [31, 55, s * 43], 7, 7); }
  for (const z of [-30, -11, 11, 30]) kit.next().ball(shade(WINE, 0.6), [-15, 64, z], 1.7);
};
const growthTank: Solid = (kit) => {
  const FLUID: Rgb = [92, 206, 112];
  kit.next();
  lathe(kit, STEEL, [[0, 42], [12, 42], [20, 36]]);
  kit.next().limb(DARK, [0, 20, 0], [0, 26, 0], 38, 38);
  kit.next().limb(FLUID, [0, 26, 0], [0, 178, 0], 33, 33);
  // Somebody in it, as far as one can tell: the same from wherever one looks.
  const DIM: Rgb = [48, 132, 74];
  around(4, (c, s) => {
    const at = (r: number, y: number, a: number): V => [c * r - s * a, y, s * r + c * a];
    kit.next().ball(DIM, at(25.6, 140, 0), [11, 13, 11]);
    kit.next().limb(DIM, at(25.4, 122, 0), at(25.4, 78, 0), 12, 8);
    for (const side of BOTH) { kit.next().limb(DIM, at(25, 118, side * 9), at(26, 84, side * 15), 4, 3); kit.next().limb(DIM, at(26, 80, side * 4), at(28, 44, side * 5), 6, 4); }
  });
  around(4, (c, s) => kit.next().limb([206, 246, 206], [c * 33.4, 40, s * 33.4], [c * 33.4, 166, s * 33.4], 1.5, 1.5), 0.78);
  for (const [k, y] of [54, 88, 112, 150].entries()) around(4, (c, s) => kit.next().ball([200, 248, 204], [c * 33, y, s * 33], 2 + (k % 2)), 0.3 + k * 0.35);
  kit.next().limb(DARK, [0, 178, 0], [0, 184, 0], 38, 38);
  kit.next();
  lathe(kit, STEEL, [[184, 42], [198, 42], [208, 28], [212, 28]]);
  kit.next().rod(DARK, [[-24, 200, 14], [-40, 206, 16], [-44, 180, 16], [-44, 10, 16]], 3.6);
};
const synthPod: Solid = (kit) => {
  slab(kit, STEEL, [-6, 6, 0], [66, 12, 66]);
  kit.next().limb(WHITE, [-10, 34, 0], [-10, 164, 0], 34, 34);
  for (const y of [34, 164]) kit.ball(WHITE, [-10, y, 0], [33.3, y > 100 ? 30 : 24, 33.3]);
  // Behind the glass somebody sleeps.
  const [low, high] = [34, 164];
  kit.next().limb(GLASS, [0, low, 0], [0, high, 0], 26, 26);
  for (const y of [low, high]) kit.ball(GLASS, [0, y, 0], [25.3, 18, 25.3]);
  kit.next().ball(SKIN, [16, 146, 0], [13, 13, 11]);
  kit.next().ball([70, 58, 60], [13, 152, 0], [13, 10, 12]);
  for (const s of BOTH) kit.next().ball([60, 40, 36], [28.4, 146, s * 4.4], [1.4, 1, 2.4]);
  kit.next().limb([204, 206, 212], [14, 132, 0], [15, 80, 0], 15, 14);
  for (const s of BOTH) { kit.next().limb([184, 186, 194], [14, 128, s * 12], [18, 92, s * 13], 5, 4); kit.next().limb([184, 186, 194], [19, 82, s * 6.4], [22, 40, s * 6], 8, 6); }
  for (const s of BOTH) kit.next().rod([62, 190, 248], [[12, 20, s * 25], [14, 40, s * 27], [14, 160, s * 27], [10, 184, s * 20]], 2.6);
};
const operatingTable: Solid = (kit) => {
  slab(kit, STEEL, [0, 4, 0], [40, 8, 34]);
  up(kit, LIGHT_STEEL, 0, 0, 8, 44, 8);
  slab(kit, STEEL, [0, 47, 0], [96, 6, 48]);
  slab(kit, [148, 214, 188], [6, 52, 0], [76, 5, 50]);
  slab(kit, [122, 188, 162], [20, 42, 0], [44, 18, 51]);
  kit.next().ball(WHITE, [-36, 55, 0], [9, 5, 16]);
  // Over it a lamp on its arm.
  kit.next().rod(STEEL, [[-40, 0, -40], [-40, 92, -40], [-20, 110, -22], [-4, 104, -4]], 2.8);
  kit.next().limb(LIGHT_STEEL, [-4, 104, -4], [0, 95, 0], 9, 20);
  kit.next().limb(LAMP, [0, 95, 0], [0.6, 93.6, 0.6], 17, 17);
};
const robotArm: Solid = (kit) => {
  kit.next().limb(DARK, [-14, 0, 0], [-14, 14, 0], 30, 27);
  kit.next().limb(ORANGE, [-14, 14, 0], [-14, 40, 0], 20, 17);
  kit.next().limb(DARK, [-14, 46, -17], [-14, 46, 17], 13, 13);
  for (const s of BOTH) slab(kit, s > 0 ? ORANGE : shade(ORANGE, 0.9), [-24, 84, s * 9], [17, 82, 8], [0, 0, 0.24]);
  kit.next().limb(DARK, [-34, 124, -15], [-34, 124, 15], 12, 12);
  kit.next().limb(ORANGE, [-34, 124, 0], [20, 146, 0], 11, 8);
  kit.next().limb(DARK, [20, 146, -10], [20, 146, 10], 9, 9);
  kit.next().limb(ORANGE, [20, 146, 0], [32, 112, 0], 7, 6);
  slab(kit, STEEL, [33, 106, 0], [12, 7, 26], [0, 0, 0.3]);
  for (const s of BOTH) kit.next().rod(LIGHT_STEEL, [[34, 102, s * 11], [36, 90, s * 13], [37, 80, s * 6]], 3);
  kit.next().rod([40, 41, 46], [[-26, 40, 16], [-44, 80, 18], [-42, 120, 14]], 2.4);
};
const drums: Solid = (kit) => {
  for (const [x, z] of [[-20, -22], [-18, 24], [23, 1]] as const) {
    kit.next().limb(YELLOW, [x, 0, z], [x, 82, z], 21, 21);
    for (const y of [2, 82]) kit.next().limb(shade(YELLOW, 0.82), [x, y - 2, z], [x, y + 2, z], 22.4, 22.4);
    kit.next().limb([46, 47, 54], [x, 34, z], [x, 52, z], 21.8, 21.8);
    kit.next().limb(DARK, [x + 8, 83, z + 5], [x + 8, 87, z + 5], 4, 4);
  }
  // The sign on the nearest: keep away.
  kit.next().plate([246, 214, 70], [[-9, -7], [9, -7], [0, 9]], [45, 42, 1], [0, 1, 0], [0, 0, 1], 1.6);
};
const serverRack: Solid = (kit) => {
  slab(kit, [50, 53, 60], [0, 105, 0], [70, 210, 76]);
  slab(kit, [32, 34, 40], [35, 108, 0], [2, 190, 66]);
  for (let row = 0; row < 9; row++) {
    const y = 26 + row * 20.6;
    slab(kit, row % 3 === 1 ? [92, 96, 106] : [70, 74, 82], [36, y, 0], [3, 16, 62]);
    for (let k = 0; k < 6; k++) if ((k * 5 + row * 3) % 4) kit.next().ball((k + row) % 3 ? [88, 236, 130] : [74, 190, 250], [38, y + (k % 2 ? 3 : -3), -26 + k * 6.4], 2.2);
    slab(kit, [32, 34, 40], [38, y, 19], [1, 8, 20]);
  }
  slab(kit, [88, 92, 101], [0, 211, 0], [58, 3, 60]);
};
const powerBox: Solid = (kit) => {
  slab(kit, [112, 116, 122], [0, 5, 0], [54, 10, 70]);
  slab(kit, [146, 150, 157], [0, 66, 0], [46, 116, 64]);
  slab(kit, [164, 168, 175], [0, 126, 0], [52, 6, 70]);
  slab(kit, [126, 130, 137], [23.4, 66, 0], [2, 106, 54]);
  kit.next().plate(YELLOW, [[-15, 0], [15, 0], [0, 26]], [25.4, 80, 4], [0, 1, 0], [0, 0, 1], 2);
  kit.next().plate([32, 32, 36], [[1, 18], [-5, 9], [0, 9], [-2, 3], [5, 11], [0, 11]], [27, 80, 4], [0, 1, 0], [0, 0, 1], 1);
  for (const y of [30, 38, 46]) slab(kit, [70, 73, 80], [24.8, y, 4], [1.4, 3, 30]);
  // Its lever, up.
  slab(kit, DARK, [8, 72, -34], [18, 30, 6]);
  kit.next().limb(RED, [8, 72, -39], [14, 98, -40], 2.8, 2.8);
  kit.next().ball(RED, [14, 100, -40], 4.6);
};
const cleaningRobot: Solid = (kit) => {
  kit.next().limb([70, 73, 80], [0, 4, 0], [0, 15, 0], 31, 33);
  kit.next().ball(WHITE, [0, 16, 0], [32, 34, 32]);
  kit.next().limb(shade(WHITE, 0.84), [0, 15, 0], [0, 19, 0], 33, 33);
  kit.next().ball([34, 36, 44], [24, 34, 0], [9, 8, 15]);
  kit.next().ball([64, 196, 250], [32, 35, 0], [3, 4.6, 5]);
  up(kit, STEEL, -12, 0, 44, 58, 1.6);
  kit.next().ball([240, 80, 76], [-12, 59, 0], 3);
  for (let k = -4; k < 5; k++) kit.next().limb([86, 130, 170], [30, 8, k * 7], [40, 1, k * 7.6], 2.4, 2.8);
};
const robotCat: Solid = (kit) => {
  const PLATE: Rgb = [220, 219, 214];
  for (const x of [-16, 13]) for (const s of BOTH) { kit.next().limb([92, 96, 104], [x, 18, s * 6], [x + 1, 3, s * 6.6], 2.4, 2); kit.next().ball(PLATE, [x + 3, 2.4, s * 6.6], [4.4, 2.6, 3]); }
  for (const [x, r] of [[-15, 9], [0, 9.4], [13, 9]] as const) kit.next().ball(x ? PLATE : shade(PLATE, 0.86), [x, 21, 0], [10.4, r, r]);
  kit.next().ball(PLATE, [25, 32, 0], [9.4, 8.6, 9]);
  slab(kit, [42, 44, 52], [32, 32, 0], [5, 7, 14]);
  for (const s of BOTH) { kit.next().ball([70, 214, 250], [34.6, 33, s * 3.6], 2.2); kit.next().spike([198, 197, 192], [23, 37, s * 5.6], [22, 47, s * 7], 3.8); }
  kit.next().rod([92, 96, 104], [[-24, 23, 0], [-34, 27, 1], [-37, 37, 2], [-33, 44, 3]], 1.9);
  kit.next().ball([70, 214, 250], [-33, 45, 3], 2.4);
};

export const CITY_BUILDS = madeOf({
  ledLight, neonSign, lightTube, paperLanterns, fireBarrel, trafficLight, vending, arcade, hologram, computerDesk, wallScreen, trashCan, motorbike, barrier,
  roofVent, airCon, dish, securityCamera, bottleShelf, djDesk, speakers, sofa, growthTank, synthPod, operatingTable, robotArm, drums, serverRack, powerBox, cleaningRobot, robotCat,
} satisfies Partial<Record<Thing, Solid>>, [
  ['glow', [LAMP, PINK!, CYAN!, VIOLET!]],
  ['metal', [STEEL, LIGHT_STEEL]],
], {
  ledLight: [['metal', [DARK]]],
  neonSign: [['glow', [YELLOW]], ['metal', [DARK, [44, 46, 54]]]],
  paperLanterns: [['metal', [DARK]]],
  fireBarrel: [['glow', [[255, 150, 44], [255, 196, 84], [255, 128, 40], [255, 206, 92]]]],
  trafficLight: [['glow', [[96, 238, 128]]], ['paint', [YELLOW]], ['metal', [DARK]]],
  vending: [['paint', [RED, [40, 42, 50]]], ['glow', [[150, 206, 246], [70, 176, 92], [238, 206, 92], WHITE]]],
  arcade: [['glow', [[60, 200, 242], [244, 246, 120]]], ['paint', [[108, 62, 158]]]],
  hologram: [['glow', [[116, 206, 250], [70, 168, 232], [64, 160, 232], [150, 222, 255], [190, 236, 255]]]],
  computerDesk: [['glow', [[64, 206, 246], [72, 188, 236], [214, 244, 255]]]],
  wallScreen: [['glow', [[28, 68, 130], [52, 110, 184], [128, 226, 255], [224, 246, 255]]], ['metal', [DARK]]],
  motorbike: [['paint', [RED]], ['metal', [DARK]], ['slime', [GLASS]], ['glow', [[230, 48, 52]]], ['hide', [[38, 39, 44]]]],
  barrier: [['stone', [[154, 153, 147]]]],
  dish: [['paint', [WHITE, [206, 204, 198]]], ['metal', [DARK]]],
  securityCamera: [['paint', [WHITE]], ['slime', [[36, 38, 46], [120, 160, 200]]], ['glow', [[240, 40, 46]]]],
  bottleShelf: [['slime', [[62, 160, 92], [228, 164, 40], [58, 150, 214], [206, 58, 66], [168, 96, 214]]], ['wood', [[82, 53, 37]]]],
  speakers: [['wood', [DARK]]],
  sofa: [['leather', [[138, 36, 56]]]],
  growthTank: [['glow', [[92, 206, 112], [206, 246, 206], [200, 248, 204]]], ['slime', [[48, 132, 74]]]],
  synthPod: [['slime', [GLASS]], ['paint', [WHITE]], ['skin', [SKIN]], ['hair', [[70, 58, 60]]], ['glow', [[62, 190, 248]]]],
  operatingTable: [['leather', [[122, 188, 162]]]],
  robotArm: [['paint', [ORANGE]], ['metal', [DARK]]],
  serverRack: [['glow', [[88, 236, 130], [74, 190, 250]]], ['paint', [[50, 53, 60], [92, 96, 106], [32, 34, 40]]]],
  powerBox: [['paint', [[146, 150, 157], [112, 116, 122], [164, 168, 175], [126, 130, 137], RED]], ['metal', [DARK]]],
  cleaningRobot: [['paint', [WHITE]], ['glow', [[64, 196, 250], [240, 80, 76]]], ['slime', [[34, 36, 44]]]],
  robotCat: [['paint', [[220, 219, 214]]], ['metal', [[92, 96, 104]]], ['glow', [[70, 214, 250]]]],
  drums: [['paint', [YELLOW, [46, 47, 54]]]],
  airCon: [['paint', [WHITE]]],
  trashCan: [['paint', [[74, 118, 88]]]],
});

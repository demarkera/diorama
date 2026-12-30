/**
 * What the game master builds with, as small solid things to photograph: a square of the map is 100 wide, the front looks
 * along x, and it stands on y = 0. As high as scenery.ts says.
 */
import * as THREE from 'three';
import type { Thing } from '../../core/scenery.js';
import type { Look, Rgb } from '../looks.js';
import { GOLD, rgbOf, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, Kit, type V } from './kit.js';
import { buildPerson } from './person.js';
import { around, lathe, ring, slab, up } from './shapes.js';

/** `kind`: which of the looks of its kind, for what has several. */
export type Build = (kit: Kit, kind: number) => void;

export const OAK: Rgb = [146, 98, 56];
export const DARK_OAK: Rgb = [104, 68, 40];
export const PALE: Rgb = [186, 140, 88];
export const IRON: Rgb = [92, 97, 108];
export const BLACK: Rgb = [52, 54, 62];
export const STONE: Rgb = [156, 152, 144];
export const RED: Rgb = [168, 40, 44];
const STRAW: Rgb = [214, 180, 96];
export const PAPER: Rgb = [240, 230, 204];
const WAX: Rgb = [244, 236, 212];
const EMBER: Rgb = [255, 128, 40];
const COAL: Rgb = [58, 46, 42];
export const ROPE: Rgb = [196, 164, 112];
export const CLAY: Rgb = [186, 104, 66];

export const turned = (y: number, at: V = [0, 0, 0], k = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, y, 0)), new THREE.Vector3(k, k, k));
/** All of `build` of one material: what has metal, glow or cloth on it says so there. */
export const of = (made: Parameters<Kit['as']>[0], build: Build): Build => (kit, kind) => kit.as(made, () => build(kit, kind));
/** A skin round an axis, or the part of it from `from` to `to` of the way round: `at(q, t)` for q round it and t from end to end. One shape, so the light is soft over all of it. */
export function skin(kit: Kit, c: Rgb, cols: number, rows: number, at: (q: number, t: number) => V, place: { at?: V; size?: V; turn?: THREE.Quaternion } = {}, from = 0, to = 1) {
  const shut = to - from === 1;
  const wide = shut ? cols : cols + 1;
  const points: number[] = [];
  const corners: number[] = [];
  for (let r = 0; r <= rows; r++) for (let k = 0; k < wide; k++) points.push(...at(from + ((to - from) * k) / cols, r / rows));
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const [i, j] = [r * wide + k, r * wide + ((k + 1) % wide)];
    corners.push(i, i + wide, j, j, i + wide, j + wide);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(corners);
  g.computeVertexNormals();
  kit.put(g, c, place.at ?? [0, 0, 0], place.size ?? [1, 1, 1], place.turn);
}
/** A round thing with bumps, others for each seed. `size`: half of it each way. */
export function lump(kit: Kit, c: Rgb, at: V, size: V, seed: number, rough = 0.14, cols = 18) {
  skin(kit, c, cols, Math.round(cols * 0.6), (q, t) => {
    const [a, b] = [q * Math.PI * 2, t * Math.PI];
    const [x, y, z] = [Math.sin(b) * Math.cos(a), -Math.cos(b), Math.sin(b) * Math.sin(a)];
    const k = 1 + rough * (1.4 * Math.sin(x * 3.1 + seed * 1.7) * Math.sin(y * 3.7 + seed * 2.3) * Math.sin(z * 3.3 + seed * 0.9) + 0.6 * Math.sin(x * 6.3 + seed) * Math.sin(z * 5.7 + y * 6.1));
    return [x * k, y * k, z * k];
  }, { at, size });
}
/** A cushion: a box with soft sides. `soft` 1 is a ball, near 0 a box; `size`: half of it each way. */
export function pad(kit: Kit, c: Rgb, at: V, size: V, soft = 0.35, turn: V = [0, 0, 0]) {
  const bent = (v: number) => Math.sign(v) * Math.abs(v) ** soft;
  skin(kit, c, 24, 14, (q, t) => {
    const [a, b] = [q * Math.PI * 2, t * Math.PI];
    const s = bent(Math.sin(b));
    return [s * bent(Math.cos(a)) * size[0], -bent(Math.cos(b)) * size[1], s * bent(Math.sin(a)) * size[2]];
  }, { at, turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) });
}
/** Between these [height, how thick], so far up: 0 the first, 1 the last. */
const onProfile = (slices: [number, number][], t: number): [number, number] => {
  const i = Math.min(slices.length - 2, Math.floor(t * (slices.length - 1)));
  const k = t * (slices.length - 1) - i;
  return [slices[i]![0] + (slices[i + 1]![0] - slices[i]![0]) * k, slices[i]![1] + (slices[i + 1]![1] - slices[i]![1]) * k];
};
/** A full sack, tied: it sits wide on the floor and its neck is in folds. */
export const sack = (kit: Kit, c: Rgb, x: number, z: number, k: number, y = 0) => {
  const slices: [number, number][] = [[0, 0], [1, 15], [8, 20], [17, 21], [26, 18], [34, 13], [41, 6.5], [45, 4.6], [49, 6], [55, 9], [53, 0]];
  kit.next().as('cloth', () => skin(kit, c, 28, 30, (q, t) => {
    const [high, wide] = onProfile(slices, t);
    const [a, fold] = [q * Math.PI * 2, Math.max(0, 1 - Math.abs(high - 44) / 18)];
    const r = wide * (1 + fold * 0.2 * Math.sin(a * 6 + z) + 0.05 * Math.sin(a * 2 + high * 0.14 + x));
    return [x + Math.cos(a) * r * k, y + high * k, z + Math.sin(a) * r * k];
  }));
  kit.next().as('fur', () => ring(kit, ROPE, [x, y + 44 * k, z], 5.4 * k, 'y', 1.7 * k, 10));
};
const wheel = (kit: Kit, at: V, r: number) => kit.as('wood', () => {
  ring(kit.next(), DARK_OAK, at, r - 3, 'z', 3.4);
  kit.next();
  for (let k = 0; k < 4; k++) { const [a, b] = [Math.cos((k * Math.PI) / 4) * (r - 4), Math.sin((k * Math.PI) / 4) * (r - 4)]; kit.limb(OAK, add(at, [-a, -b, 0]), add(at, [a, b, 0]), 1.8, 1.8); }
  kit.next().as('metal', () => kit.limb(IRON, add(at, [0, 0, -4]), add(at, [0, 0, 4]), 4.4, 4.4));
});
/** Boards beside each other over `wide` along z, each a little lighter or darker. */
const boards = (kit: Kit, c: Rgb, n: number, at: V, size: V, turn?: V) => kit.as('wood', () => {
  for (let k = 0; k < n; k++) slab(kit, shade(c, k % 2 ? 1.08 : 0.94), add(at, [0, 0, ((k + 0.5) / n - 0.5) * size[2]]), [size[0], size[1], size[2] / n - 0.6], turn);
});
const barrel = (kit: Kit, a: V, b: V, r: number) => {
  const way = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = way.length();
  const place = { at: a, turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()) };
  const belly = (t: number) => r * (0.8 + 0.22 * Math.sin(Math.PI * t) ** 0.8);
  const round = (q: number, t: number, over = 0): V => [Math.cos(q * Math.PI * 2) * (belly(t) + over), t * long, Math.sin(q * Math.PI * 2) * (belly(t) + over)];
  kit.next().as('wood', () => {
    for (let k = 0; k < 14; k++) skin(kit, shade(OAK, [1, 0.88, 1.1][k % 3]!), 2, 10, round, place, k / 14, (k + 1) / 14);
  });
  for (const t of [0.09, 0.29, 0.71, 0.91]) kit.next().as('metal', () => skin(kit, IRON, 28, 2, (q, k) => round(q, t + (k - 0.5) * 0.07, 1.1), place));
  // Its ends lie a little in: the staves stand round them.
  kit.next().as('wood', () => {
    for (const [from, to] of [[0.02, 0.05], [0.95, 0.98]] as const) kit.limb(PALE, add(a, add(b, a, -1), from), add(a, add(b, a, -1), to), r * 0.77, r * 0.77);
  });
};
const book = (kit: Kit, c: Rgb, at: V, turn: number, thick = 8) => kit.within(turned(turn, at), () => {
  slab(kit, PAPER, [0, thick / 2, 0], [22, thick - 3, 30]);
  kit.as('leather', () => {
  slab(kit, c, [0, 0.8, 0], [25, 1.8, 33]);
  slab(kit, c, [0, thick - 0.8, 0], [25, 1.8, 33]);
  slab(kit, shade(c, 0.8), [-12, thick / 2, 0], [2, thick, 33]);
  });
});
const openBook = (kit: Kit, at: V, lean: number) => {
  slab(kit, [120, 40, 36], at, [27, 2, 40], [0, 0, lean]);
  for (const s of BOTH) slab(kit, s > 0 ? PAPER : shade(PAPER, 0.94), add(at, [-0.4, 2.4, s * 9]), [23, 3, 17], [s * 0.12, 0, lean]);
  for (const s of BOTH) for (const x of [-6, 0, 6]) kit.next().box([120, 108, 92], add(at, [x * Math.cos(lean), 4.4 + x * Math.sin(lean), s * 9]), [1.4, 0.8, 11], [s * 0.12, 0, lean]);
};
const candle = (kit: Kit, x: number, z: number, y: number, long: number, r = 3) => {
  up(kit, WAX, x, z, y, y + long, r);
  kit.next().ball(shade(WAX, 0.9), [x, y + long * 0.4, z + r * 0.7], [r * 0.5, long * 0.3, r * 0.5]);
};
export const coals = (kit: Kit, at: V, r: number) => {
  kit.next().as('stone', () => kit.limb(COAL, at, add(at, [0, 2, 0]), r, r));
  for (let k = 0; k < 9; k++) kit.next().ball(k % 3 ? EMBER : k % 2 ? [255, 206, 92] : COAL, add(at, [Math.cos(k * 2.4) * r * 0.62 * ((k % 4) / 3), 3, Math.sin(k * 2.4) * r * 0.62 * ((k % 4) / 3)]), r * 0.24);
};
/** Somebody of one material: a statue, or armour that nobody wears. */
const figure = (kit: Kit, at: V, k: number, dye: ((c: Rgb) => Rgb) | null, who: Parameters<typeof buildPerson>[1], turn = 0) =>
  kit.within(turned(turn, at, k), () => {
    kit.recolored(dye, () => buildPerson(kit, who, 'idle'));
  });
const LOOK: Look = { build: 'average', head: 'person', wears: 'helmet', hair: 'short', beard: 'none', glasses: false, outfit: 'plate', skin: '#c9a07c', hairColor: '#4a3626', cloth: '#8f98a3' };
const grey = ([r, g, b]: Rgb) => (r * 0.3 + g * 0.5 + b * 0.2) / 255;

const chair: Build = (kit) => {
  for (const x of [-15, 15]) for (const z of [-15, 15]) up(kit, DARK_OAK, x, z, 0, x < 0 ? 78 : 36, 3);
  slab(kit, PALE, [0, 38, 0], [38, 5, 38]);
  for (const y of [54, 71]) slab(kit, OAK, [-15, y, 0], [4, 10, 34]);
  slab(kit, OAK, [0, 16, 15], [30, 3, 3]);
  slab(kit, OAK, [0, 16, -15], [30, 3, 3]);
};
const stool: Build = (kit) => {
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2 + 0.5; kit.next().limb(DARK_OAK, [Math.cos(t) * 18, 0, Math.sin(t) * 18], [Math.cos(t) * 9, 36, Math.sin(t) * 9], 3, 3); }
  kit.next().limb(OAK, [0, 35, 0], [0, 40, 0], 19, 19);
  kit.next().limb(PALE, [0, 39.6, 0], [0, 40.8, 0], 16.5, 16.5);
};
const armchair: Build = (kit) => {
  const [green, lit]: Rgb[] = [[38, 104, 78], [52, 132, 98]];
  kit.as('wood', () => { for (const x of [-26, 26]) for (const z of [-26, 26]) up(kit, DARK_OAK, x, z, 0, 14, 4); });
  kit.next().as('cloth', () => {
    pad(kit, green!, [0, 23, 0], [31, 11, 34], 0.3);
    kit.next();
    pad(kit, lit!, [6, 37, 0], [25, 8, 22], 0.45);
    kit.next();
    pad(kit, green!, [-25, 60, 0], [10, 34, 30], 0.45, [0, 0, 0.1]);
    kit.next();
    pad(kit, lit!, [-18, 62, 0], [6, 22, 20], 0.6, [0, 0, 0.1]);
    for (const s of BOTH) {
      kit.next();
      pad(kit, green!, [2, 37, s * 29], [29, 14, 7], 0.35);
      kit.next().limb(lit!, [-26, 51, s * 29], [28, 51, s * 29], 8, 8);
      kit.ball(lit!, [28, 51, s * 29], 8);
    }
  });
  kit.as('metal', () => { for (const z of [-8, 8]) for (const y of [56, 70]) kit.next().ball(GOLD, [-11, y, z], 1.8); });
};
const throne: Build = (kit) => {
  kit.as('stone', () => slab(kit, STONE, [0, 5, 0], [84, 10, 84]));
  kit.as('wood', () => slab(kit, OAK, [0, 28, 0], [56, 36, 60]));
  slab(kit, GOLD, [0, 46, 0], [59, 4, 63]);
  kit.next();
  pad(kit, RED, [3, 52, 0], [25, 6, 23], 0.4);
  kit.as('wood', () => slab(kit, OAK, [-25, 92, 0], [9, 100, 60]));
  slab(kit, RED, [-20, 92, 0], [4, 72, 40]);
  kit.next().plate(GOLD, [[-32, 0], [32, 0], [32, 10], [16, 14], [0, 32], [-16, 14], [-32, 10]], [-25, 138, 0], [0, 1, 0], [0, 0, 1], 10);
  kit.next().ball([90, 170, 230], [-19, 150, 0], [3, 5, 5]);
  for (const s of BOTH) {
    up(kit, GOLD, -25, s * 31, 10, 146, 4);
    kit.next().ball(GOLD, [-25, 150, s * 31], 6);
    kit.as('wood', () => slab(kit, OAK, [3, 62, s * 28], [50, 7, 9]));
    up(kit, GOLD, 26, s * 28, 10, 62, 4);
    kit.next().ball(GOLD, [29, 67, s * 28], 7);
  }
};
const wardrobe: Build = (kit) => {
  slab(kit, DARK_OAK, [0, 5, 0], [50, 10, 86]);
  slab(kit, OAK, [0, 78, 0], [48, 138, 84]);
  slab(kit, DARK_OAK, [0, 151, 0], [56, 9, 94]);
  for (const s of BOTH) {
    slab(kit, PALE, [24.5, 78, s * 20], [3, 126, 36]);
    for (const y of [48, 108]) slab(kit, OAK, [26.4, y, s * 20], [2, 46, 24]);
    kit.next().as('metal', () => kit.ball(GOLD, [28, 78, s * 5], 2.8));
  }
};
const roundTable: Build = (kit) => kit.as('wood', () => {
  kit.next().limb(DARK_OAK, [0, 0, 0], [0, 6, 0], 22, 14);
  up(kit, OAK, 0, 0, 5, 54, 7, 6);
  kit.next().limb(OAK, [0, 53, 0], [0, 59, 0], 46, 46);
  kit.next().limb(PALE, [0, 58.6, 0], [0, 60, 0], 42, 42);
  kit.as('metal', () => up(kit, IRON, 14, 12, 60, 70, 5));
  kit.next().as('cloth', () => kit.limb(PAPER, [-12, 60, -10], [-12, 61.4, -10], 12, 12));
});
const lectern: Build = (kit) => {
  kit.as('wood', () => {
    slab(kit, DARK_OAK, [0, 4, 0], [40, 8, 44]);
    up(kit, OAK, 0, 0, 8, 86, 6);
    // Who reads stands before it, and the book looks at them.
    slab(kit, OAK, [0, 90, 0], [38, 5, 52], [0, 0, -0.4]);
  });
  openBook(kit, [0, 94, 0], -0.4);
};
const ladder: Build = (kit) => {
  for (const s of BOTH) kit.next().limb(OAK, [14, 0, s * 17], [-26, 198, s * 15], 3.4, 3.2);
  for (let k = 0; k < 8; k++) { const q = (k + 0.7) / 8.4; kit.next().limb(PALE, [14 - 40 * q, 198 * q, -17], [14 - 40 * q, 198 * q, 17], 2.4, 2.4); }
};

/** The upper half of a round, along z, from the top of the chest on. */
const lid = (kit: Kit, c: Rgb, r: number, from: number, to: number) => {
  const half = Array.from({ length: 13 }, (_, k): [number, number] => [Math.cos((k / 12) * Math.PI) * r, Math.sin((k / 12) * Math.PI) * r]);
  skin(kit, c, 12, 1, (q, t) => [Math.cos(q * Math.PI * 2) * r, 33 + Math.sin(q * Math.PI * 2) * r, from + (to - from) * t], {}, 0, 0.5);
  for (const z of [from + 0.5, to - 0.5]) kit.plate(c, half, [0, 33, z], [0, 1, 0], [1, 0, 0], 1);
};
const chest: Build = (kit) => {
  kit.as('wood', () => {
    boards(kit, OAK, 5, [0, 17, 0], [46, 34, 68]);
    // The lid is round, from one side to the other.
    lid(kit.next(), PALE, 23, -34, 34);
  });
  kit.as('metal', () => {
    for (const z of [-26, 26]) { slab(kit, GOLD, [0, 17, z], [48.6, 34.4, 6]); lid(kit.next(), GOLD, 24.2, z - 3, z + 3); }
    slab(kit, GOLD, [0, 33, 0], [48, 3.4, 69]);
    slab(kit, GOLD, [24.4, 31, 0], [4, 14, 13]);
    kit.next().ball(BLACK, [26.6, 29, 0], [1.4, 3, 2]);
  });
};
const oneBarrel: Build = (kit) => barrel(kit, [0, 0, 0], [0, 70, 0], 28);
const kegs: Build = (kit) => {
  kit.as('wood', () => { for (const x of [-20, 20]) slab(kit, DARK_OAK, [x, 4, 0], [7, 8, 92]); });
  for (const [y, z] of [[30, -23], [30, 23], [78, 0]] as const) {
    barrel(kit, [-34, y, z], [34, y, z], 24);
    kit.next().limb(GOLD, [33, y - 8, z], [42, y - 8, z], 2, 2);
    kit.limb(GOLD, [40, y - 13, z], [40, y - 5, z], 1.8, 1.8);
  }
};
const sacks: Build = (kit) => {
  sack(kit, [188, 158, 112], -14, -18, 1.14);
  sack(kit, [170, 140, 98], -8, 22, 1.02);
  sack(kit, [204, 174, 128], 20, 0, 0.88);
};
const baskets: Build = (kit) => {
  const basket = (x: number, z: number, r: number, fill: Rgb) => {
    kit.as('wood', () => {
      kit.next().limb([176, 128, 72], [x, 0, z], [x, r * 1.1, z], r * 0.8, r);
      for (const q of [0.3, 0.65, 1]) ring(kit.next(), [142, 98, 52], [x, r * 1.1 * q, z], r * (0.8 + 0.2 * q), 'y', 1.7, 14);
    });
    for (let k = 0; k < 7; k++) kit.next().ball(shade(fill, k % 2 ? 1.1 : 0.9), [x + Math.cos(k * 2.4) * r * (k ? 0.55 : 0), r * 1.1 + 2, z + Math.sin(k * 2.4) * r * (k ? 0.55 : 0)], r * 0.32);
  };
  basket(-12, -20, 24, [196, 52, 44]);
  basket(-6, 26, 20, [226, 186, 92]);
  basket(26, 2, 16, [110, 150, 62]);
};
const weaponRack: Build = (kit) => {
  kit.as('wood', () => {
    for (const s of BOTH) { up(kit, DARK_OAK, 0, s * 42, 0, 92, 4); slab(kit, DARK_OAK, [0, 3, s * 42], [34, 6, 9]); }
    for (const y of [24, 80]) slab(kit, OAK, [0, y, 0], [9, 7, 88]);
  });
  const pole = (z: number, high: number) => kit.as('wood', () => up(kit, PALE, 5, z, 4, high, 2.2));
  pole(-30, 92);
  kit.next().spike(STEEL, [5, 90, -30], [5, 112, -30], 4.6, 0.5);
  pole(-12, 96);
  kit.next().plate(STEEL, [[0, 0], [15, -6], [18, 8], [12, 20], [0, 16]], [5, 78, -12], [0, 1, 0], [0, 0, 1], 3);
  for (const [z, c] of [[10, GOLD], [30, IRON]] as const) {
    kit.next().plate([214, 222, 232], [[-4, 26], [0, 14], [4, 26], [4, 72], [-4, 72]], [6, 0, z], [0, 1, 0], [0, 0, 1], 2.4);
    kit.next().limb(c, [6, 74, z - 9], [6, 74, z + 9], 2.4, 2.4);
    kit.as('leather', () => up(kit, DARK_OAK, 6, z, 74, 88, 2.4));
    kit.next().ball(c, [6, 90, z], 3.2);
  }
};

const statue: Build = (kit) => kit.as('stone', () => {
  slab(kit, shade(STONE, 0.86), [0, 6, 0], [76, 12, 76]);
  slab(kit, STONE, [0, 24, 0], [60, 26, 60]);
  slab(kit, shade(STONE, 1.08), [0, 39, 0], [68, 6, 68]);
  kit.small(() => figure(kit, [0, 42, 0], 1.42, (c) => shade([178, 176, 170], 0.55 + grey(c) * 0.75), { look: LOOK, accent: [120, 120, 120], weapon: 'greatsword', shield: false, cape: true }));
});
const armor: Build = (kit) => {
  kit.as('wood', () => slab(kit, DARK_OAK, [0, 5, 0], [54, 10, 54]));
  kit.known = { loose: true };
  kit.small(() => figure(kit, [0, 10, 0], 1.1, null, { look: { ...LOOK, skin: '#24262e', hairColor: '#24262e' }, accent: [150, 38, 42], weapon: 'halberd', shield: false }));
};
const spectators: Build = (kit, kind) => {
  kit.as('wood', () => slab(kit, DARK_OAK, [0, 24, 0], [82, 48, 98]));
  const crowd: [number, number, number, string, Look['hair'], string][] = [[-20, -30, 0.98, '#8a3b36', 'long', '#c79a74'], [-22, 4, 1.04, '#46618c', 'short', '#e0b08a'], [-18, 34, 0.95, '#7b6a3c', 'bald', '#a87550'], [16, -14, 0.92, '#4f7a4c', 'short', '#d9a47a'], [18, 22, 0.96, '#7a4a80', 'long', '#8a5a3c']];
  // Another crowd on each square: others stand in each place.
  crowd.forEach(([x, z, k], i) => {
    const [, , , cloth, hair, skin] = crowd[(i + kind * 2) % crowd.length]!;
    kit.known = { skin: rgbOf(skin), hair: rgbOf(['#3a2a1e', '#8a5a2c', '#5a5550'][(i + kind) % 3]!) };
    // Five of them: less round than one who stands alone.
    kit.small(() => figure(kit, [x, x < 0 ? 48 : 30, z], k, null, { look: { ...LOOK, wears: 'nothing', outfit: 'leather', cloth, hair, skin, hairColor: ['#3a2a1e', '#8a5a2c', '#5a5550'][(i + kind) % 3]! }, accent: [120, 100, 60], weapon: 'none', shield: false, cape: false }));
  });
  boards(kit, OAK, 5, [43, 28, 0], [5, 56, 98]);
  kit.as('wood', () => slab(kit, PALE, [43, 58, 0], [9, 6, 99]));
};
const cage: Build = (kit) => kit.as('metal', () => {
  slab(kit, IRON, [0, 5, 0], [80, 8, 80]);
  for (let k = 0; k < 20; k++) { const [side, q] = [Math.floor(k / 5), ((k % 5) / 5 - 0.5) * 72]; const [x, z] = [[36, q], [-q, 36], [-36, -q], [q, -36]][side] as [number, number]; up(kit, IRON, x, z, 8, 118, 2.3); kit.limb(IRON, [x, 118, z], [x * 0.12, 142, z * 0.12], 2.3, 2); }
  for (const y of [62, 118]) { kit.next(); for (const s of BOTH) { kit.box(IRON, [s * 36, y, 0], [5, 5, 77]); kit.box(IRON, [0, y, s * 36], [77, 5, 5]); } }
  ring(kit.next(), IRON, [0, 146, 0], 5, 'x', 2, 8);
  slab(kit, GOLD, [38, 58, 0], [5, 14, 12]);
  kit.next();
  kit.as('fur', () => { for (let k = 0; k < 8; k++) kit.limb(STRAW, [Math.cos(k * 2.4) * 26, 10, Math.sin(k * 2.4) * 26], [Math.cos(k * 2.4 + 1) * 20, 11, Math.sin(k * 2.4 + 1) * 24], 1.6, 1.6); });
});
const banner: Build = (kit) => {
  kit.as('wood', () => {
    slab(kit, DARK_OAK, [0, 3, 0], [40, 6, 12]);
    slab(kit, DARK_OAK, [0, 3, 0], [12, 6, 40]);
    up(kit, OAK, 0, 0, 4, 214, 3.4);
    kit.next().limb(OAK, [4, 200, -36], [4, 200, 36], 2.8, 2.8);
  });
  kit.next().ball(GOLD, [0, 217, 0], 5);
  for (const s of BOTH) kit.next().ball(GOLD, [4, 200, s * 37], 4);
  const rows = Array.from({ length: 7 }, (_, r) => Array.from({ length: 9 }, (_, c): V => { const q = (c / 8 - 0.5) * 2; return [7 + Math.sin(c * 1.5 + r * 0.5) * (r * 0.8), 199 - r * (17 + (r === 6 ? (Math.abs(q) - 0.5) * -5 : 0)), q * 31]; }));
  kit.next().sheet(RED, rows);
  for (const s of BOTH) kit.next().sheet(GOLD, rows.map((row) => { const [a, b] = s > 0 ? [row[7]!, row[8]!] : [row[0]!, row[1]!]; return [add(a, [0.8, 0, 0]), add(b, [0.8, 0, 0])]; }));
  // The sign on it is only on its front.
  kit.next().plate(GOLD, [[0, 22], [6, 6], [20, 6], [9, -4], [13, -20], [0, -10], [-13, -20], [-9, -4], [-20, 6], [-6, 6]], [12, 146, 0], [0, 1, 0], [0, 0, 1], 2.4);
};
const fountain: Build = (kit) => {
  const water: Rgb = [92, 168, 214];
  kit.as('stone', () => {
  kit.next().limb(shade(STONE, 0.9), [0, 0, 0], [0, 26, 0], 45, 47);
  ring(kit.next(), shade(STONE, 1.1), [0, 27, 0], 43, 'y', 5, 16);
  kit.next().as('slime', () => kit.limb(water, [0, 24, 0], [0, 27, 0], 40, 40));
  up(kit, STONE, 0, 0, 24, 72, 9, 6);
  kit.next().limb(shade(STONE, 1.06), [0, 66, 0], [0, 76, 0], 8, 24);
  kit.next().as('slime', () => kit.limb(water, [0, 75, 0], [0, 77, 0], 20, 20));
  up(kit, STONE, 0, 0, 76, 94, 4.4, 3);
  kit.next().ball(shade(STONE, 1.1), [0, 98, 0], 6);
  });
  kit.next();
  for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; const p = (r: number, y: number): V => [Math.cos(t) * r, y, Math.sin(t) * r]; kit.as('slime', () => kit.pipe([188, 226, 244], bend(4, p(20, 76), p(28, 78), p(32, 58), p(33, 28)), 1.7, 1.2)); }
};
const cauldron: Build = (kit) => {
  coals(kit, [0, 0, 0], 24);
  kit.as('metal', () => {
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2 + 0.4; kit.next().limb(BLACK, [Math.cos(t) * 25, 0, Math.sin(t) * 25], [Math.cos(t) * 20, 26, Math.sin(t) * 20], 3.4, 4); }
  kit.next().ball(BLACK, [0, 40, 0], [34, 28, 34]);
  kit.limb(BLACK, [0, 44, 0], [0, 68, 0], 33, 28);
  ring(kit.next(), IRON, [0, 69, 0], 29, 'y', 4, 14);
  for (const s of BOTH) ring(kit.next(), IRON, [0, 56, s * 34], 7, 'x', 2, 8);
  });
  kit.as('slime', () => {
  kit.next().limb([104, 206, 76], [0, 67, 0], [0, 70, 0], 26, 26);
  for (const [x, z, r] of [[8, 6, 5], [-9, -4, 6], [2, -13, 3.6], [-5, 12, 4]] as const) kit.next().ball([172, 240, 120], [x, 71, z], r);
  });
};
const crystalBall: Build = (kit) => {
  const [velvet, light]: Rgb[] = [[84, 52, 140], [112, 74, 176]];
  up(kit, DARK_OAK, 0, 0, 0, 52, 6);
  kit.next().limb(velvet!, [0, 14, 0], [0, 54, 0], 31, 27);
  for (let k = 0; k < 10; k++) { const t = (k / 10) * Math.PI * 2; kit.next().limb(k % 2 ? velvet! : light!, [Math.cos(t) * 30, 13, Math.sin(t) * 30], [Math.cos(t) * 25, 53, Math.sin(t) * 25], 6, 4); }
  kit.next().limb(light!, [0, 53, 0], [0, 57, 0], 28, 28);
  ring(kit.next(), GOLD, [0, 59, 0], 11, 'y', 3.4, 10);
  kit.as('slime', () => {
    kit.next().ball([112, 196, 240], [0, 79, 0], 20);
    kit.ball([172, 226, 252], [6, 85, 6], 12);
    kit.next().ball([244, 252, 255], [12, 90, 10], 4.4);
  });
};
const telescope: Build = (kit) => {
  const along = (q: number): V => [q * 0.8, 88 + q * 0.6, 0];
  kit.as('wood', () => { for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2 + 0.5; kit.next().limb(DARK_OAK, [Math.cos(t) * 32, 0, Math.sin(t) * 32], [0, 78, 0], 3.4, 3); } });
  kit.as('metal', () => {
  kit.next().ball(IRON, [0, 80, 0], 7);
  kit.next().limb([206, 158, 62], along(-46), along(6), 7, 9);
  kit.next().limb([224, 178, 76], along(4), along(58), 11, 13);
  for (const q of [4, 54]) kit.next().limb([150, 106, 40], along(q), along(q + 5), 14, 14.6);
  kit.next().limb(BLACK, along(-52), along(-46), 5, 8);
  });
  kit.next().as('eye', () => kit.limb([150, 214, 244], along(59), along(60.5), 11.5, 11.5));
};
const globe: Build = (kit) => {
  kit.as('wood', () => {
    for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2; kit.next().limb(DARK_OAK, [Math.cos(t) * 24, 0, Math.sin(t) * 24], [Math.cos(t) * 5, 28, Math.sin(t) * 5], 3.4, 3.4); }
    up(kit, OAK, 0, 0, 24, 34, 5);
  });
  kit.next().as('paint', () => kit.ball([58, 124, 190], [0, 65, 0], 29));
  // Lands with coasts, on the sea and not out of it.
  kit.next().as('leaf', () => {
    for (const [i, [t, p, r]] of ([[0.2, 0.3, 0.5], [0.8, -0.3, 0.3], [2.1, 0.5, 0.44], [2.6, -0.25, 0.38], [3.7, 0.15, 0.52], [4.6, -0.55, 0.34], [5.3, 0.45, 0.4], [1.3, -0.8, 0.3]] as const).entries()) {
      const mid = new THREE.Vector3(Math.cos(t) * Math.cos(p), Math.sin(p), Math.sin(t) * Math.cos(p));
      const east = new THREE.Vector3(-mid.z, 0, mid.x).normalize();
      const north = mid.clone().cross(east);
      skin(kit, [104, 160, 78], 20, 4, (q, k) => {
        const a = q * Math.PI * 2;
        const wide = r * k * (1 + 0.34 * Math.sin(a * 3 + i * 2) + 0.2 * Math.sin(a * 5 + i));
        return mid.clone().multiplyScalar(Math.cos(wide)).addScaledVector(east, Math.sin(wide) * Math.cos(a)).addScaledVector(north, Math.sin(wide) * Math.sin(a)).multiplyScalar(29.5 + i * 0.05).toArray() as V;
      }, { at: [0, 65, 0] });
    }
  });
  ring(kit.next(), GOLD, [0, 65, 0], 33, 'x', 2.4, 18);
  kit.next().ball(GOLD, [0, 99, 0], 3.6);
};
const books: Build = (kit, kind) => {
  const cover = (n: number) => ([[54, 92, 140], [160, 48, 44], [70, 120, 78], [196, 150, 60], [104, 70, 130]] as Rgb[])[(n + kind * 2) % 5]!;
  book(kit, cover(0), [0, 0, -6], 0.15 + kind * 0.3, 11);
  book(kit, cover(1), [2, 11, -4], -0.3, 9);
  book(kit, cover(2), [-2, 20, -6], 0.4 - kind * 0.4, 10);
  if (kind !== 1) book(kit, cover(3), [0, 30, -4], -0.1, 8);
  book(kit, cover(4), [10, 0, 32], 1.1 + kind * 0.5, 9);
};
const LEAF: Rgb = [70, 142, 66];
const plant: Build = (kit, kind) => {
  kit.as('stone', () => {
    lathe(kit.next(), CLAY, [[0, 16], [30, 23]]);
    kit.next().limb(shade(CLAY, 1.12), [0, 28, 0], [0, 35, 0], 25, 25);
    kit.next().limb([72, 50, 36], [0, 34, 0], [0, 36, 0], 21, 21);
  });
  for (let k = 0; k < 15; k++) {
    const [t, out, high] = [k * 2.4 + kind * 0.8, 16 + (k % 3) * 11, 92 - (k % 3) * 17 - ((k + kind) % 4) * 4];
    const p = (r: number, y: number): V => [Math.cos(t) * r, y, Math.sin(t) * r];
    const line = bend(8, p(3, 35), p(8, 66), p(out * 0.6, high), p(out + 5, high - 12));
    // A broad leaf with a rib: widest in its lower half, pointed at the end.
    kit.next().as('leaf', () => skin(kit, shade(LEAF, 0.84 + (k % 4) * 0.12), 2, 8, (q, u) => {
      const [x, y, z] = line[Math.round(u * 8)]!;
      const w = (q * 2 - 1) * (1.2 + 5.4 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)));
      return [x - Math.sin(t) * w, y - (q === 0.5 ? 0 : -1.6), z + Math.cos(t) * w];
    }, {}, 0, 0.999));
  }
};
// Glazed clay.
const urn: Build = (kit) => kit.as('paint', () => {
  lathe(kit.next(), CLAY, [[0, 13], [6, 11], [30, 27], [48, 28], [64, 15], [74, 12], [80, 18], [84, 18]]);
  for (const [y, r] of [[40, 28.8], [50, 28.6]] as const) ring(kit.next(), [64, 42, 40], [0, y, 0], r - 0.6, 'y', 2, 16);
  for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; kit.next().ball([236, 196, 122], [Math.cos(t) * 27.6, 45, Math.sin(t) * 27.6], 2.4); }
  kit.next().limb([48, 30, 28], [0, 83, 0], [0, 84.6, 0], 14, 14);
  for (const s of BOTH) kit.next().pipe(shade(CLAY, 0.8), bend(5, [0, 76, s * 13], [0, 80, s * 30], [0, 64, s * 32], [0, 54, s * 25]), 2.6, 2.6);
});
const dummy: Build = (kit) => {
  kit.as('wood', () => {
    slab(kit, DARK_OAK, [0, 4, 0], [58, 8, 10]);
    slab(kit, DARK_OAK, [0, 4, 0], [10, 8, 58]);
    up(kit, OAK, 0, 0, 6, 58, 4.4);
  });
  const canvas: Rgb = [204, 172, 116];
  const thread: Rgb = [70, 48, 40];
  /** A full sack round the post: [height, how thick], with creases where it is tied. */
  const stuffed = (slices: [number, number][], flat: number) => kit.next().as('cloth', () => skin(kit, canvas, 28, 28, (q, t) => {
    const [high, wide] = onProfile(slices, t);
    const a = q * Math.PI * 2;
    const tied = Math.max(0, 1 - Math.min(Math.abs(high - 57), Math.abs(high - 99)) / 8);
    const r = wide * (1 + 0.14 * tied * Math.sin(a * 9) + 0.05 * Math.sin(a * 3 + high * 0.3));
    return [Math.cos(a) * r * flat, high, Math.sin(a) * r];
  }));
  stuffed([[52, 0], [53, 12], [57, 11], [63, 17], [74, 18], [85, 21], [93, 18], [98, 9], [100, 6]], 0.8);
  stuffed([[99, 6], [103, 11], [110, 15], [119, 15], [127, 11], [131, 5], [132, 0]], 0.95);
  kit.as('fur', () => { for (const [y, r] of [[57, 11], [99, 7]] as const) ring(kit.next(), shade(ROPE, 0.7), [0, y, 0], r, 'y', 2, 14); });
  kit.next().as('wood', () => kit.limb(OAK, [0, 88, -46], [0, 88, 46], 3.4, 3.4));
  for (const s of BOTH) {
    // Its arms are two thin sacks on the bar, with straw out of their ends.
    kit.next().as('cloth', () => { kit.limb(canvas, [0, 88, s * 14], [0, 88, s * 30], 8, 7); kit.limb(canvas, [0, 88, s * 30], [0, 88, s * 39], 7, 4.4); });
    kit.as('fur', () => {
      ring(kit.next(), shade(ROPE, 0.7), [0, 88, s * 38], 5, 'z', 1.6, 10);
      kit.next();
      for (let k = 0; k < 7; k++) kit.spike(STRAW, [0, 88, s * 39], [Math.cos(k * 0.9) * 6, 88 + Math.sin(k * 0.9) * 6, s * (48 + (k % 3) * 2)], 1.7);
    });
  }
  // Stitches: crosses for eyes, a mouth sewn shut, and a seam down its side.
  kit.next();
  for (const s of BOTH) for (const q of BOTH) kit.limb(thread, [14.4, 114 - 3 * q, s * 5 - 3], [14.4, 114 + 3 * q, s * 5 + 3], 0.9, 0.9);
  kit.next().rod(thread, [[13.6, 107, -6], [14.2, 105.6, 0], [13.6, 107, 6]], 0.8);
  for (const z of [-4, 0, 4]) kit.limb(thread, [14.4, 103.8, z], [14.4, 108, z], 0.7, 0.7);
  for (let k = 0; k < 6; k++) kit.next().limb(thread, [9.5, 62 + k * 6, 12 + (k > 2 ? 2 : 0)], [12, 65 + k * 6, 8 + (k > 2 ? 2 : 0)], 0.8, 0.8);
  // A target on its chest.
  kit.next().limb(RED, [17, 74, 0], [20, 74, 0], 9, 9);
  kit.next().limb([244, 236, 220], [20, 74, 0], [21.4, 74, 0], 5, 5);
};
const target: Build = (kit) => {
  kit.as('wood', () => {
    for (const s of BOTH) kit.next().limb(DARK_OAK, [8, 0, s * 34], [-4, 104, s * 12], 3.6, 3.2);
    kit.next().limb(DARK_OAK, [-38, 0, 0], [-6, 98, 0], 3.6, 3.2);
  });
  const face = (from: number, to: number, r: number, c: Rgb) => kit.next().limb(c, [from, 66 + from * -0.1, 0], [to, 66 + to * -0.1, 0], r, r);
  kit.as('fur', () => face(-2, 9, 42, STRAW));
  kit.as('paint', () => {
    face(9, 10.4, 37, [240, 234, 218]);
    face(10.4, 11.6, 28, [70, 120, 176]);
    face(11.6, 12.8, 19, RED);
    face(12.8, 14, 9, [246, 210, 84]);
  });
  for (const [y, z] of [[70, 5], [54, -14]] as const) {
    kit.next().limb(PALE, [12, y, z], [40, y + 5, z + 3], 1.4, 1.4);
    kit.next().plate([236, 236, 236], [[-5, 0], [5, 0], [5, 9], [-5, 9]], [32, y + 3.6, z + 2.2], [1, 0.18, 0.1], [0, 0, 1], 1);
  }
};
const bell: Build = (kit) => {
  kit.as('wood', () => {
    for (const s of BOTH) { up(kit, OAK, 0, s * 38, 0, 150, 5); slab(kit, DARK_OAK, [0, 4, s * 38], [44, 8, 13]); kit.next().limb(DARK_OAK, [0, 122, s * 38], [0, 148, s * 14], 3, 3); }
    slab(kit, OAK, [0, 153, 0], [12, 11, 98]);
  });
  slab(kit, [122, 62, 50], [0, 164, 0], [26, 8, 104]);
  up(kit, IRON, 0, 0, 132, 150, 3);
  kit.as('metal', () => {
    skin(kit.next(), [214, 164, 66], 28, 12, (q, t) => {
      const [high, wide] = onProfile([[88, 27], [93, 22], [103, 18.5], [114, 17], [126, 14.5], [133, 9], [136, 0]], t);
      return [Math.cos(q * Math.PI * 2) * wide, high, Math.sin(q * Math.PI * 2) * wide];
    });
    ring(kit.next(), [240, 198, 96], [0, 89, 0], 26, 'y', 2.6, 20);
  });
  kit.next().ball(IRON, [0, 84, 0], 6);
  kit.next().rod(ROPE, [[0, 80, 0], [3, 56, 3], [0, 34, 0]], 1.8);
};

const FLAME_DARK: Rgb = [40, 34, 36];
const brazier: Build = (kit) => {
  kit.as('metal', () => {
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2 + 0.5; kit.next().limb(BLACK, [Math.cos(t) * 26, 0, Math.sin(t) * 26], [Math.cos(t) * -7, 62, Math.sin(t) * -7], 3.2, 3); }
  ring(kit.next(), IRON, [0, 30, 0], 11, 'y', 2.4, 10);
  kit.next().limb(BLACK, [0, 58, 0], [0, 80, 0], 13, 31);
  ring(kit.next(), IRON, [0, 81, 0], 31, 'y', 3.2, 14);
  });
  coals(kit, [0, 79, 0], 28);
};
const torch: Build = (kit) => {
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2; kit.next().limb(IRON, [Math.cos(t) * 20, 0, Math.sin(t) * 20], [0, 22, 0], 2.6, 2.6); }
  kit.as('wood', () => up(kit, OAK, 0, 0, 6, 112, 4, 5));
  for (const y of [88, 108]) kit.next().limb(IRON, [0, y, 0], [0, y + 5, 0], 7.4, 7.4);
  // Rags in pitch, wound round its end, with the glow in them.
  kit.next().as('cloth', () => kit.limb(FLAME_DARK, [0, 112, 0], [0, 130, 0], 7, 10));
  kit.as('fur', () => { for (const [y, r] of [[116, 7.6], [122, 8.6], [128, 9.6]] as const) ring(kit.next(), [74, 58, 46], [0, y, 0], r, 'y', 1.8, 12); });
  kit.as('glow', () => { kit.next().ball(EMBER, [0, 131, 0], [8, 4, 8]); around(5, (c, s) => kit.next().spike(EMBER, [c * 6, 129, s * 6], [c * 3, 139, s * 3], 2.6)); });
};
const campfire: Build = (kit) => {
  coals(kit, [0, 0, 0], 25);
  for (let k = 0; k < 9; k++) { const t = (k / 9) * Math.PI * 2; kit.next().as('stone', () => lump(kit, shade(STONE, 0.8 + (k % 3) * 0.12), [Math.cos(t) * 37, 6, Math.sin(t) * 37], [9, 8, 9], k, 0.16, 12)); }
  for (let k = 0; k < 4; k++) { const t = (k / 4) * Math.PI * 2 + 0.4; kit.as('wood', () => { kit.next().limb(k % 2 ? DARK_OAK : OAK, [Math.cos(t) * 29, 5, Math.sin(t) * 29], [Math.cos(t) * -4, 27, Math.sin(t) * -4], 5, 4); kit.next().ball(PALE, [Math.cos(t) * 30, 4.6, Math.sin(t) * 30], 3.6); }); }
};
const hearth: Build = (kit) => {
  const brick: Rgb = [158, 142, 128];
  kit.as('stone', () => {
  slab(kit, shade(STONE, 0.8), [6, 4, 0], [80, 8, 98]);
  slab(kit, [54, 42, 38], [-24, 50, 0], [18, 86, 74]);
  for (const s of BOTH) for (let k = 0; k < 6; k++) slab(kit, shade(brick, 0.88 + ((k * 5 + (s > 0 ? 2 : 0)) % 4) * 0.08), [-2, 15.4 + k * 14, s * 39], [60, 13, 19 + (k % 2) * 2]);
  kit.as('wood', () => slab(kit, OAK, [0, 97, 0], [70, 10, 104]));
  for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) slab(kit, shade(brick, 0.86 + ((k * 3 + j * 2) % 4) * 0.08), [-8, 109 + k * 14, ((j + 0.5) / 3 - 0.5) * (84 - k * 5)], [44 - k * 2, 13, (84 - k * 5) / 3 - 0.8]);
  });
  coals(kit, [2, 8, 0], 20);
  kit.as('wood', () => { for (const s of BOTH) kit.next().limb(DARK_OAK, [6 + s * 4, 14, -22], [2 - s * 6, 16 + (s > 0 ? 6 : 0), 22], 5, 5); });
  candle(kit, 6, -34, 102, 12);
  kit.as('stone', () => up(kit, CLAY, 4, 32, 102, 114, 6, 8));
};
const candles: Build = (kit) => {
  kit.next().limb(IRON, [0, 0, 0], [0, 3, 0], 27, 27);
  for (const [x, z, h] of [[0, 0, 38], [12, 10, 26], [-11, 11, 30], [-7, -14, 22], [13, -10, 17]] as const) { kit.next().ball(shade(WAX, 0.9), [x, 3, z], [8, 2.4, 8]); candle(kit, x, z, 3, h, 5); }
};
const candelabra: Build = (kit) => {
  kit.as('metal', () => {
  kit.next().limb(GOLD, [0, 0, 0], [0, 7, 0], 22, 9);
  up(kit, GOLD, 0, 0, 5, 104, 3.6, 3);
  for (const y of [34, 72]) kit.next().ball(GOLD, [0, y, 0], 6);
  for (const s of BOTH) for (const [out, y] of [[34, 96], [19, 104]] as const) {
    kit.next().pipe(GOLD, bend(6, [0, 74, 0], [0, 66, s * out], [0, 74, s * out], [0, y, s * out]), 2.4, 2.4);
    kit.next().limb(GOLD, [0, y, s * out], [0, y + 4, s * out], 4, 7);
    kit.as('cloth', () => candle(kit, 0, s * out, y + 4, 17));
  }
  kit.next().limb(GOLD, [0, 104, 0], [0, 108, 0], 4, 7);
  });
  candle(kit, 0, 0, 108, 14);
};
const lampPost: Build = (kit) => {
  kit.as('metal', () => {
  lathe(kit.next(), BLACK, [[0, 17], [10, 14], [16, 7]]);
  up(kit, BLACK, 0, 0, 14, 178, 4.6, 3.4);
  for (const y of [40, 150]) kit.next().ball(IRON, [0, y, 0], [7, 4, 7]);
  kit.next().limb(BLACK, [0, 160, -17], [0, 160, 17], 2.2, 2.2);
  kit.next().limb(BLACK, [0, 176, 0], [0, 184, 0], 7, 13);
  kit.next().as('glow', () => kit.limb([255, 214, 120], [0, 184, 0], [0, 208, 0], 10, 14));
  for (let k = 0; k < 4; k++) { const t = (k / 4) * Math.PI * 2 + Math.PI / 4; kit.next().limb(BLACK, [Math.cos(t) * 11, 184, Math.sin(t) * 11], [Math.cos(t) * 15, 209, Math.sin(t) * 15], 1.7, 1.7); }
  kit.next().spike(BLACK, [0, 208, 0], [0, 226, 0], 19);
  kit.next().ball(IRON, [0, 227, 0], 3);
  });
};

const spikes: Build = (kit) => kit.as('wood', () => {
  kit.next().limb(DARK_OAK, [0, 34, -47], [0, 34, 47], 5, 5);
  for (let k = 0; k < 5; k++) {
    const z = (k / 4 - 0.5) * 82;
    for (const s of BOTH) {
      const [a, b]: [V, V] = [[-30 * s, 0, z + s * 4], [30 * s, 66, z + s * 4]];
      kit.next().limb(s > 0 ? OAK : DARK_OAK, a, add(a, add(b, a, -1), 0.8), 4, 4);
      kit.next().spike(PALE, add(a, add(b, a, -1), 0.78), add(a, add(b, a, -1), 1.08), 4.2);
    }
  }
  kit.as('fur', () => { for (const z of [-20, 20]) ring(kit.next(), ROPE, [0, 34, z], 6, 'z', 2, 8); });
});
const signpost: Build = (kit) => kit.as('wood', () => {
  up(kit, DARK_OAK, 0, 0, 0, 138, 5);
  kit.next().as('stone', () => lump(kit, shade(STONE, 0.9), [4, 3, 6], [13, 7, 12], 3, 0.16, 12));
  const sign = (y: number, s: number, c: Rgb) => {
    kit.next().plate(c, [[-14 * s, -9], [32 * s, -9], [44 * s, 0], [32 * s, 9], [-14 * s, 9]], [6, y, 0], [0, 1, 0], [0, 0, 1], 5);
    for (const [q, long] of [[-2, 10], [14, 8]] as const) kit.next().box([70, 46, 30], [9, y, (q + long / 2) * s], [1.4, 4, long]);
  };
  sign(120, 1, PALE);
  sign(94, -1, OAK);
});
const well: Build = (kit) => {
  kit.as('stone', () => { for (let row = 0; row < 3; row++) for (let k = 0; k < 10; k++) { const t = ((k + (row % 2) / 2) / 10) * Math.PI * 2; kit.within(turned(-t, [Math.cos(t) * 37, 8 + row * 15, Math.sin(t) * 37]), () => slab(kit, shade(STONE, 0.84 + ((k * 3 + row) % 4) * 0.09), [0, 0, 0], [14, 14.4, 25])); } });
  kit.next().as('slime', () => kit.limb([44, 84, 120], [0, 28, 0], [0, 30, 0], 32, 32));
  kit.as('wood', () => {
    for (const s of BOTH) up(kit, DARK_OAK, 0, s * 36, 40, 112, 4.4);
    kit.next().limb(OAK, [0, 92, -42], [0, 92, 46], 5, 5);
  });
  kit.next().rod(IRON, [[0, 92, 46], [0, 80, 46], [0, 80, 54]], 2);
  kit.next().rod(ROPE, [[5, 92, 0], [5, 60, 0]], 1.8);
  kit.next().as('wood', () => kit.limb(OAK, [5, 44, 0], [5, 58, 0], 8, 10));
  ring(kit.next(), IRON, [5, 53, 0], 9.4, 'y', 1.6, 10);
  // Rows of tiles, each over the next.
  kit.as('stone', () => { for (const s of BOTH) for (let row = 0; row < 4; row++) for (let k = 0; k < 7; k++) slab(kit.next(), shade(s > 0 ? [160, 74, 56] : [136, 60, 48], 0.9 + ((k * 3 + row) % 4) * 0.07), [s * (34.5 - row * 9.7), 113.6 + row * 7.9, ((k + (row % 2) * 0.5) / 7 - 0.46) * 100], [13.5, 4, 13.8], [0, 0, -s * 0.62]); });
  kit.as('wood', () => slab(kit, DARK_OAK, [0, 141, 0], [9, 6, 102]));
};
const handcart: Build = (kit) => {
  kit.as('wood', () => {
  boards(kit, OAK, 4, [-4, 45, 0], [82, 6, 56]);
  for (const s of BOTH) { slab(kit, PALE, [-4, 60, s * 29], [84, 22, 4]); kit.next().limb(DARK_OAK, [34, 46, s * 24], [78, 38, s * 18], 3.4, 3); }
  slab(kit, PALE, [-46, 60, 0], [4, 22, 60]);
  slab(kit, PALE, [38, 60, 0], [4, 22, 60]);
  kit.next().limb(DARK_OAK, [77, 38, -20], [77, 38, 20], 2.8, 2.8);
  kit.next().as('metal', () => kit.limb(IRON, [-8, 30, -38], [-8, 30, 38], 3, 3));
  for (const s of BOTH) wheel(kit, [-8, 31, s * 37], 31);
  up(kit, DARK_OAK, 30, 0, 0, 44, 3);
  // What it carries.
  slab(kit, OAK, [18, 64, 4], [26, 28, 32], [0, 0.2, 0]);
  });
  sack(kit, [196, 164, 116], -24, -10, 0.8, 47);
  sack(kit, [176, 146, 100], -17, 15, 0.68, 47);
};
const wheelbarrow: Build = (kit) => kit.as('wood', () => {
  wheel(kit, [38, 17, 0], 17);
  for (const s of BOTH) { kit.next().limb(DARK_OAK, [40, 17, s * 7], [-54, 36, s * 23], 3, 3); up(kit, DARK_OAK, -22, s * 19, 0, 32, 3); }
  slab(kit, OAK, [-2, 32, 0], [50, 5, 38], [0, 0, -0.15]);
  for (const s of BOTH) slab(kit, PALE, [-2, 43, s * 22], [54, 24, 4], [s * 0.35, 0, -0.15]);
  slab(kit, PALE, [27, 41, 0], [4, 28, 42], [0, 0, -0.5]);
  // A heap of earth with stones in it.
  kit.as('stone', () => {
    lump(kit.next(), [112, 80, 54], [-2, 46, 0], [24, 16, 19], 2, 0.2);
    lump(kit.next(), [132, 96, 66], [-8, 55, 3], [13, 10, 11], 5, 0.24, 14);
    for (const [x, y, z] of [[8, 58, -7], [-17, 57, -6], [4, 60, 10]] as const) lump(kit.next(), shade(STONE, 0.82), [x, y, z], [4.4, 3.4, 4], x, 0.2, 8);
  });
});
const mineCart: Build = (kit) => {
  kit.as('metal', () => {
  for (const x of [-24, 24]) for (const s of BOTH) { kit.next().limb(BLACK, [x, 13, s * 28], [x, 13, s * 34], 13, 13); kit.next().limb(IRON, [x, 13, s * 34], [x, 13, s * 36], 5, 5); }
  kit.as('wood', () => slab(kit, DARK_OAK, [0, 22, 0], [88, 7, 50]));
  for (const s of BOTH) { slab(kit, IRON, [0, 46, s * 28], [82, 44, 5], [s * 0.12, 0, 0]); slab(kit, IRON, [s * 40, 46, 0], [5, 44, 56], [0, 0, -s * 0.12]); }
  for (const s of BOTH) { slab(kit, BLACK, [0, 67, s * 31], [92, 5, 6]); slab(kit, BLACK, [s * 43, 67, 0], [6, 5, 62]); }
  });
  for (let k = 0; k < 13; k++) kit.next().as(k % 4 === 1 ? 'metal' : 'stone', () => lump(kit, k % 4 === 1 ? [236, 188, 74] : shade([112, 110, 118], 0.8 + (k % 3) * 0.18), [Math.cos(k * 2.4) * (k ? 24 : 0), 64 + (k % 3) * 4, Math.sin(k * 2.4) * (k ? 16 : 0)], [9.5, 8, 9.5], k, 0.26, 7));
};
const rowboat: Build = (kit) => kit.as('wood', () => {
  // It closes at the bow and at the stern.
  const hull = (q: number, up: number, k: number): V => [q * 74, 4 + up * (34 + q * q * 16), k * 30 * Math.max(0, Math.cos((q * Math.PI) / 2)) ** 0.6 * (0.55 + up * 0.45)];
  for (const s of BOTH) for (let row = 0; row < 3; row++) {
    const line = (h: number) => Array.from({ length: 13 }, (_, i) => hull((i / 12 - 0.5) * 2, h, s));
    kit.next().sheet(shade(OAK, 0.84 + row * 0.12), [line(row / 3), line((row + 1) / 3)]);
  }
  kit.next().sheet(shade(DARK_OAK, 1.1), [-1, 1].map((s) => Array.from({ length: 13 }, (_, i) => add(hull((i / 12 - 0.5) * 2, 0.06, s), [0, 1, 0]))));
  for (const s of BOTH) kit.next().rod(DARK_OAK, Array.from({ length: 13 }, (_, i) => hull((i / 12 - 0.5) * 2, 1, s)), 2.6);
  for (const x of [-30, 14]) slab(kit, PALE, [x, 27, 0], [13, 4, 50]);
  for (const s of BOTH) { kit.next().limb(PALE, [-46, 34, s * 8], [40, 45, s * 32], 2, 2); kit.next().plate(PALE, [[-5, 0], [5, 0], [5, 22], [-5, 22]], [38, 44.6, s * 31.4], [0.95, 0.12, s * 0.27], [0, 0, 1], 2); }
});
const sled: Build = (kit) => kit.as('wood', () => {
  for (const s of BOTH) {
    kit.next().pipe(DARK_OAK, [[-56, 4, s * 24], [28, 4, s * 24], [46, 9, s * 24], [56, 24, s * 24], [48, 34, s * 24]], 3.4, 3);
    for (const x of [-42, -6, 28]) up(kit, OAK, x, s * 22, 5, 25, 2.8);
  }
  boards(kit, PALE, 5, [-8, 27, 0], [96, 4, 54]);
  kit.as('leather', () => slab(kit, [140, 98, 62], [-24, 40, 0], [38, 22, 40]));
  kit.as('fur', () => { for (const z of [-10, 10]) slab(kit, ROPE, [-24, 40, z], [39.4, 23.4, 3]); });
  kit.next().as('cloth', () => kit.limb([150, 60, 54], [12, 38, -20], [12, 38, 20], 9, 9));
  kit.next().as('fur', () => kit.rod(ROPE, [[50, 32, -24], [72, 22, 0], [50, 32, 24]], 1.7));
});

export const THING_BUILDS = {
  chair: of('wood', chair), stool: of('wood', stool), armchair, throne, wardrobe: of('wood', wardrobe), roundTable, lectern, ladder: of('wood', ladder),
  chest, barrel: oneBarrel, kegs, sacks, baskets, weaponRack,
  statue, armor, spectators, cage, banner, fountain, cauldron, crystalBall, telescope, globe, books, plant, urn, dummy, target, bell,
  brazier, torch, campfire, hearth, candles, candelabra, lampPost,
  spikes, signpost, well,
  handcart, wheelbarrow, mineCart, rowboat, sled,
} satisfies Partial<Record<Thing, Build>>;

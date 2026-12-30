/** The small animals of the Build tool: those on four legs are beasts (beast.ts) made small. A square is 100 wide, as in things.ts. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, rgbOf, shade } from '../people.js';
import { BEAST_SHAPES, beastEyes, brush, buildBeast, cord, dog as dogHead, ear, grazer, lock, loft, ratOf, type BeastShape } from './beast.js';
import { BOTH } from './head.js';
import { add, bend, type Kit, type V } from './kit.js';
import type { Build } from './things.js';
import { WILD } from './wild.js';

const sized = (k: number) => new THREE.Matrix4().makeScale(k, k, k);
/** Its coat, and the part of another color: as they are, or as they were painted. */
const coatOf = (kit: Kit, own: Rgb): Rgb => (kit.dye?.worn.primary ? rgbOf(kit.dye.worn.primary) : own);
const other = (kit: Kit, own: Rgb, by = 1): Rgb => (kit.dye?.worn.secondary ? shade(rgbOf(kit.dye.worn.secondary), by) : own);
/** One coat for each of its kinds: the same colours as on the flat map (moving.ts). */
const beast = (k: number, coats: readonly Rgb[], shape: (fur: Rgb, kind: number, kit: Kit) => BeastShape): Build => (kit, kind) =>
  kit.within(sized(k), () => buildBeast(kit, shape(coatOf(kit, coats[kind % coats.length]!), kind, kit), 'idle'));

const NOSE: Rgb = [222, 150, 146];
const cat = beast(0.72, [[196, 124, 52], [66, 64, 74], [160, 160, 166]], (fur) => ({
  fur, long: 30, back: 40, rump: 11, chest: 10.5, legs: 3.2, paw: null, neck: [15, 13], thick: 7, made: 'fur', form: [[1.02, 0.9, 0.94], [1.06, 0.74, 0.8], [0.96, 0.88, 0.86], [1, 1, 0.94], [0.94, 1, 0.9]],
  head(kit, f) {
    kit.ball(f, [0, 0, 0], [10, 9.4, 10]);
    kit.ball(other(kit, shade(f, 1.2)), [6.4, -3.4, 0], [5, 4, 5.6]);
    kit.next().ball(NOSE, [11, -1.8, 0], 1.3);
    ear(kit, f, [-1, 5, 5.6], [-1.6, 17, 7.6], 4.6, [212, 150, 146]);
    beastEyes(kit, false, [8, 1.8, 4.6], 2, [150, 206, 90]);
    kit.next();
    for (const s of BOTH) for (const y of [-1.4, 1]) kit.rod([236, 232, 224], [[9, -3, s * 3], [8, -3 + y * 2, s * 13]], 0.5);
  },
  tail(kit, f, [x, y, z]) { kit.next().pipe(other(kit, shade(f, 0.9)), bend(7, [x + 4, y, z], [x - 16, y - 4, z], [x - 18, y + 14, z + 4], [x - 10, y + 27, z + 6]), 2.8, 2.2); },
}));
const dog = beast(0.88, [[146, 100, 52], [82, 74, 68], [206, 176, 134]], (fur, _kind, kit) => ({ fur, long: 38, back: 52, rump: 11.5, chest: 14, legs: 4, paw: null, neck: [18, 14], thick: 8.4, made: 'hide', grain: 3.4, crest: 2, form: [[0.98, 0.9, 0.92], [0.86, 0.7, 0.76], [0.9, 0.9, 0.88], [1.08, 1.14, 1], [0.98, 1.08, 0.94]], tail: brush(4, 22), head: dogHead(17, 9, other(kit, shade(fur, 0.6)), [120, 74, 40]) }));
const pig = beast(0.96, [[222, 154, 158]], (fur) => ({
  fur, long: 38, back: 52, rump: 20, chest: 20, legs: 4.6, paw: 'hooves', neck: [23, 0], thick: 13, hangs: 27, made: 'hide', grain: 3.4, belly: 1, form: [[0.96, 0.94, 0.98], [1.06, 1.04, 1.06], [1.06, 1.1, 1.08], [1.02, 1, 1.02], [0.94, 0.94, 0.96]],
  head(kit, f) {
    kit.ball(f, [0, 0, 0], [13, 12.4, 12]);
    kit.limb(f, [4, -2, 0], [17, -4, 0], 8.6, 6.4);
    kit.next().limb(other(kit, [204, 122, 130]), [16.6, -4, 0], [19.6, -4.4, 0], 6.6, 6.6);
    for (const s of BOTH) kit.ball([120, 62, 70], [20, -4, s * 2.4], [0.9, 1.7, 1.1]);
    for (const s of BOTH) kit.next().spike(other(kit, shade(f, 0.86)), [-1, 9, s * 7], [8, 15, s * 10], 4.8, 0.5);
    beastEyes(kit, false, [9.6, 3.4, 7], 1.7, [70, 44, 36]);
  },
  tail(kit, f, p) { kit.next().pipe(shade(f, 0.85), Array.from({ length: 9 }, (_, i): V => add(p, [-i * 1.3 + 3, 2 + Math.sin(i * 1.3) * 3.4, Math.cos(i * 1.3) * 3.4])), 1.5, 1.1); },
}));
const WOOL: Rgb = [238, 232, 216];
const sheep = beast(0.98, [WOOL], (_fur, _kind, kit) => ({
  fur: other(kit, [70, 60, 54]), long: 34, back: 56, rump: 14, chest: 14, legs: 4, paw: 'hooves', neck: [22, 9], thick: 7,
  head(kit, f) {
    kit.ball(f, [0, 0, 0], [8.6, 8.4, 7.4]);
    kit.limb(f, [2, -1, 0], [13, -6.6, 0], 6.8, 4.8);
    ear(kit, f, [-2, 3, 6], [-4, 1, 16], 3);
    beastEyes(kit, false, [6.4, 1.6, 5.4], 1.7, [226, 196, 90]);
    kit.next();
    for (const [x, y, z] of [[-2, 8, 0], [3, 8, 3], [2, 8, -4], [-6, 6, 4], [-6, 6, -4]] as const) kit.ball(coatOf(kit, [244, 238, 224]), [x, y, z], 4.6);
  },
  coat(kit, _f, top, thick) {
    const wool = coatOf(kit, WOOL);
    kit.next().ball(wool, add(top(0.5), [0, -17, 0]), [32, 20, 19]);
    // Small curls, none as large or as deep as the next one.
    const uneven = (n: number) => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
    kit.small(() => {
      for (let i = 0; i < 150; i++) {
        const [q, t] = [((i % 15) + uneven(i) * 0.8) / 15, ((Math.floor(i / 15) + uneven(i + 7) * 0.9) / 10) * 5 - 2.5];
        const r = thick(q) * (1.3 + uneven(i + 3) * 0.14);
        if (i % 2 === 0) kit.next();
        kit.ball(shade(wool, 0.9 + uneven(i + 11) * 0.12), add(top(q), [(q - 0.5) * 16 + (uneven(i + 5) - 0.5) * 3, -16 + Math.cos(t) * r, Math.sin(t) * r * 0.92]), 3 + uneven(i + 1) * 2.4);
      }
    });
  },
  tail(kit, _f, p) { kit.next().ball(coatOf(kit, [230, 224, 208]), add(p, [-6, 2, 0]), [5, 6, 5]); },
}));
const cow = beast(1.14, [[232, 226, 216], [140, 88, 48], [232, 226, 216]], (fur, kind, kit) => ({
  fur, long: 50, back: 72, rump: 20, chest: 20, legs: 5, paw: 'hooves', neck: [25, 10], thick: 11, made: 'hide', grain: 3.4, belly: 1, throat: 1.3, form: [[1.1, 0.92, 1], [1, 0.98, 1], [0.92, 1.12, 1.06], [1.08, 1.12, 1], [0.98, 1.14, 0.94]],
  tail: cord(1.8, 34, undefined, other(kit, kind === 1 ? [84, 50, 30] : [60, 52, 48])),
  head: grazer({ muzzle: [226, 168, 160] }, (kit) => { for (const s of BOTH) kit.next().pipe([240, 230, 206], bend(4, [-2, 7, s * 5], [-2, 11, s * 12], [0, 14, s * 15], [3, 20, s * 14]), 2.3, 0.9); }),
  coat(kit, _f, top, thick) {
    if (kind !== 1 || kit.dye?.worn.secondary) for (const [q, t, r] of [[0.1, 0.9, 11], [0.45, -0.7, 12], [0.75, 1.2, 9], [1, -0.9, 10], [0.05, -1.3, 8], [0.5, 0.4, 8]] as const) { const w = thick(q); kit.next().ball(other(kit, kind ? [150, 88, 50] : [58, 50, 48]), add(top(q), [0, -w + Math.cos(t) * w * 0.83, (kind ? -1 : 1) * Math.sin(t) * w * 0.68]), [r, r * 0.85, r * 0.6]); }
    kit.next().ball([230, 170, 164], add(top(0.12), [2, -thick(0.12) * 2 - 1, 0]), [8, 5, 7]);
  },
}));
const HORSES: [Rgb, Rgb][] = [[[136, 84, 46], [48, 34, 28]], [[84, 78, 80], [36, 34, 36]], [[216, 208, 194], [150, 140, 124]]];
const horse = beast(1.24, HORSES.map(([fur]) => fur), (fur, kind, kit) => { const hair = other(kit, HORSES[kind % 3]![1]); return { ...(BEAST_SHAPES.horse as BeastShape), fur, tail: brush(4.6, 32, hair), head: grazer({ mane: hair }) }; });
const rat = beast(0.56, [[126, 106, 90], [92, 86, 84], [158, 128, 98]], (fur, _kind, kit) => ({ ...ratOf(kit.dye?.worn.secondary ? rgbOf(kit.dye.worn.secondary) : undefined), fur }));

const rabbit: Build = (kit, kind) => {
  const f = coatOf(kit, ([[186, 154, 116], [234, 230, 220], [124, 120, 118]] as Rgb[])[kind % 3]!);
  kit.as('fur', () => {
    kit.next().ball(other(kit, shade(f, 1.3)), [-19, 10, 0], 5);
    // One round back that falls to the shoulders.
    kit.next();
    loft(kit, f, [[[-13, 10, 0], 8, 9], [[-6, 13, 0], 12.4, 11.4], [[3, 13.4, 0], 9, 8.4], [[9, 18, 0], 6, 6]], 9);
    for (const s of BOTH) {
      kit.next().ball(shade(f, 0.94), [-8, 9, s * 7.6], [8.4, 8, 4.6]);
      kit.next();
      loft(kit, shade(f, 0.88), [[[-6, 2.4, s * 8], 2.4, 3], [[2, 1.8, s * 8.4], 1.8, 2.8], [[8, 1.6, s * 8.4], 1.5, 2.4]], 6);
      kit.next();
      loft(kit, shade(f, 0.92), [[[7, 12, s * 5], 3.2, 3], [[9, 5, s * 5], 2, 2], [[10.6, 1.6, s * 5], 1.7, 2.2]], 6);
    }
    kit.next().ball(f, [11, 22, 0], [8.4, 7.8, 7.2]);
    for (const s of BOTH) kit.ball(shade(f, 1.16), [15.6, 19.6, s * 2], [3.8, 3.4, 3]);
  });
  kit.next().ball(NOSE, [19.6, 21.4, 0], 1.2);
  for (const s of BOTH) {
    kit.next().as('fur', () => loft(kit, shade(f, 0.95), [[[6, 27, s * 3.6], 1.8, 2.2], [[4.6, 35, s * 4.8], 2, 3.6], [[3, 43, s * 5.8], 1.4, 2.8], [[2, 47, s * 6.2], 0.4, 0.8]], 7));
    loft(kit, [226, 172, 166], [[[7.2, 30, s * 4], 0.7, 1.2], [[6.4, 37, s * 5.1], 0.9, 2.2], [[4.6, 43, s * 5.8], 0.5, 1]], 5);
  }
  beastEyes(kit, false, [16, 24, 5], 1.7, [66, 38, 28]);
};
/** Beak, comb and tail make the difference. */
const bird = (kit: Kit, c: Rgb, beak: Rgb, legs: Rgb, more: (kit: Kit) => void) => {
  for (const s of BOTH) { kit.next().limb(legs, [0, 0, s * 4.6], [-1, 12, s * 4], 1.1, 1.3); for (const z of [-3, 0, 3]) kit.limb(legs, [0, 0.6, s * 4.6], [5.4, 0.6, s * 4.6 + z], 0.9, 0.7); kit.limb(legs, [0, 0.6, s * 4.6], [-4, 0.6, s * 4.6], 0.9, 0.7); }
  // A full breast that runs back to a narrow rump.
  kit.next().as('feather', () => loft(kit, c, [[[-14, 23, 0], 4, 4.4], [[-7, 21, 0], 8.6, 8.8], [[2, 19.6, 0], 10.8, 10.4], [[9, 22, 0], 8, 7.8]], 9));
  kit.ball(c, [-2, 20, 0], [11, 9, 9]);
  for (const s of BOTH) {
    kit.next().as('feather', () => loft(kit, shade(c, 0.86), [[[5, 23, s * 8.4], 3.6, 2], [[-3, 22, s * 10], 7, 2.4], [[-13, 20, s * 8.4], 3.6, 1.6]], 7));
    for (const [y, far] of [[22, 22], [19, 24], [16.4, 19]] as const) lock(kit, shade(c, 0.76), [-6, y, s * 9.4], [-13, y - 1, s * 8.8], [-far, y - 2.4, s * 7], 2.6, 0.4);
  }
  kit.next();
  more(kit);
  kit.next().spike(beak, [15.6, 36, 0], [23, 34.6, 0], 2.4);
  beastEyes(kit, false, [13.4, 38, 4], 1.4, [240, 180, 60]);
};
const chicken: Build = (kit, kind) => {
  const c = coatOf(kit, ([[240, 234, 220], [164, 92, 46], [76, 72, 70]] as Rgb[])[kind % 3]!);
  bird(kit, c, [236, 172, 56], [222, 160, 52], (kit) => {
    for (const [k, z] of [[0, 0], [1, 3], [2, -3], [3, 0]] as const) kit.next().pipe(other(kit, shade(c, k % 2 ? 0.8 : 0.92), k % 2 ? 0.85 : 1), bend(4, [-12, 23, z * 0.6], [-20, 28, z], [-22, 36 + k, z], [-16 - k * 2, 41 - k * 2, z]), 3.2, 1.8);
    kit.next().limb(c, [7, 23, 0], [11, 37, 0], 7.4, 5);
    kit.ball(c, [11.6, 38, 0], 5.4);
    kit.next();
    for (const x of [7.4, 11, 14.4]) kit.ball([206, 48, 44], [x, 44.4, 0], [2.4, 3.2, 1.4]);
    for (const s of BOTH) kit.ball([206, 48, 44], [15.4, 31, s * 1.6], [1.5, 3, 1.5]);
  });
};
const crow: Build = (kit) => {
  const c = coatOf(kit, [54, 58, 74]);
  bird(kit, c, other(kit, [110, 104, 96]), [92, 84, 76], (kit) => {
    for (const z of [-3, 0, 3]) kit.next().limb(shade(c, 0.85 + Math.abs(z) * 0.04), [-11, 19, z], [-29, 12, z * 1.4], 3.6, 2.6, 0.6);
    kit.next().limb(c, [7, 24, 0], [11, 35, 0], 7, 5.4);
    kit.ball(c, [11.4, 36.4, 0], 5.8);
  });
};
const frog: Build = (kit) => {
  const [c, belly] = [coatOf(kit, [98, 150, 58]), other(kit, [214, 220, 154])];
  kit.next().ball(c, [-2, 10, 0], [13, 8.4, 11]);
  kit.ball(c, [7, 14, 0], [9.4, 7, 10]);
  kit.next().ball(belly, [7, 8, 0], [8.4, 5.4, 8]);
  for (const s of BOTH) {
    kit.next().ball(shade(c, 0.88), [-8, 8, s * 11], [10, 6.4, 5]);
    kit.next();
    loft(kit, shade(c, 0.88), [[[-13, 7, s * 12], 3, 3], [[-9, 3, s * 14.4], 2.4, 2.4], [[-4, 1.8, s * 13.6], 1.6, 1.6]], 6);
    for (const z of [-2.8, 0, 2.8]) loft(kit, shade(c, 0.8), [[[-4, 1.8, s * 13.4], 1.4, 1.4], [[7 + (z ? 0 : 2), 0.9, s * 13.4 + z], 1.2, 1.2]], 5);
    kit.next();
    loft(kit, shade(c, 0.92), [[[9, 10, s * 8], 3, 3], [[11.4, 5, s * 10.4], 1.9, 1.9], [[12, 1.6, s * 10], 1.6, 1.8]], 6);
    for (const z of [-2.4, 0, 2.4]) kit.ball(shade(c, 0.92), [14.6 - Math.abs(z) * 0.4, 1, s * 10 + z], [2, 1, 1.1]);
    kit.next().ball(c, [9, 21, s * 5.6], 4);
    kit.next().ball([244, 214, 80], [11.6, 21.6, s * 6.4], 2.4);
    kit.ball(DARK, [13.4, 21.6, s * 6.8], [0.9, 1.4, 1.4]);
  }
  kit.next().rod(shade(c, 0.5), [[13, 12.6, -7.4], [16.4, 13, 0], [13, 12.6, 7.4]], 0.7);
};
/** The hide of the large one, and the lower half of its legs. */
const [HIDE, SHIN]: [Rgb, Rgb] = [[84, 62, 70], shade([84, 62, 70], 0.82)];
const spider: Build = (kit) => kit.within(sized(0.72), () => {
  const { primary, secondary } = kit.dye?.worn ?? {};
  const painted = (c: Rgb): Rgb => {
    if (secondary && c.every((v, i) => v === SHIN[i])) return shade(rgbOf(secondary), 0.9);
    // Its marks and its eyes stay red.
    return primary && Math.abs(c[0] / c[1] - HIDE[0] / HIDE[1]) < 0.12 ? shade(rgbOf(primary), c[0] / HIDE[0]) : c;
  };
  kit.recolored(painted, () => WILD.spider(kit, 'idle', [0, 0, 0]));
});

export const CRITTER_BUILDS = { rat, cat, dog, chicken, pig, sheep, rabbit, cow, horse, crow, frog, spider } as const;

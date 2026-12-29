/** What stands in a temple, at a harbor, in a graveyard, a camp, a mine and a sewer: as things.ts has the rest. */
import type { Thing } from '../../core/scenery.js';
import type { Rgb } from '../looks.js';
import { GOLD, shade } from '../people.js';
import { BOTH } from './head.js';
import type { V } from './kit.js';
import { BLACK, CLAY, coals, DARK_OAK, IRON, lump, OAK, of, pad, PALE, PAPER, RED, ROPE, skin, STONE, turned, type Build } from './things.js';
import { leaf, stone } from './nature.js';
import { around, lathe, ring, slab, up } from './shapes.js';

const WATER: Rgb = [88, 160, 204];
const MOSS: Rgb = [104, 136, 72];
const GEM: Rgb = [214, 44, 52];
const EARTH: Rgb = [116, 82, 54];
const LINEN: Rgb = [232, 220, 192];

const font: Build = (kit) => kit.as('stone', () => {
  kit.next();
  lathe(kit, STONE, [[0, 34], [7, 34], [7, 26], [13, 15], [46, 12], [56, 20]]);
  kit.next();
  lathe(kit, shade(STONE, 1.08), [[56, 22], [72, 38], [80, 40]]);
  kit.next().as('slime', () => kit.limb(WATER, [0, 79, 0], [0, 81, 0], 32, 32));
  around(8, (c, s) => kit.next().ball(shade(STONE, 0.86), [c * 38, 72, s * 38], 4.4));
});
const incense: Build = of('metal', (kit) => {
  around(3, (c, s) => kit.next().rod(GOLD, [[c * 25, 0, s * 25], [c * 17, 26, s * 17], [c * 9, 60, s * 9]], 2.6));
  kit.next();
  lathe(kit, GOLD, [[56, 8], [64, 21], [78, 24], [81, 24]]);
  ring(kit.next(), shade(GOLD, 0.8), [0, 80, 0], 23, 'y', 2.6);
  coals(kit, [0, 80, 0], 19);
});
/** Somebody with a stone in their hands, long forgotten. */
const idol: Build = (kit) => {
  kit.as('stone', () => {
    slab(kit, STONE, [0, 8, 0], [76, 16, 80]);
    slab(kit, shade(STONE, 0.86), [0, 21, 0], [64, 10, 68]);
  });
  kit.as('metal', () => {
  kit.next();
  lathe(kit, GOLD, [[26, 28], [48, 30], [96, 21], [106, 12]], -4);
  for (const s of BOTH) {
    kit.next().limb(shade(GOLD, 0.92), [-2, 36, s * 24], [27, 34, s * 12], 11, 9);
    kit.next().rod(GOLD, [[-4, 98, s * 21], [4, 72, s * 32], [24, 62, s * 11]], 6.5);
  }
  kit.next().ball(GOLD, [0, 124, 0], [18, 23, 17]);
  for (const s of BOTH) { kit.next().spike(shade(GOLD, 0.85), [-2, 134, s * 13], [-6, 164, s * 27], 6); kit.next().as('eye', () => kit.ball(GEM, [15, 127, s * 7], 3.6)); }
  slab(kit, shade(GOLD, 0.7), [16, 113, 0], [5, 3, 16]);
  });
  kit.next().as('slime', () => kit.ball(GEM, [29, 66, 0], 9));
};
const bollard: Build = (kit) => {
  kit.as('wood', () => {
    kit.next();
    lathe(kit, OAK, [[0, 19], [52, 17]]);
    kit.next().limb(DARK_OAK, [0, 52, 0], [0, 60, 0], 23, 23);
    kit.limb(PALE, [0, 60, 0], [0, 64, 0], 20, 14);
  });
  kit.as('fur', () => {
  for (const y of [22, 28, 34]) ring(kit.next(), shade(ROPE, y === 28 ? 0.86 : 1), [0, y, 0], 19, 'y', 3.6);
  kit.next().rod(ROPE, [[17, 22, 8], [26, 6, 14], [36, 3, 6], [44, 3, -10]], 3.2);
  });
};
const anchor: Build = (kit) => {
  kit.as('metal', () => {
  kit.next().limb(IRON, [0, 12, 0], [-14, 98, 0], 5.6, 4.6);
  ring(kit.next(), IRON, [-16, 108, 0], 9, 'x', 3);
  kit.next().limb(shade(IRON, 0.9), [-13, 88, -30], [-13, 88, 30], 4, 4);
  kit.next().rod(IRON, [[2, 44, -44], [5, 22, -36], [3, 9, -16], [2, 7, 0], [3, 9, 16], [5, 22, 36], [2, 44, 44]], 5.6);
  for (const s of BOTH) kit.next().plate(shade(IRON, 1.1), [[-10, 0], [10, 0], [0, 24]], [3, 32, s * 41], [0, 0.94, s * 0.34], [0, -0.34, s * 0.94], 5);
  });
  kit.next().as('fur', () => kit.rod(ROPE, [[-16, 100, 0], [-24, 60, 10], [-26, 14, 20], [-10, 4, 34], [18, 4, 28]], 3));
};
const ropes: Build = of('fur', (kit) => {
  for (const [y, r] of [[5, 30], [12, 28], [19, 26]] as const) for (const k of [0, 9]) ring(kit.next(), shade(ROPE, k ? 0.84 : 1.04 - y * 0.004), [0, y, 0], r - k, 'y', 4.4, 14);
  kit.next().rod(ROPE, [[24, 18, 10], [38, 6, 22], [44, 4, 34]], 4);
});
const shipWheel: Build = (kit) => {
  kit.as('wood', () => {
  slab(kit, DARK_OAK, [-4, 4, 0], [44, 8, 44]);
  slab(kit, OAK, [-6, 42, 0], [18, 70, 24]);
  kit.next().as('metal', () => kit.limb(GOLD, [-6, 76, 0], [16, 76, 0], 6, 6));
  ring(kit.next(), OAK, [10, 76, 0], 32, 'x', 4.6, 16);
  kit.as('metal', () => ring(kit.next(), GOLD, [11, 76, 0], 23, 'x', 1.8, 16));
  kit.next();
  around(8, (c, s) => { kit.limb(PALE, [10, 76, 0], [10, 76 + c * 48, s * 48], 2.6, 2.2); kit.ball(PALE, [10, 76 + c * 47, s * 47], 3.6); });
  });
  kit.next().as('metal', () => kit.ball(GOLD, [15, 76, 0], 7));
};
const capstan: Build = of('wood', (kit) => {
  kit.next().limb(DARK_OAK, [0, 0, 0], [0, 9, 0], 38, 36);
  kit.next();
  lathe(kit, OAK, [[9, 24], [30, 17], [52, 22]]);
  around(6, (c, s) => kit.next().limb(DARK_OAK, [c * 25, 10, s * 25], [c * 20, 50, s * 20], 3, 3));
  kit.next().as('metal', () => kit.limb(IRON, [0, 52, 0], [0, 57, 0], 30, 30));
  kit.next().limb(OAK, [0, 57, 0], [0, 72, 0], 29, 27);
  kit.next();
  around(4, (c, s) => kit.limb(PALE, [c * 20, 65, s * 20], [c * 66, 67, s * 66], 3.4, 3), 0.4);
  kit.next().as('metal', () => kit.limb(IRON, [0, 72, 0], [0, 76, 0], 14, 11));
});
const cannon: Build = (kit) => {
  kit.as('wood', () => {
  for (const x of [-24, 22]) for (const s of BOTH) kit.next().limb(DARK_OAK, [x, 12, s * 22], [x, 12, s * 30], 12, 12);
  for (const s of BOTH) { slab(kit, OAK, [-4, 27, s * 18], [72, 16, 8]); slab(kit, OAK, [8, 39, s * 18], [38, 10, 8]); }
  slab(kit, OAK, [-20, 22, 0], [24, 8, 30]);
  });
  kit.as('metal', () => {
  kit.next();
  kit.limb(IRON, [-42, 47, 0], [6, 51, 0], 16, 14);
  kit.limb(IRON, [6, 51, 0], [58, 55, 0], 12.5, 10.5);
  kit.ball(IRON, [-46, 47, 0], [6, 12, 12]);
  kit.limb(BLACK, [-50, 47, 0], [-58, 47, 0], 3, 5);
  for (const [x, r] of [[-38, 17.4], [4, 15.6], [54, 13]] as const) kit.next().limb(shade(IRON, 1.25), [x, 47 + (x + 42) * 0.08, 0], [x + 5, 47.4 + (x + 42) * 0.08, 0], r, r);
  kit.next().limb([20, 21, 25], [58, 55, 0], [59.4, 55, 0], 7, 7);
  for (let k = 0; k < 3; k++) kit.next().ball(BLACK, [-4 + k * 15, 7, 43], 7.4);
  });
};
const fish: Build = (kit) => {
  kit.as('wood', () => {
    for (const s of BOTH) { slab(kit, OAK, [0, 17, s * 34], [66, 30, 5]); slab(kit, DARK_OAK, [s * 32, 17, 0], [5, 34, 72]); }
    slab(kit, DARK_OAK, [0, 3, 0], [62, 6, 64]);
  });
  for (let k = 0; k < 11; k++) kit.within(turned(k * 1.7, [((k * 17) % 40) - 20, 26 + (k % 4) * 4, ((k * 23) % 44) - 22]), () => {
    const c = shade([132, 164, 190], 0.8 + (k % 3) * 0.18);
    kit.as('scale', () => {
      kit.next().ball(c, [0, 0, 0], [16, 4.6, 6.4]);
      kit.plate(c, [[-6, 0], [6, 0], [2, -8], [-2, -8]], [-13, 0, 0], [1, 0, 0], [0, 0, 1], 2);
    });
    for (const s of BOTH) kit.next().ball([24, 26, 30], [11, 2.4, s * 3.6], 1.5);
  });
};
const mast: Build = (kit) => {
  kit.as('wood', () => {
    kit.next().limb(OAK, [0, 0, 0], [0, 490, 0], 12, 7);
    kit.next().limb(DARK_OAK, [0, 0, 0], [0, 10, 0], 21, 18);
  });
  for (const y of [60, 200, 330]) kit.next().as('metal', () => kit.limb(IRON, [0, y, 0], [0, y + 7, 0], 13.4, 13.2));
  // Its sail is rolled up on the yard.
  for (const [y, half] of [[232, 92], [388, 62]] as const) {
    kit.next().as('wood', () => kit.limb(OAK, [8, y, -half], [8, y, half], 5, 5));
    // One roll of canvas, thicker between its lashings.
    kit.next().as('cloth', () => skin(kit, LINEN, 16, 42, (q, t) => {
      const [a, z] = [q * Math.PI * 2, (t * 2 - 1) * half * 0.93];
      const belly = Math.abs(Math.sin(t * Math.PI * 6)) ** 0.5;
      // Long folds along it, and it is drawn in at each lashing.
      const r = 8.2 + 2.6 * belly + 1.1 * Math.sin(a * 4 + Math.sin(t * 23) * 2);
      const thin = Math.min(1, Math.min(t, 1 - t) * 14 + 0.25);
      return [12 + Math.cos(a) * r * thin, y - 7 + Math.sin(a) * r * thin, z];
    }));
    for (let k = 1; k < 6; k++) kit.next().as('fur', () => ring(kit, ROPE, [11, y - 5, (k / 3 - 1) * half * 0.93], 7.4, 'z', 1.5, 12));
    kit.next().as('fur', () => { kit.rod(DARK_OAK, [[0, y + 50, 0], [8, y, half * 0.92]], 1.5); kit.rod(DARK_OAK, [[0, y + 50, 0], [8, y, -half * 0.92]], 1.5); });
  }
  kit.as('wood', () => { for (let y = 24; y < 220; y += 24) kit.next().limb(PALE, [10, y, -11], [10, y, 11], 1.9, 1.9); });
};
const tombstone: Build = of('stone', (kit, kind) => {
  const tall = [84, 74, 66][kind]!;
  slab(kit, shade(STONE, 0.86), [0, 5, 0], [28, 10, 64]);
  kit.within(turned(0, [0, 8, 0]), () => {
    const round: [number, number][] = kind === 1 ? [[-24, 0], [24, 0], [24, tall - 12], [0, tall], [-24, tall - 12]] : [[-24, 0], [24, 0], [24, tall - 24], [19, tall - 10], [10, tall - 2], [0, tall], [-10, tall - 2], [-19, tall - 10], [-24, tall - 24]];
    // The oldest one leans.
    const lean: V = kind === 2 ? [-0.13, 0.98, 0.12] : [0, 1, 0];
    kit.next().plate(STONE, round, [0, 0, 0], lean, kind === 2 ? [0, -0.12, 0.99] : [0, 0, 1], 14);
    const at = (h: number, z: number): V => [lean[0] * h + 7.6, h * lean[1], z];
    if (kind === 0) { slab(kit, shade(STONE, 0.6), at(tall - 26, 0), [1.4, 22, 4]); slab(kit, shade(STONE, 0.6), at(tall - 22, 0), [1.4, 4, 14]); }
    for (const h of [34, 26, 18]) slab(kit, shade(STONE, 0.6), at(h, 0), [1.4, 3, h === 18 ? 18 : 30]);
  });
  for (const [x, z, r] of [[14, -24, 9], [12, 26, 7], [-12, 20, 8]] as const) kit.next().as('leaf', () => kit.ball(MOSS, [x, 4, z], [r, r * 0.7, r]));
  kit.next().as('leaf', () => kit.ball(MOSS, [0, tall * 0.72, 21], [8.4, 9, 4.6]));
});
const graveCross: Build = of('wood', (kit) => {
  kit.within(turned(0), () => {
    slab(kit, OAK, [0, 50, 2], [9, 96, 12], [0.05, 0, 0]);
    slab(kit, shade(OAK, 1.12), [4, 70, 2], [8, 11, 56], [0.05, 0, 0]);
    kit.next().rod(DARK_OAK, [[10, 76, -6], [10, 64, 8]], 2);
    kit.rod(DARK_OAK, [[10, 76, 8], [10, 64, -6]], 2);
  });
  for (let k = 0; k < 5; k++) kit.next().as('stone', () => lump(kit, shade(EARTH, 0.9 + (k % 2) * 0.14), [Math.cos(k * 1.3) * 12, 2, Math.sin(k * 1.3) * 14], [9, 5, 8], k, 0.2, 10));
});
const graveMound: Build = (kit) => {
  // Earth heaped over it, with clods round its foot.
  kit.as('stone', () => {
    lump(kit.next(), EARTH, [0, 2, 0], [42, 17, 20], 4, 0.1, 30);
    for (let k = 0; k < 16; k++) lump(kit.next(), shade(EARTH, 0.82 + ((k * 7) % 5) * 0.09), [Math.cos(k * 2.4) * (34 + (k * 5) % 13), 2 + (k % 3), Math.sin(k * 2.4) * (16 + (k * 3) % 9)], [4 + (k % 4) * 1.6, 3.4 + (k % 3), 4.4 + (k % 2) * 2], k, 0.34, 8);
  });
  for (const [x, z] of [[20, -4], [26, 4], [15, 6]] as const) {
    kit.next().as('leaf', () => { for (let k = 0; k < 6; k++) leaf(kit, MOSS, [x, 16, z], [Math.cos(k * 1.05), 0.45, Math.sin(k * 1.05)], [0, 1, 0], 9, 3.2); });
    for (let k = 0; k < 3; k++) kit.next().ball(RED, [x + (k - 1) * 4, 21 + (k % 2) * 2, z + (k % 2) * 4], 3.4);
  }
};
const bedroll: Build = (kit) => kit.as('cloth', () => {
  pad(kit.next(), PAPER, [0, 4, 0], [46, 4, 23], 0.3);
  pad(kit.next(), RED, [12, 10, 0], [34, 5.4, 25], 0.35);
  for (const x of [-2, 24]) pad(kit, shade(RED, 0.7), [x, 10.4, 0], [3, 5.6, 25.4], 0.35);
  pad(kit.next(), LINEN, [-34, 12, 0], [10, 7, 19], 0.55);
  // The blanket is turned down.
  pad(kit.next(), shade(RED, 1.25), [-20, 13.5, 0], [6, 3.4, 25.4], 0.5);
});
const spitRoast: Build = (kit) => {
  around(10, (c, s, k) => kit.next().as('stone', () => lump(kit, shade(STONE, 0.8 + (k % 3) * 0.13), [c * 30, 5, s * 30], [9, 7, 9], k, 0.16, 12)));
  around(4, (c, s) => kit.next().as('wood', () => kit.limb(DARK_OAK, [c * 20, 4, s * 20], [c * -4, 15, s * -4], 5, 4)), 0.5);
  coals(kit, [0, 3, 0], 17);
  kit.as('wood', () => {
    for (const s of BOTH) { kit.next().limb(OAK, [-7, 0, s * 46], [0, 74, s * 42], 3.6, 3); kit.limb(OAK, [0, 74, s * 42], [9, 88, s * 41], 3, 2.4); kit.limb(OAK, [0, 74, s * 42], [-9, 88, s * 41], 3, 2.4); }
    kit.next().limb(PALE, [0, 77, -56], [0, 77, 56], 2.4, 2.4);
  });
  kit.as('leather', () => {
  kit.next().ball([152, 74, 40], [0, 76, 0], [15, 14, 24]);
  for (const s of BOTH) { kit.next().limb([170, 88, 48], [4, 70, s * 15], [13, 62, s * 24], 6, 4); kit.next().ball(LINEN, [15, 60, s * 26], 3.2); }
  });
};
const backpack: Build = (kit) => {
  kit.as('leather', () => {
    pad(kit.next(), OAK, [0, 24, 0], [15, 23, 20], 0.35);
    pad(kit.next(), shade(OAK, 1.1), [2, 43, 0], [15, 11, 21], 0.5);
    pad(kit.next(), shade(OAK, 0.84), [15, 17, 0], [6, 11, 13], 0.45);
    for (const s of BOTH) {
      pad(kit.next(), DARK_OAK, [18, 34, s * 11], [2, 17, 2], 0.3);
      pad(kit.next(), shade(OAK, 0.78), [0, 16, s * 22], [9, 11, 4], 0.45);
    }
  });
  for (const s of BOTH) kit.next().as('metal', () => kit.ball(GOLD, [21, 27, s * 11], 2.6));
  kit.as('cloth', () => {
    kit.next().limb(RED, [-2, 57, -27], [-2, 57, 27], 9, 9);
    for (const s of BOTH) kit.next().limb(shade(RED, 0.75), [-2, 57, s * 26], [-2, 57, s * 28], 5, 5);
  });
};
const woodpile: Build = of('wood', (kit) => {
  for (const [row, n] of [[0, 4], [1, 4], [2, 3]] as const) for (let k = 0; k < n; k++) {
    const [y, x] = [11 + row * 19, (k - (n - 1) / 2) * 21 + (row === 1 ? 4 : 0)];
    // Their cut ends look to the front.
    kit.next().limb(shade(DARK_OAK, 0.95 + ((k + row) % 3) * 0.12), [-32, y, x], [34, y, x], 10.4, 10.4);
    kit.next().limb([206, 164, 108], [34, y, x], [36, y, x], 8, 8);
    kit.next().limb([182, 138, 84], [36, y, x], [36.6, y, x], 3.6, 3.6);
  }
  for (const s of BOTH) kit.next().limb(OAK, [0, 0, s * 47], [0, 66, s * 45], 3, 3);
});
const mineProp: Build = of('wood', (kit) => {
  for (const s of BOTH) {
    kit.next().limb(OAK, [0, 0, s * 42], [0, 208, s * 36], 8, 7.4);
    kit.next().limb(shade(OAK, 0.8), [0, 166, s * 38], [0, 210, s * 8], 4.6, 4.6);
    kit.as('metal', () => slab(kit, IRON, [0, 204, s * 36], [22, 6, 22]));
  }
  slab(kit, shade(OAK, 1.1), [0, 217, 0], [20, 18, 112]);
  for (const z of [-30, 0, 30]) slab(kit, DARK_OAK, [10.4, 217, z], [1, 12, 3]);
});
const ore: Build = (kit, kind) => {
  const at: [number, number, number, number][] = [[0, 26, 0, 36], [-14, 52, 10, 28], [16, 18, -26, 22], [10, 14, 30, 20], [-8, 74 - kind * 6, -6, 17]];
  for (const [i, [x, y, z, r]] of at.entries()) {
    stone(kit, shade([122, 119, 112], 0.84 + (i % 3) * 0.12), [x, y, z], [r * 1.04, r * 0.96, r * 1.04], i + kind * 7 + 2);
    kit.as('metal', () => { for (let k = 0; k < 7; k++) { const [t, h] = [k * 2.4 + i + kind, ((k * 13) % 10) / 10 - 0.2]; const f = Math.sqrt(1 - h * h * 0.8); stone(kit, k % 3 ? GOLD : [252, 226, 130], [x + Math.cos(t) * r * f * 0.9, y + h * r * 0.84, z + Math.sin(t) * r * f * 0.9], [4 + (k % 3), 4, 4 + (k % 2)], k + i); } });
  }
};
const lantern: Build = (kit) => {
  kit.as('metal', () => {
  kit.next().limb(BLACK, [0, 0, 0], [0, 6, 0], 15, 14);
  around(4, (c, s) => up(kit, IRON, c * 12, s * 12, 6, 32, 1.7), 0.78);
  kit.next();
  lathe(kit, BLACK, [[32, 15], [38, 9], [42, 4]]);
  kit.next().rod(IRON, [[0, 40, -9], [0, 50, -6], [0, 53, 0], [0, 50, 6], [0, 40, 9]], 1.6);
  });
  kit.next().as('glow', () => { kit.limb([246, 222, 150], [0, 6, 0], [0, 13, 0], 4, 4); kit.spike([255, 236, 170], [0, 13, 0], [0, 24, 0], 4); });
};
const powderKeg: Build = (kit) => {
  const belly = (t: number) => 22 + 5.4 * Math.sin(Math.PI * t) ** 0.8;
  const round = (q: number, t: number, over = 0): V => [Math.cos(q * Math.PI * 2) * (belly(t) + over), t * 58, Math.sin(q * Math.PI * 2) * (belly(t) + over)];
  kit.next().as('wood', () => { for (let k = 0; k < 14; k++) skin(kit, shade(OAK, [1, 0.88, 1.1][k % 3]!), 2, 10, round, {}, k / 14, (k + 1) / 14); });
  for (const y of [7, 21, 37, 51]) kit.next().as('metal', () => skin(kit, IRON, 28, 2, (q, t) => round(q, (y + (t - 0.5) * 4) / 58, 1), {}));
  kit.next().as('wood', () => kit.limb(shade(PALE, 0.9), [0, 56, 0], [0, 58, 0], 21, 21));
  // Its fuse, and the sign that says to stay away with a light.
  kit.next().as('fur', () => kit.rod(LINEN, [[0, 58, 0], [3, 66, 2], [10, 70, 0], [15, 66, -4]], 1.7));
  around(4, (c, s) => kit.within(turned(Math.atan2(s, c)), () => kit.next().as('paint', () => kit.plate(GEM, [[-7, 0], [7, 0], [0, 13]], [27.4, 23, 0], [0, 1, 0], [0, 0, 1], 2))));
};
const pickaxes: Build = (kit) => {
  kit.as('wood', () => {
    for (const s of BOTH) { kit.next().limb(DARK_OAK, [-14, 0, s * 38], [-14, 64, s * 38], 4, 4); }
    slab(kit, OAK, [-14, 60, 0], [8, 8, 86]);
    slab(kit, OAK, [-14, 20, 0], [8, 6, 80]);
  });
  for (const [z, lean] of [[-22, -0.06], [2, 0.05]] as const) {
    kit.next().as('wood', () => kit.limb(PALE, [18, 0, z], [-8, 80, z + lean * 80], 3, 3));
    kit.next().as('metal', () => kit.rod(IRON, [[-2, 66, z + lean * 80 - 25], [-6, 78, z + lean * 80 - 10], [-7, 80, z + lean * 80], [-6, 78, z + lean * 80 + 10], [-2, 66, z + lean * 80 + 25]], 3.6));
  }
  kit.next().as('wood', () => kit.limb(PALE, [16, 26, 27], [-8, 88, 26], 2.8, 2.8));
  kit.next().as('metal', () => kit.plate(shade(IRON, 1.15), [[-11, 0], [11, 0], [12, -20], [0, -31], [-12, -20]], [16.6, 27, 27], [-0.36, 0.93, 0], [0, 0, 1], 3));
};
const drainPipe: Build = of('stone', (kit) => {
  slab(kit, shade(STONE, 0.8), [-30, 50, 0], [32, 100, 96]);
  for (const s of BOTH) slab(kit, shade(STONE, 0.92), [-26, 108, s * 24], [38, 16, 46]);
  ring(kit.next(), STONE, [-4, 52, 0], 31, 'x', 8, 16);
  kit.next().limb([26, 28, 26], [-13, 52, 0], [-11, 52, 0], 28, 28);
  // What runs out of it.
  kit.as('slime', () => {
    kit.next().sheet([112, 134, 58], [-1, -0.4, 0.4, 1].map((k): V[] => [[-10, 34, k * 17], [8, 32, k * 17], [22, 18, k * 16], [27, 2, k * 19]]));
    lump(kit.next(), [96, 118, 50], [24, 0, 0], [26, 3, 25], 2, 0.14, 24);
  });
  for (const [z, y] of [[-34, 14], [30, 9]] as const) kit.next().as('leaf', () => lump(kit, shade([112, 134, 58], 0.8), [-12, y, z], [6, 11, 9], z, 0.24, 12));
});
const mushrooms: Build = (kit, kind) => {
  const at: [number, number, number, number][] = [[-4, 4, 44, 19], [22, -20, 27, 12], [16, 22, 20, 10], [-26, 20, 30, 13], [-22, -24, 17, 9]];
  for (const [i, [x, z, tall, r]] of at.entries()) {
    // The second kind has no small one at the back, the third none at the side.
    if ((kind === 1 && i === 4) || (kind === 2 && i === 3)) continue;
    kit.next().limb([236, 226, 204], [x, 0, z], [x + (i % 2) * 2, tall, z], r * 0.34, r * 0.25);
    // A cap that is domed above and flat below, with its gills.
    const cap = (c: Rgb, to: (a: number, t: number) => [number, number]) => skin(kit, c, 20, 8, (q, t) => { const [out, high] = to(q, t); return [x + (i % 2) * 2 + Math.cos(q * Math.PI * 2) * out, tall + high, z + Math.sin(q * Math.PI * 2) * out]; });
    kit.next().as('hide', () => cap(shade([188, 52, 48], 0.9 + (i % 3) * 0.12), (_, t) => [r * 1.06 * Math.cos((t * Math.PI) / 2), r * 0.72 * Math.sin((t * Math.PI) / 2) - 1]));
    cap([226, 212, 184], (_, t) => [r * (1.06 - t * 0.8), -1 - t * 1.6]);
    around(5, (c, s, k) => kit.next().ball([244, 236, 216], [x + (i % 2) * 2 + c * r * 0.62, tall + r * 0.44, z + s * r * 0.62], r * (k % 2 ? 0.13 : 0.18)), i);
  }
};
const garbage: Build = (kit) => {
  kit.as('cloth', () => {
    for (let k = 0; k < 14; k++) lump(kit.next(), shade(k % 3 === 1 ? [98, 104, 62] : k % 3 ? [122, 96, 66] : [86, 72, 56], 0.86 + (k % 4) * 0.08), [Math.cos(k * 2.4) * (8 + k * 2), 5 + Math.max(0, 14 - k) * 1.3, Math.sin(k * 2.4) * (8 + k * 2)], [13, 8, 12], k, 0.34, 12);
  });
  kit.next().as('stone', () => kit.limb(CLAY, [20, 18, 14], [30, 30, 20], 9, 6));
  // A gnawed bone, a plank and a bent spoon.
  kit.next().limb(PAPER, [-20, 26, 8], [2, 34, 20], 2.4, 2.4);
  for (const s of BOTH) kit.next().ball(PAPER, [2 + s * 2.4, 35, 20 - s * 2.4], 3.4);
  kit.as('wood', () => slab(kit, PALE, [-14, 24, -18], [34, 4, 9], [0.4, 0.7, 0.5]));
  kit.next().as('metal', () => kit.rod([222, 226, 214], [[14, 30, -14], [24, 30, -20]], 2));
  for (let i = 0; i < 9; i++) leaf(kit.next(), i % 2 ? [120, 138, 66] : [196, 182, 146], [Math.cos(i * 1.9) * 30, 9 + (i % 3) * 5, Math.sin(i * 1.9) * 30], [Math.cos(i * 4), 0.2, Math.sin(i * 4)], [0, 1, 0], 11, 4);
};

export const MORE_BUILDS = {
  font, incense, idol, bollard, anchor, ropes, shipWheel, capstan, cannon, fish, mast, tombstone, graveCross, graveMound,
  bedroll, spitRoast, backpack, woodpile, mineProp, ore, lantern, powderKeg, pickaxes, drainPipe, mushrooms, garbage,
} satisfies Partial<Record<Thing, Build>>;

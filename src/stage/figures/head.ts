/** A head, its middle at (0, 0, 0) and about 25 high, looking along x: seven kinds, hair, beard, and what is worn on it. */
import type { Look, Rgb } from '../looks.js';
import { blend, BONE, DARK, GOLD, rgbOf, shade, STEEL } from '../people.js';
import type { Kit, V } from './kit.js';

/** What only the people among the monsters wear. */
export type Gear = 'bandana' | 'shadow' | 'glow' | 'kettle' | 'feather' | 'greatHelm' | 'crown';

export const BOTH = [1, -1] as const;
const HORN: Rgb = [112, 90, 76];
const TUSK: Rgb = [244, 238, 220];

/** A pair of eyes on the front of a head, shut when it hurts. */
export function eyesOf(kit: Kit, hurt: boolean, x: number, y: number, z: number, white: Rgb, black: Rgb, brow: Rgb) {
  kit.next();
  for (const s of BOTH) {
    kit.kept(() => {
      if (hurt) return kit.box(DARK, [x + 0.3, y - 0.2, s * z], [1.6, 1.3, 4.6]);
      kit.box(white, [x, y, s * z], [1.8, 3.9, 4.5]);
      kit.box(black, [x + 0.9, y, s * (z - 0.4)], [1, 3.9, 2]);
    });
    kit.box(brow, [x + 0.4, y + 3, s * z], [2, 1.7, 5.5], [s * -0.16, 0, 0]);
  }
}

/** `covered`: something else goes over the hair, over the top of it or over all. */
export function buildHead(kit: Kit, look: Look, hurt: boolean, gear?: Gear, covered: boolean | 'all' = false, accent: Rgb = [96, 232, 250]) {
  const skin = rgbOf(look.skin);
  const hair = rgbOf(look.hairColor);
  const cloth = rgbOf(look.cloth);
  const hooded = look.wears === 'hood' || look.wears === 'mask';

  const eyes = (x: number, y: number, z: number, white: Rgb, black: Rgb, brow: Rgb) => eyesOf(kit, hurt, x, y, z, white, black, brow);

  if (look.head === 'dragon') {
    kit.ball(skin, [0, 0.5, 0], [11.4, 11, 10.4]);
    kit.limb(skin, [4, -2.5, 0], [19, -5, 0], 8, 5, 0.8);
    kit.ball(skin, [18.5, -5, 0], [4, 4, 5]);
    kit.next().limb(shade(skin, 0.7), [2, -8, 0], [17, -9, 0], 5.4, 3.6, 0.5);
    kit.next();
    for (const s of BOTH) {
      kit.ball(DARK, [21.6, -3.4, s * 2.2], 1.1);
      for (const x of [10, 14, 17.5]) kit.spike(TUSK, [x, -6.6, s * 4.4], [x, -10.4, s * 4.2], 1.2);
    }
    for (const s of BOTH) {
      kit.next().limb(HORN, [-3, 7, s * 5.5], [-14, 14, s * 8.5], 3.4, 2.2);
      kit.spike(shade(HORN, 1.3), [-13, 13.4, s * 8.3], [-24, 15, s * 9.5], 2.3);
      kit.spike(shade(skin, 0.72), [-4, -3, s * 8], [-13, -6, s * 13], 3.4, 0.5);
    }
    kit.next();
    for (const [x, y] of [[4, 11.4], [-3, 12], [-9, 8], [-11.5, 2]] as const) kit.spike(shade(skin, 0.7), [x, y - 3, 0], [x - 4, y + 4, 0], 2.8, 0.6);
    kit.next();
    for (const s of BOTH) {
      if (hurt) kit.box(DARK, [8.5, 2.6, s * 6], [4.4, 1.3, 2]);
      else {
        kit.ball([255, 206, 70], [8.4, 2.6, s * 5.9], [2.6, 2.2, 2.4]);
        kit.box(DARK, [10.2, 2.6, s * 6.6], [1.2, 3.4, 1.8]);
      }
      kit.box(shade(skin, 0.55), [8, 5.6, s * 5.8], [6.4, 1.8, 3.6], [0, 0, -0.3]);
    }
  } else if (look.head === 'skull') {
    kit.ball(BONE, [0, 1, 0], [10.6, 11.4, 10]);
    kit.box(shade(BONE, 0.9), [4.6, -8, 0], [7.4, 6, 9.4]);
    kit.next();
    const glow: Rgb = gear === 'glow' ? [110, 250, 130] : DARK;
    for (const s of BOTH) {
      kit.ball(DARK, [8.6, 0.4, s * 4.2], [2.6, 3.2, 3]);
      if (!hurt && glow !== DARK) kit.ball(glow, [10.8, 0.4, s * 4.1], 1.5);
    }
    kit.box(DARK, [10.4, -4, 0], [1.4, 2.4, 2]);
    for (const z of [-3, 0, 3]) kit.box(DARK, [8.5, -8.4, z], [0.8, 4.4, 0.8]);
  } else {
    kit.ball(skin, [0, 0, 0], [10.6, 12.4, 10.2]);
    const wideJaw = look.head === 'orc';
    kit.ball(skin, [3, -6.6, 0], [wideJaw ? 8.6 : 7.2, 5.6, wideJaw ? 8.4 : 7]);
    if (look.head === 'beast') {
      kit.ball(shade(skin, 1.18), [9.5, -4.6, 0], [6, 4.6, 5.6]);
      kit.next().ball(DARK, [15, -2.8, 0], [1.6, 1.5, 2.2]);
      for (const s of BOTH) {
        kit.next().spike(skin, [-1, 7, s * 6.5], [0, 21, s * 9.5], 5.4, 0.6);
        kit.spike(shade(skin, 0.6), [0.9, 8, s * 6.7], [1.2, 18.4, s * 9.2], 3.4, 0.5);
      }
    } else {
      kit.spike(skin, [9.2, -0.4, 0], [wideJaw ? 12.4 : 13.6, -2.4, 0], wideJaw ? 3 : 2.2);
      for (const s of BOTH) {
        if (look.head === 'elf' || look.head === 'orc') kit.next().spike(skin, [-1, -0.6, s * 8.4], [-9, 6.4, s * (look.head === 'elf' ? 19 : 15)], 3.6, 0.6);
        else kit.ball(skin, [-0.5, -1, s * 10], [2.4, 3.2, 1.6]);
      }
    }
    if (look.head === 'horned') for (const s of BOTH) {
      kit.next().limb([86, 66, 62], [2, 8, s * 5.6], [-1, 17, s * 9.6], 3.4, 2.4);
      kit.spike([86, 66, 62], [-0.8, 16.4, s * 9.4], [-9, 23, s * 9], 2.5);
    }
    eyes(9.5, 0.5, 4.3, [240, 236, 226], [40, 30, 34], shade(hair, 0.85));
    kit.next().box(hurt ? [96, 26, 30] : shade(skin, 0.55), [look.head === 'beast' ? 13.4 : 9.9, -7.2, 0], [1.6, hurt ? 3 : 1.4, 4.4]);
    if (look.head === 'orc') for (const s of BOTH) kit.spike(TUSK, [10.4, -8.4, s * 3.4], [11.6, -2.8, s * 4], 1.4);
    if (look.beard !== 'none') {
      kit.next();
      kit.ball(hair, [4.6, -8.6, 0], [7.4, 4.8, 8]);
      for (const s of BOTH) kit.ball(hair, [2.6, -4.6, s * 8], [3.6, 5.4, 2.4]);
      kit.box(hair, [10.4, -4.8, 0], [1.8, 1.5, 6.8]);
      if (look.beard === 'long') {
        kit.limb(hair, [6, -9, 0], [9, -25, 0], 7, 3, 0.7);
        kit.spike(shade(hair, 0.9), [8.6, -23, 0], [9.6, -31, 0], 3);
      }
      kit.next().box(hurt ? [96, 26, 30] : shade(skin, 0.5), [11.4, -7.2, 0], [1.4, hurt ? 2.8 : 1.3, 3.8]);
    }
    if (look.glasses) {
      kit.next();
      const gold: Rgb = [226, 190, 96];
      for (const s of BOTH) {
        kit.rod(gold, [[11.4, 3.4, s * 1.4], [11.4, 3.4, s * 7.4], [11.4, -2.6, s * 7.4], [11.4, -2.6, s * 1.4], [11.4, 3.4, s * 1.4]], 0.6);
        kit.rod(gold, [[11.4, 1, s * 7.4], [0, 1, s * 10.8]], 0.6);
      }
      kit.rod(gold, [[11.4, 1, -1.4], [11.4, 1, 1.4]], 0.6);
    }
  }

  const bare = look.head !== 'dragon' && look.head !== 'skull' && look.head !== 'beast';
  const over = look.wears !== 'nothing' && look.wears !== 'visor';
  if (bare && look.hair === 'mohawk' && !covered && !over && !gear) {
    kit.next();
    for (const [x, y, dx, dy] of [[8, 9, 4, 9], [3, 11, 1, 13], [-3, 11.4, -4, 13], [-8, 8, -8, 11], [-11, 1, -9, 5]] as const) kit.spike(hair, [x, y - 4, 0], [x + dx, y + dy, 0], 4.8, 0.62);
  } else if (bare && look.hair !== 'bald' && look.hair !== 'mohawk' && covered !== 'all' && !hooded && gear !== 'greatHelm' && (look.wears !== 'helmet' || look.hair === 'long')) {
    const capped = covered || over || gear !== undefined;
    kit.next();
    if (!capped) {
      kit.ball(hair, [-1.8, 3.6, 0], [11.4, 11.2, 11.4]);
      for (const [y, z, l] of [[9.6, -6, 5], [11.2, -1, 7], [10.2, 5, 6]] as const) kit.ball(hair, [6, y, z], [l, 3.2, 4.4]);
    }
    kit.ball(hair, [-5, -1.5, 0], [7.8, 9, 10.4]);
    if (look.hair === 'long') {
      const fall: V[][] = [2, -8, -18, -25].map((y, r) => [-1, -0.5, 0, 0.5, 1].map((z): V => [-5.5 - (1 - Math.abs(z)) * 6 - r * 0.8, y, z * (11.6 - r * 0.7)]));
      kit.limb(hair, [-7, 3, 0], [-9, -20, 0], 10, 8.6, 0.55);
      kit.next().sheet(shade(hair, 0.86), fall);
    }
  }
  if (hooded) hood(kit, cloth, look.wears === 'mask');
  else if (look.wears === 'hat') hat(kit, blend(cloth, [40, 62, 110], 0.6));
  else if (look.wears === 'helmet') {
    kit.next().ball(STEEL, [-0.6, 3.4, 0], [12.4, 11.6, 12]);
    for (const s of BOTH) kit.box(shade(STEEL, 0.86), [-1, -4.6, s * 10.8], [9, 12, 2], [s * 0.08, 0, 0]);
    kit.box(shade(STEEL, 0.86), [-10, -4, 0], [2, 13, 17]);
    kit.next().limb(GOLD, [-0.6, 2.4, 0], [-0.6, 5.2, 0], 12.9, 12.9);
    kit.box(STEEL, [12.2, -0.6, 0], [1.8, 8, 2.2]);
    kit.next().sheet([186, 50, 48], [[[4, 14, 0], [4, 20, 0]], [[-4, 15, 0], [-5, 22.5, 0]], [[-11, 11, 0], [-14.5, 17, 0]], [[-14, 3, 0], [-20, 7, 0]]]);
  }
  else if (look.wears === 'wideHat') wideHat(kit, blend(cloth, [104, 74, 48], 0.6), accent);
  else if (look.wears === 'visor') {
    kit.kept(() => kit.next().ball(accent, [3.6, 1, 0], [9.6, 2.9, 11]));
    kit.next().limb([52, 56, 66], [-0.8, 3.2, 0], [-0.8, 4.8, 0], 11.9, 11.9);
  }
  if (gear) wear(kit, gear, hurt);
}

function hood(kit: Kit, cloth: Rgb, masked: boolean) {
  // Open at the front: a shell of rings round the head.
  kit.next();
  const ring = (y: number, r: number, open: number): V[] => Array.from({ length: 13 }, (_, k) => { const t = open + (k / 12) * (2 * Math.PI - 2 * open); return [Math.cos(t) * r - 0.5, y, Math.sin(t) * r * 0.98] as V; });
  kit.sheet(cloth, [ring(-19, 15, 0.7), ring(-12, 12, 0.92), ring(-3, 13, 1.02), ring(5, 12.6, 0.98), ring(10.5, 10, 0.86), ring(14, 5.6, 0.6), ring(15.2, 0.4, 0)]);
  kit.spike(cloth, [-7, 8, 0], [-18, 9, 0], 7.4);
  kit.next().rod(shade(cloth, 1.25), [[6.8, -12, 9.4], [6.3, -3, 10.9], [6.5, 5, 10.3], [6, 10.5, 7.4], [4.2, 14, 3.1], [4.2, 14, -3.1], [6, 10.5, -7.4], [6.5, 5, -10.3], [6.3, -3, -10.9], [6.8, -12, -9.4]], 1.3);
  if (masked) {
    kit.next().ball(shade(cloth, 0.62), [3.4, -6.4, 0], [8.4, 6, 8.2]);
    kit.box(shade(cloth, 0.8), [5, -2, 0], [12, 1.8, 17]);
  }
}

function hat(kit: Kit, felt: Rgb) {
  kit.next().limb(shade(felt, 0.8), [0, 4.6, 0], [0, 6.8, 0], 20.5, 20);
  kit.next().limb(felt, [0, 6.6, 0], [-4, 20, 0], 11.4, 6.4);
  kit.limb(felt, [-4, 19.6, 0], [-12, 28, 0], 6.4, 2.8);
  kit.spike(felt, [-11.6, 27.6, 0], [-20, 27, 0], 2.9);
  kit.next().limb(GOLD, [0, 6.8, 0], [-0.8, 10, 0], 11.9, 11.2);
  kit.next().ball([246, 214, 110], [9.4, 14, 0], [1.6, 3, 3]);
}

/** Its brim curls up at the sides, and its crown is pinched. */
export function wideHat(kit: Kit, felt: Rgb, band: Rgb) {
  const ring = (r: number, up: number): V[] => Array.from({ length: 21 }, (_, n) => { const t = (n / 20) * Math.PI * 2; const side = Math.sin(t) ** 2; return [Math.cos(t) * r * 1.06 - 0.4, 5.4 + up * (side * 6.4 - (1 - side) * 1.8), Math.sin(t) * r * (1 - up * 0.04)]; });
  kit.next().sheet(shade(felt, 0.86), [ring(10.6, 0), ring(16, 0.34), ring(20.6, 1)]);
  kit.next().limb(felt, [-0.4, 5, 0], [-0.8, 17, 0], 11.8, 9.6);
  for (const s of BOTH) kit.ball(felt, [-0.6, 17, s * 4.4], [9, 3.6, 4.6]);
  kit.next().limb(band, [-0.4, 5.8, 0], [-0.4, 8.8, 0], 12.2, 11.8);
}

function wear(kit: Kit, gear: Gear, hurt: boolean) {
  switch (gear) {
    case 'bandana':
      kit.next().ball([168, 52, 44], [-1, 5, 0], [11.6, 9.4, 11.4]);
      kit.next().limb([130, 38, 34], [-0.6, 3.4, 0], [-0.6, 6, 0], 12.2, 12);
      kit.next();
      for (const s of BOTH) kit.sheet([168, 52, 44], [[[-11, 5, s], [-11, 2, s * 3]], [[-20, 1, s * 4], [-19, -4, s * 6]]]);
      break;
    case 'shadow':
      // The face in the dark of the hood, but for the eyes.
      kit.next().ball([26, 20, 28], [2.6, -1.5, 0], [9.4, 11, 9.4]);
      if (!hurt) {
        kit.next();
        for (const s of BOTH) kit.ball([255, 206, 84], [11.2, 0.4, s * 4], [1.6, 1.7, 2]);
      }
      break;
    case 'kettle':
      kit.next().ball(STEEL, [-0.4, 5, 0], [11.8, 10, 11.6]);
      kit.next().limb(shade(STEEL, 0.86), [0, 4, 0], [0, 6.4, 0], 17.4, 13.4);
      break;
    case 'feather':
      kit.next().ball([70, 104, 58], [-1.4, 5.6, 0], [12, 8.6, 11.6]);
      kit.spike([70, 104, 58], [4, 6.4, 0], [19, 5, 0], 6.6, 1.3);
      kit.next().sheet([214, 66, 54], [[[-2, 10, 11], [-4, 13, 11]], [[-12, 15, 12.5], [-13, 21, 12.5]], [[-22, 19, 13], [-23, 21, 13]]]);
      break;
    case 'greatHelm': {
      const iron: Rgb = [116, 126, 144];
      kit.next().limb(iron, [0.6, -12, 0], [0.6, 9, 0], 12.4, 12.8);
      kit.ball(iron, [0.6, 9, 0], [12.8, 4.6, 12.8]);
      kit.next().box(DARK, [12.2, 1.4, 0], [2.2, 2.6, 15]);
      kit.next().box(GOLD, [13, 0, 0], [1.6, 22, 2]);
      if (!hurt) { kit.next(); for (const s of BOTH) kit.ball([240, 80, 60], [13, 1.4, s * 4.4], 1.2); }
      kit.next().sheet([150, 34, 40], [[[2, 13, 0], [2, 24, 0]], [[-8, 12, 0], [-11, 21, 0]], [[-15, 4, 0], [-22, 9, 0]]]);
      break;
    }
    case 'crown':
      kit.next().limb(GOLD, [-0.6, 5.4, 0], [-0.6, 10, 0], 12, 12.6);
      for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; kit.spike(GOLD, [-0.6 + Math.cos(t) * 11.8, 9, Math.sin(t) * 11.8], [-0.6 + Math.cos(t) * 13, 17, Math.sin(t) * 13], 2.6); }
      kit.next().ball([200, 40, 50], [11.8, 7.6, 0], [1.6, 2, 2]);
      break;
  }
}

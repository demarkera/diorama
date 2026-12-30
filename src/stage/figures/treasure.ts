/** What waits where the gold is: a strongbox that eats, coins that move by themselves, and somebody with wings of gilded feathers. */
import type { Look, Rgb } from '../looks.js';
import { shade, type Weapon } from '../people.js';
import { BOTH } from './head.js';
import { add, between, type Kit, type V } from './kit.js';
import { at, buildPerson, type Stance } from './person.js';

type Build = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, held?: Pick<Look, 'blade' | 'grip'>) => void;

const GILT: Rgb = [232, 194, 90];
/** A flat feather of gilt from `a` to `b`, broad in the plane of its wing, with a round end. */
function gilt(kit: Kit, c: Rgb, a: V, b: V, wide: number) {
  const [dy, dz] = [b[1] - a[1], b[2] - a[2]];
  const long = Math.hypot(dy, dz) || 1;
  const row = (side: number, out: number): V[] => ([[0, 0.45], [0.4, 0.95], [0.76, 0.9], [0.93, 0.6], [1, 0.08]] as const).map(([q, w]): V => [a[0] + (b[0] - a[0]) * q + out, a[1] + dy * q - (dz / long) * wide * w * side, a[2] + dz * q + (dy / long) * wide * w * side]);
  kit.next().sheet(c, [row(-1, 0), row(0, 1.2), row(1, 0)]);
}
/** How far they are raised. They are heavy: they do not beat, they only open. */
function giltWings(kit: Kit, stance: Stance) {
  const up = at({ idle: 0.5, step1: 0.58, step2: 0.44, windup: 1, strike: 0.15, cast: 0.95, hurt: 0.25, down: -0.35, dodge: 0.8, kneel: 0.1, use: 0.5 }, stance);
  const y = at({ down: 12, kneel: 34 }, stance, 48);
  for (const s of BOTH) {
    const root: V = [-7, y, s * 5];
    const out = (turn: number, far: number, x: number): V => [x, Math.max(2, y + Math.sin(turn) * far), s * (5 + Math.cos(turn) * far)];
    const bend = out(up * 1.3 + 0.36, 30, -10);
    const end = out(up * 1.3, 58, -12);
    const edge = (q: number): V => (q < 0.5 ? between(root, bend, q * 2) : between(bend, end, q * 2 - 1));
    kit.as('metal', () => {
      // Many tones: who is painted has the robe as the main part, so no one tone of the gilt may cover more than it.
      // The long ones, then a shorter row over them, then small ones along the arm.
      for (let i = 0; i < 9; i++) gilt(kit, shade(GILT, 0.9 + (i % 5) * 0.03), edge(1 - i * 0.11), out(up * 1.3 - i * 0.19, 65 - i * 3.4, -12.6 - i * 0.5), 5.4);
      for (let i = 0; i < 8; i++) { const a = edge(1 - i * 0.12); gilt(kit, shade(GILT, 1.05 + (i % 3) * 0.03), add(a, [1.6, 0, 0]), add(between(a, out(up * 1.3 - i * 0.2, 65 - i * 3.4, -11), 0.56), [1.6, 0, 0]), 4.6); }
      for (let i = 0; i < 6; i++) { const a = edge(0.86 - i * 0.15); gilt(kit, shade(GILT, 1.16 + (i % 2) * 0.03), add(a, [3.2, 0, 0]), add(a, [3.2, -11, s * 5]), 3.6); }
      kit.next().pipe(shade(GILT, 1.13), [root, between(root, bend, 0.6), bend, between(bend, end, 0.55), end], 3, 1.2);
    });
  }
}
/** Beautiful, and still: skin like glazed clay, and hair of the same gold as the wings. */
const ANGEL: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'long', beard: 'none', glasses: false, outfit: 'robe', skin: '#f3e9d6', hairColor: '#e8c25a', cloth: '#efe8d8' };
const angel: Build = (kit, stance, accent, weapon = 'sword', held) => {
  buildPerson(kit, { look: { ...ANGEL, ...held }, accent, weapon, shield: false, cape: false }, stance);
  giltWings(kit, stance);
};

const [WOOD, BAND, GUM, TOOTH]: [Rgb, Rgb, Rgb, Rgb] = [[112, 72, 42], [86, 88, 98], [128, 38, 52], [232, 222, 190]];
/** An iron-bound box that has opened its lid by itself. */
const mimic: Build = (kit, stance) => {
  const down = stance === 'down';
  const gape = at({ idle: 0.72, step1: 0.72, step2: 0.62, windup: 1.05, strike: 1.25, cast: 1.05, hurt: 0.4, down: 0.12, dodge: 0.3, kneel: 0.3, use: 0.9 }, stance);
  const lean = at({ strike: 7, hurt: -3, dodge: -9 }, stance);
  // Four feet that it did not have when they bought it.
  kit.as('wood', () => { for (const s of BOTH) for (const x of [-9, 10]) kit.next().limb(shade(WOOD, 0.62), [x, 8, s * 13], [x + (stance === 'step1' ? 6 * s : stance === 'step2' ? -4 * s : 3), 1.5, s * 18], 4, 2.6); });
  kit.next().as('wood', () => kit.box(WOOD, [lean, 15, 0], [30, 17, 42]));
  kit.as('metal', () => { for (const z of [-17, 0, 17]) kit.next().box(BAND, [lean, 15, z], [31.4, 18, 4]); });
  kit.next().as('slime', () => kit.box(GUM, [lean, 23.4, 0], [26, 1.6, 37]));
  // The lid turns round its back edge.
  const [cos, sin] = [Math.cos(gape), Math.sin(gape)];
  const on = (x: number, y: number, z: number): V => [lean - 15 + x * cos - y * sin, 25 + x * sin + y * cos, z];
  const turn: V = [0, 0, gape];
  kit.next().as('wood', () => kit.box(WOOD, on(15, 5, 0), [30, 9, 42], turn));
  kit.as('metal', () => { for (const z of [-17, 0, 17]) kit.next().box(BAND, on(15, 5.4, z), [31, 9.6, 4], turn); });
  kit.next().as('slime', () => kit.box(GUM, on(15, 0.3, 0), [26, 1.4, 37], turn));
  if (down) return;
  kit.as('hide', () => { for (const z of [-16, -10, -4, 4, 10, 16]) {
    kit.next().spike(TOOTH, [lean + 13, 23, z], [lean + 13.6, 31 - Math.abs(z) * 0.12, z], 2.2);
    kit.next().spike(TOOTH, on(28, 0.4, z + 2.5), on(28.6, -7, z + 2.5), 2);
  }
  for (const z of [-12, 12]) for (const x of [2, -6]) kit.next().spike(TOOTH, [lean + x, 23, z * 1.35], [lean + x, 28, z * 1.35], 1.7); });
  // Its lock was the eye all the time.
  kit.kept(() => kit.as('eye', () => { kit.next().ball([240, 214, 96], on(29.6, 6, 0), 3.4); kit.ball([24, 16, 20], on(32.4, 6, 0), 1.5); }));
  const far = stance === 'strike' ? 30 : stance === 'windup' ? 9 : 17;
  kit.next().as('slime', () => kit.pipe([176, 62, 78], [[lean - 2, 25, 2], [lean + 10, 28, 3], [lean + 14 + far * 0.5, 23, 4], [lean + 14 + far, stance === 'strike' ? 24 : 10, 0]], 4.2, 2.2));
};

/** Coins that would like to be somewhere else, all together. */
const coins: Build = (kit, stance) => {
  const down = stance === 'down';
  const wave = at({ step1: 0.7, step2: 2.1, windup: 3.2, cast: 3.2, use: 3.2, strike: 4.4, hurt: 1.4, dodge: 5 }, stance);
  let n = 71;
  const any = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 110; i++) {
    const a = any() * Math.PI * 2;
    const r = Math.sqrt(any()) * (down ? 26 : 19);
    const heap = down ? 1.5 : Math.max(0, 22 - r * 1.05) * (0.35 + any() * 0.65) + (stance === 'windup' ? 8 : 0) * Math.max(0, 1 - r / 14);
    const hop = down ? 0 : Math.max(0, Math.sin(a * 3 + wave)) * 4;
    const metal: Rgb = any() < 0.72 ? [226, 178, 70] : any() < 0.6 ? [188, 190, 198] : [178, 104, 62];
    const flat = any() < 0.55;
    if (i % 4 === 0) kit.next();
    const tone = shade(metal, 0.82 + any() * 0.18);
    kit.as('metal', () => kit.ball(tone, [Math.cos(a) * r + (stance === 'strike' ? 8 : 0), 1.6 + heap + hop, Math.sin(a) * r], flat ? [3.1, 0.9, 3.1] : [1, 3.1, 3.1]));
  }
  // A few are in the air, always.
  if (!down) for (const [x, y, z] of [[6, 31, 8], [-9, 27, -11], [12, 24, -7], [-3, 36, 2]] as const) kit.next().as('metal', () => kit.ball([240, 200, 96], [x, y + Math.sin(wave + x) * 3, z], [1, 3, 3]));
};

export const TREASURE = { mimic, coins, angel } satisfies Record<string, Build>;
export type TreasureName = keyof typeof TREASURE;

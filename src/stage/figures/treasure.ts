/** What waits where the gold is: a strongbox that eats, coins that move by themselves, and somebody with wings of gilded wire. */
import type { Look, Rgb } from '../looks.js';
import { shade, type Weapon } from '../people.js';
import { BOTH } from './head.js';
import type { Kit, V } from './kit.js';
import { at, buildPerson, type Stance } from './person.js';

type Build = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, held?: Pick<Look, 'blade' | 'grip'>) => void;

const WIRE: Rgb = [232, 194, 90];
/** How far they are raised. They are wire: they do not beat, they only open. */
function wireWings(kit: Kit, stance: Stance) {
  const up = at({ idle: 0.5, step1: 0.58, step2: 0.44, windup: 1, strike: 0.15, cast: 0.95, hurt: 0.25, down: -0.35, dodge: 0.8, kneel: 0.1, use: 0.5 }, stance);
  const y = at({ down: 12, kneel: 34 }, stance, 48);
  for (const s of BOTH) {
    const root: V = [-7, y, s * 5];
    const tips = [0, 1, 2, 3, 4].map((i): V => {
      const [turn, far] = [up * 1.3 - i * 0.34, 64 - i * 7];
      return [-12 - i * 1.5, Math.max(2, y + Math.sin(turn) * far), s * (5 + Math.cos(turn) * far)];
    });
    // The upper edge is thick, the feathers are single wires, and three wires hold them together.
    kit.next().rod(WIRE, [root, [-11, (y + tips[0]![1]) / 2 + 5, (root[2] + tips[0]![2]) / 2], tips[0]!], 1.7);
    tips.slice(1).forEach((tip, i) => kit.next().rod(shade(WIRE, 0.94 - i * 0.05), [root, tip], 1));
    for (const part of [0.45, 0.7, 0.92]) kit.next().rod(shade(WIRE, 0.78), tips.map((t): V => [0, 1, 2].map((k) => root[k]! + (t[k]! - root[k]!) * part) as V), 0.7);
    kit.next();
    for (const t of tips) kit.ball([255, 236, 170], t, 1.3);
  }
}
/** Beautiful, and still: skin like glazed clay, and hair of the same wire as the wings. */
const ANGEL: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'long', beard: 'none', glasses: false, outfit: 'robe', skin: '#f3e9d6', hairColor: '#e8c25a', cloth: '#efe8d8' };
const angel: Build = (kit, stance, accent, weapon = 'sword', held) => {
  buildPerson(kit, { look: { ...ANGEL, ...held }, accent, weapon, shield: false, cape: false }, stance);
  wireWings(kit, stance);
};

const [WOOD, BAND, GUM, TOOTH]: [Rgb, Rgb, Rgb, Rgb] = [[112, 72, 42], [86, 88, 98], [128, 38, 52], [232, 222, 190]];
/** An iron-bound box that has opened its lid by itself. */
const mimic: Build = (kit, stance) => {
  const down = stance === 'down';
  const gape = at({ idle: 0.72, step1: 0.72, step2: 0.62, windup: 1.05, strike: 1.25, cast: 1.05, hurt: 0.4, down: 0.12, dodge: 0.3, kneel: 0.3, use: 0.9 }, stance);
  const lean = at({ strike: 7, hurt: -3, dodge: -9 }, stance);
  // Four feet that it did not have when they bought it.
  for (const s of BOTH) for (const x of [-9, 10]) kit.next().limb(shade(WOOD, 0.62), [x, 8, s * 13], [x + (stance === 'step1' ? 6 * s : stance === 'step2' ? -4 * s : 3), 1.5, s * 18], 4, 2.6);
  kit.next().box(WOOD, [lean, 15, 0], [30, 17, 42]);
  for (const z of [-17, 0, 17]) kit.next().box(BAND, [lean, 15, z], [31.4, 18, 4]);
  kit.next().box(GUM, [lean, 23.4, 0], [26, 1.6, 37]);
  // The lid turns round its back edge.
  const [cos, sin] = [Math.cos(gape), Math.sin(gape)];
  const on = (x: number, y: number, z: number): V => [lean - 15 + x * cos - y * sin, 25 + x * sin + y * cos, z];
  const turn: V = [0, 0, gape];
  kit.next().box(WOOD, on(15, 5, 0), [30, 9, 42], turn);
  for (const z of [-17, 0, 17]) kit.next().box(BAND, on(15, 5.4, z), [31, 9.6, 4], turn);
  kit.next().box(GUM, on(15, 0.3, 0), [26, 1.4, 37], turn);
  if (down) return;
  for (const z of [-16, -10, -4, 4, 10, 16]) {
    kit.next().spike(TOOTH, [lean + 13, 23, z], [lean + 13.6, 31 - Math.abs(z) * 0.12, z], 2.2);
    kit.next().spike(TOOTH, on(28, 0.4, z + 2.5), on(28.6, -7, z + 2.5), 2);
  }
  for (const z of [-12, 12]) for (const x of [2, -6]) kit.next().spike(TOOTH, [lean + x, 23, z * 1.35], [lean + x, 28, z * 1.35], 1.7);
  // Its lock was the eye all the time.
  kit.kept(() => { kit.next().ball([240, 214, 96], on(29.6, 6, 0), 3.4); kit.ball([24, 16, 20], on(32.4, 6, 0), 1.5); });
  const far = stance === 'strike' ? 30 : stance === 'windup' ? 9 : 17;
  kit.next().pipe([176, 62, 78], [[lean - 2, 25, 2], [lean + 10, 28, 3], [lean + 14 + far * 0.5, 23, 4], [lean + 14 + far, stance === 'strike' ? 24 : 10, 0]], 4.2, 2.2);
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
    kit.ball(shade(metal, 0.82 + any() * 0.18), [Math.cos(a) * r + (stance === 'strike' ? 8 : 0), 1.6 + heap + hop, Math.sin(a) * r], flat ? [3.1, 0.9, 3.1] : [1, 3.1, 3.1]);
  }
  // A few are in the air, always.
  if (!down) for (const [x, y, z] of [[6, 31, 8], [-9, 27, -11], [12, 24, -7], [-3, 36, 2]] as const) kit.next().ball([240, 200, 96], [x, y + Math.sin(wave + x) * 3, z], [1, 3, 3]);
};

export const TREASURE = { mimic, coins, angel } satisfies Record<string, Build>;
export type TreasureName = keyof typeof TREASURE;

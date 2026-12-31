/**
 * A man in a grey robe who does not take his gloves off, and the same man without them: from the elbow down his arms are burnt
 * black, and the black moves. In each pose the cracks run another way, and thin smoke hangs down from the fingers.
 */
import type { Look, Rgb } from '../looks.js';
import { add, bend, between, cross, unit, type Kit, type V } from './kit.js';
import { buildPerson, STANCES, type Hold, type Stance } from './person.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

export const ROBED: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'robe', skin: '#efe2d2', hairColor: '#8a8680', cloth: '#9a9a9e' };
const [GLOVE, BURNT, DEEP, CRACK, SMOKE, CUFF]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[246, 245, 242], [36, 31, 35], [16, 12, 16], [150, 138, 134], [128, 122, 130], [172, 172, 176]];
const rgbOf = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const SKIN = rgbOf(ROBED.skin);
/** Both hands on a table before him, the palms down. */
const FLAT: { hold: Hold } = { hold: { right: [21, 5, 11], left: [21, 5, -11], d: [1, 0, 0], elbow: [-0.6, 0.2, 0.9] } };

/** A hand that lies: `side` 1 is the right one. */
function flatHand(kit: Kit, c: Rgb, at: V, side: 1 | -1) {
  kit.small(() => {
    kit.next().ball(c, at, [4.2, 1.7, 3.6]);
    for (const [n, u] of [-2.7, -0.9, 0.9, 2.7].entries()) kit.next().pipe(c, [add(at, [2.6, 0.2, u]), add(at, [6, 0.9, u * 1.45]), add(at, [8.6 + (n % 3 ? 1.6 : 0), -0.6, u * 1.8])], 1.3, 0.95);
    kit.next().pipe(c, [add(at, [-1, 0, -side * 2.6]), add(at, [2, 0.4, -side * 5]), add(at, [5, -0.4, -side * 5.6])], 1.4, 1);
  });
}

const robed = (accent: Rgb, bare: boolean): Built => (kit, stance) => {
  const who = { look: ROBED, accent, weapon: 'none' as const, shield: false };
  kit.known = { skin: rgbOf(ROBED.skin), hair: rgbOf(ROBED.hairColor) };
  const lies = stance === 'cast' && bare;
  // His arms: the bones of the sleeve's color, the upper one and then the lower one, for each side.
  const [bone, limb, as] = [kit.bone, kit.limb, kit.as];
  const cloth = rgbOf(ROBED.cloth);
  const sleeve = cloth.map((v) => Math.min(255, v + (255 - v) * 0.04)) as Rgb;
  const isSleeve = (c: Rgb) => c.every((v, i) => Math.abs(v - sleeve[i]!) < 0.6);
  const arms: { elbow: V; end: V }[] = [];
  let upper: V | null = null;
  // Legs that walk come through a robe: under it nobody sees them.
  const leg = cloth.map((v) => v * 0.62) as Rgb;
  const isLeg = (c: Rgb) => stance !== 'down' && [1, 0.92].some((by) => c.every((v, i) => Math.abs(v - leg[i]! * by) < 0.6));
  kit.bone = (c, a, b, r1, r2) => { if (!isLeg(c)) bone.call(kit, c, a, b, r1, r2); };
  const isBoot = (c: Rgb) => stance !== 'down' && c[0] === 92 && c[1] === 66;
  kit.limb = (c, a, b, r1, r2, flat, spin) => { if (!isBoot(c)) limb.call(kit, c, a, b, r1, r2, flat, spin); };
  if (bare) {
    kit.bone = (c, a, b, r1, r2) => {
      if (isLeg(c)) return;
      if (!isSleeve(c)) return bone.call(kit, c, a, b, r1, r2);
      // The sleeve is rolled up over the elbow, which is bare.
      if (!upper) { bone.call(kit, SKIN, between(a, b, 0.6), b, 3.8, 3.7); kit.next(); bone.call(kit, c, a, between(a, b, 0.62), r1, r1 * 0.96); limb.call(kit.next(), CUFF, between(a, b, 0.5), between(a, b, 0.76), 6.6, 6); upper = b; return; }
      arms.push({ elbow: a, end: b });
      upper = null;
    };
    // The wide end of the sleeve is not there.
    kit.limb = (c, a, b, r1, r2, flat, spin) => { if (!(isSleeve(c) && upper) && !isBoot(c)) limb.call(kit, c, a, b, r1, r2, flat, spin); };
  }
  kit.as = (made, build) => {
    if (made !== 'hand') return as.call(kit, made, build);
    if (!lies) as.call(kit, bare ? 'hide' : 'cloth', () => kit.recolored(() => (bare ? BURNT : GLOVE), build));
  };
  try {
    buildPerson(kit, who, stance, {
      ...(lies && FLAT),
      carry(k, { right, left }) {
        [kit.bone, kit.limb, kit.as] = [bone, limb, as];
        if (!bare) return;
        const seed = STANCES.indexOf(stance) * 17;
        for (const [i, hand] of [right, left].entries()) burnt(k, arms[i]!, hand, i ? -1 : 1, seed + i * 7, stance, lies);
      },
    });
  } finally { delete (kit as Partial<Kit>).bone; delete (kit as Partial<Kit>).limb; delete (kit as Partial<Kit>).as; }
};

function burnt(kit: Kit, { elbow, end }: { elbow: V; end: V }, hand: V, side: 1 | -1, seed: number, stance: Stance, lies: boolean) {
  const any = (n: number) => chance(n, 70 + seed);
  const way = unit(add(end, elbow, -1));
  const across = cross(way, Math.abs(way[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
  const other = cross(way, across);
  const on = (q: number, turn: number, r: number): V => add(add(between(elbow, end, q), across, Math.cos(turn) * r), other, Math.sin(turn) * r);
  const wide = (q: number) => 3.9 - q * 1.1;
  // Under the elbow the black goes up over the skin in tongues, as a fire does over paper.
  kit.next().bone(SKIN, elbow, between(elbow, end, 0.34), 3.8, 3.5);
  kit.as('hide', () => { kit.next().bone(BURNT, between(elbow, end, 0.26), end, 3.75, 3); });
  kit.as('hide', () => { for (let n = 0; n < 9; n++) { const turn = (n / 9) * Math.PI * 2; kit.spike(BURNT, on(0.4, turn, 2.7), on(0.12 - any(n + 40) * 0.22, turn + (any(n + 50) - 0.5) * 0.5, 3.5), 1.7); } });
  if (lies) kit.as('hide', () => flatHand(kit, BURNT, hand, side));
  kit.small(() => {
    for (let n = 0; n < 9; n++) {
      let turn = any(n) * Math.PI * 2;
      const from = 0.28 + any(n + 10) * 0.4;
      const points = Array.from({ length: 5 }, (_, i): V => { const q = Math.min(1, from + i * 0.1); turn += (any(n * 5 + i + 20) - 0.5) * 1.5; return on(q, turn, wide(q) + 0.15); });
      kit.next().rod(n % 2 ? DEEP : CRACK, points, n % 2 ? 0.55 : 0.36);
    }
    // It moves: small flames of black stand off from the arm, each time others.
    for (let n = 0; n < 7; n++) { const [q, turn] = [0.4 + any(n + 80) * 0.6, any(n + 90) * Math.PI * 2]; const from = on(q, turn, wide(q) * 0.8); kit.next().pipe(DEEP, bend(4, from, on(q, turn, 4.8), on(q - 0.1, turn + 0.4, 5.4), on(q - 0.24, turn + 0.2, 5 + any(n + 85) * 1.6)), 0.95, 0.1); }
    if (stance === 'down') return;
    // Smoke that does not rise: it hangs from the fingers.
    const tips = lies ? [4, -4].map((z) => add(hand, [10, 0, z])) : [0, 1].map((n) => add(add(hand, way, 6 - n), across, n * 3 - 1));
    for (const [n, tip] of tips.entries()) {
      const deep = Math.min(tip[1] - 2, 15 + any(n + 60) * 12);
      const phase = any(n + 64) * 6;
      const thread = Array.from({ length: 15 }, (_, i): V => { const q = i / 14; return add(tip, [Math.sin(phase + q * 8) * 1.7 * q + (any(n + 66) - 0.5) * 5 * q, -deep * q, Math.cos(phase * 1.7 + q * 7) * 1.7 * q]); });
      kit.next().pipe(SMOKE, thread, 0.42, 0.1);
    }
  });
}
export const gloved = (accent: Rgb): Built => robed(accent, false);
export const bareHands = (accent: Rgb): Built => robed(accent, true);

/** A book that flies with its covers and guards a shelf: its leaves stand up between them, a ribbon is its tail, and a piece of the chain that held it hangs down. */
import * as THREE from 'three';
import { add, between, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const [PAPER, SHADE, INK, BRASS, RIBBON, IRON]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[240, 232, 208], [206, 194, 164], [70, 60, 66], [212, 166, 74], [186, 48, 44], [120, 124, 134]];
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;
/** How far each cover is up from flat, and how the book leans: who stands before it looks into it. */
const OPEN: Partial<Record<Stance, number>> = { idle: 0.5, step1: 0.86, step2: 0.02, windup: 1.12, strike: 1.36, cast: 0.3, hurt: -0.3, down: 0.03 };
const LEAN: Partial<Record<Stance, number>> = { idle: -0.42, step1: -0.5, step2: -0.34, windup: 0.3, strike: -1, cast: -0.85, hurt: 0.4, down: 0 };
const [LONG, WIDE] = [46, 50];

const LEATHER: Rgb = [122, 58, 52];
export const flyingBook = (leather = LEATHER): Built => (kit, stance) => {
  const down = stance === 'down';
  const open = at(OPEN, stance);
  const whole = new THREE.Matrix4().makeTranslation(at({ strike: 14, windup: -8, hurt: -7 }, stance), down ? 5 : 46 + at({ step1: -3, step2: 7, strike: -4 }, stance), 0).multiply(new THREE.Matrix4().makeRotationZ(at(LEAN, stance)));
  /** A leaf or a cover, up by `turn` from flat: `q` along the back of the book, `far` out from it, bent by `curl`. */
  const on = (s: number, turn: number, curl: number) => (q: number, far: number): V => { const t = turn + curl * (far / WIDE); return [q * LONG, Math.sin(t) * far + 2, s * (Math.cos(t) * far + 2)]; };
  const leaf = (c: Rgb, s: number, turn: number, curl: number, size: number, deep: number) => {
    const p = on(s, turn, curl);
    for (const off of [0, deep]) kit.next().sheet(c, [-0.5, 0, 0.5].map((q) => [0, 0.33, 0.66, 1].map((far) => add(p(q * size, far * WIDE * size), [0, off, 0]))));
  };
  kit.within(whole, () => {
    // The back of the book, with its ribs.
    kit.as('leather', () => { kit.next().limb(dark(leather, 0.8), [-LONG / 2, 0.6, 0], [LONG / 2, 0.6, 0], 4.4, 4.4); for (const x of [-15, -5, 5, 15]) kit.next().limb(leather, [x - 1.6, 0.6, 0], [x + 1.6, 0.6, 0], 5.4, 5.4); });
    for (const s of BOTH) {
      // The cover: a board, with corners of brass.
      const p = on(s, open, 0);
      const middle = p(0, WIDE / 2 + 1);
      const turn: V = [-s * open, 0, 0];
      kit.as('leather', () => kit.next().box(leather, middle, [LONG + 4, 3, WIDE + 2], turn));
      kit.as('leather', () => kit.next().box(dark(leather, 1.3), add(middle, [0, -Math.cos(open) * 1.8, s * Math.sin(open) * 1.8]), [LONG - 10, 1, WIDE - 12], turn));
      kit.as('metal', () => { for (const q of [-0.5, 0.5]) kit.next().box(BRASS, p(q * 0.94, WIDE - 1), [8, 4.6, 8], turn); });
      // Its leaves lie on it in a block, and the last ones stand up.
      for (const [n, more] of [0.09, 0.17].entries()) leaf(n ? PAPER : SHADE, s, open + more, 0.05, 0.92, 1.2);
      const loose = down ? [0.35, 0.6] : [0.34, 0.6, 0.9];
      loose.forEach((more, n) => leaf(n % 2 ? SHADE : PAPER, s, Math.min(1.5, open + more), (n % 2 ? 0.3 : -0.36), 0.88 - n * 0.05, 0.5));
      // What is written on the uppermost one that one sees.
      if (!kit.coarse) kit.small(() => {
        const t = on(s, open + 0.21, 0.05);
        for (let n = 0; n < 7; n++) { const far = 9 + n * 5.4; kit.next().rod(INK, [-0.36, -0.1, n % 3 === 2 ? 0.05 : 0.36].map((q) => add(t(q, far), [0, 1.4, 0])), 0.7); }
      });
    }
    // The ribbon is its tail.
    const wave = at({ step1: 6, step2: -6 }, stance, 2);
    const tail: V[] = [[-LONG / 2, 3, 0], [-LONG / 2 - 11, down ? 1 : 4, wave], [-LONG / 2 - 21, down ? 0 : -3, -wave], [-LONG / 2 - 30, down ? 0 : -1, wave * 0.6]];
    kit.next().sheet(RIBBON, tail.map((q) => [add(q, [0, 0, -2.4]), add(q, [0, 1, 2.4])]));
    chainOf(kit, down);
  });
};
/** Four links, and the last is bent open. */
function chainOf(kit: Kit, down: boolean) {
  const [a, b]: [V, V] = down ? [[LONG / 2, 0, 0], [LONG / 2 + 20, -2, 9]] : [[-LONG / 2 + 3, -3, 0], [-LONG / 2 - 7, -26, 2]];
  kit.small(() => kit.as('metal', () => { for (let n = 0; n < 4; n++) { const p = between(a, b, (n + 0.5) / 4); const turn = n * 1.5; kit.next().rod(IRON, Array.from({ length: n === 3 ? 7 : 9 }, (_, i): V => { const t = (i / 8) * Math.PI * 2; const [u, v] = [Math.cos(t) * 3.4, Math.sin(t) * 2.4]; return add(p, down ? [u, Math.sin(turn) * v, Math.cos(turn) * v] : [Math.sin(turn) * v, u, Math.cos(turn) * v]); }), 1); } }));
}

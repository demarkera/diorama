/** What things.ts, moreThings.ts and cityThings.ts put their things together with; without the 3D library, as solid.ts is. */
import type { Rgb } from '../looks.js';
import type { Shaper, V } from '../solid.js';

export const up = (kit: Shaper, c: Rgb, x: number, z: number, y0: number, y1: number, r1: number, r2 = r1) => kit.next().limb(c, [x, y0, z], [x, y1, z], r1, r2);
export const slab = (kit: Shaper, c: Rgb, at: V, size: V, turn?: V) => kit.next().box(c, at, size, turn);
/** Round `at`, flat across that axis. */
export const ring = (kit: Shaper, c: Rgb, at: V, r: number, axis: 'x' | 'y' | 'z', thick: number, n = 12) =>
  kit.rod(c, Array.from({ length: n + 1 }, (_, i): V => {
    const [a, b] = [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r];
    return axis === 'x' ? [at[0], at[1] + a, at[2] + b] : axis === 'y' ? [at[0] + a, at[1], at[2] + b] : [at[0] + a, at[1] + b, at[2]];
  }), thick);
/** From the floor up, in slices of [height, how thick]: what a potter or a cooper makes. */
export const lathe = (kit: Shaper, c: Rgb, slices: [number, number][], x = 0, z = 0) => {
  for (let i = 1; i < slices.length; i++) kit.limb(c, [x, slices[i - 1]![0], z], [x, slices[i]![0], z], slices[i - 1]![1], slices[i]![1]);
};
export const around = (n: number, each: (cos: number, sin: number, k: number) => void, from = 0) => { for (let k = 0; k < n; k++) { const t = from + (k / n) * Math.PI * 2; each(Math.cos(t), Math.sin(t), k); } };

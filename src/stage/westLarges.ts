/** The larger pieces of the Wild West, as cityLarges.ts has those of a city. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, oval, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';

type Tones = readonly [string, string, string];
const BLACK: Tones = [IRON[0]!, IRON[1]!, IRON[3]!];
const STEEL: Tones = [IRON[1]!, IRON[3]!, IRON[5]!];
const BRASS: Tones = ['#8c6a20', '#c9a13b', '#ecd07a'];
const PAINT: Tones = ['#5a1a1a', '#8f2b27', '#bb4c40'];
const CLOTH: Tones = ['#b9ad95', '#e6dcc2', '#f7f1e2'];
const OAK: Tones = [WOOD[0]!, WOOD[2]!, WOOD[4]!];
const DARK: Tones = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const LAMP = '#f6e2a0';

/** The rails and sleepers under a train and beside it, for `h` squares from the top. */
const track = ({ slab, fill }: Pen, h: number) => {
  for (let y = 0.1; y < h; y += 0.4) { slab(DARK, 0.1, y, 1.8, 0.18); for (const x of [0.28, 1.62]) fill(IRON[1]!, x, y + 0.04, 0.1, 0.1); }
  for (const x of [0.36, 1.54]) { fill(IRON[1]!, x, 0, 0.1, h); fill(IRON[5]!, x, 0, 0.05, h); }
};

type WestLarge = 'locomotive' | 'railCar' | 'waterTower' | 'coveredWagon' | 'windPump' | 'trainTrack';
export const WEST_DRAW: Record<WestLarge, (pen: Pen, raised: boolean) => void> = {
  locomotive(pen, raised) {
    const { fill, shade, slab, round } = pen;
    track(pen, 4);
    shade(0.3, 0.3, 1.4, 3.6);
    slab(BLACK, 0.3, 0.5, 1.4, 3.4);
    for (const y of [0.85, 1.35, 2.1, 2.75]) for (const x of [0.22, 1.66]) slab(BLACK, x, y - 0.24, 0.12, 0.48);
    if (raised) return;
    // The cowcatcher, the boiler with its bands, and what stands on it.
    for (let k = 0; k < 6; k++) { fill(PAINT[k % 2 ? 0 : 1], 0.4 + k * 0.2, 0.1 + Math.abs(k - 2.5) * 0.09, 0.14, 0.5 - Math.abs(k - 2.5) * 0.09); }
    slab(PAINT, 0.3, 0.55, 1.4, 0.12);
    slab(BLACK, 0.55, 0.62, 0.9, 2.05); fill(IRON[2]!, 0.68, 0.64, 0.24, 2); fill(IRON[3]!, 0.74, 0.64, 0.08, 2);
    for (const y of [0.7, 1.45, 2.1]) slab(BRASS, 0.53, y, 0.94, 0.07);
    round(IRON[0]!, 1, 1.02, 0.27); round(IRON[3]!, 1, 1.02, 0.24); round('#0d0e10', 1, 1.02, 0.17);
    round(BRASS[0], 1, 1.75, 0.18); round(BRASS[1], 1, 1.75, 0.15); round(BRASS[2], 0.96, 1.71, 0.06);
    round(BRASS[0], 1, 0.6, 0.12); round(LAMP, 1, 0.58, 0.09);
    slab(PAINT, 0.24, 2.6, 1.52, 1.34); fill(PAINT[2], 0.24, 3.24, 1.52, 0.04); for (const y of [2.68, 3.8]) fill(BRASS[1], 0.3, y, 1.4, 0.04);
  },
  railCar(pen, raised) {
    const { fill, shade, slab } = pen;
    track(pen, 4);
    shade(0.24, 0.1, 1.52, 3.8);
    slab(BLACK, 0.3, 0.1, 1.4, 3.8);
    for (const y of [0.6, 1.1, 2.9, 3.4]) for (const x of [0.22, 1.66]) slab(BLACK, x, y - 0.2, 0.12, 0.4);
    if (raised) return;
    slab(PAINT, 0.24, 0.1, 1.52, 3.8);
    slab(['#3c4147', '#565e68', '#7d8791'], 0.3, 0.16, 1.4, 3.68); fill('#6b747e', 0.92, 0.16, 0.16, 3.68);
    for (let y = 0.62; y < 3.7; y += 0.48) fill('#454c54', 0.3, y, 1.4, 0.03);
    for (const y of [0.9, 1.95, 3]) slab(BLACK, 0.88, y, 0.24, 0.24);
  },
  waterTower({ fill, shade, planks, slab }, raised) {
    shade(0.2, 0.2, 1.6, 1.6);
    if (raised) { slab(['#4a3826', '#6f5740', '#8d744c'], 0.3, 0.3, 1.4, 1.4); return; }
    // Its lid of boards, to both sides of a ridge.
    planks(0.15, 0.15, 1.7, 0.85, 'y', 0.2); planks(0.15, 1, 1.7, 0.85, 'y', 0.2);
    fill('rgba(0,0,0,.22)', 0.15, 1, 1.7, 0.85); slab(OAK, 0.12, 0.95, 1.76, 0.1);
    slab(BLACK, 0.8, 1.85, 0.12, 0.14);
  },
  coveredWagon({ fill, shade, planks, slab }, raised) {
    shade(0.2, 0.4, 2.3, 1.2);
    slab(OAK, 2.2, 0.92, 0.75, 0.16); slab(DARK, 2.84, 0.7, 0.09, 0.6);
    planks(0.3, 0.45, 1.9, 1.1, 'x', 0.22);
    for (const x of [0.65, 1.9]) for (const y of [0.28, 1.6]) if (!raised) slab(['#17110b', '#33241a', '#6b4a2c'], x - 0.35, y, 0.7, 0.12);
    if (raised) return;
    slab(CLOTH, 0.22, 0.38, 2.06, 1.24);
    fill('#cfc3a6', 0.22, 1.2, 2.06, 0.4); fill('#fffaf0', 0.22, 0.78, 2.06, 0.22);
    for (const x of [0.7, 1.24, 1.78]) { fill('#c9bb97', x, 0.4, 0.04, 1.2); fill('#fffaf0', x + 0.04, 0.4, 0.03, 1.2); }
  },
  windPump({ fill, shade, slab, round }, raised) {
    for (const [x, y] of [[0.3, 0.3], [1.58, 0.3], [0.3, 1.58], [1.58, 1.58]] as const) { shade(x, y, 0.12, 0.12); slab(DARK, x, y, 0.12, 0.12); }
    slab(STEEL, 0.85, 0.85, 0.3, 0.3); round('#5f9cc0', 1, 1, 0.1);
    if (raised) return;
    for (const [x, y, w, h] of [[0.36, 0.32, 1.28, 0.06], [0.36, 1.6, 1.28, 0.06], [0.32, 0.36, 0.06, 1.28], [1.6, 0.36, 0.06, 1.28]] as const) fill(WOOD[2]!, x, y, w, h);
    slab(OAK, 0.6, 0.6, 0.8, 0.8);
    // The wheel from its edge, before the tower, and the vane behind.
    fill('rgba(0,0,0,.3)', 0.16, 0.36, 1.74, 0.1); slab(STEEL, 0.1, 0.24, 1.8, 0.12);
    slab(BLACK, 0.95, 0.3, 0.1, 1.2); slab(PAINT, 0.93, 1.45, 0.14, 0.5);
  },
  trainTrack: (pen) => track(pen, 2),
};

type WestBoard = Extract<Board['picture'], 'vanes' | 'vane' | 'hoopEnd'>;
/** Drawn 36 to 40 dots a square; what is left out is seen through. The side of the engine goes from its front to its back. */
export const WEST_BOARDS: Record<WestBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  vanes: { w: 60, h: 60, draw(ctx) {
    for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; for (let r = 9; r < 28; r++) { const half = 1 + (r - 9) * 0.17; for (let j = -half; j <= half; j++) dot(ctx, j < 0 ? IRON[5]! : IRON[4]!, 30 + Math.cos(t) * r - Math.sin(t) * j, 30 + Math.sin(t) * r + Math.cos(t) * j); } }
    for (let k = 0; k < 90; k++) { const t = (k / 90) * Math.PI * 2; for (const r of [28, 15]) dot(ctx, IRON[2]!, 30 + Math.cos(t) * r, 30 + Math.sin(t) * r); }
    oval(ctx, IRON[1]!, 30, 30, 5); oval(ctx, PAINT[2], 30, 30, 3);
  } },
  vane: { w: 60, h: 26, draw(ctx) { dot(ctx, IRON[2]!, 0, 12, 40, 2); for (let x = 34; x < 60; x++) { const half = 5 + (x - 34) * 0.26; dot(ctx, PAINT[1], x, 13 - half, 1, half * 2); dot(ctx, PAINT[2], x, 13 - half, 1, 1); } dot(ctx, CLOTH[1], 42, 12, 14, 2); } },
  // What is open under the cloth of a wagon.
  hoopEnd: { w: 44, h: 38, draw(ctx) { for (let x = 0; x < 44; x++) { const top = 37 - Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 22) ** 2)) * 36; dot(ctx, CLOTH[1], x, top, 1, 38 - top); if (x > 5 && x < 38) dot(ctx, '#2b2118', x, top + 5, 1, 33 - top); } dot(ctx, WOOD[2]!, 0, 34, 44, 4); dot(ctx, WOOD[4]!, 0, 34, 44, 1); } },
};

type WestRoof = Extract<Roof['picture'], 'whiteCanvas'>;
export const WEST_ROOFS: Record<WestRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  whiteCanvas: { w: 82, h: 20, draw(ctx) { dot(ctx, CLOTH[1], 0, 0, 82, 20); for (let i = 0; i < 20; i++) dot(ctx, i % 2 ? '#f0e8d3' : '#d8cdb0', chance(i, 1) * 78, chance(i, 2) * 20, 5, 1); for (const x of [0, 20, 40, 60, 80]) { dot(ctx, '#c9bb97', x, 0, 1, 20); dot(ctx, '#fffaf0', x + 1, 0, 1, 20); } } },
};

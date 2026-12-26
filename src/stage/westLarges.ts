/** The larger pieces of the Wild West, as cityLarges.ts has those of a city. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, line, oval, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';

type Tones = readonly [string, string, string];
const BLACK: Tones = [IRON[0]!, IRON[1]!, IRON[3]!];
const STEEL: Tones = [IRON[1]!, IRON[3]!, IRON[5]!];
const BRASS: Tones = ['#8c6a20', '#c9a13b', '#ecd07a'];
const PAINT: Tones = ['#5a1a1a', '#8f2b27', '#bb4c40'];
const CLOTH: Tones = ['#b9ad95', '#e6dcc2', '#f7f1e2'];
const OAK: Tones = [WOOD[0]!, WOOD[2]!, WOOD[4]!];
const DARK: Tones = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const GLASS = '#1a2026';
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

type WestBoard = Extract<Board['picture'], 'engineSide' | 'boiler' | 'engineNose' | 'cabFront' | 'chimney' | 'dome' | 'railCarSide' | 'railCarEnd' | 'tank' | 'lattice' | 'vanes' | 'vane' | 'hoopEnd'>;
const wheelAt = (ctx: Ctx, x: number, y: number, r: number) => {
  oval(ctx, IRON[0]!, x, y, r); oval(ctx, IRON[3]!, x, y, r - 1.4); oval(ctx, IRON[1]!, x, y, r - 3);
  for (let k = 0; k < 4; k++) { const t = (k * Math.PI) / 4 + 0.2; line(ctx, PAINT[1], x - Math.cos(t) * (r - 3), y - Math.sin(t) * (r - 3), x + Math.cos(t) * (r - 3), y + Math.sin(t) * (r - 3), 1.6); }
  oval(ctx, BRASS[1], x, y, 2.2);
};
const paintedBoards = (ctx: Ctx, x: number, y: number, w: number, h: number) => { dot(ctx, PAINT[1], x, y, w, h); for (let k = 0; k < w; k += 6) dot(ctx, PAINT[0], x + k, y, 1, h); dot(ctx, PAINT[2], x, y, w, 1); };
const pane = (ctx: Ctx, x: number, y: number, w: number, h: number) => { dot(ctx, BRASS[1], x - 1, y - 1, w + 2, h + 2); dot(ctx, GLASS, x, y, w, h); line(ctx, '#7f98a5', x + 1, y + h - 3, x + w * 0.45, y + 1, 1); };
/** Drawn 36 to 40 dots a square; what is left out is seen through. The side of the engine goes from its front to its back. */
export const WEST_BOARDS: Record<WestBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  // The frame, its wheels and rods, and the side of the cab.
  engineSide: { w: 136, h: 72, draw(ctx) {
    dot(ctx, IRON[1]!, 0, 46, 136, 7); dot(ctx, BRASS[1], 0, 46, 136, 1);
    paintedBoards(ctx, 82, 4, 52, 43); dot(ctx, BRASS[1], 82, 30, 52, 1); pane(ctx, 88, 10, 16, 16); pane(ctx, 111, 10, 16, 16);
    for (const [x, r] of [[13, 8], [33, 8], [62, 12], [91, 12]] as const) wheelAt(ctx, x, 71 - r, r);
    wheelAt(ctx, 118, 62, 9);
    dot(ctx, IRON[4]!, 28, 58, 64, 3); dot(ctx, IRON[5]!, 28, 58, 64, 1); dot(ctx, IRON[2]!, 6, 52, 22, 9); dot(ctx, BRASS[1], 6, 52, 22, 1);
  } },
  boiler: { w: 80, h: 30, draw(ctx) { dot(ctx, IRON[1]!, 0, 0, 80, 30); dot(ctx, IRON[3]!, 0, 3, 80, 3); dot(ctx, IRON[0]!, 0, 24, 80, 6); for (const x of [2, 30, 58]) { dot(ctx, BRASS[1], x, 0, 3, 30); dot(ctx, BRASS[2], x, 0, 1, 30); } for (let x = 8; x < 78; x += 6) dot(ctx, IRON[4]!, x, 14, 1, 1); dot(ctx, IRON[4]!, 0, 10, 80, 1); } },
  engineNose: { w: 40, h: 44, draw(ctx) {
    dot(ctx, PAINT[1], 0, 34, 40, 10); dot(ctx, PAINT[2], 0, 34, 40, 1);
    oval(ctx, IRON[0]!, 20, 18, 18); oval(ctx, IRON[2]!, 20, 18, 16.4); oval(ctx, IRON[1]!, 20, 18, 12); for (let k = 0; k < 10; k++) dot(ctx, BRASS[1], 19 + Math.cos(k * 0.628) * 14, 17 + Math.sin(k * 0.628) * 14, 2, 2);
    dot(ctx, BRASS[0], 13, 0, 14, 12); dot(ctx, BRASS[1], 13, 0, 14, 2); oval(ctx, LAMP, 20, 7, 4.4); oval(ctx, '#fffbe6', 20, 7, 2.4); oval(ctx, BRASS[1], 20, 24, 2);
  } },
  cabFront: { w: 56, h: 46, draw(ctx) { paintedBoards(ctx, 0, 0, 56, 46); for (const x of [4, 41]) pane(ctx, x, 7, 11, 16); dot(ctx, BRASS[1], 0, 28, 56, 1); } },
  // Narrow at its foot, wide where the sparks are caught.
  chimney: { w: 24, h: 36, draw(ctx) { for (let y = 0; y < 36; y++) { const r = y < 4 ? 10 : y < 16 ? 11.5 - (y - 4) * 0.45 : y > 32 ? 7.5 : 5.6; dot(ctx, IRON[1]!, 12 - r, y, r * 2, 1); dot(ctx, IRON[3]!, 12 - r * 0.6, y, r * 0.5, 1); } dot(ctx, BRASS[1], 1, 4, 22, 1); dot(ctx, BRASS[1], 5, 33, 14, 1); } },
  dome: { w: 20, h: 18, draw(ctx) { oval(ctx, BRASS[0], 10, 9, 8, 8); dot(ctx, BRASS[0], 2, 9, 16, 9); oval(ctx, BRASS[1], 9, 9, 6.4, 6.4); dot(ctx, BRASS[1], 3, 9, 12, 7); dot(ctx, BRASS[2], 5, 6, 2, 9); } },
  railCarSide: { w: 148, h: 64, draw(ctx) {
    dot(ctx, IRON[1]!, 2, 46, 144, 6);
    paintedBoards(ctx, 0, 0, 148, 46); dot(ctx, BRASS[1], 0, 30, 148, 1); dot(ctx, BRASS[1], 0, 43, 148, 1);
    for (let k = 0; k < 7; k++) { pane(ctx, 8 + k * 20, 8, 12, 17); dot(ctx, '#d8c58c', 8 + k * 20, 8, 12, 4); }
    for (const x of [18, 36, 112, 130]) wheelAt(ctx, x, 55, 8);
    for (const x of [27, 121]) { dot(ctx, IRON[3]!, x - 10, 52, 20, 4); dot(ctx, IRON[4]!, x - 10, 52, 20, 1); }
  } },
  railCarEnd: { w: 56, h: 64, draw(ctx) { paintedBoards(ctx, 0, 0, 56, 50); dot(ctx, PAINT[0], 18, 6, 20, 44); dot(ctx, WOOD[2]!, 19, 7, 18, 43); pane(ctx, 23, 11, 10, 13); oval(ctx, BRASS[2], 34, 32, 1.4); for (const x of [2, 42]) pane(ctx, x + 2, 10, 8, 14); dot(ctx, IRON[1]!, 0, 50, 56, 5); dot(ctx, IRON[3]!, 24, 50, 8, 8); for (const x of [6, 44]) dot(ctx, IRON[0]!, x, 55, 6, 9); } },
  tank: { w: 52, h: 40, draw(ctx) { for (let k = 0; k < 9; k++) { const c = WOOD[2 + Math.round(chance(k, 91) * 1.4)]!; dot(ctx, c, k * 6, 0, 6, 40); dot(ctx, WOOD[4]!, k * 6, 0, 1, 40); dot(ctx, WOOD[0]!, k * 6 + 5, 0, 1, 40); } for (const y of [4, 18, 33]) { dot(ctx, IRON[2]!, 0, y, 52, 3); dot(ctx, IRON[4]!, 0, y, 52, 1); } for (const [x, h] of [[21, 9], [24, 5]] as const) dot(ctx, '#4c6470', x, 36 - h, 2, h); } },
  // One side of a tower of beams: narrower at its top.
  lattice: { w: 56, h: 96, draw(ctx) {
    const at = (y: number) => 2 + (95 - y) * 0.17;
    for (const [y0, y1] of [[95, 66], [66, 38], [38, 12]] as const) { line(ctx, WOOD[1]!, at(y0), y0, 56 - at(y1), y1, 1.6); line(ctx, WOOD[1]!, 56 - at(y0), y0, at(y1), y1, 1.6); dot(ctx, WOOD[3]!, at(y1), y1, 56 - at(y1) * 2, 2); }
    for (const s of [0, 1]) for (let y = 0; y < 96; y++) { const x = s ? 53 - at(y) : at(y); dot(ctx, WOOD[2]!, x, y, 3, 1); dot(ctx, WOOD[4]!, x, y, 1, 1); }
    dot(ctx, WOOD[3]!, 10, 8, 36, 4); dot(ctx, WOOD[4]!, 10, 8, 36, 1);
  } },
  vanes: { w: 60, h: 60, draw(ctx) {
    for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; for (let r = 9; r < 28; r++) { const half = 1 + (r - 9) * 0.17; for (let j = -half; j <= half; j++) dot(ctx, j < 0 ? IRON[5]! : IRON[4]!, 30 + Math.cos(t) * r - Math.sin(t) * j, 30 + Math.sin(t) * r + Math.cos(t) * j); } }
    for (let k = 0; k < 90; k++) { const t = (k / 90) * Math.PI * 2; for (const r of [28, 15]) dot(ctx, IRON[2]!, 30 + Math.cos(t) * r, 30 + Math.sin(t) * r); }
    oval(ctx, IRON[1]!, 30, 30, 5); oval(ctx, PAINT[2], 30, 30, 3);
  } },
  vane: { w: 60, h: 26, draw(ctx) { dot(ctx, IRON[2]!, 0, 12, 40, 2); for (let x = 34; x < 60; x++) { const half = 5 + (x - 34) * 0.26; dot(ctx, PAINT[1], x, 13 - half, 1, half * 2); dot(ctx, PAINT[2], x, 13 - half, 1, 1); } dot(ctx, CLOTH[1], 42, 12, 14, 2); } },
  // What is open under the cloth of a wagon.
  hoopEnd: { w: 44, h: 38, draw(ctx) { for (let x = 0; x < 44; x++) { const top = 37 - Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 22) ** 2)) * 36; dot(ctx, CLOTH[1], x, top, 1, 38 - top); if (x > 5 && x < 38) dot(ctx, '#2b2118', x, top + 5, 1, 33 - top); } dot(ctx, WOOD[2]!, 0, 34, 44, 4); dot(ctx, WOOD[4]!, 0, 34, 44, 1); } },
};

type WestRoof = Extract<Roof['picture'], 'boilerTop' | 'engineRoof' | 'carRoof' | 'cowcatcher' | 'whiteCanvas' | 'boardRoof'>;
export const WEST_ROOFS: Record<WestRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  boilerTop: { w: 36, h: 80, draw(ctx) { dot(ctx, IRON[2]!, 0, 0, 36, 80); dot(ctx, IRON[3]!, 8, 0, 10, 80); dot(ctx, IRON[4]!, 11, 0, 3, 80); for (const y of [2, 30, 58]) { dot(ctx, BRASS[1], 0, y, 36, 3); dot(ctx, BRASS[2], 0, y, 36, 1); } } },
  engineRoof: { w: 60, h: 52, draw(ctx) { dot(ctx, PAINT[1], 0, 0, 60, 52); dot(ctx, PAINT[2], 0, 0, 60, 1); for (const y of [3, 47]) dot(ctx, BRASS[1], 0, y, 60, 1); for (let y = 12; y < 46; y += 11) dot(ctx, PAINT[0], 0, y, 60, 1); } },
  carRoof: { w: 60, h: 148, draw(ctx) { dot(ctx, '#565e68', 0, 0, 60, 148); dot(ctx, '#6b747e', 26, 0, 8, 148); for (let y = 10; y < 148; y += 18) dot(ctx, '#454c54', 0, y, 60, 1); for (const y of [28, 70, 112]) { dot(ctx, IRON[1]!, 25, y, 10, 10); dot(ctx, IRON[4]!, 25, y, 10, 1); } dot(ctx, PAINT[1], 0, 0, 2, 148); dot(ctx, PAINT[1], 58, 0, 2, 148); } },
  cowcatcher: { w: 56, h: 20, draw(ctx) { for (let k = 0; k < 8; k++) { const foot = 28 + (k - 3.5) * 3.4; line(ctx, k % 2 ? PAINT[2] : PAINT[1], 4 + k * 6.8, 19, foot + (k - 3.5) * 2.6, 1 + Math.abs(k - 3.5) * 1.6, 3); } dot(ctx, PAINT[1], 0, 17, 56, 3); } },
  whiteCanvas: { w: 82, h: 20, draw(ctx) { dot(ctx, CLOTH[1], 0, 0, 82, 20); for (let i = 0; i < 20; i++) dot(ctx, i % 2 ? '#f0e8d3' : '#d8cdb0', chance(i, 1) * 78, chance(i, 2) * 20, 5, 1); for (const x of [0, 20, 40, 60, 80]) { dot(ctx, '#c9bb97', x, 0, 1, 20); dot(ctx, '#fffaf0', x + 1, 0, 1, 20); } } },
  boardRoof: { w: 68, h: 36, draw(ctx) { for (let k = 0; k < 9; k++) { const c = WOOD[2 + Math.round(chance(k, 92) * 1.4)]!; dot(ctx, c, k * 8, 0, 8, 36); dot(ctx, WOOD[4]!, k * 8, 0, 1, 36); dot(ctx, WOOD[0]!, k * 8 + 7, 0, 1, 36); } for (const y of [5, 29]) dot(ctx, WOOD[1]!, 0, y, 68, 3); } },
};

/** The larger pieces of the sea, as westLarges.ts has those of the Wild West. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';

type Tones = readonly [string, string, string];
const CLOTH: Tones = ['#b9ad95', '#e6dcc2', '#f7f1e2'];
const STRIPE: Tones = ['#5a1a1a', '#8f2b27', '#bb4c40'];
const OAK: Tones = [WOOD[0]!, WOOD[2]!, WOOD[4]!];
const DARK: Tones = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const GREY: Tones = ['#5a5046', '#8a7c6c', '#ab9c88'];
const BRASS: Tones = ['#8c6a20', '#c9a13b', '#ecd07a'];
const WALL: Tones = ['#b9b2a2', '#e4ded0', '#f8f4ea'];
const ROPE = '#c9b083';
const PALM = ['#7a6a34', '#a08a44', '#c0a95a', '#d8c47a'] as const;
const LAMP = '#f8dc8c';

type SeaLarge = 'sailMast' | 'lighthouse' | 'wreck' | 'ropeBridge' | 'raft' | 'palmHut';
export const SEA_DRAW: Record<SeaLarge, (pen: Pen, raised: boolean) => void> = {
  sailMast({ fill, shade, slab, round }, raised) {
    shade(1.3, 0.3, 0.44, 0.44);
    round(DARK[0], 1.5, 0.5, 0.2); round(DARK[1], 1.5, 0.5, 0.16);
    if (raised) return;
    // The yard, and the sail that hangs from it.
    fill('rgba(0,0,0,.28)', 0.1, 0.62, 2.8, 0.2);
    slab(CLOTH, 0.12, 0.4, 2.76, 0.26); for (const x of [0.7, 1.3, 1.9, 2.5]) fill(CLOTH[0], x, 0.42, 0.03, 0.22);
    slab(OAK, 0.04, 0.36, 2.92, 0.1); for (const x of [0.4, 1, 2, 2.6]) fill(ROPE, x, 0.34, 0.05, 0.14);
    round(OAK[0], 1.5, 0.42, 0.13); round(OAK[2], 1.5, 0.42, 0.09);
  },
  lighthouse({ shade, slab, round }, raised) {
    shade(0.12, 0.12, 1.8, 1.8);
    round('#5d5a54', 1, 1, 0.94); round('#8b877e', 1, 1, 0.88);
    if (raised) return;
    round(STRIPE[0], 1, 1, 0.74); round(WALL[1], 1, 1, 0.7);
    round(IRON[1]!, 1, 1, 0.56); round(IRON[3]!, 1, 1, 0.52); round(LAMP, 1, 1, 0.4);
    round(STRIPE[0], 1, 1, 0.38); round(STRIPE[1], 1, 1, 0.35); round(STRIPE[2], 0.94, 0.94, 0.2); slab(BRASS, 0.95, 0.95, 0.1, 0.1);
  },
  wreck({ fill, shade, slab }) {
    shade(0.3, 0.2, 2.4, 3.6);
    for (let k = 0; k < 9; k++) if (k !== 3) slab(GREY, 0.5 + chance(k, 1) * 0.3, 0.5 + k * 0.33, 1.9 - chance(k, 2) * 0.5, 0.22);
    slab(DARK, 1.4, 0.05, 0.2, 3.85);
    for (const [y, a, b] of [[0.5, 0.45, 2.5], [1.15, 0.2, 2.8], [1.8, 0.14, 2.3], [2.5, 0.18, 2.82], [3.2, 0.4, 2.6]] as const) { slab(GREY, a, y, b - a, 0.12); fill(GREY[2], a, y, 0.12, 0.12); }
    for (const [x, y] of [[0.7, 2.1], [2.1, 1.4], [1.9, 3.1]] as const) fill('#5d7a3c', x, y, 0.22, 0.1);
  },
  ropeBridge({ fill, slab }) {
    for (let y = 0.02; y < 3; y += 0.25) { const tone = chance(Math.round(y * 4), 7); slab(tone > 0.5 ? OAK : DARK, 0.16 + tone * 0.04, y, 0.66, 0.18); }
    for (const x of [0.08, 0.86]) { fill('#7d6540', x, 0, 0.06, 3); fill(ROPE, x, 0, 0.03, 3); for (let y = 0.1; y < 3; y += 0.5) fill(ROPE, x - 0.02, y, 0.1, 0.05); }
  },
  raft({ fill, shade, slab, round }, raised) {
    shade(0.1, 0.1, 1.8, 1.8);
    for (let k = 0; k < 6; k++) { slab(k % 2 ? OAK : DARK, 0.1 + k * 0.3, 0.06 + chance(k, 3) * 0.1, 0.28, 1.78); round(WOOD[4]!, 0.24 + k * 0.3, 1.86, 0.1); }
    for (const y of [0.4, 1.5]) { slab(OAK, 0.06, y, 1.88, 0.12); for (let k = 0; k < 6; k++) fill(ROPE, 0.2 + k * 0.3, y - 0.02, 0.06, 0.16); }
    if (raised) return;
    round(DARK[0], 1, 0.95, 0.1); slab(CLOTH, 0.4, 0.9, 1.2, 0.14); slab(OAK, 0.34, 0.86, 1.32, 0.06);
  },
  palmHut({ fill, shade }, raised) {
    for (const x of [0.25, 2.65]) for (const y of [0.25, 2.65]) { shade(x, y, 0.12, 0.12); fill(PALM[1], x, y, 0.12, 0.12); }
    if (raised) return;
    shade(0.1, 0.1, 2.8, 2.8);
    for (const s of [0, 1]) for (let row = 0; row < 5; row++) { const y = s ? 1.5 + row * 0.28 : 1.22 - row * 0.28; fill(PALM[s ? 1 : 2], 0.05, y, 2.9, 0.29); for (let k = 0; k < 24; k++) fill(PALM[Math.floor(chance(k, row, s + 5) * 4)]!, 0.06 + k * 0.12, y + 0.04, 0.05, 0.2); fill(PALM[0], 0.05, s ? y + 0.26 : y, 2.9, 0.03); }
    fill(PALM[0], 0.05, 1.42, 2.9, 0.16); fill(PALM[3], 0.05, 1.44, 2.9, 0.06);
  },
};

type SeaBoard = Extract<Board['picture'], 'ropeSide'>;
/** Drawn 30 to 36 dots a square; what is left out is seen through. */
export const SEA_BOARDS: Record<SeaBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  ropeSide: { w: 90, h: 24, draw(ctx) { for (let x = 0; x < 90; x++) { const y = 2 + Math.sin((x / 89) * Math.PI) * 5; dot(ctx, '#8f7448', x, y + 1, 1, 1); dot(ctx, ROPE, x, y, 1, 1); if (x % 11 === 3) for (let j = y + 2; j < 24; j++) dot(ctx, ROPE, x + ((j >> 2) % 2 ? 0 : 1), j, 1, 1); } dot(ctx, WOOD[1]!, 0, 0, 3, 24); dot(ctx, WOOD[1]!, 87, 0, 3, 24); dot(ctx, '#8f7448', 0, 21, 90, 2); } },
};

type SeaRoof = Extract<Roof['picture'], 'thatch'>;
export const SEA_ROOFS: Record<SeaRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  thatch: { w: 104, h: 52, draw(ctx) { for (let row = 0; row < 5; row++) for (let k = 0; k < 52; k++) { const tone = PALM[Math.floor(chance(k, row, 31) * 4)]!; dot(ctx, tone, k * 2, row * 11 - 3 + chance(k, row, 32) * 4, 2, 15); } for (let row = 1; row < 5; row++) dot(ctx, 'rgba(60,44,16,.45)', 0, row * 11 - 1, 104, 1); dot(ctx, '#6b4a2a', 0, 0, 104, 3); } },
};

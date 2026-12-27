/** The larger pieces of the sea, as westLarges.ts has those of the Wild West. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, line, oval, WOOD, type Ctx } from './pens.js';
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
const LAMP = '#f6e2a0';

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

type SeaBoard = Extract<Board['picture'], 'squareSail' | 'lightTower' | 'lightRoom' | 'rib' | 'brokenSide' | 'ropeSide' | 'raftSail'>;
/** Drawn 30 to 36 dots a square; what is left out is seen through. */
export const SEA_BOARDS: Record<SeaBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  // Full of wind: narrower at its top, its foot a bow.
  squareSail: { w: 96, h: 84, draw(ctx) {
    for (let x = 0; x < 96; x++) { const q = (x - 47.5) / 48; const foot = 82 - (1 - q * q) * 12; const edge = Math.abs(q) > 0.93 ? (Math.abs(q) - 0.93) * 700 : 0; for (let y = 4; y < foot; y++) if (y > edge) dot(ctx, y < 7 ? CLOTH[0] : (x % 19 === 0) ? '#cfc3a6' : CLOTH[1], x, y); }
    for (const y of [22, 40]) for (let x = 6; x < 92; x += 8) { dot(ctx, '#cfc3a6', x - 4, y, 8, 1); dot(ctx, ROPE, x, y, 1, 5); }
    for (let i = 0; i < 26; i++) dot(ctx, '#f7f1e2', 8 + chance(i, 1) * 76, 10 + chance(i, 2) * 52, 5, 1);
    // A patch.
    dot(ctx, '#c9ba97', 66, 50, 13, 11); for (let k = 0; k < 13; k += 3) { dot(ctx, '#7d6540', 66 + k, 49, 1, 2); dot(ctx, '#7d6540', 66 + k, 60, 1, 2); }
    dot(ctx, WOOD[2]!, 0, 0, 96, 5); dot(ctx, WOOD[4]!, 0, 0, 96, 1); for (let x = 4; x < 96; x += 11) dot(ctx, ROPE, x, 0, 2, 7);
  } },
  lightTower: { w: 48, h: 108, draw(ctx) {
    for (let y = 0; y < 108; y++) { const in_ = (107 - y) * 0.075; const red = Math.floor(y / 27) % 2 === 1; dot(ctx, red ? STRIPE[1] : WALL[1], in_, y, 48 - in_ * 2, 1); dot(ctx, red ? STRIPE[2] : WALL[2], in_, y, 4, 1); dot(ctx, red ? STRIPE[0] : WALL[0], 45 - in_, y, 3, 1); if (y % 9 === 0) dot(ctx, red ? STRIPE[0] : WALL[0], in_, y, 48 - in_ * 2, 1); }
    for (const y of [16, 62]) { dot(ctx, IRON[1]!, 20, y, 8, 12); dot(ctx, '#27485a', 21, y + 1, 6, 10); dot(ctx, '#7fb2c4', 21, y + 1, 1, 8); }
    dot(ctx, WOOD[0]!, 17, 86, 14, 22); dot(ctx, WOOD[2]!, 18, 87, 12, 21); for (const x of [21, 25]) dot(ctx, WOOD[1]!, x, 87, 1, 21); dot(ctx, BRASS[2], 27, 97, 2, 2);
  } },
  lightRoom: { w: 40, h: 26, draw(ctx) { dot(ctx, IRON[1]!, 0, 20, 40, 6); dot(ctx, IRON[4]!, 0, 20, 40, 1); for (let x = 1; x < 40; x += 6) dot(ctx, IRON[2]!, x, 11, 1, 10); dot(ctx, IRON[3]!, 0, 11, 40, 1); dot(ctx, LAMP, 7, 1, 26, 20); dot(ctx, '#fffbe6', 14, 4, 12, 13); for (const x of [6, 15, 24, 33]) dot(ctx, IRON[1]!, x, 0, 1, 21); dot(ctx, IRON[2]!, 5, 0, 30, 2); } },
  // Two bent beams that stand up out of the sand.
  rib: { w: 84, h: 46, draw(ctx) { for (const s of [0, 1]) for (let y = 0; y < 46; y++) { if (s && y < 9) continue; const out = 4 + ((45 - y) / 45) ** 2 * 3 + (y / 45) ** 3 * 26; const x = s ? 84 - out - 6 : out; dot(ctx, GREY[1], x, y, 6, 1); dot(ctx, GREY[2], x, y, 2, 1); dot(ctx, GREY[0], x + 5, y, 1, 1); } dot(ctx, GREY[1], 30, 41, 24, 5); dot(ctx, GREY[2], 30, 41, 24, 1); dot(ctx, '#5d7a3c', 9, 22, 3, 9); dot(ctx, '#5d7a3c', 72, 18, 3, 7); } },
  brokenSide: { w: 120, h: 36, draw(ctx) { for (let k = 0; k < 5; k++) { const y = 29 - k * 7; const [a, b] = [chance(k, 11) * 10 + k * 4, 118 - chance(k, 12) * 14 - k * 9]; const [g, h] = [a + 30 + chance(k, 13) * 30, 10 + k * 7]; for (const [x0, x1] of [[a, g], [g + h, b]] as const) if (x1 > x0) { dot(ctx, k % 2 ? GREY[1] : '#7d6f60', x0, y, x1 - x0, 6); dot(ctx, GREY[2], x0, y, x1 - x0, 1); dot(ctx, GREY[0], x0, y + 5, x1 - x0, 1); } } for (const x of [18, 48, 90]) dot(ctx, '#5d7a3c', x, 20 + chance(x, 1) * 8, 7, 3); } },
  ropeSide: { w: 90, h: 24, draw(ctx) { for (let x = 0; x < 90; x++) { const y = 2 + Math.sin((x / 89) * Math.PI) * 5; dot(ctx, '#8f7448', x, y + 1, 1, 1); dot(ctx, ROPE, x, y, 1, 1); if (x % 11 === 3) for (let j = y + 2; j < 24; j++) dot(ctx, ROPE, x + ((j >> 2) % 2 ? 0 : 1), j, 1, 1); } dot(ctx, WOOD[1]!, 0, 0, 3, 24); dot(ctx, WOOD[1]!, 87, 0, 3, 24); dot(ctx, '#8f7448', 0, 21, 90, 2); } },
  raftSail: { w: 44, h: 48, draw(ctx) { for (let y = 3; y < 44; y++) { const cut = y > 38 ? chance(y, 21) * 4 : 0; dot(ctx, Math.floor(y / 8) % 2 ? STRIPE[1] : CLOTH[1], 3 + cut, y, 38 - cut * 2, 1); } dot(ctx, WOOD[2]!, 0, 0, 44, 4); dot(ctx, WOOD[4]!, 0, 0, 44, 1); line(ctx, ROPE, 3, 43, 0, 47, 1); line(ctx, ROPE, 41, 43, 44, 47, 1); oval(ctx, CLOTH[0], 30, 24, 3); } },
};

type SeaRoof = Extract<Roof['picture'], 'thatch' | 'redRoof'>;
export const SEA_ROOFS: Record<SeaRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  thatch: { w: 104, h: 52, draw(ctx) { for (let row = 0; row < 5; row++) for (let k = 0; k < 52; k++) { const tone = PALM[Math.floor(chance(k, row, 31) * 4)]!; dot(ctx, tone, k * 2, row * 11 - 3 + chance(k, row, 32) * 4, 2, 15); } for (let row = 1; row < 5; row++) dot(ctx, 'rgba(60,44,16,.45)', 0, row * 11 - 1, 104, 1); dot(ctx, '#6b4a2a', 0, 0, 104, 3); } },
  redRoof: { w: 44, h: 22, draw(ctx) { dot(ctx, STRIPE[1], 0, 0, 44, 22); for (let x = 0; x < 44; x += 7) dot(ctx, STRIPE[0], x, 0, 1, 22); dot(ctx, STRIPE[2], 0, 0, 44, 1); } },
};

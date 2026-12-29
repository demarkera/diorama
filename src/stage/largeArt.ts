/** The pictures of the pieces larger than a square (packages/tabletop large.ts): from above, turned as they stand, and the upright ones the 3D view needs. */
import { LARGES, largeSize, turnedAt, turnedRect, type Board, type Large, type Roof, type Turn } from '../core/large.js';
import type { Colors } from '../core/colors.js';
import { dyeOf, type Dye } from './dye.js';
import { CITY_BOARDS, CITY_DRAW } from './cityLarges.js';
import { SEA_BOARDS, SEA_DRAW, SEA_ROOFS } from './seaLarges.js';
import { SPACE_BOARDS, SPACE_DRAW, SPACE_ROOFS } from './spaceLarges.js';
import { NIGHT_BOARDS, NIGHT_DRAW, NIGHT_ROOFS } from './nightLarges.js';
import { TALE_BOARDS, TALE_DRAW, TALE_ROOFS } from './taleLarges.js';
import { WEST_BOARDS, WEST_DRAW, WEST_ROOFS } from './westLarges.js';
import { blank, chance, dot, DOTS, dyed, GREYS, line, once, oval, paintedBy, WOOD, type Ctx } from './pens.js';
import { skinAtlas } from './largeSkins.js';

/** Draws in the squares of the piece as it is before it is turned. The light always comes from the top left of the map. */
function penFor(piece: Large, turn: Turn) {
  const { w, h } = largeSize(piece, turn);
  const [c, ctx] = blank(w * DOTS, h * DOTS);
  const place = (x: number, y: number, wide: number, high: number) => {
    const r = turnedRect(piece, turn, { x, y, w: wide, h: high });
    const [x0, y0, x1, y1] = [r.x, r.y, r.x + r.w, r.y + r.h].map((v) => Math.round(v * DOTS)) as [number, number, number, number];
    return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)] as const;
  };
  const fill = (color: string, x: number, y: number, wide: number, high: number) => dot(ctx, color, ...place(x, y, wide, high));
  /** What it throws on the ground beside it. */
  const shade = (x: number, y: number, wide: number, high: number) => { const [l, t, a, b] = place(x, y, wide, high); dot(ctx, 'rgba(0,0,0,.32)', l + 2, t + 2, a, b); };
  const edges = (dark: string, light: string, x: number, y: number, wide: number, high: number) => {
    const [l, t, a, b] = place(x, y, wide, high);
    dot(ctx, dark, l, t + b - 1, a, 1); dot(ctx, dark, l + a - 1, t, 1, b);
    dot(ctx, light, l, t, a, 1); dot(ctx, light, l, t, 1, b);
  };
  const slab = (tones: readonly [string, string, string], x: number, y: number, wide: number, high: number) => { fill(tones[1], x, y, wide, high); edges(tones[0], tones[2], x, y, wide, high); };
  /** Boards of about a quarter of a square, side by side; `along`: which way each goes. */
  const planks = (x: number, y: number, wide: number, high: number, along: 'x' | 'y', broad = 0.22) => {
    const n = Math.max(1, Math.round((along === 'x' ? high : wide) / broad));
    for (let i = 0; i < n; i++) {
      const [bx, by, bw, bh] = (along === 'x' ? [x, y + (i * high) / n, wide, high / n] : [x + (i * wide) / n, y, wide / n, high]) as [number, number, number, number];
      const tone = 2 + Math.round(chance(i, n, 5) * 1.4);
      slab([WOOD[0]!, WOOD[tone]!, WOOD[Math.min(4, tone + 1)]!], bx, by, bw, bh);
      // The grain, and a nail at each end.
      for (let k = 0; k < 3; k++) {
        const at = 0.12 + chance(i, k, 9) * 0.6;
        if (along === 'x') fill(WOOD[tone - 1]!, bx + wide * at, by + bh * 0.5, wide * 0.14, 0.02);
        else fill(WOOD[tone - 1]!, bx + bw * 0.5, by + high * at, 0.02, high * 0.14);
      }
      for (const end of [0.04, -0.07]) {
        if (along === 'x') fill('#241a10', (end > 0 ? bx : bx + bw) + end, by + bh / 2, 0.03, 0.03);
        else fill('#241a10', bx + bw / 2, (end > 0 ? by : by + bh) + end, 0.03, 0.03);
      }
    }
  };
  const round = (color: string, x: number, y: number, r: number) => { const [cx, cy] = turnedAt(piece, turn, x, y); oval(ctx, color, cx * DOTS, cy * DOTS, r * DOTS); };
  return { c, fill, shade, slab, planks, round };
}

export type Pen = ReturnType<typeof penFor>;

const DARK: readonly [string, string, string] = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const RIM: readonly [string, string, string] = [WOOD[0]!, WOOD[2]!, WOOD[4]!];

/** `raised`: on the ground of the 3D view, where the upright parts stand by themselves. */
const DRAW: Record<Large, (pen: Pen, raised: boolean) => void> = {
  ...CITY_DRAW,
  ...WEST_DRAW,
  ...SEA_DRAW,
  ...SPACE_DRAW,
  ...TALE_DRAW,
  ...NIGHT_DRAW,
  bed({ fill, shade, slab }) {
    shade(0.1, 0, 0.8, 2);
    slab(DARK, 0.1, 0, 0.8, 2);
    slab(['#b9ad95', '#ddd3bd', '#f4eddc'], 0.15, 0.1, 0.7, 1.78);
    slab(['#c4bba7', '#f3eee1', '#ffffff'], 0.22, 0.16, 0.56, 0.34);
    fill('#d8cfbb', 0.3, 0.32, 0.4, 0.03);
    // The blanket, with its sheet turned down.
    slab(['#4d0f14', '#8c2329', '#b9434a'], 0.13, 0.72, 0.74, 1.16);
    slab(['#b9ad95', '#efe8d8', '#ffffff'], 0.13, 0.62, 0.74, 0.13);
    for (const y of [1, 1.35, 1.7]) fill('#c9a13b', 0.15, y, 0.7, 0.05);
    fill('#74171d', 0.34, 1.08, 0.03, 0.24); fill('#74171d', 0.62, 1.44, 0.03, 0.22);
    slab(RIM, 0.1, 0, 0.8, 0.1);
    slab(RIM, 0.1, 1.9, 0.8, 0.1);
  },
  bench({ shade, slab, planks }) {
    shade(0.1, 0.3, 1.8, 0.4);
    for (const x of [0.2, 1.65]) slab(DARK, x, 0.26, 0.15, 0.48);
    planks(0.1, 0.3, 1.8, 0.4, 'x', 0.2);
  },
  stage({ planks, slab }) {
    planks(0, 0, 3, 2, 'x', 0.25);
    for (const x of [0, 2.94]) slab(RIM, x, 0, 0.06, 2);
    for (const y of [0, 1.92]) slab(RIM, 0, y, 3, 0.08);
  },
  wideStairs({ fill, slab }) {
    for (let i = 0; i < 4; i++) {
      // The highest is the lightest.
      const [y, tone] = [i * 0.5, 4 - i];
      slab([GREYS[0]!, GREYS[tone]!, GREYS[Math.min(5, tone + 1)]!], 0, y, 2, 0.5);
      for (const x of i % 2 ? [0.5, 1.5] : [1]) fill(GREYS[tone - 1]!, x, y + 0.03, 0.03, 0.44);
      fill('rgba(0,0,0,.45)', 0, y + 0.44, 2, 0.06);
      for (let k = 0; k < 5; k++) fill(GREYS[tone - 1]!, 0.05 + chance(i, k) * 1.85, y + 0.08 + chance(k, i) * 0.3, 0.06, 0.03);
    }
  },
  woodBridge({ planks, slab, fill }) {
    planks(0.02, 0, 1.96, 3, 'x', 0.25);
    for (const x of [0, 1.9]) {
      fill('rgba(0,0,0,.3)', x ? x - 0.05 : 0.1, 0, 0.05, 3);
      slab(RIM, x, 0, 0.1, 3);
      for (const y of [0, 0.95, 1.95, 2.88]) slab(DARK, x, y, 0.1, 0.12);
    }
  },
  wagon({ shade, slab, planks, fill, round }, raised) {
    shade(0.2, 0.7, 1.6, 2.1);
    slab(RIM, 0.92, 0, 0.16, 0.8);
    slab(DARK, 0.7, 0.06, 0.6, 0.09);
    if (!raised) for (const y of [1.2, 2.4]) { slab(DARK, 0.2, y - 0.05, 1.6, 0.1); for (const x of [0.22, 1.66]) { slab(['#17110b', '#33241a', '#6b4a2c'], x, y - 0.35, 0.12, 0.7); round('#8f969f', x + 0.06, y, 0.05); } }
    planks(0.4, 0.7, 1.2, 2.1, 'y', 0.24);
    fill('rgba(0,0,0,.28)', 0.5, 0.8, 1, 0.1); fill('rgba(0,0,0,.28)', 0.5, 0.8, 0.08, 1.9);
    for (const x of [0.4, 1.5]) slab(RIM, x, 0.7, 0.1, 2.1);
    for (const y of [0.7, 2.7]) slab(RIM, 0.4, y, 1.2, 0.1);
  },
  bunkBed({ fill, shade, slab }) {
    shade(0.1, 0.1, 0.8, 1.8);
    slab(DARK, 0.1, 0.1, 0.8, 1.8);
    slab(['#b9ad95', '#ddd3bd', '#f4eddc'], 0.17, 0.17, 0.66, 1.66);
    slab(['#c4bba7', '#f3eee1', '#ffffff'], 0.24, 0.22, 0.52, 0.3);
    slab(['#24394d', '#3c5a76', '#6186a6'], 0.16, 0.66, 0.68, 1.16);
    for (const y of [0.9, 1.5]) fill('#a9bccb', 0.17, y, 0.66, 0.05);
    // The ladder's two ends.
    for (const y of [1.3, 1.6]) slab(RIM, 0.8, y, 0.18, 0.06);
    for (const [x, y] of [[0.1, 0.1], [0.8, 0.1], [0.1, 1.8], [0.8, 1.8]] as const) slab(RIM, x, y, 0.1, 0.1);
  },
  stoneBridge({ fill, slab }) {
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      const tone = 2 + Math.round(chance(i, j, 7) * 1.6);
      const [x, y] = [0.05 + i * 0.475 - (j % 2) * 0.2, j * 0.375];
      const from = Math.max(0.05, x);
      slab([GREYS[0]!, GREYS[tone]!, GREYS[Math.min(5, tone + 1)]!], from, y, Math.min(1.95, x + 0.475 + (i === 3 ? 0.4 : 0)) - from, 0.375);
      fill(GREYS[tone - 1]!, from + 0.12, y + 0.1 + chance(j, i) * 0.15, 0.1, 0.03);
    }
    for (const x of [0, 1.82]) {
      fill('rgba(0,0,0,.32)', x ? x - 0.06 : 0.18, 0, 0.06, 3);
      for (let k = 0; k < 6; k++) slab([GREYS[0]!, GREYS[k % 2 ? 4 : 3]!, GREYS[5]!], x, k * 0.5, 0.18, 0.5);
    }
  },
  marketStall({ fill, shade, planks, round, slab }, raised) {
    shade(0.2, 1.2, 2.6, 0.6);
    planks(0.2, 1.2, 2.6, 0.6, 'x', 0.2);
    // Fruit, bread and cloth in their trays.
    for (const [x, tones] of [[0.3, ['#8f1f1f', '#d0433a']], [0.95, ['#5b7d23', '#93b944']], [1.6, ['#8a5a22', '#d79a4b']]] as const) {
      slab(DARK, x, 1.27, 0.55, 0.46);
      for (let k = 0; k < 8; k++) { const [a, b] = [x + 0.1 + (k % 4) * 0.12, 1.38 + Math.floor(k / 4) * 0.2]; round(tones[0], a, b, 0.075); round(tones[1], a - 0.01, b - 0.01, 0.05); }
    }
    for (const [i, color] of ['#2f5d7c', '#b08a3a', '#5b3a6e'].entries()) slab(['#1d1a17', color, '#e8e0cc'], 2.27, 1.27 + i * 0.155, 0.45, 0.14);
    if (raised) return;
    shade(0, 0.9, 3, 1.1);
    for (let i = 0; i < 10; i++) { fill(i % 2 ? '#efe6d2' : '#b3322f', i * 0.3, 0.9, 0.3, 1.1); fill(i % 2 ? '#d3c7ab' : '#8a2325', i * 0.3, 1.84, 0.3, 0.16); }
    fill('rgba(255,255,255,.28)', 0, 0.9, 3, 0.05); fill('#3a1a17', 0, 1.96, 3, 0.04);
  },
  carriage({ fill, shade, slab, round }, raised) {
    shade(0.3, 0.5, 1.4, 2.3);
    slab(RIM, 0.92, 0, 0.16, 0.6);
    slab(DARK, 0.7, 0.06, 0.6, 0.09);
    if (!raised) for (const y of [1, 2.5]) { slab(DARK, 0.2, y - 0.05, 1.6, 0.1); for (const x of [0.22, 1.66]) { slab(['#17110b', '#33241a', '#6b4a2c'], x, y - 0.35, 0.12, 0.7); round('#8f969f', x + 0.06, y, 0.05); } }
    slab(['#2b1510', '#5d2b22', '#8d4a3a'], 0.5, 0.5, 1, 0.4);
    fill('#3b1a15', 0.52, 0.8, 0.96, 0.08);
    slab(['#1b2a24', '#2c4a3e', '#4d7a68'], 0.4, 0.9, 1.2, 1.8);
    slab(['#1b2a24', '#35594b', '#5b8c78'], 0.55, 1.08, 0.9, 1.44);
    for (const y of [0.93, 2.63]) fill('#c9a13b', 0.43, y, 1.14, 0.04);
    for (const x of [0.43, 1.53]) fill('#c9a13b', x, 0.93, 0.04, 1.74);
    // What travels on its roof.
    slab(DARK, 0.68, 1.95, 0.5, 0.36); fill('#c9a13b', 0.9, 1.96, 0.05, 0.34); slab(['#4a3a22', '#7d6640', '#a88d5c'], 0.95, 1.4, 0.36, 0.4);
  },
  brokenCart({ fill, shade, planks, slab, round }, raised) {
    shade(0.4, 0.25, 1.2, 1.35);
    slab(RIM, 0.92, 1.4, 0.13, 0.58);
    // The wheel that came off, and what fell out.
    for (const [r, color] of [[0.3, WOOD[0]!], [0.27, WOOD[3]!], [0.21, '#241a10'], [0.07, WOOD[4]!]] as const) round(color, 1.68, 1.55, r);
    slab(RIM, 1.45, 1.52, 0.46, 0.05); slab(RIM, 1.65, 1.32, 0.05, 0.46);
    for (const [x, y] of [[0.2, 1.55], [0.42, 1.8], [0.15, 1.25]] as const) { round('#6b5637', x, y, 0.11); round('#ab9063', x - 0.01, y - 0.01, 0.08); }
    slab(DARK, 1.25, 1.8, 0.4, 0.07);
    if (raised) return;
    slab(['#17110b', '#33241a', '#6b4a2c'], 0.28, 0.4, 0.12, 0.7);
    planks(0.45, 0.25, 1.1, 1.3, 'y', 0.22);
    fill('#1a130c', 1.05, 0.7, 0.16, 0.4); fill('#1a130c', 1.12, 1.05, 0.12, 0.2);
    for (const x of [0.45, 1.47]) slab(RIM, x, 0.25, 0.08, 1.3);
    slab(RIM, 0.45, 0.25, 1.1, 0.08);
  },
  fishingBoat({ fill, shade, planks, slab, round }, raised) {
    if (!raised) shade(0.3, 0.8, 1.4, 2.9);
    for (const [x, y, w, h] of [[0.8, 0.1, 0.4, 0.3], [0.5, 0.4, 1, 0.4], [0.3, 0.8, 1.4, 2.7], [0.4, 3.5, 1.2, 0.3]] as const) slab(DARK, x, y, w, h);
    planks(0.4, 0.8, 1.2, 2.7, 'y', 0.24);
    planks(0.55, 0.45, 0.9, 0.35, 'x', 0.18);
    for (const x of [0.3, 1.6]) slab(['#1f3d4d', '#356580', '#7fb0c8'], x, 0.8, 0.1, 2.7);
    for (const [x, y, w] of [[0.8, 0.1, 0.4], [0.5, 0.4, 0.1], [1.4, 0.4, 0.1]] as const) slab(['#1f3d4d', '#356580', '#7fb0c8'], x, y, w, y < 0.3 ? 0.12 : 0.4);
    slab(['#1f3d4d', '#356580', '#7fb0c8'], 0.4, 3.68, 1.2, 0.12);
    slab(RIM, 0.4, 2.7, 1.2, 0.2);
    // Nets and a basket of fish.
    for (let k = 0; k < 14; k++) fill(k % 2 ? '#9a8a63' : '#6f6345', 0.5 + (k % 5) * 0.09, 1.7 + Math.floor(k / 5) * 0.12, 0.1, 0.03);
    round('#6d5428', 1.3, 3.15, 0.17); round('#2d3b42', 1.3, 3.15, 0.13); for (const [x, y] of [[1.25, 3.1], [1.33, 3.2]] as const) round('#a9bfc9', x, y, 0.05);
    round(WOOD[0]!, 1, 1.4, 0.09); round(WOOD[4]!, 0.99, 1.39, 0.06);
    if (raised) return;
    slab(['#a89b7c', '#e6dcc2', '#fffaf0'], 0.94, 1.45, 0.12, 1.65);
  },
  pew({ fill, shade, slab, planks }) {
    shade(0.1, 0.3, 1.8, 0.5);
    planks(0.1, 0.3, 1.8, 0.4, 'x', 0.2);
    for (const x of [0.06, 1.84]) slab(DARK, x, 0.26, 0.1, 0.56);
    slab(RIM, 0.1, 0.7, 1.8, 0.1);
    fill('rgba(0,0,0,.3)', 0.16, 0.64, 1.68, 0.06);
  },
  organ({ fill, shade, slab, planks, round }) {
    shade(0.1, 0.1, 2.8, 0.7);
    slab(DARK, 0.1, 0.1, 2.8, 0.5);
    planks(0.14, 0.44, 2.72, 0.14, 'x', 0.14);
    for (let k = 0; k < 13; k++) { const x = 0.24 + k * 0.21; round('#5e4615', x, 0.27, 0.1); round('#c9a13b', x, 0.27, 0.08); round('#ecd07a', x - 0.02, 0.25, 0.04); round('#241a10', x, 0.27, 0.03); }
    slab(DARK, 0.8, 0.6, 1.4, 0.2);
    slab(['#b9ad95', '#efe8d8', '#ffffff'], 0.88, 0.64, 1.24, 0.12);
    for (let k = 0; k < 12; k++) fill('#1b1712', 0.95 + k * 0.1, 0.64, 0.05, 0.07);
  },
  crane({ shade, slab, planks, round, fill }, raised) {
    shade(0.6, 1.1, 0.8, 0.8);
    planks(0.6, 1.1, 0.8, 0.8, 'y', 0.2);
    for (const y of [1.1, 1.82]) slab(RIM, 0.6, y, 0.8, 0.08);
    round(WOOD[0]!, 1, 1.5, 0.16); round(WOOD[4]!, 0.99, 1.49, 0.12);
    round('#6b5637', 1.28, 1.72, 0.11); round('#ab9063', 1.27, 1.71, 0.08);
    if (raised) return;
    fill('rgba(0,0,0,.3)', 0.98, 0.34, 0.14, 1.4);
    slab(RIM, 0.92, 0.28, 0.16, 1.44);
    slab(DARK, 0.72, 0.12, 0.56, 0.5);
    for (const [x, y, w, h] of [[0.72, 0.34, 0.56, 0.06], [0.97, 0.12, 0.06, 0.5]] as const) fill('#ab9063', x, y, w, h);
  },
  gangplank({ planks, slab }) {
    planks(0.12, 0, 0.76, 3, 'x', 0.3);
    for (const x of [0.06, 0.84]) slab(RIM, x, 0, 0.1, 3);
  },
  tent({ fill, shade, slab }, raised) {
    if (raised) { slab(['#5a4a30', '#8d744c', '#ab9063'], 0.15, 0.1, 2.7, 1.8); slab(['#4a3d28', '#7a6340', '#8d744c'], 0.4, 0.4, 1.6, 1.2); return; }
    shade(0.1, 0, 2.8, 2);
    // The side to the light, the side in the shade, and the ridge between them.
    slab(['#8d744c', '#d2ba8c', '#e2cda4'], 0.1, 0, 2.8, 1);
    slab(['#6b5637', '#ab9063', '#c7ad7e'], 0.1, 1, 2.8, 1);
    for (const x of [0.8, 1.5, 2.2]) { fill('#c0a675', x, 0.04, 0.03, 0.94); fill('#94794f', x, 1.02, 0.03, 0.94); }
    fill('#e9d9b6', 0.1, 0.96, 2.8, 0.06);
    for (const x of [0, 2.88]) slab(DARK, x, 0.94, 0.12, 0.1);
    fill('#2b2118', 2.72, 0.78, 0.18, 0.44);
  },
  coffin({ fill, shade, slab }) {
    shade(0.2, 0.1, 0.6, 1.7);
    for (const [x, y, w, h] of [[0.3, 0.1, 0.4, 0.2], [0.2, 0.3, 0.6, 0.6], [0.3, 0.9, 0.4, 0.9]] as const) slab([WOOD[0]!, WOOD[2]!, WOOD[4]!], x, y, w, h);
    fill(WOOD[3]!, 0.3, 0.34, 0.4, 0.52); fill(WOOD[3]!, 0.36, 0.9, 0.28, 0.84);
    fill('#c9a13b', 0.47, 0.3, 0.06, 0.6); fill('#c9a13b', 0.36, 0.44, 0.28, 0.06);
    for (const [x, y] of [[0.22, 0.6], [0.72, 0.6], [0.32, 1.4], [0.62, 1.4]] as const) fill('#8c6a20', x, y, 0.06, 0.1);
  },
};

/** One picture of the whole piece, `DOTS` a square. */
export const largeAbove = (piece: Large, turn: Turn, raised = false, dye: Dye | null = null) => dyed(dye, () => once(`large ${piece} ${turn} ${raised}`, () => {
  const pen = penFor(piece, turn);
  DRAW[piece](pen, raised);
  return pen.c;
}));

const urls = new Map<string, string>();
/** The same for a page. */
export function largeUrl(piece: Large, turn: Turn, colors: Colors | null = null): string {
  const dye = dyeOf(piece, colors);
  const key = `${piece} ${turn} ${dye?.key ?? ''}`;
  if (!urls.has(key)) urls.set(key, largeAbove(piece, turn, false, dye).toDataURL());
  return urls.get(key)!;
}

/** Whether it lies over the ground, which is then still seen under it. */
export const isDeck = (piece: Large) => LARGES[piece].deck !== undefined;

type Whole = { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void };
const whole = ({ w, h, draw }: Whole) => { const [c, ctx] = blank(w, h); draw(ctx, w, h); return c; };
const WHOLE: Partial<Record<Board['picture'], Whole>> = { ...CITY_BOARDS, ...WEST_BOARDS, ...SEA_BOARDS, ...SPACE_BOARDS, ...TALE_BOARDS, ...NIGHT_BOARDS };
/** One picture from end to end; the others begin again on each square. */
export const isWhole = (picture: Board['picture']) => picture in WHOLE;
const SLOPES: Partial<Record<Roof['picture'], Whole>> = { ...WEST_ROOFS, ...SEA_ROOFS, ...SPACE_ROOFS, ...TALE_ROOFS, ...NIGHT_ROOFS };

/** What a slope is made of. */
export const roofPicture = (picture: Roof['picture'], dye: Dye | null = null) => dyed(dye, () => once(`roof ${picture}`, () => {
  if (picture.startsWith('skin ')) return skinAtlas(picture.slice(5) as Large, (name) => boardPicture(name as Board['picture'], paintedBy()));
  const slope = SLOPES[picture];
  if (slope) return whole(slope);
  if (picture === 'awning') {
    const [c, ctx] = blank(120, 44);
    for (let i = 0; i < 10; i++) { dot(ctx, i % 2 ? '#efe6d2' : '#b3322f', i * 12, 0, 12, 44); dot(ctx, i % 2 ? '#d3c7ab' : '#8a2325', i * 12, 36, 12, 8); }
    dot(ctx, 'rgba(255,255,255,.28)', 0, 0, 120, 2);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 10; i++) for (const x of [0, 11]) dot(ctx, '#000', i * 12 + x, 41, 1, 3);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }
  if (picture === 'redAwning') {
    const [c, ctx] = blank(120, 48);
    for (let i = 0; i < 6; i++) { dot(ctx, i % 2 ? '#8c2426' : '#b93a35', i * 20, 0, 20, 48); oval(ctx, '#f2eee2', i * 20 + 10, 23, 5.4); oval(ctx, '#a8302e', i * 20 + 10, 23, 2.8); }
    dot(ctx, '#d8574c', 0, 0, 120, 2); dot(ctx, '#701a1d', 0, 40, 120, 8);
    return c;
  }
  if (picture === 'canvas') {
    const [c, ctx] = blank(112, 44);
    dot(ctx, '#c7ad7e', 0, 0, 112, 44);
    for (let i = 0; i < 40; i++) dot(ctx, i % 2 ? '#d2ba8c' : '#b79c6c', chance(i, 1) * 112, chance(i, 2) * 44, 7, 1);
    for (const x of [28, 56, 84]) { dot(ctx, '#ab9063', x, 0, 1, 44); dot(ctx, '#dcc699', x + 1, 0, 1, 44); }
    for (const y of [0, 42]) dot(ctx, '#94794f', 0, y, 112, 2);
    return c;
  }
  const [c, ctx] = blank(44, 52);
  for (let i = 0; i < 5; i++) { dot(ctx, WOOD[2 + (i % 2)]!, i * 9, 0, 9, 52); dot(ctx, WOOD[0]!, i * 9 + 8, 0, 1, 52); dot(ctx, WOOD[4]!, i * 9, 0, 1, 52); }
  for (const y of [0, 24]) { dot(ctx, WOOD[1]!, 0, y, 44, 4); dot(ctx, WOOD[4]!, 0, y, 44, 1); }
  // A hole, and its broken end.
  ctx.clearRect(24, 17, 7, 16); ctx.clearRect(27, 30, 5, 8); ctx.clearRect(9, 46, 8, 6); ctx.clearRect(36, 42, 8, 10);
  return c;
}));

export const boardPicture = (picture: Board['picture'], dye: Dye | null = null) => dyed(dye, () => once(`board ${picture}`, () => {
  const one = WHOLE[picture];
  if (one) return whole(one);
  if (picture === 'pole') { const [c, ctx] = blank(4, 60); dot(ctx, WOOD[2]!, 0, 0, 4, 60); dot(ctx, WOOD[4]!, 0, 0, 1, 60); dot(ctx, WOOD[0]!, 3, 0, 1, 60); return c; }
  if (picture === 'beam') { const [c, ctx] = blank(56, 8); dot(ctx, WOOD[2]!, 0, 0, 56, 8); dot(ctx, WOOD[4]!, 0, 0, 56, 1); dot(ctx, WOOD[0]!, 0, 7, 56, 1); return c; }
  if (picture === 'pipes') {
    const [c, ctx] = blank(36, 60);
    // Each a little shorter than the one before; the gaps between their heads stay open.
    for (let k = 0; k < 6; k++) { const [x, y] = [k * 6, [0, 5, 10, 14, 9, 4][k]!]; dot(ctx, '#8c6a20', x, y, 6, 60 - y); dot(ctx, '#c9a13b', x, y, 4, 60 - y); dot(ctx, '#ecd07a', x + 1, y, 1, 60 - y); dot(ctx, '#5e4615', x + 5, y, 1, 60 - y); dot(ctx, '#2b1f0b', x + 1, 44, 3, 5); dot(ctx, '#ecd07a', x, y, 5, 1); }
    return c;
  }
  if (picture === 'hook') {
    const [c, ctx] = blank(24, 74);
    dot(ctx, '#ab9063', 11, 0, 2, 44); for (let y = 0; y < 44; y += 4) dot(ctx, '#6b5637', 11, y, 2, 1);
    for (let k = 0; k < 11; k++) { dot(ctx, '#ab9063', 11 - k, 43 + k, 1, 2); dot(ctx, '#ab9063', 12 + k, 43 + k, 1, 2); }
    dot(ctx, WOOD[2]!, 0, 54, 24, 20); for (const y of [54, 64]) { dot(ctx, WOOD[4]!, 0, y, 24, 1); dot(ctx, WOOD[0]!, 0, y + 9, 24, 1); } for (const x of [0, 21]) dot(ctx, WOOD[3]!, x, 54, 3, 20);
    return c;
  }
  if (picture === 'tentEnd' || picture === 'tentFlap') {
    // Half of the end: it goes up from the peg at the left to the ridge at the right.
    const [c, ctx] = blank(36, 60);
    for (let x = 0; x < 36; x++) {
      const y = 59 - (x / 35) * 58;
      dot(ctx, x % 9 === 4 ? '#94794f' : '#ab9063', x, y, 1, 60 - y);
      dot(ctx, '#dcc699', x, y, 1, 2);
    }
    // The way in, its cloth turned back.
    if (picture === 'tentFlap') for (let y = 12; y < 60; y++) { const wide = ((y - 10) / 50) * 17; dot(ctx, '#1f1811', 36 - wide, y, wide, 1); dot(ctx, '#d2ba8c', 36 - wide - 3, y, 3, 1); }
    dot(ctx, WOOD[2]!, 34, 0, 2, 60);
    return c;
  }
  if (picture === 'parapet') {
    const [c, ctx] = blank(40, 26);
    dot(ctx, GREYS[0]!, 0, 0, 40, 26);
    for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) { const x = i * 20 + (j % 2) * 10; const from = Math.max(0, x); dot(ctx, GREYS[2 + Math.round(chance(i, j, 3) * 2)]!, from, 6 + j * 7, Math.min(40, x + 19) - from, 6); }
    dot(ctx, GREYS[4]!, 0, 0, 40, 5); dot(ctx, GREYS[5]!, 0, 0, 40, 1);
    return c;
  }
  if (picture === 'bunk') {
    // Two beds, one over the other, with the dark between them.
    const [c, ctx] = blank(36, 37);
    dot(ctx, '#17110b', 0, 0, 36, 37);
    for (const y of [0, 20]) { dot(ctx, '#ddd3bd', 0, y + 3, 36, 3); dot(ctx, '#3c5a76', 0, y + 2, 28, 6); dot(ctx, '#6186a6', 0, y + 2, 28, 1); dot(ctx, WOOD[2]!, 0, y + 8, 36, 4); dot(ctx, WOOD[4]!, 0, y + 8, 36, 1); }
    for (const x of [0, 32]) { dot(ctx, WOOD[2]!, x, 0, 4, 37); dot(ctx, WOOD[4]!, x, 0, 1, 37); }
    return c;
  }
  if (picture === 'coachEnd' || picture === 'hull') {
    const [c, ctx] = blank(36, picture === 'hull' ? 23 : 33);
    if (picture === 'hull') {
      dot(ctx, WOOD[1]!, 0, 0, 36, 23);
      for (let k = 0; k < 4; k++) { dot(ctx, WOOD[2 + (k % 2)]!, 0, 3 + k * 5, 36, 4); dot(ctx, WOOD[4]!, 0, 3 + k * 5, 36, 1); for (const x of [6 + (k % 2) * 14, 7 + (k % 2) * 14]) dot(ctx, WOOD[0]!, x, 3 + k * 5, 1, 4); }
      dot(ctx, '#356580', 0, 0, 36, 4); dot(ctx, '#7fb0c8', 0, 0, 36, 1);
    } else { dot(ctx, '#2c4a3e', 0, 0, 36, 33); dot(ctx, '#4d7a68', 0, 0, 36, 1); for (const y of [2, 28]) dot(ctx, '#c9a13b', 0, y, 36, 1); dot(ctx, '#35594b', 5, 7, 26, 17); dot(ctx, '#5b8c78', 5, 7, 26, 1); dot(ctx, '#1b2a24', 0, 30, 36, 3); }
    return c;
  }
  if (picture === 'coach') {
    const [c, ctx] = blank(36, 33);
    dot(ctx, '#2c4a3e', 0, 0, 36, 33); dot(ctx, '#4d7a68', 0, 0, 36, 1); dot(ctx, '#1b2a24', 0, 30, 36, 3);
    for (const y of [2, 18, 28]) dot(ctx, '#c9a13b', 0, y, 36, 1);
    dot(ctx, '#c9a13b', 9, 5, 18, 11); dot(ctx, '#1a2026', 10, 6, 16, 9); dot(ctx, '#7f98a5', 11, 7, 5, 7); dot(ctx, '#8c2329', 22, 6, 4, 9);
    dot(ctx, '#1b2a24', 0, 0, 1, 33); dot(ctx, '#c9a13b', 30, 21, 2, 2);
    return c;
  }
  if (picture === 'sail') {
    const [c, ctx] = blank(40, 62);
    dot(ctx, '#e6dcc2', 0, 0, 40, 62);
    for (const y of [14, 30, 46]) { dot(ctx, '#c9bb97', 0, y, 40, 1); dot(ctx, '#b3322f', 0, y - 5, 40, 3); }
    dot(ctx, '#fffaf0', 0, 0, 1, 62); dot(ctx, WOOD[2]!, 0, 0, 40, 2); dot(ctx, WOOD[2]!, 0, 60, 40, 2);
    return c;
  }
  if (picture === 'wheel') {
    const [c, ctx] = blank(32, 32);
    oval(ctx, WOOD[0]!, 16, 16, 15.5); oval(ctx, WOOD[3]!, 16, 16, 14); oval(ctx, WOOD[1]!, 16, 16, 11.5);
    ctx.globalCompositeOperation = 'destination-out';
    oval(ctx, '#000', 16, 16, 10.5);
    ctx.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; const [x, y] = [Math.cos(a) * 11.5, Math.sin(a) * 11.5]; line(ctx, WOOD[2]!, 16 - x, 16 - y, 16 + x, 16 + y, 2.4); }
    oval(ctx, WOOD[0]!, 16, 16, 4); oval(ctx, '#8f969f', 16, 16, 2.4);
    return c;
  }
  const [c, ctx] = blank(40, 26);
  for (const [y, tone] of [[0, 3], [11, 2]] as const) { dot(ctx, WOOD[tone]!, 0, y, 40, 4); dot(ctx, WOOD[4]!, 0, y, 40, 1); dot(ctx, WOOD[0]!, 0, y + 3, 40, 1); }
  for (const x of [0, 36]) { dot(ctx, WOOD[2]!, x, 0, 4, 26); dot(ctx, WOOD[4]!, x, 0, 1, 26); dot(ctx, WOOD[0]!, x + 3, 0, 1, 26); }
  return c;
}));

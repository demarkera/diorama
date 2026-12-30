/** The pictures of what the wizard's lab, the library, the throne room, the guard house, the arena, the river and the market need, as pieces.ts has those of dungeons, taverns and castles. */
import type { Ground, Thing } from '../core/scenery.js';
import { GOLD, IRON, RED, top, tube } from './pieces.js';
import { BUSH, chance, dot, DOTS, GREYS, line, once, oval, stone, WOOD, type Ctx } from './pens.js';
import { RES, block, disc, doubled, earth, fill, line as brush, scatter, soft, stroke, type Painter } from './softPens.js';

const S = DOTS;
const m = S / 2;
const PAPER = ['#b9ab86', '#e4d9b8', '#f6efd9'];
const STRAW = ['#8a6b26', '#b08c36', '#d0ae52', '#e8cd7c'];
const SACK = ['#6b5637', '#8d744c', '#ab9063', '#c7ad7e'];
const CLAY = ['#6b3a22', '#96542f', '#bb7244', '#d8955f'];
const COVERS = ['#8c2f2a', '#2f5d7c', '#3f6b3a', '#b08a3a', '#5b3a6e'];
const VIOLET = ['#3b2566', '#5b3c9a', '#8a66cf', '#c1a4f0', '#ece0ff'];
const SKINS = ['#e5b48c', '#c98f62', '#8c5b3a', '#f0c9a4'];

/** A ball, lit from the top left. */
const ball = (ctx: Ctx, tones: readonly string[], x: number, y: number, r: number) => tones.forEach((c, i) => oval(ctx, c, x - (i * r) / (tones.length * 2.2), y - (i * r) / (tones.length * 2), r * (1 - i / tones.length)));
/** A flask with something in it. */
/** A book from above, open or shut. */
const open = (ctx: Ctx, x: number, y: number) => { dot(ctx, WOOD[0]!, x - 6, y - 4, 13, 9); dot(ctx, PAPER[2]!, x - 5, y - 3, 5, 7); dot(ctx, PAPER[1]!, x + 1, y - 3, 5, 7); for (let i = 0; i < 3; i++) { dot(ctx, '#8f8468', x - 4, y - 2 + i * 2, 3, 1); dot(ctx, '#8f8468', x + 2, y - 2 + i * 2, 3, 1); } };
const shut = (ctx: Ctx, color: string, x: number, y: number, w = 8, h = 6) => { dot(ctx, PAPER[0]!, x + 1, y + 1, w, h); dot(ctx, color, x, y, w, h); dot(ctx, 'rgba(255,255,255,.3)', x, y, w, 1); dot(ctx, GOLD[2]!, x + 2, y + 2, w - 4, 1); };
/** A fruit; `n` tells which. */
const fruit = (ctx: Ctx, n: number, x: number, y: number, r: number) => { const [dark, light] = ([['#8f1f1f', '#d0433a'], ['#5b7d23', '#93b944'], ['#a8641a', '#ea9a35']] as const)[n % 3]!; oval(ctx, dark, x, y, r); oval(ctx, light, x - 0.5, y - 0.5, r * 0.65); };

// ---------- from the front, 40 dots a square ----------

export const PLACE_FRONTS: Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>> = {
  cauldron: {
    wide: 0.95,
    draw(ctx, w, h) {
      for (const [a, b] of [[0.28, 0.16], [0.72, 0.84], [0.5, 0.5]] as const) line(ctx, IRON[1]!, w * a, h * 0.7, w * b, h - 1, 4, 3);
      for (let i = 0; i < 6; i++) oval(ctx, i % 2 ? '#ff7a22' : '#ffc14a', w * (0.26 + i * 0.1), h - 3, 2.4, 1.8);
      ball(ctx, [IRON[0]!, IRON[1]!, IRON[2]!, IRON[3]!], w / 2, h * 0.52, w * 0.42);
      dot(ctx, IRON[1]!, w * 0.1, h * 0.2, w * 0.8, 5); dot(ctx, IRON[4]!, w * 0.1, h * 0.2, w * 0.8, 1);
      oval(ctx, '#2c6b2a', w / 2, h * 0.2, w * 0.35, 3); oval(ctx, '#6fd14b', w * 0.47, h * 0.19, w * 0.27, 2);
      for (const [x, y, r] of [[0.36, 0.11, 2.4], [0.55, 0.06, 1.8], [0.64, 0.14, 2]] as const) { oval(ctx, '#6fd14b', w * x, h * y, r); dot(ctx, '#d9ffc4', w * x - 1, h * y - 1, 1, 1); }
    },
  },
  crystalBall: {
    wide: 0.6,
    draw(ctx, w, h) {
      dot(ctx, VIOLET[0]!, w * 0.14, h * 0.5, w * 0.72, h * 0.5); for (let i = 0; i < 6; i++) dot(ctx, VIOLET[i % 2 ? 1 : 0]!, w * (0.14 + i * 0.12), h * 0.5, w * 0.12, h * 0.5);
      dot(ctx, GOLD[2]!, w * 0.1, h * 0.5, w * 0.8, 2); dot(ctx, GOLD[2]!, w * 0.14, h - 3, w * 0.72, 1);
      dot(ctx, GOLD[1]!, w * 0.32, h * 0.43, w * 0.36, h * 0.08); dot(ctx, GOLD[3]!, w * 0.32, h * 0.43, w * 0.36, 1);
      ball(ctx, ['#23527a', '#3f86b5', '#7cc4e4', '#d6f3ff'], w / 2, h * 0.24, w * 0.34);
      line(ctx, '#e9fbff', w * 0.44, h * 0.32, w * 0.62, h * 0.25, 1);
    },
  },
  telescope: {
    wide: 1.2,
    draw(ctx, w, h) {
      for (const x of [0.2, 0.52, 0.76]) line(ctx, WOOD[x === 0.52 ? 1 : 3]!, w * 0.48, h * 0.5, w * x, h - 1, 3, 3);
      oval(ctx, GOLD[1]!, w * 0.48, h * 0.5, 4);
      line(ctx, GOLD[0]!, w * 0.17, h * 0.63, w * 0.82, h * 0.17, 9, 13); line(ctx, GOLD[2]!, w * 0.17, h * 0.62, w * 0.81, h * 0.15, 6, 9); line(ctx, GOLD[3]!, w * 0.17, h * 0.59, w * 0.79, h * 0.12, 2, 3);
      for (const k of [0.3, 0.72]) oval(ctx, GOLD[0]!, w * (0.17 + 0.65 * k), h * (0.63 - 0.46 * k), 2, 6);
      oval(ctx, '#7cc4e4', w * 0.86, h * 0.15, 3, 6); oval(ctx, '#d6f3ff', w * 0.855, h * 0.13, 1.4, 3);
    },
  },
  globe: {
    wide: 0.75,
    draw(ctx, w, h) {
      for (const s of [-1, 1]) line(ctx, WOOD[2]!, w / 2, h * 0.76, w * (0.5 + s * 0.32), h - 1, 4, 3);
      tube(ctx, WOOD, w * 0.42, h * 0.66, w * 0.16, h * 0.2);
      oval(ctx, GOLD[1]!, w / 2, h * 0.36, w * 0.48, h * 0.35); ball(ctx, ['#1f4a6b', '#2f6e97', '#4c94bd'], w / 2, h * 0.36, w * 0.4);
      for (const [x, y, rx, ry] of [[0.38, 0.27, 5, 4], [0.45, 0.42, 3.5, 5], [0.66, 0.34, 3.5, 5], [0.6, 0.18, 4, 2]] as const) { oval(ctx, '#4d7a35', w * x, h * y, rx, ry); oval(ctx, '#86ab52', w * x - 1, h * y - 1, rx * 0.6, ry * 0.6); }
      dot(ctx, GOLD[3]!, w * 0.47, 0, 3, 3);
    },
  },
  crystals: {
    wide: 1,
    draw(ctx, w, h, seed) {
      for (const [x, tall, half, lean] of [[0.24, 0.55, 5, -7], [0.78, 0.62, 5, 8], [0.5, 0.97, 7, seed * 3 - 3], [0.38, 0.4, 4, -3], [0.65, 0.36, 4, 3]] as const) for (let y = 0; y < h * tall; y++) {
        const k = y / (h * tall);
        const wide = k > 0.72 ? half * (1 - (k - 0.72) / 0.28) : half * (0.75 + k * 0.35);
        const at = w * x + lean * k;
        dot(ctx, VIOLET[1]!, at - wide, h - 2 - y, wide * 2, 1); dot(ctx, VIOLET[3]!, at - wide, h - 2 - y, wide * 0.7, 1); dot(ctx, VIOLET[4]!, at - wide * 0.3, h - 2 - y, 1, 1); dot(ctx, VIOLET[0]!, at + wide * 0.6, h - 2 - y, wide * 0.4, 1);
      }
      for (let i = 0; i < 6; i++) stone(ctx, w * (0.1 + i * 0.16), h - 3, 4, 3, GREYS, i, 0.7);
    },
  },
  lectern: {
    wide: 0.7,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, w * 0.12, h * 0.9, w * 0.76, h * 0.1); dot(ctx, WOOD[4]!, w * 0.12, h * 0.9, w * 0.76, 1);
      tube(ctx, WOOD, w * 0.38, h * 0.3, w * 0.24, h * 0.6);
      for (let y = 0; y < h * 0.24; y++) { const half = w * (0.34 + (y / h) * 0.55); dot(ctx, WOOD[y > h * 0.2 ? 1 : 3]!, w / 2 - half, h * 0.1 + y, half * 2, 1); }
      for (let y = 0; y < h * 0.17; y++) { const half = w * (0.28 + (y / h) * 0.5); dot(ctx, PAPER[2]!, w / 2 - half, h * 0.07 + y, half, 1); dot(ctx, PAPER[1]!, w / 2 + 1, h * 0.07 + y, half - 1, 1); if (y % 2 && y > 1) { dot(ctx, '#8f8468', w / 2 - half + 2, h * 0.07 + y, half - 5, 1); dot(ctx, '#8f8468', w / 2 + 3, h * 0.07 + y, half - 6, 1); } }
      dot(ctx, RED[2]!, w / 2, h * 0.07, 1, h * 0.26);
    },
  },
  books: {
    wide: 0.7,
    draw(ctx, w, h, seed) {
      [0, 1, 2, 3].forEach((k) => { const [x, tall] = [1 + chance(k, seed) * w * 0.2, h / 4]; const y = h - (k + 1) * tall; const long = w * (0.78 - k * 0.05);
        dot(ctx, COVERS[(k + seed) % 5]!, x, y, long, tall); dot(ctx, PAPER[1]!, x + long * 0.12, y + 1, long * 0.88 - 1, tall - 2); dot(ctx, PAPER[0]!, x + long * 0.12, y + tall / 2, long * 0.88 - 1, 1); dot(ctx, 'rgba(255,255,255,.3)', x, y, long, 1); });
    },
  },
  armchair: {
    wide: 0.95,
    draw(ctx, w, h) {
      const G = ['#1d3b2e', '#2b5643', '#3b725a', '#569478'];
      for (const x of [0.12, 0.8]) dot(ctx, WOOD[1]!, w * x, h * 0.88, 4, h * 0.12);
      for (let y = 0; y < h * 0.6; y++) { const half = w * 0.36 * Math.min(1, Math.sqrt((y + 1) / (h * 0.12))); dot(ctx, G[1]!, w / 2 - half, y, half * 2, 1); dot(ctx, G[2]!, w / 2 - half + 2, y + 1, half * 1.2, 1); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dot(ctx, G[0]!, w * (0.32 + i * 0.17), h * (0.13 + j * 0.13), 2, 2);
      dot(ctx, G[3]!, w * 0.2, h * 0.54, w * 0.6, h * 0.1); dot(ctx, G[2]!, w * 0.2, h * 0.62, w * 0.6, h * 0.08); dot(ctx, G[0]!, w * 0.14, h * 0.7, w * 0.72, h * 0.19); dot(ctx, G[1]!, w * 0.16, h * 0.71, w * 0.68, h * 0.15);
      for (const x of [0.02, 0.78]) { dot(ctx, G[1]!, w * x, h * 0.42, w * 0.2, h * 0.47); dot(ctx, G[2]!, w * x, h * 0.42, w * 0.08, h * 0.47); oval(ctx, G[3]!, w * (x + 0.1), h * 0.42, w * 0.1, 4); }
    },
  },
  ladder: {
    wide: 0.6,
    draw(ctx, w, h) {
      for (let y = h * 0.07; y < h; y += 8) { dot(ctx, WOOD[3]!, w * 0.12, y, w * 0.76, 3); dot(ctx, WOOD[1]!, w * 0.12, y + 2, w * 0.76, 1); }
      for (const x of [0.06, 0.78]) { dot(ctx, WOOD[2]!, w * x, 0, 4, h); dot(ctx, WOOD[4]!, w * x, 0, 1, h); }
    },
  },
  plant: {
    wide: 0.85,
    draw(ctx, w, h, seed) {
      for (let i = 0; i < 15; i++) { const turn = -Math.PI / 2 + (i / 14 - 0.5) * 2.7; const long = h * (0.34 + chance(i, seed) * 0.14); line(ctx, BUSH[1 + (i % 4)]!, w / 2, h * 0.66, w / 2 + Math.cos(turn) * long, h * 0.56 + Math.sin(turn) * long, 5, 2); }
      for (let y = 0; y < h * 0.34; y++) { const half = w * (0.27 - (y / h) * 0.28); tube(ctx, CLAY, w / 2 - half, h * 0.66 + y, half * 2, 1); }
      dot(ctx, CLAY[1]!, w * 0.2, h * 0.63, w * 0.6, 4); dot(ctx, CLAY[3]!, w * 0.2, h * 0.63, w * 0.6, 1);
    },
  },
  urn: {
    wide: 0.55,
    draw(ctx, w, h) {
      for (let y = 0; y < h; y++) { const k = y / h; const half = w * (k < 0.1 ? 0.3 : k < 0.22 ? 0.19 : k < 0.9 ? 0.2 + 0.27 * Math.sin(((k - 0.22) / 0.72) * Math.PI) : 0.24); tube(ctx, CLAY, w / 2 - half, y, half * 2, 1); }
      for (const [y, half] of [[0.42, 0.4], [0.62, 0.45]] as const) dot(ctx, '#2a1f1a', w * (0.5 - half), h * y, w * half * 2, 1);
      for (let i = 0; i < 6; i++) dot(ctx, '#2a1f1a', w * (0.12 + i * 0.13), h * (i % 2 ? 0.49 : 0.54), 2, 2);
      dot(ctx, CLAY[3]!, w * 0.2, 0, w * 0.6, 1);
    },
  },
  dummy: {
    wide: 0.95,
    draw(ctx, w, h) {
      const x = w / 2;
      dot(ctx, WOOD[1]!, x - 2, h * 0.6, 4, h * 0.4); for (const s of [-1, 1]) line(ctx, WOOD[1]!, x, h * 0.86, x + s * w * 0.26, h - 2, 3);
      dot(ctx, WOOD[2]!, 0, h * 0.34, w, 4); dot(ctx, WOOD[4]!, 0, h * 0.34, w, 1);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) line(ctx, STRAW[i % 4]!, x + s * w * 0.42, h * 0.36, x + s * w * 0.49, h * (0.3 + i * 0.025), 1);
      for (let y = 0; y < h * 0.44; y++) tube(ctx, SACK, x - w * 0.2 + (y > h * 0.36 ? 2 : 0), h * 0.27 + y, w * 0.4 - (y > h * 0.36 ? 4 : 0), 1);
      dot(ctx, WOOD[0]!, x - w * 0.2, h * 0.5, w * 0.4, 2); line(ctx, '#3a2b1c', x - 4, h * 0.36, x + 3, h * 0.46, 1);
      ball(ctx, SACK, x, h * 0.13, w * 0.17); for (const s of [-3, 2]) { dot(ctx, '#3a2b1c', x + s, h * 0.11, 2, 2); } dot(ctx, '#3a2b1c', x - 3, h * 0.18, 6, 1);
      dot(ctx, WOOD[1]!, x - w * 0.11, h * 0.23, w * 0.22, 2);
      line(ctx, WOOD[3]!, x + 2, h * 0.42, x + w * 0.34, h * 0.24, 1); dot(ctx, '#d9d4c6', x + w * 0.31, h * 0.21, 3, 4);
    },
  },
  target: {
    wide: 0.95,
    draw(ctx, w, h) {
      for (const s of [-1, 1]) line(ctx, WOOD[1]!, w / 2 + s * w * 0.12, h * 0.2, w / 2 + s * w * 0.38, h - 1, 4);
      const y = h * 0.42;
      oval(ctx, STRAW[0]!, w / 2, y, w * 0.47); for (const [r, c] of [[0.43, '#ece5cf'], [0.34, '#2f2d2b'], [0.26, '#2f6e97'], [0.18, RED[3]!], [0.08, GOLD[3]!]] as const) oval(ctx, c, w / 2, y, w * r);
      for (const [x, dy] of [[0.55, -2], [0.36, 6]] as const) { line(ctx, WOOD[4]!, w * x, y + dy, w * x + 8, y + dy - 5, 1); dot(ctx, '#f3ead2', w * x + 7, y + dy - 8, 3, 3); }
    },
  },
  bell: {
    wide: 0.95,
    draw(ctx, w, h) {
      for (const x of [0.06, 0.82]) { dot(ctx, WOOD[2]!, w * x, h * 0.08, 5, h * 0.92); dot(ctx, WOOD[4]!, w * x, h * 0.08, 1, h * 0.92); }
      dot(ctx, WOOD[1]!, 0, h * 0.06, w, 6); dot(ctx, WOOD[4]!, 0, h * 0.06, w, 2);
      for (let y = 0; y < h * 0.3; y++) { const k = y / (h * 0.3); const half = w * (0.1 + 0.05 * Math.sqrt(k) + (k > 0.7 ? (k - 0.7) * 0.4 : 0) + k * 0.06); tube(ctx, GOLD, w / 2 - half, h * 0.16 + y, half * 2, 1); }
      dot(ctx, IRON[2]!, w / 2 - 1, h * 0.1, 3, h * 0.07); oval(ctx, IRON[1]!, w / 2, h * 0.485, 3);
      line(ctx, STRAW[2]!, w / 2, h * 0.5, w / 2 + 2, h * 0.76, 1); dot(ctx, STRAW[1]!, w / 2 + 1, h * 0.76, 3, 4);
    },
  },
  spikes: {
    wide: 1.05,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, 0, h * 0.72, w, 5); dot(ctx, WOOD[4]!, 0, h * 0.72, w, 1);
      for (let i = 0; i < 5; i++) {
        const [x, lean] = [w * (0.12 + i * 0.19), i % 2 ? 4 : -4];
        line(ctx, WOOD[1]!, x - lean, h - 1, x + lean, h * 0.16, 6); line(ctx, WOOD[3]!, x - lean - 1, h - 1, x + lean - 1, h * 0.16, 2);
        line(ctx, '#d9c39a', x + lean, h * 0.2, x + lean * 1.4, 1, 5, 1);
      }
      for (const x of [0.2, 0.6]) dot(ctx, RED[1]!, w * x, h * 0.2, 3, 5);
    },
  },
  spectators: {
    wide: 1.15,
    draw(ctx, w, h, seed) {
      const tier = (y: number, tall: number, v: number) => { dot(ctx, GREYS[v]!, 0, y, w, tall); dot(ctx, GREYS[v + 2]!, 0, y, w, 2); for (let x = 9 + v * 4; x < w; x += 17) dot(ctx, GREYS[v - 1]!, x, y + 2, 1, tall); };
      const row = (y: number, n: number, k: number) => { for (let i = 0; i < n; i++) {
        const [x, up] = [(w * (i + 0.5)) / n, chance(i, k, seed) * 3];
        const color = COVERS[Math.floor(chance(i, k, seed, 7) * 5)]!;
        if (chance(i, seed, k + 5) > 0.55) for (const s of [-1, 1]) line(ctx, color, x + s * 4, y - 8 - up, x + s * 5, y - 18 - up, 2);
        dot(ctx, color, x - 5, y - 10 - up, 10, 10 + up); dot(ctx, 'rgba(255,255,255,.2)', x - 5, y - 10 - up, 3, 10 + up);
        oval(ctx, SKINS[Math.floor(chance(i, seed, k) * 4)]!, x, y - 14 - up, 3.8, 4.2); dot(ctx, ['#2b1c12', '#6b4a26', '#8d8a80'][Math.floor(chance(k, i, seed) * 3)]!, x - 3.5, y - 18.5 - up, 7, 3);
        dot(ctx, '#2b1c12', x - 2, y - 14 - up, 1, 1); dot(ctx, '#2b1c12', x + 2, y - 14 - up, 1, 1);
      } };
      row(h * 0.52, 3, 1); tier(h * 0.52, h * 0.48, 2); row(h * 0.82, 4, 2); tier(h * 0.82, h * 0.18, 3);
    },
  },
  reeds: {
    wide: 1,
    draw(ctx, w, h, seed) {
      for (let i = 0; i < 30; i++) { const x = w * (0.12 + chance(i, seed) * 0.76); line(ctx, ['#3c5a28', '#557a34', '#7a9a45', '#9cb45c'][i % 4]!, x, h - 1, x + (chance(i, seed, 3) - 0.5) * 12, h * (0.12 + chance(i, seed, 2) * 0.5), 2, 1); }
      for (let i = 0; i < 6; i++) { const [x, y] = [w * (0.18 + i * 0.13), h * (0.04 + chance(i, seed, 5) * 0.22)]; line(ctx, '#557a34', x, h - 1, x, y + 4, 1); dot(ctx, '#5a3819', x - 1, y, 3, 9); dot(ctx, '#8a5c30', x - 1, y, 1, 9); }
    },
  },
  log: {
    wide: 1.15,
    draw(ctx, w, h) {
      for (let y = 0; y < h * 0.84; y++) dot(ctx, WOOD[Math.max(0, 3 - Math.floor(Math.abs(y / (h * 0.84) - 0.25) * 5))]!, w * 0.1, h * 0.12 + y, w * 0.82, 1);
      for (let i = 0; i < 16; i++) dot(ctx, WOOD[i % 2]!, w * (0.16 + chance(i, 1) * 0.6), h * (0.2 + chance(i, 2) * 0.65), 6, 1);
      for (let i = 0; i < 20; i++) dot(ctx, i % 2 ? '#5b7a3a' : '#7d9c4b', w * (0.2 + chance(i, 3) * 0.55), h * (0.1 + chance(i, 4) * 0.12), 4, 2);
      line(ctx, WOOD[1]!, w * 0.36, h * 0.2, w * 0.3, 0, 4, 3);
      oval(ctx, WOOD[1]!, w * 0.88, h * 0.54, w * 0.09, h * 0.43); oval(ctx, '#c79a62', w * 0.885, h * 0.54, w * 0.07, h * 0.36); oval(ctx, '#a87b48', w * 0.885, h * 0.54, w * 0.045, h * 0.23); oval(ctx, '#c79a62', w * 0.885, h * 0.54, w * 0.025, h * 0.12);
    },
  },
  signpost: {
    wide: 0.95,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, w * 0.45, 0, 5, h); dot(ctx, WOOD[3]!, w * 0.45, 0, 1, h);
      for (const [y, s, c] of [[0.1, 1, 4], [0.32, -1, 3]] as const) {
        const [x0, long] = [s > 0 ? w * 0.22 : w * 0.12, w * 0.6];
        dot(ctx, WOOD[c]!, x0, h * y, long, 9); dot(ctx, WOOD[0]!, x0, h * y + 8, long, 1);
        for (let i = 0; i < 5; i++) dot(ctx, WOOD[c]!, s > 0 ? x0 + long + i : x0 - 1 - i, h * y + i, 1, 9 - i * 2);
        for (let i = 0; i < 5; i++) dot(ctx, WOOD[0]!, x0 + 4 + i * 4, h * y + 3 + (i % 2), 3, 2);
      }
      for (const s of [-1, 1]) stone(ctx, w * (0.5 + s * 0.12), h - 3, 5, 3.5, GREYS, s + 3, 0.7);
    },
  },
  sacks: {
    wide: 0.95,
    draw(ctx, w, h) {
      const sack = (x: number, foot: number, r: number, tall: number) => {
        for (let y = 0; y < tall; y++) { const k = y / tall; const half = r * (k < 0.18 ? 0.45 - k : 0.55 + 0.45 * Math.sin(((k - 0.18) / 0.82) * Math.PI * 0.62)); tube(ctx, SACK, x - half, foot - tall + y, half * 2, 1); }
        dot(ctx, WOOD[0]!, x - r * 0.32, foot - tall * 0.84, r * 0.64, 2);
      };
      sack(w * 0.74, h - 1, w * 0.23, h * 0.8); sack(w * 0.3, h - 1, w * 0.27, h * 0.96);
      dot(ctx, SACK[0]!, w * 0.2, h * 0.52, w * 0.18, 1); dot(ctx, SACK[0]!, w * 0.24, h * 0.6, w * 0.12, 1);
    },
  },
  well: {
    wide: 1.2,
    draw(ctx, w, h) {
      for (const x of [0.16, 0.78]) { dot(ctx, WOOD[2]!, w * x, h * 0.16, 4, h * 0.55); dot(ctx, WOOD[4]!, w * x, h * 0.16, 1, h * 0.55); }
      for (let y = 0; y < h * 0.24; y++) { const half = w * (0.18 + (y / (h * 0.24)) * 0.32); dot(ctx, y % 5 === 4 ? WOOD[0]! : RED[1 + (Math.floor(y / 5) % 2)]!, w / 2 - half, y, half * 2, 1); }
      dot(ctx, WOOD[1]!, w * 0.18, h * 0.36, w * 0.64, 4); dot(ctx, STRAW[2]!, w * 0.5, h * 0.38, 1, h * 0.13);
      dot(ctx, WOOD[2]!, w * 0.44, h * 0.5, 8, 8); dot(ctx, IRON[3]!, w * 0.44, h * 0.52, 8, 1);
      oval(ctx, '#14171a', w / 2, h * 0.64, w * 0.4, 4);
      dot(ctx, GREYS[1]!, w * 0.08, h * 0.65, w * 0.84, h * 0.35);
      for (let j = 0; j < 3; j++) for (let i = -1; i < 5; i++) { const x = w * 0.08 + i * 10 + (j % 2) * 5; const [a, b] = [Math.max(w * 0.08 + 1, x), Math.min(w * 0.92 - 1, x + 9)]; if (b > a) { dot(ctx, GREYS[2 + Math.floor(chance(i, j, 3) * 3)]!, a, h * (0.67 + j * 0.11), b - a, h * 0.1); dot(ctx, 'rgba(255,255,255,.22)', a, h * (0.67 + j * 0.11), b - a, 1); } }
    },
  },
  baskets: {
    wide: 0.95,
    draw(ctx, w, h) {
      const basket = (x: number, r: number, tall: number, n: number) => {
        for (let i = 0; i < 7; i++) fruit(ctx, n, x + (i - 3) * r * 0.28, h - tall - 1 - (i % 2) * 2, 3);
        for (let y = 0; y < tall; y++) { const half = r * (1 - (y / tall) * 0.22); for (let i = -Math.round(half); i < half; i++) dot(ctx, STRAW[(Math.floor((x + i) / 3) + Math.floor(y / 2)) % 2 ? 2 : 1]!, x + i, h - tall + y); }
        dot(ctx, STRAW[3]!, x - r, h - tall, r * 2, 2);
      };
      basket(w * 0.73, w * 0.24, h * 0.56, 1); basket(w * 0.29, w * 0.27, h * 0.66, 0);
    },
  },
  lampPost: {
    wide: 0.6,
    draw(ctx, w, h) {
      const x = w / 2;
      dot(ctx, IRON[1]!, x - 6, h - 5, 12, 5); dot(ctx, IRON[3]!, x - 6, h - 5, 12, 1);
      tube(ctx, IRON, x - 2, h * 0.2, 5, h * 0.8 - 4); for (const y of [0.3, 0.8]) dot(ctx, IRON[3]!, x - 4, h * y, 8, 2);
      dot(ctx, IRON[1]!, x - 7, h * 0.05, 14, h * 0.15); dot(ctx, '#ffb52e', x - 5, h * 0.065, 10, h * 0.12); dot(ctx, '#fff0b0', x - 2, h * 0.085, 4, h * 0.09); dot(ctx, IRON[1]!, x, h * 0.05, 1, h * 0.15);
      for (let y = 0; y < h * 0.05; y++) dot(ctx, IRON[2]!, x - 3 - y, y, 6 + y * 2, 1);
    },
  },
  flowers: {
    wide: 1,
    draw(ctx, w, h, seed) {
      for (let i = 0; i < 24; i++) { const x = w * (0.1 + chance(i, seed) * 0.8); line(ctx, BUSH[1 + (i % 4)]!, x, h - 1, x + (chance(i, 2) - 0.5) * 6, h * (0.35 + chance(i, 3) * 0.4), 2, 1); }
      for (let i = 0; i < 11; i++) { const [x, y] = [w * (0.12 + i * 0.076), h * (0.12 + chance(i, seed, 4) * 0.45)]; oval(ctx, ['#c8433f', '#e9b93a', '#f2efe6', '#9a62c4'][(i + seed) % 4]!, x, y, 2.6); dot(ctx, i % 4 === 1 ? '#8a5c30' : '#f7dd6b', x, y, 1, 1); }
    },
  },
  hay: {
    wide: 1.15,
    draw(ctx, w, h) {
      for (let y = 0; y < h; y++) { const half = w * 0.48 * Math.sqrt(1 - (1 - (y + 1) / (h + 1)) ** 2); dot(ctx, STRAW[1]!, w / 2 - half, y, half * 2, 1); }
      for (let i = 0; i < 230; i++) { const [y, k] = [h * (0.06 + chance(i, 1) * 0.92), chance(i, 2) * 2 - 1]; const half = w * 0.45 * Math.sqrt(1 - (1 - y / h) ** 2); const x = w / 2 + k * half; line(ctx, STRAW[k < -0.1 ? 2 + (i % 2) : i % 3]!, x, y, x + (chance(i, 3) - 0.5) * 7, y + 5, 1); }
    },
  },
};

export const barsPicture = () => once('bars', () => {
  const [c, ctx] = doubled(20, 84);
  for (let x = 1; x < 20; x += 5) block(ctx, IRON[2]!, x, 0, 2.2, 84, 1, 0.34, 0.2);
  for (const y of [2, 40, 78]) block(ctx, IRON[1]!, 0, y, 20, 4, 1, 0.34, 0.2);
  return c;
});

// ---------- from above, one square of 32 dots ----------

export const PLACE_ABOVES: Partial<Record<Thing, (ctx: Ctx, shape: number, joins: readonly [boolean, boolean, boolean, boolean]) => void>> = {
  alchemy(ctx, which, joins) {
    top(ctx, WOOD[0]!, '#7d5733', '#a2774a', joins, 2);
    for (const [x, y] of [[12, 22], [22, 9]] as const) soft(ctx, '#140a05', x, y, 6, 4, 0.45);
    const bottle = (color: string, x: number, y: number) => { disc(ctx, '#26323a', x, y, 3.6); disc(ctx, color, x, y, 2.6); disc(ctx, '#f2fbff', x - 0.9, y - 1.1, 0.8); };
    if (which === 0) { bottle('#58c24a', 9, 10); bottle('#c9493f', 22, 21); bottle('#3f86d5', 23, 9); open(ctx, 12, 21); }
    if (which === 1) {
      disc(ctx, GOLD[0]!, 11, 11, 5); disc(ctx, GOLD[2]!, 11, 11, 4); disc(ctx, '#57227a', 11, 11, 2.8); bottle('#e6b52f', 23, 12);
      block(ctx, PAPER[2]!, 14, 19, 11, 7, 1, 0, 0.1);
      for (const y of [20.5, 22.5, 24.5]) brush(ctx, '#8f8468', 0.7, 15.5, y, 23, y);
      brush(ctx, '#e9e2d0', 1, 8, 24, 12, 19);
    }
    if (which === 2) {
      for (const [i, c] of ['#c9493f', '#58c24a', '#3f86d5'].entries()) bottle(c, 8 + i * 8, 8);
      disc(ctx, IRON[1]!, 11, 21, 5); disc(ctx, IRON[3]!, 11, 21, 4); disc(ctx, '#6fd14b', 11, 21, 2.6);
      disc(ctx, '#ece5cf', 23, 22, 4, 3.6); for (const x of [21.6, 24.4]) disc(ctx, '#2b2620', x, 22, 1.1);
    }
  },
  desk(ctx, which, joins) {
    top(ctx, WOOD[0]!, '#94683c', '#bd9056', joins, 2);
    block(ctx, '#2f4f3f', 6, 7, 20, 18, 1.5, 0, 0);
    block(ctx, '#3e6653', 7, 8, 18, 16, 1, 0.12, 0.16);
    open(ctx, 15, 17);
    shut(ctx, COVERS[which % 5]!, 8 + which * 2, 7);
    disc(ctx, GOLD[1]!, 24, 9, 3.4); disc(ctx, '#ffe79a', 24, 9, 2.2);
    disc(ctx, '#16181c', 24.5, 23, 1.8);
    brush(ctx, '#f2efe6', 1.2, 25, 22, 28.5, 16);
  },
  fruit(ctx, which) {
    block(ctx, WOOD[1]!, 3, 3, 26, 26, 2, 0, 0);
    fill(ctx, WOOD[4]!, 3, 3, 26, 2);
    fill(ctx, WOOD[3]!, 3, 3, 2, 26);
    block(ctx, '#2a1b10', 6, 6, 20, 20, 1, 0, 0);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) fruit(ctx, which, 8.5 + i * 5 + (j % 2), 8.5 + j * 5, 3);
  },
  cauldron(ctx) { oval(ctx, '#ff7a22', m, m + 1, 13, 12); oval(ctx, IRON[0]!, m, m, 12); oval(ctx, IRON[3]!, m, m, 11); oval(ctx, '#2c6b2a', m, m, 9); oval(ctx, '#58b53e', m - 1, m - 1, 7); for (const [x, y, r] of [[13, 13, 2], [19, 17, 2.4], [15, 20, 1.6]] as const) { oval(ctx, '#a4ec82', x, y, r); dot(ctx, '#ecffe0', x - 1, y - 1, 1, 1); } },
  magicCircle(ctx) {
    soft(ctx, '#7846dc', m, m, 16, 16, 0.55);
    const ring = (r: number, color: string, thick: number) => stroke(ctx, color, thick, Array.from({ length: 41 }, (_, i) => [m + Math.cos((i / 40) * Math.PI * 2) * r, m + Math.sin((i / 40) * Math.PI * 2) * r] as const));
    ring(14, VIOLET[2]!, 1.8);
    ring(10.5, VIOLET[3]!, 0.9);
    const at = (i: number) => [m + Math.cos(-Math.PI / 2 + (i * Math.PI * 2) / 5) * 10, m + Math.sin(-Math.PI / 2 + (i * Math.PI * 2) / 5) * 10] as const;
    stroke(ctx, VIOLET[4]!, 0.8, [0, 2, 4, 1, 3, 0].map(at));
    for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2 + 0.4; disc(ctx, VIOLET[4]!, m + Math.cos(t) * 12.4, m + Math.sin(t) * 12.4, 0.9); }
  },
  crystalBall(ctx) { for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; oval(ctx, VIOLET[i % 2]!, m + Math.cos(t) * 8, m + Math.sin(t) * 8, 3); } oval(ctx, VIOLET[1]!, m, m, 9); oval(ctx, GOLD[1]!, m, m, 7); ball(ctx, ['#23527a', '#3f86b5', '#7cc4e4', '#d6f3ff'], m, m, 6); },
  telescope(ctx) { for (const [x, y] of [[8, 24], [24, 26], [20, 7]] as const) line(ctx, WOOD[1]!, m, m, x, y, 2); line(ctx, GOLD[0]!, 6, 23, 25, 8, 7, 10); line(ctx, GOLD[2]!, 6, 22, 25, 7, 5, 7); line(ctx, GOLD[3]!, 6, 20, 24, 6, 1, 2); oval(ctx, '#7cc4e4', 26, 7, 3.4); },
  globe(ctx) { oval(ctx, GOLD[0]!, m, m, 11); oval(ctx, GOLD[2]!, m, m, 10); ball(ctx, ['#1f4a6b', '#2f6e97', '#4c94bd'], m, m, 8.5); for (const [x, y, r] of [[13, 13, 2.8], [19, 18, 3], [18, 11, 1.8]] as const) { oval(ctx, '#4d7a35', x, y, r); oval(ctx, '#86ab52', x - 0.5, y - 0.5, r * 0.6); } },
  crystals(ctx, shape) { for (const [i, [x, y, r]] of ([[15, 17, 8], [23, 11, 5], [9, 10, 5], [23, 23, 4]] as const).entries()) { const t = i * 2 + shape; for (let k = 0; k < 6; k++) { const a = t + (k * Math.PI) / 3; line(ctx, VIOLET[k % 3 ? 1 : 3]!, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 2); } oval(ctx, VIOLET[4]!, x, y, r * 0.3); } },
  lectern(ctx) { dot(ctx, WOOD[1]!, 8, 7, 16, 19); dot(ctx, WOOD[3]!, 6, 8, 20, 14); dot(ctx, WOOD[4]!, 6, 8, 20, 1); open(ctx, 15, 15); dot(ctx, RED[2]!, 16, 19, 1, 6); },
  books(ctx, shape) { shut(ctx, COVERS[shape]!, 6, 7, 12, 9); shut(ctx, COVERS[shape + 1]!, 9, 15, 13, 9); shut(ctx, COVERS[(shape + 3) % 5]!, 16, 9, 9, 7); },
  armchair(ctx) { const G = ['#1d3b2e', '#2b5643', '#3b725a', '#569478']; dot(ctx, G[0]!, 4, 4, 24, 24); dot(ctx, G[2]!, 5, 5, 22, 6); dot(ctx, G[3]!, 5, 5, 22, 1); for (const x of [5, 22]) { dot(ctx, G[2]!, x, 11, 5, 15); dot(ctx, G[3]!, x, 11, 1, 15); } dot(ctx, G[1]!, 11, 12, 10, 14); dot(ctx, G[3]!, 11, 12, 10, 2); for (const x of [10, 16, 21]) dot(ctx, G[0]!, x, 7, 1, 2); },
  ladder(ctx) { for (let y = 5; y < 28; y += 5) dot(ctx, WOOD[3]!, 9, y, 14, 2); for (const x of [7, 22]) { dot(ctx, WOOD[1]!, x, 2, 3, 28); dot(ctx, WOOD[4]!, x, 2, 1, 28); } },
  plant(ctx, shape) { oval(ctx, CLAY[1]!, m, m, 7); for (let i = 0; i < 13; i++) { const t = (i / 13) * Math.PI * 2 + shape; line(ctx, BUSH[1 + (i % 4)]!, m, m, m + Math.cos(t) * 12, m + Math.sin(t) * 12, 4, 1); } oval(ctx, BUSH[4]!, m, m, 2.4); },
  urn(ctx) { ball(ctx, CLAY, m, m, 9); oval(ctx, CLAY[3]!, m, m, 5); oval(ctx, '#2a1610', m, m, 3.4); },
  dummy(ctx) { dot(ctx, WOOD[1]!, 3, 14, 26, 4); dot(ctx, WOOD[4]!, 3, 14, 26, 1); for (const x of [3, 26]) for (let i = 0; i < 3; i++) dot(ctx, STRAW[1 + i]!, x, 13 + i * 2, 3, 1); oval(ctx, SACK[0]!, m, m, 7.5, 6); oval(ctx, SACK[1]!, m, m, 6.5, 5); ball(ctx, SACK, m, m, 4.6); },
  target(ctx) { for (const x of [8, 22]) dot(ctx, WOOD[1]!, x, 9, 2, 18); dot(ctx, STRAW[0]!, 3, 12, 26, 7); [['#ece5cf', 4], ['#2f2d2b', 7], ['#2f6e97', 10], [RED[3]!, 13], [GOLD[3]!, 15]].forEach(([c, x]) => dot(ctx, c as string, x as number, 17, 32 - (x as number) * 2, 3)); dot(ctx, STRAW[2]!, 3, 12, 26, 1); line(ctx, WOOD[4]!, 18, 20, 21, 27, 1); },
  bell(ctx) { dot(ctx, WOOD[1]!, 2, 13, 28, 6); dot(ctx, WOOD[4]!, 2, 13, 28, 1); oval(ctx, GOLD[0]!, m, m, 9); oval(ctx, GOLD[1]!, m, m, 8); oval(ctx, GOLD[2]!, m, m, 5.5); oval(ctx, GOLD[3]!, m - 1, m - 1, 3); dot(ctx, WOOD[2]!, 13, 14, 6, 4); },
  bars(ctx, _, [left, right, up, down]) {
    const go = [left, right, up, down].some(Boolean) ? [left, right, up, down] : [true, true, false, false];
    const from = [[0, m], [m, m], [m, 0], [m, m]] as const;
    go.forEach((on, k) => {
      if (!on) return;
      const [x, y] = from[k]!;
      const flat = k < 2;
      fill(ctx, IRON[1]!, flat ? x : x - 2, flat ? y - 2 : y, flat ? m : 4, flat ? 4 : m);
      for (let i = 2; i < m; i += 5) disc(ctx, IRON[5]!, flat ? x + i : x, flat ? y : y + i, 1.3);
    });
  },
  blood(ctx, which) {
    for (let i = 0; i < 9; i++) disc(ctx, i < 5 ? '#6e1216' : '#8c1a1e', m + (chance(i, which, 1) - 0.5) * 13, m + (chance(i, which, 2) - 0.5) * 11, 3 + chance(i, which, 3) * 4, 2.5 + chance(i, 4) * 3);
    for (let i = 0; i < 12; i++) disc(ctx, '#6e1216', 3 + chance(i, which, 5) * 26, 3 + chance(i, which, 6) * 26, 0.6 + chance(i, 7));
    soft(ctx, '#ffffff', m - 3, m - 3, 4, 2.5, 0.22);
  },
  spikes(ctx) { dot(ctx, WOOD[1]!, 2, 13, 28, 5); dot(ctx, WOOD[4]!, 2, 13, 28, 1); for (let i = 0; i < 5; i++) { const [x, s] = [5 + i * 5.5, i % 2 ? 1 : -1]; line(ctx, WOOD[1]!, x, m - s * 8, x, m + s * 6, 4); line(ctx, WOOD[3]!, x - 1, m - s * 8, x - 1, m + s * 6, 1); line(ctx, '#e6d3ac', x, m + s * 6, x, m + s * 12, 3, 1); } },
  spectators(ctx, shape) {
    for (const [y, v] of [[1, 2], [16, 3]] as const) { dot(ctx, GREYS[v]!, 0, y, S, 15); dot(ctx, GREYS[v + 2]!, 0, y, S, 1); dot(ctx, GREYS[0]!, 0, y + 14, S, 1); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const [x, y] = [6 + i * 10 + j * 1.5 - (j && i === 2 ? 2 : 0), 8 + j * 15]; oval(ctx, COVERS[Math.floor(chance(i, j, shape, 3) * 5)]!, x, y, 4.6, 3.4); oval(ctx, ['#2b1c12', '#6b4a26', '#8d8a80'][Math.floor(chance(j, i, shape) * 3)]!, x, y - 1, 2.8); oval(ctx, SKINS[(i + j + shape) % 4]!, x, y + 1.5, 1.6, 1); }
  },
  reeds(ctx, shape) { for (let i = 0; i < 26; i++) { const [x, y] = [5 + chance(i, shape, 1) * 22, 5 + chance(i, shape, 2) * 22]; line(ctx, ['#3c5a28', '#557a34', '#7a9a45', '#9cb45c'][i % 4]!, x, y, x + (chance(i, 3) - 0.5) * 9, y - 6, 2, 1); } for (let i = 0; i < 7; i++) dot(ctx, '#6d4520', 6 + chance(i, shape, 4) * 20, 5 + chance(i, shape, 5) * 20, 2, 4); },
  log(ctx) { dot(ctx, WOOD[0]!, 1, 10, 29, 13); for (let k = 0; k < 4; k++) dot(ctx, WOOD[[2, 4, 3, 1][k]!]!, 2, 11 + k * 3, 26, 3); for (let i = 0; i < 9; i++) dot(ctx, i % 2 ? '#5b7a3a' : '#7d9c4b', 4 + chance(i, 1) * 18, 11 + chance(i, 2) * 5, 4, 2); dot(ctx, '#c79a62', 27, 11, 3, 11); line(ctx, WOOD[1]!, 11, 11, 7, 5, 3, 2); },
  lilies(ctx, which) {
    for (let i = 0; i < 5; i++) {
      const [x, y] = [6 + chance(i, which, 1) * 20, 6 + chance(i, which, 2) * 20];
      disc(ctx, '#2c5a35', x + 0.5, y + 1, 4.8, 4);
      disc(ctx, '#4f8a4c', x, y, 4.4, 3.6);
      brush(ctx, '#2c5a35', 0.8, x, y, x + 4, y - 2);
      if (i !== 1 && i !== 3) continue;
      for (let k = 0; k < 5; k++) disc(ctx, '#f0b8cf', x - 1 + Math.cos(k * 1.26) * 1.6, y - 1 + Math.sin(k * 1.26) * 1.6, 1.5);
      disc(ctx, '#ffffff', x - 1, y - 1, 1.3);
      disc(ctx, '#f7dd6b', x - 1, y - 1, 0.6);
    }
  },
  signpost(ctx) { dot(ctx, WOOD[3]!, 7, 9, 20, 5); dot(ctx, WOOD[4]!, 7, 9, 20, 1); for (let i = 0; i < 3; i++) dot(ctx, WOOD[3]!, 27 + i, 10 + i, 1, 4 - i * 2 || 1); dot(ctx, WOOD[2]!, 5, 18, 19, 5); dot(ctx, WOOD[4]!, 5, 18, 19, 1); for (let i = 0; i < 3; i++) dot(ctx, WOOD[2]!, 4 - i, 19 + i, 1, 4 - i * 2 || 1); for (let i = 0; i < 4; i++) { dot(ctx, WOOD[0]!, 10 + i * 4, 11, 2, 1); dot(ctx, WOOD[0]!, 8 + i * 4, 20, 2, 1); } oval(ctx, WOOD[0]!, m, m, 3); oval(ctx, WOOD[4]!, m, m, 2); },
  sacks(ctx) { for (const [x, y, r] of [[22, 11, 7], [11, 14, 8], [20, 23, 6.5]] as const) { oval(ctx, WOOD[0]!, x + 0.5, y + 1, r); ball(ctx, SACK, x, y, r); oval(ctx, SACK[0]!, x, y, 2.2); oval(ctx, SACK[3]!, x, y, 1.2); } },
  well(ctx) { oval(ctx, '#37342f', m, m, 14.5); for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; oval(ctx, GREYS[2 + (i % 3)]!, m + Math.cos(t) * 11, m + Math.sin(t) * 11, 3.4, 3); } oval(ctx, '#14171a', m, m, 8); oval(ctx, '#234b63', m, m + 1, 6); dot(ctx, '#7cb4cf', m - 3, m - 1, 4, 1); dot(ctx, WOOD[1]!, 1, 14, 30, 4); dot(ctx, WOOD[4]!, 1, 14, 30, 1); dot(ctx, STRAW[2]!, 14, 13, 4, 6); },
  baskets(ctx) { for (const [x, y, r, n] of [[11, 12, 8, 0], [21, 21, 7.5, 1]] as const) { oval(ctx, STRAW[0]!, x, y, r); oval(ctx, STRAW[2]!, x, y, r - 1); oval(ctx, '#3a2912', x, y, r - 2.5); for (let i = 0; i < 6; i++) fruit(ctx, n, x + Math.cos(i * 1.2) * (r - 4.6), y + Math.sin(i * 1.2) * (r - 4.6), 2.3); } },
  lampPost(ctx) { oval(ctx, 'rgba(255,200,90,.28)', m, m, 13); dot(ctx, IRON[1]!, 9, 9, 14, 14); dot(ctx, IRON[3]!, 9, 9, 14, 1); dot(ctx, '#ffb52e', 11, 11, 10, 10); oval(ctx, '#fff0b0', m, m, 3.6); dot(ctx, IRON[1]!, 15, 9, 2, 14); dot(ctx, IRON[1]!, 9, 15, 14, 2); },
  flowers(ctx, shape) { for (let i = 0; i < 18; i++) oval(ctx, BUSH[1 + (i % 3)]!, 5 + chance(i, shape, 1) * 22, 5 + chance(i, shape, 2) * 22, 2.6, 2); for (let i = 0; i < 12; i++) { const [x, y] = [5 + chance(i, shape, 3) * 22, 5 + chance(i, shape, 4) * 22]; oval(ctx, ['#c8433f', '#e9b93a', '#f2efe6', '#9a62c4'][i % 4]!, x, y, 2.2); dot(ctx, i % 4 === 1 ? '#8a5c30' : '#f7dd6b', x, y, 1, 1); } },
  hay(ctx) { oval(ctx, STRAW[0]!, m, m, 14, 13); oval(ctx, STRAW[1]!, m, m, 13, 12); for (let i = 0; i < 90; i++) { const [t, far] = [chance(i, 1) * 6.3, Math.sqrt(chance(i, 2)) * 11]; const [x, y] = [m + Math.cos(t) * far, m + Math.sin(t) * far]; line(ctx, STRAW[1 + (i % 3)]!, x, y, x + Math.cos(t) * 4, y + Math.sin(t) * 3, 1); } },
};

// ---------- the floors ----------

export const PLACE_GROUNDS: Partial<Record<Ground, Painter>> = {
  tiles(ctx: Ctx, n: number) {
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) {
      const v = Math.floor(chance(x % 8, y % 8, 2) * 14);
      block(ctx, (x + y) % 2 ? `rgb(${206 + v},${196 + v},${172 + v})` : `rgb(${66 + v},${108 + v},${124 + v})`, (x * RES) / 2 + 0.7, (y * RES) / 2 + 0.7, RES / 2 - 1.4, RES / 2 - 1.4, 2, 0.18, 0.12);
    }
    // A small flower where four meet.
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      disc(ctx, '#b4553a', x * RES + 16, y * RES + 16, 4.8);
      disc(ctx, '#e8cd7c', x * RES + 16, y * RES + 16, 2);
    }
  },
  straw(ctx: Ctx, n: number) {
    earth(ctx, n, '#a78a44', ['#8a6f33', '#c6a85a', '#94782f'], 29, 0.36);
    // Stalks, every way.
    scatter(n, 16, 62, 30, (x, y, i) => {
      const [turn, long] = [chance(i, 63) * Math.PI, 9 + chance(i, 64) * 13];
      brush(ctx, ['#c6a85a', '#dcc27a', '#6f5727', '#8a6f33'][i % 4]!, 2, x - (Math.cos(turn) * long) / 2, y - (Math.sin(turn) * long) / 2, x + (Math.cos(turn) * long) / 2, y + (Math.sin(turn) * long) / 2, 0.75);
    });
  },
  gravel(ctx: Ctx, n: number) {
    earth(ctx, n, '#8b867c', ['#7d786e', '#999489'], 31, 0.5);
    scatter(n, 22, 65, 10, (x, y, i) => {
      const r = 3 + chance(i, 66) * 3.5;
      disc(ctx, '#57534c', x + 1, y + 1.5, r, r * 0.75, 0.6);
      disc(ctx, ['#6f6a61', '#a8a398', '#c3beb2', '#918c82'][i % 4]!, x, y, r, r * 0.75);
    });
  },
};

/** The pictures of a temple, a harbor, a graveyard, a camp, a mine and a sewer, as places.ts has those of the twelve before. */
import type { Ground, Thing } from '../core/scenery.js';
import { GOLD, IRON, RED, tube } from './pieces.js';
import { BUSH, chance, dot, DOTS, GREYS, line, once, oval, stone, WOOD, type Ctx } from './pens.js';
import { block, disc, doubled, earth, fill, line as brush, scatter, shape, type Painter, stroke, tone } from './softPens.js';

const S = DOTS;
const m = S / 2;
const ROPE = ['#6b5637', '#8d744c', '#ab9063', '#c7ad7e'];
const SAIL = ['#b9ab86', '#e4d9b8', '#f6efd9'];
const EARTH = ['#3b2918', '#5a3f27', '#745335', '#8e6947'];
const WATER = ['#23527a', '#3f86b5', '#7cc4e4'];
const FILTH = ['#39481f', '#566b2c', '#788f3e', '#a3b85c'];
const FISH = ['#4d6b84', '#7f9fb8', '#b5cbd9'];
const MEAT = ['#5d2a15', '#8c4222', '#b45f33'];
const CUT = '#d2a76a';
const round = (each: (cos: number, sin: number, k: number) => void, n: number, from = 0) => { for (let k = 0; k < n; k++) { const t = from + (k / n) * Math.PI * 2; each(Math.cos(t), Math.sin(t), k); } };
const loop = (ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx, thick = 2) => { for (let i = 0; i < 90; i++) { const t = (i / 90) * Math.PI * 2; dot(ctx, color, x + Math.cos(t) * rx - thick / 2, y + Math.sin(t) * ry - thick / 2, thick, thick); } };
const coils = (ctx: Ctx, x: number, y: number, r: number, flat = 1) => { for (let k = 0; k < 4; k++) if (r - k * 3 > 1) { loop(ctx, ROPE[0]!, x, y + 0.6, r - k * 3, (r - k * 3) * flat, 3); loop(ctx, ROPE[k % 2 ? 2 : 3]!, x, y, r - k * 3, (r - k * 3) * flat, 1.6); } };
const embers = (ctx: Ctx, x: number, y: number, r: number, flat = 1) => { oval(ctx, '#2b2320', x, y, r, r * flat); for (let i = 0; i < 9; i++) oval(ctx, i % 2 ? '#ff7a22' : '#ffc14a', x + Math.cos(i * 2.4) * r * 0.55, y + Math.sin(i * 2.4) * r * 0.55 * flat, 1.8, 1.4); };

// ---------- from the front, 40 dots a square ----------

export const MORE_FRONTS: Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>> = {
  font: { wide: 0.9, draw(ctx, w, h) {
    dot(ctx, GREYS[2]!, w * 0.2, h - 4, w * 0.6, 4); dot(ctx, GREYS[4]!, w * 0.2, h - 4, w * 0.6, 1);
    tube(ctx, GREYS, w * 0.36, h * 0.38, w * 0.28, h * 0.54);
    for (let y = 0; y < h * 0.26; y++) { const half = w * (0.46 - (y / h) * 0.8); dot(ctx, GREYS[3]!, w / 2 - half, h * 0.14 + y, half * 2, 1); dot(ctx, GREYS[4]!, w / 2 - half, h * 0.14 + y, half * 0.7, 1); }
    oval(ctx, GREYS[5]!, w / 2, h * 0.14, w * 0.46, 4); oval(ctx, WATER[1]!, w / 2, h * 0.14, w * 0.38, 3); oval(ctx, WATER[2]!, w * 0.44, h * 0.13, w * 0.2, 1.4);
  } },
  incense: { wide: 0.6, draw(ctx, w, h) {
    for (const x of [0.16, 0.5, 0.84]) line(ctx, GOLD[x === 0.5 ? 1 : 2]!, w / 2 + (x - 0.5) * 6, h * 0.45, w * x, h - 1, 3, 2);
    for (let y = 0; y < h * 0.2; y++) { const half = w * (0.46 - (y / h) * 1.2); dot(ctx, GOLD[1]!, w / 2 - half, h * 0.28 + y, half * 2, 1); dot(ctx, GOLD[2]!, w / 2 - half, h * 0.28 + y, half * 1.1, 1); }
    dot(ctx, GOLD[3]!, w * 0.04, h * 0.26, w * 0.92, 2); embers(ctx, w / 2, h * 0.25, w * 0.36, 0.3);
  } },
  idol: { wide: 1, draw(ctx, w, h) {
    dot(ctx, GREYS[2]!, w * 0.06, h * 0.88, w * 0.88, h * 0.12); dot(ctx, GREYS[4]!, w * 0.06, h * 0.88, w * 0.88, 2); dot(ctx, GREYS[3]!, w * 0.13, h * 0.82, w * 0.74, h * 0.07);
    for (const s of [-1, 1]) { oval(ctx, GOLD[1]!, w * (0.5 + s * 0.2), h * 0.76, w * 0.2, h * 0.07); line(ctx, GOLD[1]!, w * (0.5 + s * 0.24), h * 0.42, w * (0.5 + s * 0.3), h * 0.58, 6, 5); line(ctx, GOLD[2]!, w * (0.5 + s * 0.3), h * 0.58, w * (0.5 + s * 0.08), h * 0.64, 5); line(ctx, GOLD[1]!, w * (0.5 + s * 0.14), h * 0.18, w * (0.5 + s * 0.3), 2, 5, 1); }
    oval(ctx, GOLD[1]!, w / 2, h * 0.58, w * 0.27, h * 0.2); oval(ctx, GOLD[2]!, w * 0.48, h * 0.56, w * 0.22, h * 0.17);
    oval(ctx, GOLD[1]!, w / 2, h * 0.25, w * 0.19, h * 0.13); oval(ctx, GOLD[2]!, w * 0.48, h * 0.24, w * 0.16, h * 0.11); oval(ctx, GOLD[3]!, w * 0.44, h * 0.2, w * 0.06, h * 0.04);
    for (const s of [-1, 1]) dot(ctx, RED[3]!, w * (0.5 + s * 0.08) - 1.5, h * 0.24, 3, 2);
    dot(ctx, GOLD[0]!, w * 0.42, h * 0.31, w * 0.16, 2); oval(ctx, RED[2]!, w / 2, h * 0.64, 4); oval(ctx, RED[3]!, w * 0.48, h * 0.63, 2);
  } },
  bollard: { wide: 0.7, draw(ctx, w, h) {
    tube(ctx, WOOD, w * 0.24, h * 0.18, w * 0.52, h * 0.82); dot(ctx, WOOD[1]!, w * 0.16, 2, w * 0.68, h * 0.18); dot(ctx, WOOD[4]!, w * 0.16, 2, w * 0.68, 2);
    for (const y of [0.44, 0.55, 0.66]) { dot(ctx, ROPE[1]!, w * 0.18, h * y, w * 0.64, 3); dot(ctx, ROPE[3]!, w * 0.18, h * y, w * 0.5, 1); }
    line(ctx, ROPE[2]!, w * 0.78, h * 0.68, w - 2, h - 3, 3);
  } },
  anchor: { wide: 1, draw(ctx, w, h) {
    loop(ctx, IRON[3]!, w / 2, h * 0.09, 4, 4, 2.4); tube(ctx, IRON, w * 0.45, h * 0.16, w * 0.11, h * 0.76); dot(ctx, IRON[2]!, w * 0.22, h * 0.24, w * 0.56, 4); dot(ctx, IRON[4]!, w * 0.22, h * 0.24, w * 0.56, 1);
    for (const s of [-1, 1]) { line(ctx, IRON[2]!, w / 2, h * 0.94, w * (0.5 + s * 0.28), h * 0.84, 6, 5); line(ctx, IRON[3]!, w * (0.5 + s * 0.28), h * 0.84, w * (0.5 + s * 0.42), h * 0.62, 5, 3); for (let y = 0; y < 9; y++) dot(ctx, IRON[4]!, w * (0.5 + s * 0.41) - y / 2, h * 0.54 + y, y + 1, 1); }
    line(ctx, ROPE[1]!, w * 0.5, h * 0.13, w * 0.3, h * 0.5, 3); line(ctx, ROPE[2]!, w * 0.3, h * 0.5, w * 0.62, h * 0.72, 3); line(ctx, ROPE[1]!, w * 0.62, h * 0.72, w * 0.34, h - 3, 3);
  } },
  ropes: { wide: 0.85, draw(ctx, w, h) { for (const [y, r] of [[0.74, 0.46], [0.5, 0.43], [0.28, 0.4]] as const) { oval(ctx, ROPE[0]!, w / 2, h * y + 1, w * r, h * 0.25); oval(ctx, ROPE[2]!, w / 2, h * y, w * r, h * 0.22); } oval(ctx, ROPE[0]!, w / 2, h * 0.26, w * 0.24, h * 0.1); } },
  shipWheel: { wide: 1, draw(ctx, w, h) {
    dot(ctx, WOOD[1]!, w * 0.28, h - 5, w * 0.44, 5); tube(ctx, WOOD, w * 0.4, h * 0.4, w * 0.2, h * 0.52);
    round((c, s) => { line(ctx, WOOD[2]!, w / 2, h * 0.38, w / 2 + c * w * 0.48, h * 0.38 + s * w * 0.48, 3); oval(ctx, WOOD[4]!, w / 2 + c * w * 0.46, h * 0.38 + s * w * 0.46, 2); }, 8);
    loop(ctx, WOOD[1]!, w / 2, h * 0.38, w * 0.33, w * 0.33, 5); loop(ctx, WOOD[3]!, w / 2, h * 0.38, w * 0.33, w * 0.33, 3); loop(ctx, GOLD[2]!, w / 2, h * 0.38, w * 0.25, w * 0.25, 1); oval(ctx, GOLD[1]!, w / 2, h * 0.38, 4.5); oval(ctx, GOLD[3]!, w * 0.48, h * 0.37, 2.5);
  } },
  capstan: { wide: 1.2, draw(ctx, w, h) {
    dot(ctx, WOOD[1]!, w * 0.16, h - 5, w * 0.68, 5); tube(ctx, WOOD, w * 0.28, h * 0.34, w * 0.44, h * 0.54);
    line(ctx, WOOD[3]!, 1, h * 0.24, w - 2, h * 0.17, 4); line(ctx, WOOD[2]!, 2, h * 0.14, w - 2, h * 0.27, 4);
    dot(ctx, IRON[2]!, w * 0.24, h * 0.3, w * 0.52, 4); dot(ctx, IRON[4]!, w * 0.24, h * 0.3, w * 0.52, 1); dot(ctx, WOOD[2]!, w * 0.26, h * 0.1, w * 0.48, h * 0.2); dot(ctx, WOOD[4]!, w * 0.26, h * 0.1, w * 0.48, 2); dot(ctx, IRON[3]!, w * 0.4, h * 0.04, w * 0.2, 3);
  } },
  cannon: { wide: 1.3, draw(ctx, w, h) {
    for (const x of [0.24, 0.62]) { oval(ctx, WOOD[1]!, w * x, h * 0.84, 5); oval(ctx, WOOD[3]!, w * x, h * 0.83, 3); }
    dot(ctx, WOOD[2]!, w * 0.1, h * 0.55, w * 0.62, h * 0.2); dot(ctx, WOOD[4]!, w * 0.1, h * 0.55, w * 0.62, 1); dot(ctx, WOOD[3]!, w * 0.3, h * 0.42, w * 0.3, h * 0.14);
    for (let x = 0; x < w * 0.84; x++) { const [r, y] = [7 - (x / w) * 2.6, h * (0.38 - (x / w) * 0.18)]; for (let k = -Math.round(r); k <= r; k++) dot(ctx, IRON[k < -r * 0.5 ? 4 : k < 0 ? 3 : k < r * 0.5 ? 2 : 1]!, w * 0.08 + x, y + k); }
    for (const x of [0.1, 0.46, 0.86]) dot(ctx, IRON[4]!, w * x, h * (0.38 - x * 0.17) - 8, 3, 15); oval(ctx, IRON[2]!, w * 0.05, h * 0.38, 3);
  } },
  fish: { wide: 0.85, draw(ctx, w, h) {
    for (let k = 0; k < 6; k++) { const [x, y] = [w * (0.16 + k * 0.135), h * (0.26 - (k % 2) * 0.1)]; oval(ctx, FISH[0]!, x, y, 6, 3); oval(ctx, FISH[k % 2 ? 2 : 1]!, x - 0.6, y - 0.6, 5, 2); dot(ctx, '#16181c', x - 4, y - 1, 1, 1); }
    dot(ctx, WOOD[2]!, 0, h * 0.4, w, h * 0.6); for (const y of [0.4, 0.68]) { dot(ctx, WOOD[4]!, 0, h * y, w, 1); dot(ctx, WOOD[0]!, 0, h * (y + 0.26), w, 1); } for (const x of [0, w - 4]) dot(ctx, WOOD[3]!, x, h * 0.4, 4, h * 0.6);
  } },
  mast: { wide: 2, draw(ctx, w, h) {
    tube(ctx, WOOD, w / 2 - 4, 0, 9, h); dot(ctx, WOOD[1]!, w / 2 - 8, h - 5, 17, 5);
    for (const y of [0.35, 0.6, 0.86]) dot(ctx, WOOD[1]!, w / 2 - 5, h * y, 11, 3);
    for (const [y, half] of [[0.53, 0.47], [0.22, 0.31]] as const) { for (const s of [-1, 1]) line(ctx, WOOD[1]!, w / 2, h * (y - 0.1), w * (0.5 + s * half), h * y, 1); dot(ctx, WOOD[3]!, w * (0.5 - half), h * y - 2, w * half * 2, 4); for (let k = -4; k <= 4; k++) { oval(ctx, SAIL[0]!, w * (0.5 + (k * half) / 4.6), h * y + 5, 5, 5); oval(ctx, SAIL[2]!, w * (0.5 + (k * half) / 4.6) - 1, h * y + 3.4, 4, 3.4); } }
  } },
  tombstone: { wide: 0.8, draw(ctx, w, h, seed) {
    dot(ctx, GREYS[2]!, w * 0.06, h * 0.88, w * 0.88, h * 0.12); dot(ctx, GREYS[4]!, w * 0.06, h * 0.88, w * 0.88, 1);
    const [x0, wide, y0] = [w * 0.16, w * 0.68, h * (0.03 + seed * 0.09)];
    for (let y = y0; y < h * 0.9; y++) { const k = (y - y0) / (w * 0.34); const half = (wide / 2) * (k >= 1 ? 1 : seed === 1 ? 0.12 + k * 0.88 : Math.sqrt(1 - (1 - k) ** 2)); const lean = seed === 2 ? (h - y) * 0.09 : 0; dot(ctx, GREYS[3]!, w / 2 - half + lean, y, half * 2, 1); dot(ctx, GREYS[5]!, w / 2 - half + lean, y, 2, 1); dot(ctx, GREYS[1]!, w / 2 + half + lean - 2, y, 2, 1); }
    if (!seed) { dot(ctx, GREYS[1]!, w * 0.47, h * 0.18, 2, 12); dot(ctx, GREYS[1]!, w * 0.36, h * 0.27, 10, 2); }
    for (const [k, y] of [0.52, 0.62, 0.72].entries()) dot(ctx, GREYS[1]!, w * (k === 2 ? 0.38 : 0.28), h * y, w * (k === 2 ? 0.26 : 0.46), 1);
    for (let i = 0; i < 9; i++) oval(ctx, BUSH[1 + (i % 3)]!, x0 + chance(i, seed, 1) * wide, h * (0.8 + chance(i, seed, 2) * 0.18), 3, 2); oval(ctx, BUSH[3]!, x0 + wide - 3, h * 0.4, 2.4, 4);
  } },
  graveCross: { wide: 0.75, draw(ctx, w, h) {
    line(ctx, WOOD[1]!, w * 0.52, 1, w * 0.46, h - 3, 6); line(ctx, WOOD[3]!, w * 0.49, 1, w * 0.43, h - 3, 3); line(ctx, WOOD[2]!, w * 0.08, h * 0.32, w * 0.92, h * 0.26, 6); line(ctx, WOOD[4]!, w * 0.08, h * 0.29, w * 0.92, h * 0.23, 1);
    line(ctx, WOOD[0]!, w * 0.38, h * 0.2, w * 0.62, h * 0.37, 2); line(ctx, WOOD[0]!, w * 0.62, h * 0.2, w * 0.38, h * 0.37, 2); oval(ctx, EARTH[2]!, w * 0.46, h - 3, w * 0.3, 3);
  } },
  graveMound: { wide: 1, draw(ctx, w, h) { oval(ctx, EARTH[1]!, w / 2, h * 0.75, w * 0.48, h * 0.62); oval(ctx, EARTH[2]!, w * 0.46, h * 0.68, w * 0.4, h * 0.5); for (let i = 0; i < 22; i++) oval(ctx, EARTH[i % 2 ? 1 : 3]!, w * (0.1 + chance(i, 1) * 0.8), h * (0.4 + chance(i, 2) * 0.5), 2, 1.4); for (let i = 0; i < 6; i++) oval(ctx, RED[2 + (i % 2)]!, w * (0.56 + (i % 3) * 0.08), h * (0.22 + (i % 2) * 0.16), 2); } },
  bedroll: { wide: 1, draw(ctx, w, h) { dot(ctx, SAIL[0]!, 0, h * 0.55, w, h * 0.4); dot(ctx, RED[2]!, w * 0.28, h * 0.3, w * 0.7, h * 0.6); dot(ctx, RED[3]!, w * 0.28, h * 0.3, w * 0.7, 2); for (const x of [0.5, 0.76]) dot(ctx, RED[1]!, w * x, h * 0.3, 3, h * 0.6); oval(ctx, SAIL[1]!, w * 0.15, h * 0.42, w * 0.13, h * 0.32); oval(ctx, SAIL[2]!, w * 0.14, h * 0.36, w * 0.1, h * 0.2); } },
  spitRoast: { wide: 1.2, draw(ctx, w, h) {
    for (let k = 0; k < 7; k++) stone(ctx, w * (0.22 + k * 0.095), h - 4, 4, 3.6, GREYS, k); line(ctx, WOOD[1]!, w * 0.32, h - 5, w * 0.62, h * 0.8, 4); line(ctx, WOOD[2]!, w * 0.68, h - 5, w * 0.4, h * 0.8, 4);
    for (let k = 0; k < 5; k++) oval(ctx, k % 2 ? '#ff7a22' : '#ffc14a', w * (0.38 + k * 0.06), h * 0.86, 3, 2.4);
    for (const s of [-1, 1]) { line(ctx, WOOD[2]!, w * (0.5 + s * 0.4), h - 1, w * (0.5 + s * 0.38), h * 0.24, 4, 3); line(ctx, WOOD[3]!, w * (0.5 + s * 0.38), h * 0.24, w * (0.5 + s * 0.43), h * 0.1, 3, 2); line(ctx, WOOD[3]!, w * (0.5 + s * 0.38), h * 0.24, w * (0.5 + s * 0.33), h * 0.1, 3, 2); }
    dot(ctx, WOOD[3]!, 0, h * 0.2, w, 2); oval(ctx, MEAT[0]!, w / 2, h * 0.22, w * 0.2, h * 0.14); oval(ctx, MEAT[1]!, w * 0.49, h * 0.21, w * 0.17, h * 0.11); oval(ctx, MEAT[2]!, w * 0.45, h * 0.18, w * 0.08, h * 0.05); line(ctx, MEAT[1]!, w * 0.62, h * 0.28, w * 0.72, h * 0.36, 5, 3); oval(ctx, SAIL[2]!, w * 0.735, h * 0.375, 2.4);
  } },
  backpack: { wide: 0.7, draw(ctx, w, h) {
    dot(ctx, RED[2]!, w * 0.06, 1, w * 0.88, h * 0.24); dot(ctx, RED[3]!, w * 0.06, 1, w * 0.88, 2); for (const x of [0.06, 0.86]) dot(ctx, RED[1]!, w * x, 1, w * 0.08, h * 0.24);
    dot(ctx, WOOD[2]!, w * 0.12, h * 0.26, w * 0.76, h * 0.74); dot(ctx, WOOD[3]!, w * 0.12, h * 0.26, w * 0.76, h * 0.3); dot(ctx, WOOD[4]!, w * 0.12, h * 0.26, w * 0.76, 1); dot(ctx, WOOD[1]!, w * 0.26, h * 0.66, w * 0.48, h * 0.26); dot(ctx, WOOD[3]!, w * 0.26, h * 0.66, w * 0.48, 1);
    for (const x of [0.28, 0.64]) { dot(ctx, WOOD[0]!, w * x, h * 0.26, 3, h * 0.46); dot(ctx, GOLD[3]!, w * x, h * 0.58, 3, 3); }
  } },
  woodpile: { wide: 1.1, draw(ctx, w, h) {
    for (const s of [0.03, 0.94]) dot(ctx, WOOD[2]!, w * s, h * 0.1, 3, h * 0.9);
    for (const [row, n] of [[0, 4], [1, 4], [2, 3]] as const) for (let k = 0; k < n; k++) { const [x, y] = [w * (0.5 + (k - (n - 1) / 2) * 0.21), h * (0.84 - row * 0.3)]; oval(ctx, WOOD[1]!, x, y, 4.8, 4.4); oval(ctx, CUT, x, y, 3.7, 3.4); oval(ctx, '#bd8f55', x, y, 1.8, 1.6); }
  } },
  mineProp: { wide: 1.2, draw(ctx, w, h) {
    for (const s of [0.08, 0.8]) tube(ctx, WOOD, w * s, h * 0.08, w * 0.12, h * 0.92);
    line(ctx, WOOD[1]!, w * 0.17, h * 0.28, w * 0.36, h * 0.1, 5); line(ctx, WOOD[1]!, w * 0.84, h * 0.28, w * 0.64, h * 0.1, 5);
    dot(ctx, WOOD[3]!, 0, 1, w, h * 0.09); dot(ctx, WOOD[4]!, 0, 1, w, 1); dot(ctx, WOOD[1]!, 0, h * 0.09, w, 1); for (const s of [0.07, 0.79]) { dot(ctx, IRON[3]!, w * s, h * 0.1, w * 0.14, 3); dot(ctx, IRON[5]!, w * s + 2, h * 0.1, 1, 1); }
  } },
  ore: { wide: 1, draw(ctx, w, h, seed) {
    stone(ctx, w * 0.72, h * 0.8, w * 0.26, h * 0.22, GREYS, seed + 1, 0.9); stone(ctx, w * 0.27, h * 0.78, w * 0.26, h * 0.26, GREYS, seed + 4, 0.8); stone(ctx, w * 0.5, h * 0.52, w * 0.36, h * 0.5, GREYS, seed + 7, 0.95);
    for (let i = 0; i < 16; i++) { const [x, y] = [w * (0.2 + chance(i, seed, 1) * 0.6), h * (0.16 + chance(i, seed, 2) * 0.72)]; oval(ctx, GOLD[1]!, x, y, 2.4, 2); oval(ctx, GOLD[3]!, x - 0.5, y - 0.5, 1.4); }
  } },
  lantern: { wide: 0.4, draw(ctx, w, h) { loop(ctx, IRON[3]!, w / 2, h * 0.16, 4, 3, 1); dot(ctx, IRON[1]!, w * 0.2, h * 0.26, w * 0.6, 4); dot(ctx, IRON[3]!, w * 0.2, h * 0.26, w * 0.6, 1); dot(ctx, '#ffc14a', w * 0.24, h * 0.46, w * 0.52, h * 0.38); dot(ctx, '#fff0b0', w * 0.4, h * 0.52, w * 0.2, h * 0.28); for (const x of [0.18, 0.72]) dot(ctx, IRON[2]!, w * x, h * 0.44, 2, h * 0.44); dot(ctx, IRON[1]!, w * 0.1, h * 0.86, w * 0.8, 3); } },
  powderKeg: { wide: 0.65, draw(ctx, w, h) {
    tube(ctx, WOOD, w * 0.1, h * 0.16, w * 0.8, h * 0.84); for (const y of [0.22, 0.42, 0.7, 0.9]) { dot(ctx, IRON[2]!, w * 0.08, h * y, w * 0.84, 2); dot(ctx, IRON[4]!, w * 0.08, h * y, w * 0.4, 1); }
    line(ctx, SAIL[1]!, w * 0.5, h * 0.16, w * 0.68, h * 0.02, 1); for (let y = 0; y < 7; y++) dot(ctx, '#d8303a', w / 2 - y / 2, h * 0.5 + y, y + 1, 1);
  } },
  pickaxes: { wide: 1, draw(ctx, w, h) {
    for (const x of [0.04, 0.9]) dot(ctx, WOOD[1]!, w * x, h * 0.28, 3, h * 0.72); for (const y of [0.32, 0.76]) { dot(ctx, WOOD[2]!, w * 0.02, h * y, w * 0.96, 4); dot(ctx, WOOD[4]!, w * 0.02, h * y, w * 0.96, 1); }
    for (const x of [0.28, 0.54]) { line(ctx, WOOD[4]!, w * x, h * 0.1, w * (x - 0.02), h - 1, 3); line(ctx, IRON[3]!, w * x, h * 0.08, w * (x - 0.17), h * 0.24, 4, 1); line(ctx, IRON[4]!, w * x, h * 0.08, w * (x + 0.17), h * 0.24, 4, 1); }
    line(ctx, WOOD[4]!, w * 0.78, 1, w * 0.78, h * 0.62, 3); dot(ctx, IRON[3]!, w * 0.7, h * 0.6, w * 0.17, h * 0.24); dot(ctx, IRON[5]!, w * 0.7, h * 0.6, 1, h * 0.24); oval(ctx, IRON[3]!, w * 0.78, h * 0.84, w * 0.085, 4);
  } },
  drainPipe: { wide: 1.1, draw(ctx, w, h) {
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) dot(ctx, GREYS[2 + Math.round(chance(i, j, 5) * 2)]!, i * w * 0.34 + 1, j * h * 0.2, w * 0.32, h * 0.18);
    oval(ctx, GREYS[1]!, w / 2, h * 0.46, w * 0.34, w * 0.34); oval(ctx, GREYS[4]!, w * 0.49, h * 0.45, w * 0.32, w * 0.32); oval(ctx, '#171a16', w / 2, h * 0.46, w * 0.25, w * 0.25);
    dot(ctx, FILTH[1]!, w * 0.36, h * 0.6, w * 0.28, h * 0.38); for (const x of [0.38, 0.47, 0.58]) dot(ctx, FILTH[3]!, w * x, h * 0.6, 2, h * 0.36); oval(ctx, FILTH[2]!, w / 2, h - 3, w * 0.3, 3);
  } },
  mushrooms: { wide: 0.9, draw(ctx, w, h, seed) {
    for (const [i, [x, y, r]] of ([[0.76, 0.48, 6], [0.22, 0.4, 7], [0.5, 0.2, 10], [0.9, 0.74, 4], [0.36, 0.72, 5]] as const).entries()) { const at = w * (i % 2 ? x : x + seed * 0.02); dot(ctx, SAIL[1]!, at - r * 0.25, h * y, r * 0.55, h * (0.98 - y)); dot(ctx, SAIL[2]!, at - r * 0.25, h * y, 1, h * (0.98 - y)); for (let k = 0; k < r * 0.9; k++) { const half = r * Math.sqrt(1 - ((r * 0.9 - k) / r) ** 2); dot(ctx, RED[k < r * 0.4 ? 3 : 2]!, at - half, h * y - r * 0.5 + k, half * 2, 1); } for (const [a, b] of [[-0.4, 0], [0.3, -0.2], [0, 0.25]] as const) dot(ctx, SAIL[2]!, at + a * r, h * y + b * r, 2, 1); }
  } },
  garbage: { wide: 1.1, draw(ctx, w, h) {
    for (let i = 0; i < 26; i++) { const k = chance(i, 1); oval(ctx, ['#4c4432', '#665a40', '#5d6434', '#7d6a4a', '#3d382c'][i % 5]!, w * (0.12 + k * 0.76), h * (0.92 - chance(i, 2) * 0.72 * Math.sin(k * Math.PI)), 5, 3.4); }
    line(ctx, SAIL[2]!, w * 0.28, h * 0.42, w * 0.5, h * 0.3, 2); for (const [x, y] of [[0.27, 0.44], [0.51, 0.28]] as const) oval(ctx, SAIL[2]!, w * x, h * y, 2); line(ctx, WOOD[3]!, w * 0.58, h * 0.66, w * 0.86, h * 0.42, 3); oval(ctx, '#a35a36', w * 0.7, h * 0.36, 4);
  } },
};

export const shipRailPicture = () => once('ship rail', () => {
  const [c, ctx] = doubled(20, 26);
  for (const x of [4, 13]) {
    block(ctx, WOOD[2]!, x, 4, 4, 18, 1.5, 0.3, 0.3);
    block(ctx, WOOD[4]!, x - 1, 11, 6, 2.4, 1);
  }
  block(ctx, WOOD[3]!, 0, 0, 20, 5, 1, 0.3, 0.2);
  block(ctx, WOOD[1]!, 0, 21, 20, 5, 1, 0.24, 0.2);
  return c;
});
export const ironFencePicture = () => once('iron fence', () => {
  const [c, ctx] = doubled(20, 48);
  for (let x = 2; x < 20; x += 5) {
    block(ctx, IRON[2]!, x, 4, 2, 44, 1, 0.34, 0.2);
    shape(ctx, IRON[5]!, [[x - 1, 5], [x + 1, 0], [x + 3, 5]]);
  }
  for (const y of [9, 40]) block(ctx, IRON[1]!, 0, y, 20, 3, 1, 0.34, 0.2);
  return c;
});

// ---------- from above, one square of 32 dots ----------

type Joins = readonly [boolean, boolean, boolean, boolean];
const FROM = [[0, m], [m, m], [m, 0], [m, m]] as const;
/** The halves of a square that something goes over: towards what it joins, or across if it stands alone. */
const halves = (joins: Joins, draw: (x: number, y: number, flat: boolean, k: number) => void) => (joins.some(Boolean) ? joins : [true, true, false, false]).forEach((on, k) => { if (on) draw(FROM[k]![0], FROM[k]![1], k < 2, k); });

export const MORE_ABOVES: Partial<Record<Thing, (ctx: Ctx, shape: number, joins: Joins) => void>> = {
  font(ctx) { oval(ctx, GREYS[1]!, m, m, 13.5); round((c, s, k) => stone(ctx, m + c * 11, m + s * 11, 4, 3.6, GREYS, k), 8); oval(ctx, GREYS[2]!, m, m, 10); oval(ctx, WATER[0]!, m, m, 9); oval(ctx, WATER[1]!, m, m, 8); oval(ctx, WATER[2]!, m - 2, m - 2, 3.4, 2); },
  incense(ctx) { round((c, s) => line(ctx, GOLD[1]!, m, m, m + c * 12, m + s * 12, 3, 2), 3, 0.5); oval(ctx, GOLD[0]!, m, m, 9.5); oval(ctx, GOLD[2]!, m, m, 8.5); embers(ctx, m, m, 6.5); },
  idol(ctx) { dot(ctx, GREYS[1]!, 3, 3, 26, 26); dot(ctx, GREYS[3]!, 5, 5, 22, 22); for (const s of [-1, 1]) { oval(ctx, GOLD[1]!, m + s * 6, 21, 6, 4.4); line(ctx, GOLD[1]!, m + s * 4, 10, m + s * 11, 7, 3, 1); } oval(ctx, GOLD[1]!, m, 15, 10, 7.5); oval(ctx, GOLD[2]!, m, 14, 8.4, 6); oval(ctx, GOLD[1]!, m, 12, 5.4); oval(ctx, GOLD[3]!, m - 1, 11, 4); for (const s of [-1, 1]) dot(ctx, RED[3]!, m + s * 2.4 - 1, 15, 2, 2); oval(ctx, RED[2]!, m, 22, 3); oval(ctx, RED[3]!, m - 0.6, 21.4, 1.6); },
  bollard(ctx) { coils(ctx, m, m, 11); oval(ctx, WOOD[0]!, m, m, 8); oval(ctx, WOOD[2]!, m, m, 7); oval(ctx, WOOD[4]!, m - 1, m - 1, 5); oval(ctx, WOOD[3]!, m, m, 2.4); line(ctx, ROPE[2]!, 25, 20, 30, 28, 2); },
  anchor(ctx) { line(ctx, ROPE[1]!, 16, 5, 25, 9, 2); line(ctx, ROPE[2]!, 25, 9, 22, 15, 2); loop(ctx, IRON[3]!, m, 5, 3, 3, 2); dot(ctx, IRON[1]!, 14, 8, 4, 19); dot(ctx, IRON[4]!, 14, 8, 1, 19); dot(ctx, IRON[2]!, 8, 10, 16, 3); dot(ctx, IRON[4]!, 8, 10, 16, 1); for (const s of [-1, 1]) { line(ctx, IRON[2]!, m, 27, m + s * 8, 24, 4); line(ctx, IRON[3]!, m + s * 8, 24, m + s * 12, 17, 4, 2); oval(ctx, IRON[4]!, m + s * 11.6, 17, 2.4, 3); } },
  ropes(ctx) { coils(ctx, m, m, 12); line(ctx, ROPE[0]!, 26, 21, 30, 29, 3); line(ctx, ROPE[3]!, 26, 20, 30, 28, 2); },
  shipWheel(ctx) { dot(ctx, WOOD[1]!, 9, 6, 14, 14); dot(ctx, WOOD[2]!, 11, 7, 10, 11); dot(ctx, WOOD[0]!, 2, 19, 28, 5); dot(ctx, WOOD[3]!, 2, 19, 28, 3); dot(ctx, WOOD[4]!, 2, 19, 28, 1); for (const x of [1, 8, 23, 29]) dot(ctx, WOOD[4]!, x, 18, 2, 7); dot(ctx, GOLD[1]!, 13, 18, 6, 8); dot(ctx, GOLD[3]!, 14, 18, 3, 6); },
  capstan(ctx) { round((c, s) => { line(ctx, WOOD[1]!, m, m + 1, m + c * 15, m + 1 + s * 15, 3); line(ctx, WOOD[4]!, m, m, m + c * 15, m + s * 15, 2); }, 4, 0.4); oval(ctx, IRON[1]!, m, m, 9.5); oval(ctx, WOOD[2]!, m, m, 8.4); oval(ctx, WOOD[3]!, m - 1, m - 1, 6); oval(ctx, IRON[3]!, m, m, 3.4); oval(ctx, IRON[5]!, m - 1, m - 1, 1.4); },
  cannon(ctx) { dot(ctx, WOOD[1]!, 3, 8, 20, 17); dot(ctx, WOOD[3]!, 3, 8, 20, 4); dot(ctx, WOOD[2]!, 3, 20, 20, 4); for (const x of [4, 17]) for (const y of [5, 24]) dot(ctx, WOOD[0]!, x, y, 5, 3); for (let x = 0; x < 28; x++) { const r = 6 - x * 0.09; dot(ctx, IRON[1]!, 2 + x, m - r, 1, r * 2); dot(ctx, IRON[3]!, 2 + x, m - r + 1, 1, r); dot(ctx, IRON[4]!, 2 + x, m - r + 2, 1, 2); } for (const x of [3, 14, 27]) dot(ctx, IRON[4]!, x, 10, 2, 12); dot(ctx, '#111316', 30, 14, 1, 4); },
  fish(ctx) { dot(ctx, WOOD[1]!, 3, 3, 26, 26); dot(ctx, WOOD[4]!, 3, 3, 26, 2); dot(ctx, WOOD[3]!, 3, 3, 2, 26); dot(ctx, '#1d2226', 6, 6, 20, 20); for (let i = 0; i < 9; i++) { const [x, y] = [10 + (i % 3) * 5.6, 9 + Math.floor(i / 3) * 6]; oval(ctx, FISH[0]!, x, y, 5, 2.6); oval(ctx, FISH[1 + (i % 2)]!, x - 0.5, y - 0.6, 4, 1.7); dot(ctx, '#101214', x - 3, y - 1, 1, 1); line(ctx, FISH[1]!, x + 4, y, x + 6, y - 2, 1); } },
  shipRail(ctx, _, joins) {
    halves(joins, (x, y, flat) => {
      fill(ctx, WOOD[0]!, flat ? x : x - 3, flat ? y - 3 : y, flat ? m : 6, flat ? 6 : m);
      fill(ctx, WOOD[3]!, flat ? x : x - 2.2, flat ? y - 2.2 : y, flat ? m : 4.4, flat ? 4.4 : m);
      fill(ctx, WOOD[4]!, flat ? x : x - 2.2, flat ? y - 2.2 : y, flat ? m : 1.2, flat ? 1.2 : m);
    });
    block(ctx, WOOD[1]!, m - 4, m - 4, 8, 8, 2, 0, 0.2);
    block(ctx, WOOD[4]!, m - 3, m - 3, 6, 6, 2, 0.2, 0.2);
  },
  mast(ctx) { dot(ctx, WOOD[1]!, -12, 15, 56, 4); dot(ctx, WOOD[4]!, -12, 15, 56, 1); for (let k = -4; k <= 4; k++) { oval(ctx, SAIL[0]!, m + k * 6, 20, 4.4, 3.6); oval(ctx, SAIL[2]!, m + k * 6 - 0.6, 19, 3.4, 2.4); } oval(ctx, WOOD[0]!, m, m, 7.5); oval(ctx, WOOD[2]!, m, m, 6.4); oval(ctx, WOOD[4]!, m - 1, m - 1, 4); oval(ctx, WOOD[3]!, m, m, 1.6); },
  tombstone(ctx, shape) { oval(ctx, BUSH[1]!, m, 17, 13, 6); for (let i = 0; i < 10; i++) oval(ctx, BUSH[1 + (i % 3)]!, 4 + chance(i, shape, 1) * 24, 13 + chance(i, shape, 2) * 10, 2, 1.6); const tilt = shape === 2 ? 1 : 0; dot(ctx, GREYS[0]!, 5 + tilt, 11, 22, 9); dot(ctx, GREYS[3]!, 6 + tilt, 11, 20, 6); dot(ctx, GREYS[5]!, 6 + tilt, 11, 20, 1); dot(ctx, GREYS[2]!, 6 + tilt, 17, 20, 2); if (shape === 1) dot(ctx, GREYS[4]!, 14, 9, 4, 8); for (const x of [10, 14, 18]) dot(ctx, GREYS[1]!, x + tilt, 13, 2, 2); },
  graveCross(ctx) { oval(ctx, EARTH[1]!, m, 17, 10, 6); oval(ctx, EARTH[2]!, m, 16.4, 8, 4.4); dot(ctx, WOOD[0]!, 4, 13, 24, 5); dot(ctx, WOOD[2]!, 4, 13, 24, 4); dot(ctx, WOOD[4]!, 4, 13, 24, 1); dot(ctx, WOOD[1]!, 13, 11, 7, 8); dot(ctx, WOOD[4]!, 14, 12, 4, 4); },
  openGrave(ctx) {
    for (let i = 0; i < 26; i++) { const t = (i / 26) * Math.PI * 2; disc(ctx, EARTH[1 + (i % 3)]!, m + Math.cos(t) * 11, m + Math.sin(t) * 13.4, 3.4, 2.6); }
    block(ctx, '#33281d', 7, 3, 18, 26, 4, 0, 0);
    block(ctx, '#1d1712', 9, 6, 15, 22, 3, 0, 0);
    fill(ctx, EARTH[1]!, 8, 3, 16, 2);
    fill(ctx, '#4a3521', 7, 5, 2, 22);
  },
  graveMound(ctx) { oval(ctx, EARTH[0]!, m, m, 9.5, 14.5); oval(ctx, EARTH[2]!, m, m, 8.5, 13.5); oval(ctx, EARTH[3]!, m - 1.5, m - 2, 5, 9.5); for (let i = 0; i < 22; i++) oval(ctx, EARTH[i % 2 ? 1 : 3]!, 9 + chance(i, 1) * 14, 5 + chance(i, 2) * 22, 1.5, 1.1); for (let i = 0; i < 5; i++) { oval(ctx, RED[2]!, 13 + (i % 3) * 3.4, 20 + (i % 2) * 3.4, 2); dot(ctx, RED[3]!, 12.6 + (i % 3) * 3.4, 19.4 + (i % 2) * 3.4, 2, 2); } },
  ironFence(ctx, _, joins) {
    halves(joins, (x, y, flat) => {
      fill(ctx, IRON[1]!, flat ? x : x - 1, flat ? y - 1 : y, flat ? m : 2.4, flat ? 2.4 : m);
      for (let i = 2; i < m; i += 5) { disc(ctx, IRON[3]!, flat ? x + i : x, flat ? y : y + i, 2); disc(ctx, IRON[5]!, flat ? x + i - 0.4 : x - 0.4, flat ? y - 0.4 : y + i - 0.4, 0.9); }
    });
    block(ctx, IRON[1]!, m - 3, m - 3, 6, 6, 1.5, 0, 0);
    disc(ctx, IRON[4]!, m - 0.5, m - 0.5, 1.8);
  },
  bedroll(ctx) { dot(ctx, SAIL[0]!, 8, 1, 16, 30); dot(ctx, SAIL[1]!, 9, 2, 14, 28); oval(ctx, SAIL[0]!, m, 6, 6, 4); oval(ctx, SAIL[2]!, m, 5.4, 5, 3); dot(ctx, RED[0]!, 7, 11, 18, 19); dot(ctx, RED[2]!, 8, 11, 16, 18); dot(ctx, RED[3]!, 8, 11, 16, 3); for (const y of [17, 23]) dot(ctx, RED[1]!, 8, y, 16, 2); },
  spitRoast(ctx) { oval(ctx, '#2b2320', m, m, 9); round((c, s, k) => stone(ctx, m + c * 10.5, m + s * 10.5, 3.4, 3, GREYS, k), 9); line(ctx, WOOD[1]!, 10, 10, 22, 22, 3); line(ctx, WOOD[2]!, 22, 10, 10, 22, 3); embers(ctx, m, m, 6); for (const x of [2, 28]) { dot(ctx, WOOD[1]!, x - 1, 12, 4, 8); dot(ctx, WOOD[4]!, x, 13, 2, 5); } dot(ctx, WOOD[3]!, 0, 15, 32, 2); oval(ctx, MEAT[0]!, m, m, 7.4, 4.6); oval(ctx, MEAT[1]!, m, m - 0.6, 6.4, 3.6); oval(ctx, MEAT[2]!, m - 1.6, m - 1.6, 3, 1.4); },
  backpack(ctx) { dot(ctx, WOOD[0]!, 7, 9, 18, 16); dot(ctx, WOOD[2]!, 8, 10, 16, 14); dot(ctx, WOOD[4]!, 8, 14, 16, 1); for (const x of [11, 19]) { dot(ctx, WOOD[1]!, x, 14, 2, 11); dot(ctx, GOLD[3]!, x, 20, 2, 2); } dot(ctx, RED[0]!, 4, 6, 24, 8); dot(ctx, RED[2]!, 4, 6, 24, 6); dot(ctx, RED[3]!, 4, 6, 24, 2); for (const x of [4, 26]) dot(ctx, RED[1]!, x, 6, 2, 7); },
  woodpile(ctx) { for (let k = 0; k < 4; k++) { const x = 2 + k * 7; dot(ctx, WOOD[0]!, x, 4, 7, 24); dot(ctx, WOOD[2]!, x, 4, 6, 23); dot(ctx, WOOD[3]!, x + 1, 4, 2, 23); for (let i = 0; i < 4; i++) dot(ctx, WOOD[1]!, x + 1 + chance(i, k) * 4, 6 + chance(k, i) * 18, 1, 3); dot(ctx, CUT, x, 25, 6, 4); dot(ctx, '#bd8f55', x + 2, 26, 2, 2); } },
  rails(ctx, _, joins) {
    halves(joins, (x, y, flat) => { for (let i = 2; i < m; i += 6) block(ctx, WOOD[1]!, flat ? x + i : 5, flat ? 5 : y + i, flat ? 3.4 : 22, flat ? 22 : 3.4, 1, 0.24, 0.16); });
    // Over the sleepers; in a bend both ways run into the middle.
    halves(joins, (x, y, flat, k) => {
      for (const off of [9, 21]) {
        const [a, long] = k % 2 ? [flat ? x - 7 : y - 7, m + 7] : [flat ? x : y, m + 7];
        fill(ctx, IRON[1]!, flat ? a : off, flat ? off : a, flat ? long : 2.8, flat ? 2.8 : long);
        fill(ctx, IRON[4]!, flat ? a : off, flat ? off : a, flat ? long : 1.1, flat ? 1.1 : long);
      }
    });
  },
  mineProp(ctx) { dot(ctx, 'rgba(0,0,0,.35)', -1, 19, 34, 3); dot(ctx, WOOD[0]!, -2, 11, 36, 9); dot(ctx, WOOD[3]!, -2, 11, 36, 7); dot(ctx, WOOD[4]!, -2, 11, 36, 1); for (const x of [6, 15, 24]) dot(ctx, WOOD[1]!, x, 14, 5, 1); for (const x of [0, 27]) { dot(ctx, IRON[2]!, x, 10, 5, 10); dot(ctx, IRON[4]!, x, 10, 5, 1); dot(ctx, IRON[5]!, x + 2, 14, 1, 1); } },
  ore(ctx, shape) { stone(ctx, 22, 20, 8, 7, GREYS, shape + 1); stone(ctx, 10, 21, 8, 7, GREYS, shape + 4); stone(ctx, m, 13, 12, 10, GREYS, shape + 7); for (let i = 0; i < 15; i++) { const [x, y] = [6 + chance(i, shape, 1) * 20, 5 + chance(i, shape, 2) * 21]; oval(ctx, GOLD[1]!, x, y, 2, 1.7); oval(ctx, GOLD[3]!, x - 0.4, y - 0.4, 1.1); } },
  lantern(ctx) { oval(ctx, 'rgba(255,200,90,.28)', m, m, 12); oval(ctx, IRON[0]!, m, m, 6.5); oval(ctx, IRON[2]!, m, m, 5.5); oval(ctx, '#ffb52e', m, m, 4.4); oval(ctx, '#fff0b0', m, m, 2.4); dot(ctx, IRON[3]!, m - 6, m, 12, 1); dot(ctx, IRON[3]!, m, m - 6, 1, 12); },
  powderKeg(ctx) { oval(ctx, WOOD[0]!, m, m, 9.5); oval(ctx, IRON[3]!, m, m, 8.8); oval(ctx, WOOD[2]!, m, m, 7.6); for (const x of [11, 15, 19]) dot(ctx, WOOD[1]!, x, 10, 1, 12); oval(ctx, WOOD[4]!, m, m, 2); line(ctx, SAIL[1]!, m, m, 23, 9, 1); },
  pickaxes(ctx) { dot(ctx, WOOD[1]!, 2, 6, 28, 6); dot(ctx, WOOD[3]!, 2, 6, 28, 4); dot(ctx, WOOD[4]!, 2, 6, 28, 1); for (const x of [9, 17]) { line(ctx, WOOD[4]!, x, 9, x, 26, 2); dot(ctx, IRON[2]!, x - 5, 8, 11, 3); dot(ctx, IRON[5]!, x - 5, 8, 11, 1); } line(ctx, WOOD[4]!, 25, 6, 25, 18, 2); dot(ctx, IRON[3]!, 22, 18, 7, 7); dot(ctx, IRON[5]!, 22, 18, 1, 7); oval(ctx, IRON[3]!, 25, 25, 3, 2.4); },
  grate(ctx) {
    block(ctx, IRON[0]!, 3, 3, 26, 26, 4, 0, 0);
    block(ctx, IRON[3]!, 4, 4, 24, 24, 3, 0.3, 0.2);
    block(ctx, '#0f1210', 7, 7, 18, 18, 2, 0, 0);
    for (let x = 9; x < 25; x += 5) brush(ctx, IRON[4]!, 1.8, x + 0.5, 8, x + 0.5, 24);
    brush(ctx, IRON[3]!, 1.8, 8, 16, 24, 16);
    for (const x of [5.5, 26.5]) for (const y of [5.5, 26.5]) disc(ctx, IRON[1]!, x, y, 0.8);
  },
  drainPipe(ctx) { for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { dot(ctx, GREYS[2 + Math.round(chance(i, j, 6) * 2)]!, 1 + i * 10, 2 + j * 6, 10, 6); dot(ctx, GREYS[5]!, 1 + i * 10, 2 + j * 6, 10, 1); } dot(ctx, GREYS[1]!, 5, 13, 22, 5); dot(ctx, GREYS[4]!, 5, 13, 22, 3); dot(ctx, '#171a16', 8, 16, 16, 2); dot(ctx, FILTH[1]!, 9, 17, 14, 8); oval(ctx, FILTH[1]!, m, 26, 10, 4.4); oval(ctx, FILTH[2]!, m, 25.6, 8, 3); for (const x of [11, 15, 19]) dot(ctx, FILTH[3]!, x, 17, 1, 8); },
  mushrooms(ctx, shape) { for (const [i, [x, y, r]] of ([[15, 14, 7], [24, 21, 5], [8, 22, 5.4], [24, 9, 4], [9, 8, 3.6]] as const).entries()) { const at = x + (i % 2 ? shape : -shape); dot(ctx, SAIL[0]!, at - 1, y + r * 0.5, 3, r * 0.7); oval(ctx, RED[0]!, at, y + 0.8, r); oval(ctx, RED[2]!, at, y, r - 0.6); oval(ctx, RED[3]!, at - 1, y - 1, r * 0.6); for (let k = 0; k < 4; k++) dot(ctx, SAIL[2]!, at + (chance(k, i, 1) - 0.5) * r * 1.3, y + (chance(k, i, 2) - 0.5) * r * 1.3, 2, 1); } },
  slime(ctx, which) {
    for (let i = 0; i < 9; i++) disc(ctx, FILTH[1]!, m + (chance(i, which, 1) - 0.5) * 15, m + (chance(i, which, 2) - 0.5) * 13, 4 + chance(i, which, 3) * 4, 3 + chance(i, 4) * 3);
    for (let i = 0; i < 7; i++) disc(ctx, FILTH[2]!, m + (chance(i, which, 1) - 0.5) * 13, m - 1 + (chance(i, which, 2) - 0.5) * 11, 2.6 + chance(i, which, 3) * 3, 2 + chance(i, 4) * 2);
    for (let i = 0; i < 6; i++) {
      const [x, y] = [7 + chance(i, which, 5) * 18, 8 + chance(i, which, 6) * 15];
      disc(ctx, FILTH[3]!, x, y, 1.6, 1.3);
      disc(ctx, '#e9f5b8', x - 0.6, y - 0.6, 0.6);
    }
  },
  garbage(ctx) { for (let i = 0; i < 30; i++) { const [t, far] = [chance(i, 1) * 6.3, Math.sqrt(chance(i, 2)) * 11]; oval(ctx, ['#4c4432', '#665a40', '#5d6434', '#7d6a4a', '#3d382c'][i % 5]!, m + Math.cos(t) * far, m + Math.sin(t) * far, 3.6, 2.8); } line(ctx, SAIL[2]!, 8, 12, 14, 9, 2); for (const [x, y] of [[8, 12], [14, 9]] as const) oval(ctx, SAIL[2]!, x, y, 1.6); line(ctx, WOOD[3]!, 17, 22, 26, 15, 2); oval(ctx, '#a35a36', 20, 10, 3); oval(ctx, '#3a1c10', 20, 10, 1.6); },
};

// ---------- the floors ----------

export const MORE_GROUNDS: Partial<Record<Ground, Painter>> = {
  // Dirty water: dark and murky, in slow waves that all lie one way, with scum and dirt on it.
  sewage(ctx: Ctx, n: number) {
    earth(ctx, n, '#47462a', ['#33351f', '#56532d', '#2a3024', '#5a4a2b'], 37, 0.65, 2.4, 44, 118);
    const waves: [number, number][][] = [];
    scatter(n, 1.2, 32, 40, (x, y, i) => {
      const long = 28 + chance(i, 34) * 36;
      waves.push(Array.from({ length: 9 }, (_, k) => [x + (k / 8 - 0.5) * long, y + Math.sin((k / 8) * Math.PI * 2) * (3 + (i % 3))]));
    });
    // The dull light on their crests.
    for (const at of waves) stroke(ctx, '#a3a57a', 3.8, at, 0.7);
    // Dirt that floats, and foam drawn out in streaks of small bubbles: all of one color at once, which is much quicker.
    const [dirt, foam]: [number, number, number][][] = [[], []];
    scatter(n, 0.7, 40, 10, (x, y, i) => dirt!.push([x, y, 2.5 + chance(i, 41) * 4]));
    scatter(n, 0.35, 31, 34, (x, y, i) => {
      for (let k = 0; k < 11; k++) {
        const far = chance(i, k, 36) - 0.5;
        foam!.push([x + far * 40, y + (chance(k, i, 39) - 0.5) * 9 + far * far * 22, (1 - Math.abs(far)) * (1 + chance(i, k, 33) * 2.6)]);
      }
    });
    for (const [color, list] of [['#1f180d', dirt!], ['#b4b08a', foam!]] as const) {
      ctx.beginPath();
      for (const [x, y, r] of list) { ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2); }
      ctx.fillStyle = tone(color);
      ctx.fill();
    }
  },
};

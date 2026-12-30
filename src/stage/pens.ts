/** The pens the pictures of the scenery are drawn with (sceneryArt.ts, pieces.ts). Light falls from the top left. */

import type { Dye } from './dye.js';

/** What is drawn now is painted with this; null for its own colors. */
let dye: Dye | null = null;
export function dyed<T>(by: Dye | null, make: () => T): T {
  const was = dye;
  dye = by;
  try { return make(); } finally { dye = was; }
}
/** The colors of who is drawn now, for who has theirs as data. */
export const worn = (): Dye['worn'] => dye?.worn ?? {};

/** What it is painted with, for who has its colors before light and shade. */
export const paintedBy = (): Dye | null => dye;

/** Dots along a square, from above. */
export const DOTS = 32;
/** Four by four squares, which go on into each other. */
export const TILE = DOTS * 4;

export type Ctx = CanvasRenderingContext2D;
export const blank = (width: number, height: number): [HTMLCanvasElement, Ctx] => {
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(width), height: Math.round(height) });
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};
/** The same "chance" every time, so that nothing changes when it is drawn again. */
export const chance = (...n: number[]) => {
  const v = Math.sin(n.reduce((a, x, i) => a + x * [127.1, 311.7, 74.7, 269.5][i % 4]!, 0.5)) * 43758.5453;
  return v - Math.floor(v);
};
export const dot = (ctx: Ctx, color: string, x: number, y: number, w = 1, h = 1) => {
  ctx.fillStyle = dye ? dye.css(color) : color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
/** An oval in whole dots. */
export const oval = (ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx) => {
  for (let k = -Math.floor(ry); k <= ry; k++) {
    const half = Math.sqrt(Math.max(0, 1 - (k / ry) ** 2)) * rx;
    if (half >= 0.5) dot(ctx, color, x - half, y + k, half * 2, 1);
  }
};
export const line = (ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, thick = 1, thin = thick) => {
  const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
  for (let i = 0; i <= steps; i++) {
    const w = Math.max(1, thick + (thin - thick) * (i / steps));
    dot(ctx, color, x0 + ((x1 - x0) * i) / steps - w / 2, y0 + ((y1 - y0) * i) / steps - w / 2, w, w);
  }
};
/** Clumps of leaves in an oval, dark below and behind, light at the top left. */
export function leaves(ctx: Ctx, x: number, y: number, rx: number, ry: number, clump: number, n: number, greens: readonly string[], seed: number) {
  const at = Array.from({ length: n }, (_, i) => {
    const [turn, far] = [chance(i, seed, 1) * Math.PI * 2, Math.sqrt(chance(i, seed, 2))];
    return { x: Math.cos(turn) * far, y: Math.sin(turn) * far, r: clump * (0.7 + chance(i, seed, 3) * 0.6), i };
  });
  oval(ctx, greens[0]!, x, y, rx * 0.95, ry * 0.95);
  // The dark ones first.
  const light = (p: { x: number; y: number }) => (-p.x * 0.6 - p.y) / 1.5;
  for (const p of at.sort((a, b) => light(a) - light(b))) {
    const level = Math.min(greens.length - 2, Math.max(0, Math.floor((light(p) * 0.5 + 0.5) * (greens.length - 1) + (chance(p.i, seed, 4) - 0.5) * 0.9)));
    oval(ctx, greens[level]!, x + p.x * rx, y + p.y * ry, p.r);
    oval(ctx, greens[level + 1]!, x + p.x * rx - p.r * 0.25, y + p.y * ry - p.r * 0.3, p.r * 0.55);
  }
}
/** A stone: lit facets on an uneven round. `flat`: how far its foot is cut off, for one seen from the front. */
export function stone(ctx: Ctx, x: number, y: number, rx: number, ry: number, greys: readonly string[], seed: number, flat = 1) {
  const edge = (turn: number) => 0.84 + 0.16 * Math.sin(turn * 2 + seed * 1.7) * Math.cos(turn * 3 - seed) + 0.05 * Math.sin(turn * 7 + seed);
  for (let j = Math.floor(-ry); j <= ry * flat; j++) for (let i = Math.floor(-rx); i <= rx; i++) {
    const [u, v] = [i / rx, j / ry];
    const far = Math.hypot(u, v) / edge(Math.atan2(v, u));
    if (far > 1) continue;
    // Broad facets, not a ball.
    const lit = -u * 0.55 - v * 0.8 + (chance(Math.floor((i + j * 0.4) / 5), Math.floor(j / 4), seed) - 0.5) * 0.7 - (far > 0.88 ? 0.35 : 0);
    dot(ctx, greys[Math.max(0, Math.min(greys.length - 1, Math.floor((lit * 0.5 + 0.5) * greys.length)))]!, x + i, y + j);
  }
}
/** A dark line round what is drawn, as the figures have. */
export function outlined(c: HTMLCanvasElement, color = [24, 20, 18]): HTMLCanvasElement {
  const ctx = c.getContext('2d')!;
  const { width, height } = c;
  const picture = ctx.getImageData(0, 0, width, height);
  const { data } = picture;
  const full = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3]! > 200;
  const round: number[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) round.push((y * width + x) * 4);
  for (const o of round) data.set([...color, 255], o);
  ctx.putImageData(picture, 0, 0);
  return c;
}

/** An opaque picture, lighter by this share: each of its colors by the same, so that what is drawn in it stays as clear. For a finished one. */
export function lifted(c: HTMLCanvasElement, by: number): HTMLCanvasElement {
  const ctx = c.getContext('2d')!;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = by;
  ctx.drawImage(c, 0, 0);
  return c;
}

export const LEAF = ['#1f3a1c', '#2c5224', '#3d6d2c', '#548938', '#75a548', '#93bd5c'];
export const PINE = ['#142b22', '#1d3f2e', '#28563a', '#366e47', '#4b8858'];
export const BUSH = ['#23401d', '#335a26', '#477631', '#62943f', '#85b356'];
export const GREYS = ['#45433f', '#5d5a55', '#76726b', '#918c83', '#aca69b', '#c6c0b4'];
export const WOOD = ['#3b2716', '#54381f', '#6d4a29', '#875f36', '#a27646'];

const kept = new Map<string, HTMLCanvasElement>();
/** Each picture is made once, and once for each color it is painted with. */
export const once = (name: string, make: () => HTMLCanvasElement) => {
  const key = dye ? `${name} ${dye.key}` : name;
  let c = kept.get(key);
  if (!c) kept.set(key, (c = make()));
  return c;
};
export function speckled(ctx: Ctx, base: string, specks: readonly (readonly [string, number, number, number])[]) {
  dot(ctx, base, 0, 0, TILE, TILE);
  specks.forEach(([color, n, w, h], s) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = [Math.floor(chance(i, s, 1) * TILE), Math.floor(chance(i, s, 2) * TILE)];
      for (const over of [0, -TILE]) dot(ctx, color, x + over, y, w, h);
    }
  });
}

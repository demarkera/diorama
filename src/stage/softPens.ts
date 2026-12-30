/**
 * Pens for what is painted smooth, as by hand: the grounds and the sides of walls. Soft patches and few, clear shapes, with four times the
 * dots of pens.ts. Every color goes through the dye, as with `dot`.
 */
import { chance, paintedBy, type Ctx } from './pens.js';

/** Dots along a square of what is painted smooth. */
/** Paints a ground of `n` squares, one way and the other. */
export type Painter = (ctx: Ctx, n: number) => void;
export const RES = 64;
/** So many squares a painted ground is wide and high before it comes again. */
export const SPAN = 12;
export const SIDE = RES * SPAN;

export const canvas = (width: number, height: number): [HTMLCanvasElement, Ctx] => {
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(width), height: Math.round(height) });
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};
/** A canvas of twice the dots, on which one draws in the dots of pens.ts. */
export function doubled(width: number, height: number): [HTMLCanvasElement, Ctx] {
  const [c, ctx] = canvas(width * 2, height * 2);
  ctx.scale(2, 2);
  return [c, ctx];
}
/** A color as it is painted now. */
export const tone = (color: string) => paintedBy()?.css(color) ?? color;

/** Draws at a place, and again at the other side of a picture that goes on over its edges. `reach`: how far the drawing goes from there. */
export function wrapped(width: number, height: number, x: number, y: number, reach: number, draw: (x: number, y: number) => void) {
  for (const dx of [0, -width, width]) for (const dy of [0, -height, height]) {
    if (x + dx > -reach && x + dx < width + reach && y + dy > -reach && y + dy < height + reach) draw(x + dx, y + dy);
  }
}

/** A patch without an edge. */
export function soft(ctx: Ctx, color: string, x: number, y: number, rx: number, ry: number, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.fillStyle = tone(color);
  // As the canvas writes it: '#rrggbb', to which the end of the fade is added.
  const solid = String(ctx.fillStyle);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(0, solid);
  fade.addColorStop(1, `${solid}00`);
  ctx.fillStyle = fade;
  ctx.globalAlpha = alpha;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/**
 * Uneven ground: many soft patches all over a picture that goes on. Painted an eighth as fine and drawn large: they have no edges, and it
 * is many times quicker.
 */
export function mottle(ctx: Ctx, width: number, height: number, colors: readonly string[], n: number, small: number, big: number, alpha: number, seed: number) {
  const fine = 1 / 8;
  const [low, pen] = canvas(width * fine, height * fine);
  for (let i = 0; i < n; i++) {
    const r = (small + chance(i, seed, 3) * (big - small)) * fine;
    wrapped(width * fine, height * fine, chance(i, seed, 1) * width * fine, chance(i, seed, 2) * height * fine, r, (x, y) => soft(pen, colors[i % colors.length]!, x, y, r, r * (0.6 + chance(i, seed, 4) * 0.4), alpha));
  }
  ctx.drawImage(low, 0, 0, width, height);
}
/** A ground of so many squares, one way and the other: its color, and uneven all over. */
export function earth(ctx: Ctx, n: number, base: string, patches: readonly string[], seed: number, alpha = 0.42, many = 3.6, small = 28, big = 106) {
  fill(ctx, base, 0, 0, n * RES, n * RES);
  mottle(ctx, n * RES, n * RES, patches, Math.round(n * n * many), small, big, alpha, seed);
}
/** So many for each square of a ground that goes on, at places that stay. */
export function scatter(n: number, each: number, seed: number, reach: number, draw: (x: number, y: number, i: number) => void) {
  const side = n * RES;
  for (let i = 0; i < Math.round(n * n * each); i++) wrapped(side, side, chance(i, seed, 1) * side, chance(i, seed, 2) * side, reach, (x, y) => draw(x, y, i));
}

/** A round or an oval. */
export function disc(ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx, alpha = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = tone(color);
  ctx.fill();
  ctx.globalAlpha = 1;
}
/** Something round that lies there: its shade, itself, and the light on it. */
export function pebble(ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx * 0.75) {
  disc(ctx, '#000000', x + rx * 0.2, y + ry * 0.35, rx * 1.05, ry, 0.3);
  disc(ctx, color, x, y, rx, ry);
  disc(ctx, '#ffffff', x - rx * 0.28, y - ry * 0.32, rx * 0.45, ry * 0.35, 0.2);
}
/** A straight line, round at its ends. */
export const line = (ctx: Ctx, color: string, width: number, x0: number, y0: number, x1: number, y1: number, alpha = 1) => stroke(ctx, color, width, [[x0, y0], [x1, y1]], alpha);

export const fill = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number, alpha = 1) => {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = tone(color);
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
};

/** A closed shape through these places. */
export function shape(ctx: Ctx, color: string | CanvasGradient, at: readonly (readonly [number, number])[], alpha = 1) {
  ctx.beginPath();
  at.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = typeof color === 'string' ? tone(color) : color;
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** A line through these places, round at its ends. */
export function stroke(ctx: Ctx, color: string, width: number, at: readonly (readonly [number, number])[], alpha = 1) {
  ctx.beginPath();
  at.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.globalAlpha = alpha;
  Object.assign(ctx, { strokeStyle: tone(color), lineWidth: width, lineCap: 'round', lineJoin: 'round' });
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** A slab, a block or a beam: rounded, lit at the top left, darker at its foot. */
export function block(ctx: Ctx, color: string, x: number, y: number, w: number, h: number, round: number, light = 0.14, dark = 0.16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, round);
  ctx.fillStyle = tone(color);
  ctx.fill();
  const lit = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
  lit.addColorStop(0, `rgba(255,248,230,${light})`);
  lit.addColorStop(0.45, 'rgba(255,248,230,0)');
  lit.addColorStop(0.6, 'rgba(20,14,8,0)');
  lit.addColorStop(1, `rgba(20,14,8,${dark})`);
  ctx.fillStyle = lit;
  ctx.fill();
}

/** Darker towards the foot of a wall, as where little light comes; a lit edge at its head. */
export function footShade(ctx: Ctx, width: number, height: number) {
  const down = ctx.createLinearGradient(0, 0, 0, height);
  down.addColorStop(0, 'rgba(255,244,220,.1)');
  down.addColorStop(0.3, 'rgba(255,244,220,0)');
  down.addColorStop(0.62, 'rgba(12,8,4,0)');
  down.addColorStop(1, 'rgba(12,8,4,.42)');
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, width, height);
}

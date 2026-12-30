/** A map's picture as it is laid on the ground, with what is built on it. */
import { FINE, flatRelief, reliefOf, type Relief } from '../core/mapRelief.js';
import type { Scenery } from '../core/scenery.js';
import { drawScenery } from './sceneryArt.js';

/** The map as it is laid on the ground, each square this many pixels wide. */
export function paintMap(picture: HTMLImageElement | null, { cols, rows }: { cols: number; rows: number }, size: number, scenery: Scenery | null = null, hatched = false): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: cols * size, height: rows * size });
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#4b453d';
  ctx.fillRect(0, 0, c.width, c.height);
  if (picture) ctx.drawImage(picture, 0, 0, c.width, c.height);
  else for (let y = 0; y < rows; y++) for (let x = y % 2; x < cols; x += 2) { ctx.fillStyle = '#544d44'; ctx.fillRect(x * size, y * size, size, size); }
  if (scenery) drawScenery(ctx, scenery, { cols, rows }, { x: 0, y: 0, w: cols, h: rows }, size, { raised: true, hatched });
  return c;
}
/** What is guessed of a map from its picture alone; without one, nothing. */
export function guessRelief(picture: HTMLImageElement | null, hall: { cols: number; rows: number }, more: { stood: readonly { x: number; y: number }[]; fog: string | null; unwalked?: boolean }): Relief {
  const { cols, rows } = hall;
  if (!picture) return { ...flatRelief(cols, rows), hidden: (x, y) => more.fog?.[Math.floor(y) * cols + Math.floor(x)] === '0' };
  return reliefOf(paintMap(picture, hall, FINE).getContext('2d')!.getImageData(0, 0, cols * FINE, rows * FINE).data, { cols, rows, ...more });
}
/** As fine as a picture may be on any computer; twice the dots of pens.ts where the map is small enough, so that it takes little more memory. */
export const fineness = ({ cols, rows }: { cols: number; rows: number }) => { const long = Math.max(cols, rows); return Math.max(8, Math.min(Math.floor(4096 / long), Math.max(32, Math.min(64, Math.floor(2048 / long))))); };

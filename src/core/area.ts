/** A shape on the map, and the points in it: what a spell covers. How it is measured in feet is in measurement.ts. */
import type { Cell } from './cells.js';

export type DragMeasurement = { shape?: 'line' | 'circle' | 'square' | 'cone'; from: Cell; to: Cell };
/** What a spell covers, as its caster measured it. `size` in words: "20 ft radius". */
export type Area = Required<DragMeasurement> & { size: string };

/** Cones and lines run out from where they begin; circles and squares have a middle. */
export const runsOut = (a: DragMeasurement) => a.shape === 'cone' || (a.shape ?? 'line') === 'line';

/**
 * A point in it, in squares of the board, for two numbers from 0 to 1 (spread evenly, so are the points). `far`: how
 * far out it is, from 0 where the area begins to 1 at its edge. The same shapes as the flat map draws.
 */
export function areaPoint(a: DragMeasurement, u: number, v: number): Cell & { far: number } {
  const [x, y, dx, dy] = [a.from.x + 0.5, a.from.y + 0.5, a.to.x - a.from.x, a.to.y - a.from.y];
  if (a.shape === 'circle') {
    const far = Math.sqrt(u);
    const out = Math.hypot(dx, dy) * far;
    return { x: x + Math.cos(v * 2 * Math.PI) * out, y: y + Math.sin(v * 2 * Math.PI) * out, far };
  }
  if (a.shape === 'square') {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    return { x: x + (Math.sign(dx) || 1) * side * u, y: y + (Math.sign(dy) || 1) * side * v, far: Math.max(Math.abs(2 * u - 1), Math.abs(2 * v - 1)) };
  }
  // A cone is as wide as it is long, a line one square.
  const far = a.shape === 'cone' ? Math.sqrt(u) : u;
  const aside = (v - 0.5) * (a.shape === 'cone' ? far : 1 / Math.hypot(dx, dy));
  return { x: x + dx * far - dy * aside, y: y + dy * far + dx * aside, far };
}

/** A point on its edge, for a number from 0 to 1 once round. */
export function edgeOf(a: DragMeasurement, t: number): Cell & { far: number } {
  if (a.shape === 'circle') return areaPoint(a, 1, t);
  // A cone's point is where all of its first side falls together.
  const [side, along] = [Math.floor(t * 4) % 4, (t * 4) % 1];
  return side === 0 ? areaPoint(a, along, 0) : side === 1 ? areaPoint(a, 1, along) : side === 2 ? areaPoint(a, 1 - along, 1) : areaPoint(a, 0, 1 - along);
}

/** Its middle, in squares of the board. */
export function areaMiddle(a: DragMeasurement): Cell {
  const { x, y } = a.shape === 'circle' ? areaPoint(a, 0, 0) : a.shape === 'square' ? areaPoint(a, 0.5, 0.5) : { x: (a.from.x + a.to.x + 1) / 2, y: (a.from.y + a.to.y + 1) / 2 };
  return { x, y };
}

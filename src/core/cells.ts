/** Square grid, 5 ft per cell. Positions are integer cells; (0,0) is the top-left. */

export const FEET_PER_CELL = 5;

export const TOKEN_SIZES = ['tiny', 'small', 'medium', 'large', 'huge', 'gargantuan'] as const;
export type TokenSize = (typeof TOKEN_SIZES)[number];

export interface Cell {
  x: number;
  y: number;
}

/** Squares a creature of this size covers along each side (PHB p.191). */
export function tokenCells(size: TokenSize): number {
  return size === 'large' ? 2 : size === 'huge' ? 3 : size === 'gargantuan' ? 4 : 1;
}

/** The squares somebody sees, row by row: '1' seen, '0' not (fog.ts). */
export type FogMask = string;
export type FogRect = { x: number; y: number; w: number; h: number };

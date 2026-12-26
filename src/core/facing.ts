/**
 * Which way somebody looks: one of eight directions, clockwise from north, kept by the server. The rules make nothing of
 * it; it is there to be seen. Nobody has turned a token that has none yet.
 */
import type { Cell } from './cells.js';

export const LOOKS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] as const;

/** The direction nearest to so many squares across and down; null for no way at all. */
export const facingOf = (across: number, down: number): number | null =>
  across || down ? (Math.round(Math.atan2(across, -down) / (Math.PI / 4)) + 8) % 8 : null;

/** An eighth to the right (1) or to the left (-1). Whoever looks nowhere yet starts from the reader: south. */
export const turnedBy = (facing: number | null, by: 1 | -1): number => ((facing ?? 4) + by + 8) % 8;

/** One square that way. */
export const wayOf = (facing: number): Cell => ({ x: Math.sign(Math.round(Math.sin((facing * Math.PI) / 4) * 2)), y: -Math.sign(Math.round(Math.cos((facing * Math.PI) / 4) * 2)) });

type Way = { x: number; y: number };
const EIGHTH = Math.PI / 4;
/** Past the middle between two sides by this much before the other is shown: a figure just there would tremble. */
const STAYS = (5 * Math.PI) / 180;
/**
 * Which of a figure's eight sides somebody sees: 0 its front, then round by its right hand, 4 its back. `looks` is
 * where it looks and `toCamera` where the camera is from it, on the map; `before` is the side that was shown until now.
 */
export function sideSeen(looks: Way, toCamera: Way, before?: number): number {
  // The right hand of who looks along x is along y: on a map y goes down.
  const angle = Math.atan2(looks.x * toCamera.y - looks.y * toCamera.x, looks.x * toCamera.x + looks.y * toCamera.y);
  if (before !== undefined) {
    const off = angle - before * EIGHTH;
    if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= EIGHTH / 2 + STAYS) return before;
  }
  return (Math.round(angle / EIGHTH) + 8) % 8;
}

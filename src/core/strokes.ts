/** The words that the ready places are drawn with. */
import type { Colors } from './colors.js';
import { LARGES } from './large.js';
import type { Ground, Rough, SceneryChange, Thing, Wall } from './scenery.js';

export const ground = (g: Ground, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'ground', rect: { x, y, w, h }, ground: g });
export const rough = (r: Rough | null, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'rough', rect: { x, y, w, h }, rough: r });
export const put = (thing: Thing, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'put', rect: { x, y, w, h }, thing });
export const facing = (thing: Thing, x: number, y: number, turn: number): SceneryChange => ({ do: 'put', rect: { x, y, w: 1, h: 1 }, thing, turn });
export const each = (thing: Thing, ...cells: [number, number][]) => cells.map(([x, y]) => put(thing, x, y));
export const room = (wall: Wall, floor: Ground, x: number, y: number, w: number, h: number): SceneryChange[] => [ground(floor, x, y, w, h), { do: 'put', rect: { x, y, w, h }, thing: wall, hollow: true }];
/** A quarter turn changes its width and its depth. */
export function large(piece: keyof typeof LARGES, x: number, y: number, turn: 0 | 1 | 2 | 3 = 0): SceneryChange {
  const { w, h } = LARGES[piece];
  return { do: 'large', piece, turn, rect: { x, y, w: turn % 2 ? h : w, h: turn % 2 ? w : h } };
}

/** What is there already in these colors. */
export const paint = (colors: Colors, x: number, y: number, w: number, h: number): SceneryChange => ({ do: 'color', rect: { x, y, w, h }, colors });

/** What a letter of a plan stands for. */
export type Letters = Readonly<Record<string, { ground: Ground; thing?: Thing; rough?: Rough }>>;
/** A plan with a letter for each square. The same letter side by side is one stroke. */
export const ofLetters = (plan: readonly string[], letters: Letters): SceneryChange[] => plan.flatMap((row, y) => [...row.matchAll(/(.)\1*/gu)].flatMap(({ 0: same, 1: letter, index: x }) => {
  const { ground: g, thing, rough: r } = letters[letter!]!;
  const w = same.length;
  return [ground(g, x, y, w), ...(r ? [rough(r, x, y, w)] : []), ...(thing ? [put(thing, x, y, w)] : [])];
}));

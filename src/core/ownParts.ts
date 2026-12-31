/**
 * A game master's own piece (ownThings.ts) made of parts: boxes, round things and slopes, written down as data by a person
 * or by an AI agent. The 3D view makes solid faces of them, as of the round and thick parts of its own larger pieces.
 */
import { Shape, type Point } from './largeShapes.js';

export const OWN_SHAPES = ['block', 'round', 'ball', 'slope'] as const;
export type OwnShape = (typeof OWN_SHAPES)[number];

/** Each with its skin of stage/largeSkins.ts, on flat parts and on round ones: the boards of a barrel go along it. */
const SKINS = {
  wood: ['grain', 'grain'],
  planks: ['plank', 'plankUp'],
  stone: ['stone', 'stone'],
  metal: ['metal', 'metal'],
  cloth: ['cloth', 'cloth'],
  paint: ['paint', 'paint'],
  plain: ['flat', 'flat'],
} as const;
export type OwnMaterial = keyof typeof SKINS;
export const OWN_MATERIALS = Object.keys(SKINS) as [OwnMaterial, ...OwnMaterial[]];

/** In squares of the piece before it is turned, from its top left corner; y goes down the map. */
export interface OwnPart {
  /** `round`: upright, and as wide as `w` by `h`. `ball`: fills its box. `slope`: a wedge. */
  shape: OwnShape;
  x: number;
  y: number;
  /** How high its foot is over the floor. */
  z: number;
  w: number;
  h: number;
  /** From its foot to its top. */
  high: number;
  material: OwnMaterial;
  /** As #rrggbb. */
  color: string;
  /** Of a `round`: a bar that lies along x or along y. */
  lies?: 'x' | 'y';
  /** Of a `slope`: its low side, where it is nothing high; at the other side it is as high as its box. South (down the map) without. */
  down?: 'n' | 'e' | 's' | 'w';
}

export const MAX_OWN_PARTS = 40;
/** In squares over the floor. */
export const MAX_OWN_HIGH = 3;
/** In squares: a thinner part is hardly seen. */
export const MIN_OWN_SIZE = 0.02;
/** A ball has 48 to 192 faces, where a whole larger piece of our own has 1000 at most: 100 pieces of balls would hold up every new scene. */
export const MAX_ROUND_FACES = 1200;
/** Sums of tenths are not exact. */
const NEAR = 0.001;

const short = (n: number) => String(Math.round(n * 100) / 100 || n);
const said = (v: unknown) => (typeof v === 'string' ? `"${v.slice(0, 20)}"` : typeof v === 'number' || v === null || typeof v === 'boolean' ? String(v) : v === undefined ? 'missing' : 'not a word');
const oneOf = (all: readonly string[], v: unknown) => typeof v === 'string' && all.includes(v);

/** What is wrong with the parts of a piece of `w` by `h` squares, in one sentence to act on; null when they are good. Data from anywhere may be given to it. */
export function partsProblem(parts: unknown, w: number, h: number): string | null {
  if (!Array.isArray(parts)) return 'The parts are not a list.';
  if (!parts.length || parts.length > MAX_OWN_PARTS) return `There are ${parts.length} parts: a piece has 1 to ${MAX_OWN_PARTS}.`;
  for (let i = 0; i < parts.length; i++) {
    const wrong = partProblem(parts[i], w, h);
    if (wrong) return `Part ${i + 1}: ${wrong}`;
  }
  const faces = (parts as OwnPart[]).reduce((sum, p) => sum + roundFaces(p), 0);
  if (faces > MAX_ROUND_FACES) return `The parts that are round or a ball have ${faces} faces together, and ${MAX_ROUND_FACES} is the most: use fewer of them, or blocks.`;
  return null;
}

function partProblem(part: unknown, w: number, h: number): string | null {
  if (typeof part !== 'object' || !part) return 'it is not an object with a shape, a place and a size.';
  const p = part as Record<string, unknown>;
  if (!oneOf(OWN_SHAPES, p.shape)) return `its shape is ${said(p.shape)}; use ${OWN_SHAPES.join(', ')}.`;
  for (const key of ['x', 'y', 'z', 'w', 'h', 'high']) if (typeof p[key] !== 'number' || !Number.isFinite(p[key])) return `${key} is ${said(p[key])}; it must be a number of squares.`;
  const is = part as OwnPart;
  for (const key of ['w', 'h', 'high'] as const) if (is[key] < MIN_OWN_SIZE) return `${key} is ${is[key]}; it must be ${MIN_OWN_SIZE} or more.`;
  const over = ([
    [-is.x, 'over the left side; x must be 0 or more'],
    [is.x + is.w - w, `over the right side; x + w must be ${w} or less`],
    [-is.y, 'over the top side; y must be 0 or more'],
    [is.y + is.h - h, `over the bottom side; y + h must be ${h} or less`],
    [-is.z, 'under the floor; z must be 0 or more'],
    [is.z + is.high - MAX_OWN_HIGH, `too high; z + high must be ${MAX_OWN_HIGH} or less`],
  ] as const).find(([by]) => by > NEAR);
  if (over) return `it goes ${short(over[0])} squares ${over[1]}.`;
  if (!oneOf(OWN_MATERIALS, p.material)) return `its material is ${said(p.material)}; use ${OWN_MATERIALS.join(', ')}.`;
  if (typeof p.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(p.color)) return `its color is ${said(p.color)}; write it as #rrggbb.`;
  if (p.lies !== undefined && !oneOf(['x', 'y'], p.lies)) return `lies is ${said(p.lies)}; use x or y, or leave it out.`;
  if (p.down !== undefined && !oneOf(['n', 'e', 's', 'w'], p.down)) return `down is ${said(p.down)}; use n, e, s or w, or leave it out.`;
  return null;
}

/** How high the highest of them reaches. */
export const partsHigh = (parts: readonly OwnPart[]) => Math.max(0, ...parts.map((p) => p.z + p.high));

type Box = Pick<OwnPart, 'x' | 'y' | 'z' | 'w' | 'h' | 'high'>;
/** The faces of good parts (`partsProblem`): none is longer than a square, and none is outside the box of its part. */
export function partsShape(parts: readonly OwnPart[]): Shape {
  const s = new Shape();
  parts.forEach((p, i) => {
    // Each a hair larger than the one before it: where two have a side in one plane, the later one is seen, and they do not flicker.
    // The last one too is a hair inside its box: a side on the line between two squares would be of the next one, and be seen there when its own is under the fog.
    const hair = Math.min((parts.length - i) * 0.0006, Math.min(p.w, p.h, p.high) / 10);
    const box: Box = { x: p.x + hair, y: p.y + hair, z: p.z, w: p.w - hair * 2, h: p.h - hair * 2, high: p.high - hair };
    const [flat, round] = SKINS[p.material];
    const color = p.color.toLowerCase();
    if (p.shape === 'block') block(s, `${flat} ${color}`, box, p.material === 'cloth' ? 0.05 : 0.02);
    else if (p.shape === 'round') bar(s, `${round} ${color}`, box, p.lies ?? 'z');
    else if (p.shape === 'ball') ball(s, `${round} ${color}`, box);
    else slope(s, `${flat} ${color}`, box, p.down ?? 's');
  });
  return s;
}

/** Its edges off by `soft`; `Shape.block` stands out from the box that it is given, this one not. */
function block(s: Shape, skin: string, { x, y, z, w, h, high }: Box, soft: number) {
  const b = Math.max(0.008, Math.min(soft, w / 4, h / 4, high / 2));
  s.block(skin, x + b, y + b, w - b * 2, h - b * 2, z, z + high - 0.006, b);
  if (z > 0) s.top(skin, x, y, w, h, z);
}

/** So many sides that none is longer than a square; a multiple of four, so that a flat one touches each side of the box. */
const sidesOf = (r: number) => (r <= 0.12 ? 8 : r <= 0.6 ? 12 : 16);

/** Which two sides are its round end, and how long it is. */
const endOf = ({ w, h, high }: Pick<Box, 'w' | 'h' | 'high'>, along: 'x' | 'y' | 'z') => (along === 'z' ? [w, h, high] : along === 'x' ? [h, high, w] : [w, high, h]) as [number, number, number];
const ballRows = (most: number) => Math.max(6, Math.ceil(most * 3.6));
/** 0 for a part with flat sides. */
function roundFaces(p: OwnPart): number {
  if (p.shape === 'ball') { const most = Math.max(p.w, p.h, p.high) / 2; return sidesOf(most) * ballRows(most); }
  if (p.shape !== 'round') return 0;
  const [a, b, long] = endOf(p, p.lies ?? 'z');
  const n = sidesOf(Math.max(a, b) / 2);
  return n * (Math.ceil(long) + 2) + n - 2;
}

function bar(s: Shape, skin: string, { x, y, z, w, h, high }: Box, along: 'x' | 'y' | 'z') {
  const [a, b, long] = endOf({ w, h, high }, along);
  const n = sidesOf(Math.max(a, b) / 2);
  const fill = 0.5 / Math.cos(Math.PI / n);
  const soft = Math.min(0.02, long / 4, a / 4, b / 4);
  const ring = (at: number, less: number) => Array.from({ length: n }, (_, i): Point => {
    const t = -((i + 0.5) / n) * Math.PI * 2;
    const [p, q] = [a / 2 + Math.cos(t) * (a - less * 2) * fill, b / 2 + Math.sin(t) * (b - less * 2) * fill];
    return along === 'z' ? [x + p, y + q, z + at] : along === 'x' ? [x + at, y + p, z + q] : [x + p, y + at, z + q];
  });
  const steps = Math.ceil(long);
  const rings = [ring(0, soft), ...Array.from({ length: steps + 1 }, (_, k) => ring(soft + ((long - soft * 2) * k) / steps, 0)), ring(long, soft)];
  s.loft(s.gloss(skin, n), rings);
  for (const end of [rings[0]!, rings.at(-1)!]) {
    // In strips from one side to the other, since a table may be four squares wide.
    for (let i = 0; i + 1 < n / 2; i++) s.quad(skin, end[i]!, end[i + 1]!, end[n - 2 - i]!, end[n - 1 - i]!);
  }
}

function ball(s: Shape, skin: string, { x, y, z, w, h, high }: Box) {
  const most = Math.max(w, h, high) / 2;
  const n = sidesOf(most);
  const fill = 0.5 / Math.cos(Math.PI / n);
  s.lump(skin, x + w / 2, y + h / 2, z + high / 2, w * fill, h * fill, high / 2, n, ballRows(most), -1);
}

function slope(s: Shape, skin: string, { x, y, z, w, h, high }: Box, down: NonNullable<OwnPart['down']>) {
  const across = down === 'n' || down === 's';
  const [wide, long] = across ? [w, h] : [h, w];
  // `u` along its low side, `v` from there to its high one.
  const at = (u: number, v: number, up: number): Point => (across ? [x + u, down === 's' ? y + h - v : y + v, z + up] : [down === 'e' ? x + w - v : x + v, y + u, z + up]);
  s.quad(skin, at(0, 0, 0), at(wide, 0, 0), at(wide, long, high), at(0, long, high));
  s.quad(skin, at(0, long, 0), at(wide, long, 0), at(wide, long, high), at(0, long, high));
  const parts = Math.ceil(long);
  for (const u of [0, wide]) for (let k = 0; k < parts; k++) {
    const [a, b] = [k / parts, (k + 1) / parts];
    s.quad(skin, at(u, a * long, 0), at(u, b * long, 0), at(u, b * long, b * high), at(u, a * long, a * high));
  }
  if (z > 0) s.top(skin, x, y, w, h, z);
}

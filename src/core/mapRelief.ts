/**
 * A battle map's flat picture read as a place: what is floor, what stands on it, what is wall and what gives light.
 * It only has the picture's colours and where people stood during the fight, and that second thing helps most: it
 * says what the floor looks like. A guess, good enough for a film; nothing in the game's rules reads it.
 */
import type { Cell } from './cells.js';
import { FEET_PER_CELL } from './cells.js';
import { lookOf } from './fronts.js';
import { colorsLetter, type Colors } from './colors.js';
import { boxesOf, infoOf, type Large } from './large.js';
import { builtAt, colorsAt, heightAt, largeAt, largesOf, SEEN, seenAt, THINGS, thingAt, type LargeOnMap, type Scenery, type Side, type Thing } from './scenery.js';

/** Samples along each side of a square: the picture is given drawn at this size. */
export const FINE = 10;

export const WALL_HEIGHT = 2.6;
const TABLE = 0.42;
const BENCH = 0.22;

/** What a side is of, and the colors that this has where it is painted. */
export interface Made { side: Side; of?: Thing | Large; colors?: Colors }

export interface Relief {
  /** Samples across and down: columns and rows × FINE. */
  width: number;
  height: number;
  /** In squares, for each sample; 0 is floor. */
  heights: Float32Array;
  /** How high the floor itself is, in squares, for each square; under it below 0. Under a larger piece it is level. Absent: level all over. */
  floor?: Float32Array;
  /** What stands as high as a wall is green: trees round a clearing, not bricks. */
  leafy: boolean;
  /** Torches, hearths and the like, in squares; `power` 0 to 1. */
  lights: { x: number; y: number; power: number; /** Above what it stands on. */ z?: number; /** Its flame, if not as high as its power says. */ tall?: number; /** The color of what shines without a flame, and what it is. */ glow?: string; of?: Thing; /** The hearth or stove it burns in, and which of eight ways that looks: from behind it isn't seen. */ in?: Thing; looks?: number; /** What it is painted with, a hearth or what shines. */ colors?: Colors }[];
  /** What the sides of a placed thing are made of, by sample: 0 for none of these, else its place in `made`, from 1. */
  sides?: Uint16Array;
  made?: readonly Made[];
  /** Squares with a bridge over them, as "x,y", and how high one stands on it, in squares. */
  decks?: ReadonlyMap<string, number>;
  /** Squares with somebody on them, as "x,y": a door there is open. Swing doors too, though they stop nobody: they are pushed. */
  standing?: ReadonlySet<string>;
  /** Whether a square is still under the fog. */
  hidden(x: number, y: number): boolean;
  /** Under the fog for the players, for a game master who sees it all: shown darker. */
  dim?(x: number, y: number): boolean;
}

/** How high the floor is at a place, in squares; 0 off the map. */
export function floorAt({ floor, width }: Relief, x: number, y: number): number {
  const cols = width / FINE;
  return !floor || x < 0 || y < 0 || x >= cols ? 0 : (floor[Math.floor(y) * cols + Math.floor(x)] ?? 0);
}

/** Furniture stands a little in from the edge of its square; `true`: but not where the same goes on. */
const INSET = new Map<Thing, boolean>([['table', true], ['counter', true], ['altar', true], ['crate', false], ['sarcophagus', false], ['alchemy', true], ['desk', true], ['barCounter', true], ['labBench', true], ['fruit', false]]);

/** A map without a picture: nothing to guess from. */
export const flatRelief = (cols: number, rows: number): Relief => ({ width: cols * FINE, height: rows * FINE, heights: new Float32Array(cols * rows * FINE * FINE), leafy: false, lights: [], hidden: () => false });

/** High over a far view (`below` of stage/surroundings.ts) a square of the map with nothing on it is air: one sees through it what lies deep below. For `buildStage`; everywhere else such a square is a hole that nobody sees into. */
export const overAir = (relief: Relief, { cols, scenery }: { cols: number; scenery: Scenery }): Relief => ({ ...relief, hidden: (x, y) => relief.hidden(x, y) || !builtAt(scenery, cols, Math.floor(x), Math.floor(y)) });

/** Larger than this, in squares, hardly anything is furniture. */
const LARGEST = 16;

/** `unwalked`: nobody has walked about on it yet, so where they stood can't tell a carpet from a table; its size does. */
export function reliefOf(rgba: ArrayLike<number>, { cols, rows, stood, fog, unwalked = false }: { cols: number; rows: number; stood: readonly Cell[]; fog: string | null; unwalked?: boolean }): Relief {
  const width = cols * FINE;
  const height = rows * FINE;
  const count = width * height;
  const r = (i: number) => rgba[i * 4]!;
  const g = (i: number) => rgba[i * 4 + 1]!;
  const b = (i: number) => rgba[i * 4 + 2]!;
  const light = (i: number) => 0.299 * r(i) + 0.587 * g(i) + 0.114 * b(i);
  const apart = (i: number, c: readonly number[]) => Math.hypot(r(i) - c[0]!, g(i) - c[1]!, b(i) - c[2]!);
  const hidden = (x: number, y: number) => !!fog && fog[Math.floor(y) * cols + Math.floor(x)] === '0';

  // The floor's colours: what is under the feet of who fought there, else what most of the map is made of.
  const samplesOf = (cells: readonly Cell[]) => cells.flatMap(({ x, y }) => {
    const out: number[] = [];
    if (x < 0 || y < 0 || x >= cols || y >= rows) return out;
    for (let dy = 2; dy < FINE; dy += 3) for (let dx = 2; dx < FINE; dx += 3) out.push((y * FINE + dy) * width + x * FINE + dx);
    return out;
  });
  const cells = [...new Map(stood.map((c) => [`${c.x},${c.y}`, c])).values()];
  let ground = samplesOf(cells);
  if (cells.length < 3) ground = Array.from({ length: Math.min(count, 4000) }, (_, i) => Math.floor((i * count) / Math.min(count, 4000)));
  const shades = new Map<number, { n: number; sum: [number, number, number] }>();
  for (const i of ground) {
    const key = ((r(i) >> 4) << 8) | ((g(i) >> 4) << 4) | (b(i) >> 4);
    const s = shades.get(key) ?? { n: 0, sum: [0, 0, 0] };
    s.n++;
    s.sum[0] += r(i); s.sum[1] += g(i); s.sum[2] += b(i);
    shades.set(key, s);
  }
  const palette: number[][] = [...shades.values()].sort((x, y) => y.n - x.n).filter((s, i) => i < 3 || s.n >= ground.length * 0.04).slice(0, 10).map((s) => s.sum.map((v) => v / s.n));
  const fromFloor = (i: number) => Math.min(...palette.map((c) => apart(i, c)));
  const usual = [...ground].map(fromFloor).sort((x, y) => x - y);
  const loose = Math.max(26, 2.2 * (usual[Math.floor(usual.length * 0.8)] ?? 0));
  const floorLight = [...ground].map(light).sort((x, y) => x - y)[Math.floor(ground.length / 2)] ?? 128;
  /** Wood, as dark as it may be, has a colour; stone and the void have next to none. */
  const isStone = (i: number) => light(i) < 20 || Math.max(r(i), g(i), b(i)) - Math.min(r(i), g(i), b(i)) < Math.max(r(i), g(i), b(i)) * 0.45;
  const isDark = (i: number) => light(i) < floorLight * 0.74 && light(i) < 90;

  const heights = new Float32Array(count);
  const footing = new Uint8Array(count);
  for (const { x, y } of cells) for (let dy = 0; dy < FINE; dy++) for (let dx = 0; dx < FINE; dx++) if (x >= 0 && y >= 0 && x < cols && y < rows) footing[(y * FINE + dy) * width + x * FINE + dx] = 1;

  /** Patches of samples that `same` says belong together. */
  const patches = (inside: (i: number) => boolean, same: (a: number, c: number) => boolean) => {
    const seen = new Uint8Array(count);
    const out: number[][] = [];
    for (let s = 0; s < count; s++) {
      if (seen[s] || !inside(s)) continue;
      const patch = [s];
      seen[s] = 1;
      for (let k = 0; k < patch.length; k++) {
        const i = patch[k]!;
        const x = i % width;
        for (const n of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
          if (n < 0 || n >= count || seen[n] || !inside(n) || !same(i, n)) continue;
          seen[n] = 1;
          patch.push(n);
        }
      }
      out.push(patch);
    }
    return out;
  };

  // The walls round the map: how deep the dark goes in from each side, the same for the whole side, so that a torch or
  // a door painted on it is no hole.
  const sides: [lines: number, deepest: number, at: (line: number, depth: number) => number][] = [
    [width, height >> 1, (l, d) => d * width + l],
    [width, height >> 1, (l, d) => (height - 1 - d) * width + l],
    [height, width >> 1, (l, d) => l * width + d],
    [height, width >> 1, (l, d) => l * width + width - 1 - d],
  ];
  for (const [lines, deepest, at] of sides) {
    const depths = Array.from({ length: lines }, (_, l) => {
      let d = 0;
      while (d < deepest && isDark(at(l, d)) && !footing[at(l, d)]) d++;
      return d;
    }).sort((x, y) => x - y);
    const depth = depths[lines >> 1]!;
    if (depth < FINE / 2 || depth > deepest / 2) continue;
    for (let l = 0; l < lines; l++) for (let d = 0; d < depth; d++) if (!footing[at(l, d)]) heights[at(l, d)] = WALL_HEIGHT;
  }
  // And inside it: anything as dark and at least a square big (rock between rooms, thick pillars).
  for (const patch of patches((i) => !heights[i] && isDark(i) && isStone(i) && fromFloor(i) > loose * 0.7, () => true)) {
    if (patch.length < FINE * FINE || patch.some((i) => footing[i])) continue;
    if (thickness(patch, width) >= FINE * 0.5) for (const i of patch) heights[i] = WALL_HEIGHT;
  }

  // Lights: small, bright and warm. A pool of light on the floor is not one, only its middle.
  const lights: Relief['lights'] = [];
  for (const patch of patches((i) => light(i) > 135 && r(i) > 200 && r(i) - b(i) > 60, () => true)) {
    if (patch.length < 4 || patch.length > FINE * FINE * 12) continue;
    const mean = (of: (i: number) => number) => patch.reduce((n, i) => n + of(i), 0) / patch.length;
    const at = { x: (mean((i) => i % width) + 0.5) / FINE, y: (mean((i) => Math.floor(i / width)) + 0.5) / FINE };
    if (!hidden(at.x, at.y)) lights.push({ ...at, power: Math.min(1, 0.45 + patch.length / (FINE * FINE * 6)) });
  }
  lights.sort((x, y) => y.power - x.power);

  // What stands on the floor: patches of another colour, unless people walked over them (a carpet).
  const other = (i: number) => !heights[i] && fromFloor(i) > loose;
  const things = new Uint8Array(count);
  for (const patch of patches(other, (a, c) => Math.hypot(r(a) - r(c), g(a) - g(c), b(a) - b(c)) < 30)) {
    const steppedOn = new Set(patch.filter((i) => footing[i]).map((i) => Math.floor((i % width) / FINE) + Math.floor(i / width / FINE) * cols));
    if (steppedOn.size < 2) for (const i of patch) things[i] = 1;
  }
  for (const patch of patches((i) => !!things[i], () => true)) {
    // Writing and speckles; and a third of the map in another colour is ground of another kind, not a thing.
    if (patch.length < FINE * FINE * 0.15 || patch.length > count * 0.3) continue;
    if (unwalked && patch.length > FINE * FINE * LARGEST) continue;
    // A thing has an edge. Light fading over the floor has none.
    let rim = 0;
    let sharp = 0;
    for (const i of patch) for (const n of [i - 1, i + 1, i - width, i + width]) {
      if (n < 0 || n >= count || things[n] || heights[n]) continue;
      rim++;
      const inner = 2 * i - n;
      if (apart(inner >= 0 && inner < count ? inner : i, [r(n), g(n), b(n)]) > 34) sharp++;
    }
    if (rim && sharp < rim * 0.5) continue;
    if (isDrawn(patch, width)) continue;
    const top = thickness(patch, width) >= FINE * 0.35 ? TABLE : BENCH;
    for (const i of patch) heights[i] = top;
  }
  // What lies on a table (plates, papers) is as high as the table.
  for (const patch of patches((i) => !heights[i], () => true)) {
    if (patch.length > FINE * FINE) continue;
    const rim = patch.flatMap((i) => [i % width ? i - 1 : -1, (i + 1) % width ? i + 1 : -1, i - width, i + width].map((n) => (n < 0 || n >= count ? 0 : heights[n]!))).filter((h) => h > 0);
    const top = Math.min(...rim);
    if (top < 1 && !patch.some((i) => footing[i])) for (const i of patch) heights[i] = top;
  }
  let green = 0;
  let walls = 0;
  for (let i = 0; i < count; i += 3) if (heights[i]! >= 1) {
    walls++;
    const most = Math.max(r(i), g(i), b(i));
    if (g(i) >= most * 0.95 && most - Math.min(r(i), g(i), b(i)) > most * 0.2) green++;
  }
  return { width, height, heights, leafy: green > walls / 2, lights: lights.slice(0, 8), hidden };
}

/**
 * The ground one member gets at a live table: floor wherever somebody has stood (`trodden`, as "x,y"), and the fog. To a
 * player what is under it isn't there at all, no height either, or their camera would bump into walls they never saw; a
 * game master sees it darker.
 */
export function groundFor(base: Relief, { cols, fog, sees, trodden }: { cols: number; fog: string | null; /** Under the fog too. */ sees: boolean; trodden: ReadonlySet<string> }): Relief {
  const heights = base.heights.slice();
  const covered = (x: number, y: number) => fog?.[Math.floor(y) * cols + Math.floor(x)] === '0';
  for (let y = 0; y * FINE < base.height; y++) for (let x = 0; x < cols; x++) {
    if (!trodden.has(`${x},${y}`) && (sees || !covered(x, y))) continue;
    for (let k = 0; k < FINE; k++) heights.fill(0, (y * FINE + k) * base.width + x * FINE, (y * FINE + k) * base.width + (x + 1) * FINE);
  }
  return { ...base, heights, hidden: sees ? () => false : covered, ...(sees && fog ? { dim: covered } : {}) };
}

/**
 * With what the game master placed (scenery.ts): on those squares nothing guessed is left. A thing gives way to whoever
 * stands on its square (`standing`, as "x,y") when it is as high as a wall, or they would be inside it.
 */
export function withScenery(base: Relief, { cols, scenery, standing = new Set() }: { cols: number; scenery: Scenery | null; standing?: ReadonlySet<string> }): Relief {
  if (!scenery) return base;
  const { width } = base;
  const heights = base.heights.slice();
  const sides = new Uint16Array(heights.length);
  const made: Made[] = [];
  const kinds = new Map<string, number>();
  /** The number of what a side is made of: another one for each color it is painted with. */
  const madeOf = (side: Side, of: Thing | Large, x: number, y: number) => {
    const colors = colorsAt(scenery, cols, x, y);
    const key = colors ? `${side} ${of} ${colorsLetter(colors, of)}` : side;
    if (!kinds.has(key)) kinds.set(key, made.push({ side, ...(colors && { of, colors }) }));
    return kinds.get(key)!;
  };
  const placed = (x: number, y: number) => builtAt(scenery, cols, x, y);
  const fires: Relief['lights'] = [];
  for (let y = 0; y * FINE < base.height; y++) for (let x = 0; x < cols; x++) {
    if (!placed(x, y)) continue;
    const thing = thingAt(scenery, cols, x, y);
    const info = thing && THINGS[thing];
    const painted = colorsAt(scenery, cols, x, y);
    if (info?.fire) fires.push({ x: x + 0.5, y: y + 0.5, ...info.fire, ...(info.fire.glow && painted && { of: thing!, colors: painted }), ...((thing === 'hearth' || thing === 'woodStove') && { in: thing, looks: lookOf(scenery, cols, x, y)!, ...(painted && { colors: painted }) }) });
    const seen = seenAt(scenery, cols, x, y);
    const stands: { block: number; side?: Side } | null = info && 'block' in info.stands ? info.stands : seen ? { block: SEEN[seen].high } : null;
    const block = stands && !(stands.block >= 1 && standing.has(`${x},${y}`)) ? stands : null;
    const side = block?.side ? madeOf(block.side, thing!, x, y) : 0;
    // Its edge is a little in from the square's, but not where the same goes on.
    const inset = thing && INSET.has(thing) ? 1 : 0;
    const next = (dx: number, dy: number) => !!thing && !!INSET.get(thing) && thingAt(scenery, cols, x + dx, y + dy) === thing;
    const [left, right, top, foot] = [next(-1, 0) ? 0 : inset, next(1, 0) ? 0 : inset, next(0, -1) ? 0 : inset, next(0, 1) ? 0 : inset];
    for (let j = 0; j < FINE; j++) for (let i = 0; i < FINE; i++) {
      const round = thing !== 'pillar' || Math.hypot(i + 0.5 - FINE / 2, j + 0.5 - FINE / 2) < FINE * 0.34;
      const on = block && round && i >= left && i < FINE - right && j >= top && j < FINE - foot;
      const at = (y * FINE + j) * width + x * FINE + i;
      heights[at] = on ? block.block : 0;
      sides[at] = on ? side : 0;
    }
  }
  const floor = scenery.heights ? Float32Array.from(scenery.heights, (_, i) => heightAt(scenery, cols, i % cols, Math.floor(i / cols)) / FEET_PER_CELL) : undefined;
  const decks = new Map<string, number>();
  const highest = (squares: readonly (readonly [number, number])[]) => Math.max(...squares.map(([x, y]) => floor?.[y * cols + x] ?? 0));
  /** The ground a bridge comes from, past one of its ends and past the bridges that go on from there; null off the map. */
  const bankOf = (l: LargeOnMap, way: 1 | -1): number | null => {
    const across = l.turn % 2 === 1;
    const wide = across ? l.h : l.w;
    for (let at = way < 0 ? -1 : across ? l.w : l.h; ; at += way) {
      const row = Array.from({ length: wide }, (_, k) => (across ? [l.x + at, l.y + k] : [l.x + k, l.y + at]) as [number, number]);
      if (row.some(([x, y]) => x < 0 || y < 0 || x >= cols || y * FINE >= base.height)) return null;
      if (!row.every(([x, y]) => { const on = largeAt(scenery, cols, x, y); return on && infoOf(on.piece).deck !== undefined && on.turn % 2 === l.turn % 2; })) return highest(row);
    }
  };
  for (const l of largesOf(scenery, cols)) {
    const { deck } = infoOf(l.piece);
    const squares = Array.from({ length: l.w * l.h }, (_, i) => [l.x + (i % l.w), l.y + Math.floor(i / l.w)] as const);
    const under = highest(squares);
    if (deck !== undefined) {
      const banks = [bankOf(l, -1), bankOf(l, 1)].filter((b) => b !== null);
      const rest = banks.length ? Math.max(under, Math.min(...banks)) : under;
      for (const [x, y] of squares) decks.set(`${x},${y}`, rest + deck);
      // All others stand on their highest square, and the ground comes up to them.
    } else if (floor) for (const [x, y] of squares) floor[y * cols + x] = under;
    for (const b of boxesOf(l.piece, l.turn)) {
      const side = madeOf(b.side, l.piece as Large, l.x, l.y);
      const [x0, y0, x1, y1] = [l.x + b.x, l.y + b.y, l.x + b.x + b.w, l.y + b.y + b.h].map((v) => Math.round(v * FINE)) as [number, number, number, number];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (heights[y * width + x]! < b.z) { heights[y * width + x] = b.z; sides[y * width + x] = side; }
    }
  }
  return { ...base, heights, sides, made, standing, ...(decks.size ? { decks } : {}), ...(floor ? { floor } : {}), lights: [...fires, ...base.lights.filter((l) => !placed(Math.floor(l.x), Math.floor(l.y)) || seenAt(scenery, cols, Math.floor(l.x), Math.floor(l.y)))] };
}

/** Whether something as high as a wall is on this square. */
export function walledAt(base: Relief, x: number, y: number): boolean {
  for (let k = 0; k < FINE * FINE; k++) if (base.heights[(y * FINE + Math.floor(k / FINE)) * base.width + x * FINE + (k % FINE)]! >= 1) return true;
  return false;
}

/** Thin lines round a lot of floor are drawn on it: a magic circle, a crack, roots. Hardly anywhere does half a square fit in. */
function isDrawn(patch: number[], width: number): boolean {
  let [left, right, top, foot] = [Infinity, -1, Infinity, -1];
  for (const i of patch) {
    const [x, y] = [i % width, Math.floor(i / width)];
    [left, right, top, foot] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(foot, y)];
  }
  if (patch.length > (right - left + 1) * (foot - top + 1) * 0.3) return false;
  const inside = new Set(patch);
  const near = [-2, -1, 0, 1, 2];
  return patch.filter((i) => near.every((dy) => near.every((dx) => inside.has(i + dy * width + dx)))).length < patch.length * 0.05;
}

/** How thick a patch is at its thickest, in samples. */
function thickness(patch: number[], width: number): number {
  const inside = new Set(patch);
  let most = 0;
  for (const i of patch) {
    if (inside.has(i - 1) && i % width) continue;
    let end = i;
    while (inside.has(end + 1) && (end + 1) % width) end++;
    // The run's height at its middle.
    const mid = (i + end) >> 1;
    let up = mid;
    let down = mid;
    while (inside.has(up - width)) up -= width;
    while (inside.has(down + width)) down += width;
    most = Math.max(most, Math.min(end - i + 1, (down - up) / width + 1));
  }
  return most;
}

/**
 * A character's sprite, cut out of the picture someone uploads: one figure, a sheet of eight poses (4 across, 2 down),
 * or one with the character's magic in a third row, as image tools draw them: the grid is never exact, the green never
 * one green. More sheets have the same figure from its eight sides: standing, and in each other pose. No browser needed.
 *
 * What comes out is what is stored: see-through, in cells of one size, everyone's feet on the same line, each piece of
 * magic in the middle of its cell. `gridOf` reads how many cells there are from its size. The sides are kept in the
 * same picture, in two rows under the poses and the magic, and those of the other poses under them (`joinSprite`).
 */

/** Twice what the film draws its own figures in (people.ts), and the same share of it: heads and the floor line match. */
export const CELL_W = 336;
export const CELL_H = 208;
/** Where the feet stand, from the top of a cell, and how high a standing figure is. */
export const FLOOR = 204;
export const STANDING = 168;
/** In the sheet's order. */
export const POSES = ['Standing', 'Walking', 'Walking, other foot', 'Weapon raised', 'Striking', 'Casting', 'Being hit', 'Fallen'] as const;
/** The third row, after the poses. */
export const MAGIC = ['Magic in the hand', 'The bolt', 'The burst', 'The healing light'] as const;
/** The second sheet, and `sideSeen`'s order (facing.ts): right and left as whoever looks at the picture sees them. */
export const SIDES = ['Front', 'Half front, to the right', 'Side, to the right', 'Half back, to the right', 'Back', 'Half back, to the left', 'Side, to the left', 'Half front, to the left'] as const;
/** The first of them in what is stored, whatever poses and magic there are. */
export const SIDES_AT = POSES.length + MAGIC.length;
/** Where the sides of a pose begin, by its place in `POSES`: those who stand come first. */
export const sidesAt = (pose: number): number => SIDES_AT + pose * SIDES.length;
/** How high a standing figure is in the sheets of the other poses: smaller than on its own, so that there is room for a raised sword. The scene shows them as much larger. */
export const POSE_STANDING = 120;
export const FALLEN = 7;
const ACROSS = 4;

export interface Pixels {
  /** Red, green, blue, alpha. */
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export type SpriteKind = 'one' | 'eight' | 'twelve' | 'sides';
const DOWN: Record<SpriteKind, number> = { one: 1, eight: 2, twelve: 3, sides: 2 };
export interface CutSprite {
  sprite: Pixels;
  kind: SpriteKind;
  /** Of a sheet of sides: which of `POSES` it shows; standing without one. */
  pose?: number;
  /** Places with nothing in them: poses, then magic; or sides. */
  missing: number[];
}

/** The cells of a stored sprite. */
export const gridOf = ({ width, height }: { width: number; height: number }): { across: number; down: number } => ({ across: Math.max(1, Math.round(width / CELL_W)), down: Math.max(1, Math.round(height / CELL_H)) });

const CELL_BYTES = CELL_W * 4;
function copyCell(from: Pixels, n: number, to: Pixels, at: number) {
  const { across } = gridOf(from);
  for (let y = 0; y < CELL_H; y++) {
    const start = ((Math.floor(n / across) * CELL_H + y) * from.width + (n % across) * CELL_W) * 4;
    to.data.set(from.data.subarray(start, start + CELL_BYTES), ((Math.floor(at / ACROSS) * CELL_H + y) * to.width + (at % ACROSS) * CELL_W) * 4);
  }
}
const blank = (down: number): Pixels => ({ data: new Uint8ClampedArray(ACROSS * CELL_BYTES * down * CELL_H), width: ACROSS * CELL_W, height: down * CELL_H });
const ROWS_WITH_SIDES = SIDES_AT / ACROSS + DOWN.sides;

export const hasSides = (stored: { width: number; height: number }): boolean => gridOf(stored).down >= ROWS_WITH_SIDES;

/** What is stored once someone gives a new sheet: the poses keep the sides there are, and the sides the poses. One picture is the first pose. */
export function joinSprite(stored: Pixels | null, { kind, sprite, pose = 0 }: Pick<CutSprite, 'kind' | 'sprite' | 'pose'>): Pixels {
  const before = stored && gridOf(stored);
  const sided = !!stored && hasSides(stored);
  if (kind !== 'sides' && !sided) return sprite;
  const out = blank(Math.max(sided ? before!.down : 0, kind === 'sides' ? (sidesAt(pose) + SIDES.length) / ACROSS : 0));
  const copy = (from: Pixels, first: number, end: number, to: number) => { for (let n = first; n < end; n++) copyCell(from, n, out, to + n - first); };
  const cellsOf = (p: Pixels) => gridOf(p).across * gridOf(p).down;
  if (kind !== 'sides') copy(sprite, 0, Math.min(cellsOf(sprite), SIDES_AT), 0);
  else if (stored) copy(stored, 0, Math.min(cellsOf(stored), SIDES_AT), 0);
  if (sided) copy(stored, SIDES_AT, cellsOf(stored), SIDES_AT);
  if (kind === 'sides') copy(sprite, 0, SIDES.length, sidesAt(pose));
  return out;
}

const drawnIn = ({ data }: Pixels, from = 0, to = data.length) => { for (let i = from + 3; i < to; i += 4) if (data[i]! > 100) return true; return false; };
const ROW_BYTES = ACROSS * CELL_BYTES * CELL_H;
/** Of which of `POSES` there are sides in what is stored. */
export const posesWithSides = (stored: Pixels): number[] =>
  hasSides(stored) ? POSES.flatMap((_, pose) => (drawnIn(stored, (sidesAt(pose) / ACROSS) * ROW_BYTES, Math.min(stored.data.length, (sidesAt(pose + 1) / ACROSS) * ROW_BYTES)) ? [pose] : [])) : [];

/** Without the sides of one pose; without any when it is the standing one, which the others need. Null when they were all there was. */
export function withoutSides(stored: Pixels, pose = 0): Pixels | null {
  if (!hasSides(stored)) return stored;
  const last = pose ? Math.max(0, ...posesWithSides(stored).filter((p) => p !== pose)) : -1;
  const out = blank((SIDES_AT + (last + 1) * SIDES.length) / ACROSS);
  out.data.set(stored.data.subarray(0, out.data.length));
  if (pose && pose < last) out.data.fill(0, (sidesAt(pose) / ACROSS) * ROW_BYTES, (sidesAt(pose + 1) / ACROSS) * ROW_BYTES);
  return drawnIn(out) ? out : null;
}

/** A green screen behind the figures: its color, and how much more green it has than of the others. */
interface Green {
  back: readonly [number, number, number];
  strength: number;
}
const tintOf = (d: Uint8ClampedArray, i: number, isGreen: boolean) => (isGreen ? d[i * 4 + 1]! - Math.max(d[i * 4]!, d[i * 4 + 2]!) : Math.min(d[i * 4]!, d[i * 4 + 2]!) - d[i * 4 + 1]!);

/** Makes the background see-through, and gives the green it was, if it was; false when there is no plain background. */
function clearBackground({ data: d, width, height }: Pixels): Green | boolean {
  const n = width * height;
  const rim: number[] = [];
  for (let x = 0; x < width; x++) rim.push(x, n - width + x);
  for (let y = 0; y < height; y++) rim.push(y * width, y * width + width - 1);
  const clear = (i: number) => { d[i * 4 + 3] = 0; };
  if (rim.filter((i) => d[i * 4 + 3]! < 40).length > rim.length * 0.5) {
    for (let i = 0; i < n; i++) if (d[i * 4 + 3]! < 40) clear(i);
    return true;
  }
  const middle = (o: number) => rim.map((i) => d[i * 4 + o]!).sort((a, b) => a - b)[rim.length >> 1]!;
  const back = [middle(0), middle(1), middle(2)] as const;
  const far = (i: number) => Math.hypot(d[i * 4]! - back[0], d[i * 4 + 1]! - back[1], d[i * 4 + 2]! - back[2]);
  if (rim.filter((i) => far(i) < 60).length < rim.length * 0.7) return false;

  // A screen's green or magenta: how much of that colour a pixel has more than of the others.
  const green = back[1] - Math.max(back[0], back[2]);
  const pink = Math.min(back[0], back[2]) - back[1];
  if (Math.max(green, pink) > 90) {
    const isGreen = green > pink;
    const strength = Math.max(green, pink);
    const tint = (i: number) => tintOf(d, i, isGreen);
    const gone = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (tint(i) > strength * 0.5) gone[i] = 1;
    for (let i = 0; i < n; i++) {
      if (gone[i]) { clear(i); continue; }
      const x = i % width;
      const edge = (x && gone[i - 1]) || (x < width - 1 && gone[i + 1]) || (i >= width && gone[i - width]) || (i < n - width && gone[i + width]);
      const by = edge ? tint(i) : 0;
      if (by <= 0) continue;
      // The screen shines on the edges.
      if (isGreen) d[i * 4 + 1]! -= by;
      else { d[i * 4]! -= by; d[i * 4 + 2]! -= by; }
    }
    return isGreen ? { back, strength } : true;
  }

  // Any other colour may be in the figure too: only what the rim reaches goes.
  const queue = rim.filter((i) => far(i) < 60);
  const seen = new Uint8Array(n);
  for (const i of queue) seen[i] = 1;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k]!;
    const x = i % width;
    clear(i);
    for (const j of [x ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (j < 0 || j >= n || seen[j] || far(j) >= 60) continue;
      seen[j] = 1;
      queue.push(j);
    }
  }
  return true;
}

interface Patch {
  pixels: number[];
  x: number;
  y: number;
  high: number;
}

/** What hangs together, without lines someone drew between the cells. */
function patchesOf({ data, width, height }: Pixels): Patch[] {
  const seen = new Uint8Array(width * height);
  const solid = (i: number) => data[i * 4 + 3]! > 100;
  const found: Patch[] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || !solid(start)) continue;
    const pixels = [start];
    seen[start] = 1;
    let [sx, sy, x0, x1, y0, y1] = [0, 0, width, 0, height, 0];
    for (let k = 0; k < pixels.length; k++) {
      const i = pixels[k]!;
      const x = i % width;
      const y = (i - x) / width;
      sx += x; sy += y;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let ny = Math.max(0, y - 1); ny <= Math.min(height - 1, y + 1); ny++) for (let nx = Math.max(0, x - 1); nx <= Math.min(width - 1, x + 1); nx++) {
        const j = ny * width + nx;
        if (seen[j] || !solid(j)) continue;
        seen[j] = 1;
        pixels.push(j);
      }
    }
    const line = (x1 - x0 > width * 0.6 || y1 - y0 > height * 0.6) && pixels.length < (x1 - x0 + 1) * (y1 - y0 + 1) * 0.04;
    if (!line) found.push({ pixels, x: sx / pixels.length, y: sy / pixels.length, high: y1 - y0 + 1 });
  }
  return found;
}
/** How many pixels the largest has. */
const most = (lists: { length: number }[]) => lists.reduce((n, l) => Math.max(n, l.length), 0);

/**
 * Where each row ends: at its share of the height, or, when somebody is there (a tool drew the rows higher, or a block of
 * them in the middle), in the middle of the nearest gap; where fewest are, when they touch.
 */
function rowEnds(patches: Patch[], width: number, height: number, down: number): number[] {
  const there = new Uint32Array(height);
  for (const p of patches) for (const i of p.pixels) there[Math.floor(i / width)]!++;
  const [top, bottom] = [there.findIndex((n) => n > 0), there.findLastIndex((n) => n > 0)];
  return Array.from({ length: down - 1 }, (_, r) => {
    const line = Math.round((height * (r + 1)) / down);
    if (!there[line]) return line;
    // Between two rows, not over the first one; under the last one only when nothing else is near.
    const from = Math.max(top, Math.round(line - height * 0.1));
    const near = Math.round(line + height * 0.1);
    const to = there.subarray(from, Math.min(near, bottom) + 1).includes(0) ? Math.min(near, bottom) : near;
    let fewest = Infinity;
    for (let y = from; y <= to; y++) fewest = Math.min(fewest, there[y]!);
    let best = line;
    for (let y = from; y <= to; y++) {
      if (there[y] !== fewest) continue;
      let end = y;
      while (end < to && there[end + 1] === fewest) end++;
      const middle = (y + end) / 2;
      if (best === line || Math.abs(middle - line) < Math.abs(best - line)) best = middle;
      y = end;
    }
    return best;
  });
}

/** Who has which pixels, with rows that end there, and whether one patch fills more than a row. */
function share(patches: Patch[], width: number, ends: number[]): { cells: number[][]; whole: boolean } {
  const down = ends.length + 1;
  const cellAt = (x: number, y: number) => ends.filter((end) => y >= end).length * ACROSS + Math.min(ACROSS - 1, Math.floor((x / width) * ACROSS));
  const cells: number[][] = Array.from({ length: ACROSS * down }, () => []);
  const give = (cell: number, pixels: number[]) => { for (const i of pixels) cells[cell]!.push(i); };
  let whole = false;
  for (const p of patches) {
    // Its middle says whose it is, so a sword over the line stays whole. Figures that touch, or stand on one painted
    // ground, are parted on the line.
    const shares: number[][] = cells.map(() => []);
    for (const i of p.pixels) shares[cellAt(i % width, Math.floor(i / width))]!.push(i);
    const part = (n: number) => n > p.pixels.length * 0.3;
    const parted = shares.filter((s) => part(s.length)).length > 1 || !shares.some((s) => s.length > p.pixels.length * 0.5);
    const rows = Array.from({ length: down }, (_, r) => shares.slice(r * ACROSS, (r + 1) * ACROSS).reduce((sum, s) => sum + s.length, 0));
    if (parted && rows.filter(part).length > 1) whole = true;
    if (parted) shares.forEach((s, c) => give(c, s));
    else give(cellAt(p.x, p.y), p.pixels);
  }
  return { cells, whole };
}

const withoutSpecks = (patches: Patch[]) => {
  const least = most(patches.map((p) => p.pixels)) * 0.004;
  return patches.filter((p) => p.pixels.length > least);
};

/** The shape of the picture doesn't tell: a tool draws two rows or three in the same one. */
function guess(patches: Patch[], width: number, height: number): SpriteKind {
  // With three rows somebody stands across the middle of the picture, where two rows have their gap.
  const columns = (from: number, to: number) => {
    const seen = new Set<number>();
    for (const p of patches) {
      if (p.pixels.length < width * height * 0.0015 || p.high > height * 0.45 || p.y < height * from || p.y > height * to) continue;
      const inColumn = [0, 0, 0, 0];
      for (const i of p.pixels) inColumn[Math.min(ACROSS - 1, Math.floor(((i % width) / width) * ACROSS))]!++;
      inColumn.forEach((n, c) => { if (n > p.pixels.length * 0.1) seen.add(c); });
    }
    return seen.size;
  };
  if (columns(0, 0.37) >= 3 && columns(0.37, 0.63) >= 3) return 'twelve';
  // A ground joins one row. What fills both may be one figure with wings: only a sheet if someone says so.
  const { cells, whole } = share(withoutSpecks(patches), width, rowEnds(withoutSpecks(patches), width, height, DOWN.eight));
  const least = most(cells) * 0.2;
  return !whole && cells.filter((c) => c.length > least).length >= 6 ? 'eight' : 'one';
}

/** Where the green shone through, the color it had without it. Not for magenta: purple magic is as pink as that by itself. */
function unmix(d: Uint8ClampedArray, i: number, { back, strength }: Green) {
  const through = tintOf(d, i, true) / strength;
  if (through <= 0) return;
  for (let k = 0; k < 3; k++) d[i * 4 + k] = (d[i * 4 + k]! - through * back[k]!) / (1 - through);
}

export interface CutHow {
  kind?: SpriteKind;
  flip?: boolean;
  /** Of a sheet of sides: which of `POSES`. */
  pose?: number;
  /** How high a figure is in that pose from each side, for how high it stands; of one who is fallen, how wide. Else a raised sword would make its owner small. */
  shares?: readonly number[];
  /** Larger or smaller than that, by eye. */
  size?: number;
  /** How high they stand in the sheet of the standing sides (`standsIn`): a snake, which had to be made lower to fit, is as much lower here. */
  stands?: number;
}
/** Refused when the picture has no plain background, or nobody on it. */
export function cutSprite(picture: Pixels, { kind, flip = false, pose = 0, shares, size = 1, stands = STANDING }: CutHow = {}): CutSprite | 'no background' | 'empty' {
  const { width, height } = picture;
  const source: Pixels = { data: new Uint8ClampedArray(picture.data), width, height };
  const screen = clearBackground(source);
  if (!screen) return 'no background';
  const patches = patchesOf(source);
  const as = kind ?? guess(patches, width, height);
  const down = DOWN[as];
  const round = as === 'sides';
  const posed = round && pose > 0;
  const fallen = posed && pose === FALLEN;

  // Poses and magic are measured apart: a great burst makes no thin figure disappear, nor a figure a small bolt.
  const cellSize = (width * height) / (ACROSS * down);
  const isSeen = (p: Patch) => p.pixels.length > cellSize * 0.0002;
  const seen = patches.filter(isSeen);
  const ends = rowEnds(seen, width, height, down);
  const isMagic = (p: Patch) => as === 'twelve' && p.y >= ends[1]!;
  const people = withoutSpecks(patches.filter((p) => !isMagic(p)));
  // Beside nobody at all, a speck that a JPEG left of the background is the largest there is. Beside a small figure, a speck may be a spark of theirs.
  if (!people.some(isSeen)) return 'empty';
  const magic = seen.filter(isMagic);
  const poses: number[][] = as === 'one' ? [people.flatMap((p) => p.pixels)] : share([...people, ...magic], width, ends).cells;
  const least = most(poses.slice(0, POSES.length)) * 0.2;
  // A snake from the front is a tenth of one from the side.
  poses.forEach((pixels, n) => { if (pixels.length <= (round ? cellSize * 0.005 : n < POSES.length ? least : cellSize * 0.003)) poses[n] = []; });
  if (typeof screen === 'object') for (const pixels of poses.slice(POSES.length)) for (const i of pixels) unmix(source.data, i, screen);

  const boxes = poses.map((pixels) => {
    let [x0, x1, y0, y1] = [width, -1, height, -1];
    for (const i of pixels) {
      const x = i % width;
      const y = (i - x) / width;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x0, x1: x1 + 1, y0, y1: y1 + 1, high: y1 + 1 - y0 };
  });
  /** What stands in the middle of its cell: the feet, so a swung sword doesn't push its owner aside; all of who lies, and of magic. */
  const middles = poses.map((pixels, n) => {
    const { x0, x1, y1, high } = boxes[n]!;
    if (fallen || (n >= FALLEN && !round)) return (x0 + x1) / 2;
    let [a, b] = [width, 0];
    // From a corner, the leg in front reaches lower than the others: more of the feet, or the body jumps to it.
    const feet = Math.max(1, high * (round ? 0.2 : 0.12));
    for (const i of pixels) if (Math.floor(i / width) >= y1 - feet) { a = Math.min(a, i % width); b = Math.max(b, (i % width) + 1); }
    return (a + b) / 2;
  });

  // One scale for all poses: the standing one's, or the first there is; smaller when something would not fit.
  const standing = poses.flatMap((p, n) => (p.length && n < POSES.length ? [boxes[n]!.high] : []));
  if (!standing.length) return 'empty';
  // The sides are of one height each, or whoever turns would grow and shrink: a tool draws them nearly so.
  const middle = (of: number[]) => of.sort((a, b) => a - b)[of.length >> 1]!;
  const shareOf = (n: number) => shares?.[n] || 1;
  /** As high as they would stand. */
  const upright = (n: number) => boxes[n]!.high / (posed ? shareOf(n) : 1);
  // Who lies is as wide from the side as they are long, and from their head a heap: one scale, by the widest.
  const usual = fallen ? Math.max(...boxes.map((b, n) => (poses[n]!.length ? (b.x1 - b.x0) / Math.max(...SIDES.map((_, s) => shareOf(s))) : 0)))
    : round ? middle(poses.flatMap((p, n) => (p.length ? [upright(n)] : []))) : standing[0]!;
  const even = boxes.map((_, n) => (round && !fallen ? usual / Math.min(Math.max(upright(n), usual / 1.25), usual * 1.25) : 1));
  let common = ((posed ? (POSE_STANDING * stands) / STANDING : STANDING) / usual) * size;
  boxes.slice(0, POSES.length).forEach((b, n) => {
    if (!poses[n]!.length) return;
    common = Math.min(common, (FLOOR - 2) / b.high / even[n]!, (CELL_W / 2 - 2) / Math.max(middles[n]! - b.x0, b.x1 - middles[n]!) / even[n]!);
  });

  const across = as === 'one' ? 1 : ACROSS;
  const out: Pixels = { data: new Uint8ClampedArray(across * CELL_W * down * CELL_H * 4), width: across * CELL_W, height: down * CELL_H };
  const mine = new Uint8Array(width * height);
  poses.forEach((pixels, n) => {
    if (!pixels.length) return;
    for (const i of pixels) mine[i] = 1;
    const b = boxes[n]!;
    // Magic has no feet and no size of its own: as large as its cell, in the middle of it. The film makes it as large as it has to be.
    const scale = n < POSES.length ? common * even[n]! : Math.min((CELL_H - 8) / b.high, (CELL_W - 8) / (b.x1 - b.x0));
    const foot = n < POSES.length ? FLOOR : Math.round((CELL_H + b.high * scale) / 2);
    const [ox, oy] = [(n % across) * CELL_W, Math.floor(n / across) * CELL_H];
    for (let y = Math.max(0, Math.floor(foot - b.high * scale) - 1); y < foot; y++) for (let x = 0; x < CELL_W; x++) {
      // The source pixels under this one, averaged when the picture shrinks; the nearest when it grows.
      const u = (flip ? CELL_W - 1 - x : x) - CELL_W / 2;
      const [fx, fy] = [middles[n]! + u / scale, b.y1 + (y - foot) / scale];
      const reach = Math.max(1, Math.round(1 / scale));
      const [px, py] = [Math.floor(fx + 0.5 / scale - reach / 2 + 0.5), Math.floor(fy + 0.5 / scale - reach / 2 + 0.5)];
      const sum = [0, 0, 0];
      let count = 0;
      for (let sy = py; sy < py + reach; sy++) for (let sx = px; sx < px + reach; sx++) {
        if (sx < 0 || sy < 0 || sx >= width || sy >= height || !mine[sy * width + sx]) continue;
        const i = (sy * width + sx) * 4;
        for (let k = 0; k < 3; k++) sum[k]! += source.data[i + k]!;
        count++;
      }
      // Hard edges, as in an old game.
      if (count * 2 >= reach * reach) out.data.set([sum[0]! / count, sum[1]! / count, sum[2]! / count, 255], ((oy + y) * out.width + ox + x) * 4);
    }
    for (const i of pixels) mine[i] = 0;
  });
  return { sprite: out, kind: as, ...(posed && { pose }), missing: poses.flatMap((p, n) => (p.length ? [] : [n])) };
}

/** How high they stand, seen from the side, in what is stored; undefined without standing sides. The scene goes by the same side. */
export function standsIn(stored: Pixels): number | undefined {
  const { width } = stored;
  if (gridOf(stored).down * ACROSS < sidesAt(1)) return undefined;
  const high = (n: number) => {
    const [left, above] = [(n % ACROSS) * CELL_W, Math.floor(n / ACROSS) * CELL_H];
    let [top, foot] = [CELL_H, -1];
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (stored.data[((above + y) * width + left + x) * 4 + 3]! > 100) { top = Math.min(top, y); foot = y; break; }
    return foot - top + 1;
  };
  return [2, 6, 3, 1, 4, 0, 5, 7].map((side) => high(SIDES_AT + side)).find((h) => h > 0);
}

/** A thing for the map (ownThings.ts), cut out of its plain background; null when it has none, or nothing is on it. */
export function cutThing(picture: Pixels): Pixels | null {
  const { width, height } = picture;
  const data = new Uint8ClampedArray(picture.data);
  if (!clearBackground({ data, width, height })) return null;
  let [left, right, top, foot] = [width, -1, height, -1];
  for (let i = 0; i < width * height; i++) {
    if (data[i * 4 + 3]! < 40) continue;
    const [x, y] = [i % width, Math.floor(i / width)];
    [left, right, top, foot] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(foot, y)];
  }
  if (right < 0) return null;
  const [w, h] = [right - left + 1, foot - top + 1];
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) out.set(data.subarray(((top + y) * width + left) * 4, ((top + y) * width + left + w) * 4), y * w * 4);
  return { data: out, width: w, height: h };
}

/**
 * What the round and thick parts of a larger piece are made of (core/largeSolids.ts): wood with its grain, stone with its
 * blotches, cloth with its folds. A tile is about a square of the map. The base color is written as the pictures of the
 * pieces write theirs, so that it can be painted; light and shade are laid over it, half seen through.
 */
import { skinsOf, type Large } from '../core/large.js';
import { blank, chance, dot, line, oval, type Ctx } from './pens.js';

/** Dots of a tile, each way. */
const T = 128;
const dark = (a: number) => `rgba(0,0,0,${a})`;
const light = (a: number) => `rgba(255,248,232,${a})`;

/** So many small marks, the same each time. */
function marks(ctx: Ctx, seed: number, n: number, w: number, h: number, color: (k: number) => string) {
  for (let i = 0; i < n; i++) dot(ctx, color(i), chance(i, seed, 1) * (T - w), chance(i, seed, 2) * (T - h), w, h);
}
/** Lighter and darker in soft blotches. */
function blotches(ctx: Ctx, seed: number, n: number, r: number, much = 0.07) {
  for (let i = 0; i < n; i++) oval(ctx, i % 2 ? dark(much) : light(much), chance(i, seed, 3) * T, chance(i, seed, 4) * T, r * (0.5 + chance(i, seed, 5)), r * 0.6 * (0.5 + chance(i, seed, 6)));
}

/** Boards side by side, so many to a tile; `up`: they stand. */
function boards(ctx: Ctx, up: boolean, n: number, seams: boolean) {
  const put = (color: string, along: number, across: number, long: number, wide: number) => (up ? dot(ctx, color, across, along, wide, long) : dot(ctx, color, along, across, long, wide));
  const wide = T / n;
  for (let i = 0; i < n; i++) {
    const at = i * wide;
    const tone = chance(i, n, 3);
    put(tone > 0.5 ? light((tone - 0.5) * 0.16) : dark((0.5 - tone) * 0.24), 0, at, T, wide);
    // The grain: long thin lines, a little bent.
    for (let k = 0; k < wide / 2.4; k++) {
      const [from, long] = [chance(i, k, 11) * T, 18 + chance(i, k, 12) * 70];
      const y = at + 3 + chance(i, k, 13) * (wide - 6);
      for (let s = 0; s < long; s += 8) put(k % 3 ? dark(0.17) : light(0.13), (from + s) % T, y + Math.sin((s + k * 9) / 17) * 1.4, 9, 1.6);
    }
    if (chance(i, n, 17) > 0.45) { const [a, b] = [12 + chance(i, 5) * (T - 24), at + wide / 2]; const [x, y] = up ? [b, a] : [a, b]; oval(ctx, dark(0.28), x, y, up ? 3.4 : 6, up ? 6 : 3.4); oval(ctx, dark(0.3), x, y, up ? 1.6 : 3, up ? 3 : 1.6); }
    if (!seams) continue;
    put(dark(0.55), 0, at, T, 2.4);
    put(light(0.2), 0, at + 2.4, T, 2);
    put(dark(0.18), 0, at + wide - 4, T, 4);
    for (const end of [7, T - 10]) { put('rgba(20,14,8,.75)', end, at + wide / 2 - 2, 3.6, 3.6); put(light(0.3), end, at + wide / 2 - 2, 2, 1.4); }
  }
}

function spokes(ctx: Ctx, wood: string, tyre: string) {
  const [c, r] = [T / 2, T / 2 - 3];
  const ring = (color: string, outer: number) => oval(ctx, color, c, c, outer);
  ring(tyre, r); ring(light(0.2), r - 1); ring(tyre, r - 3);
  ring(wood, r - 7); ring(dark(0.25), r - 15);
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; oval(ctx, '#000', c, c, r - 17); ctx.restore();
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4 + 0.2;
    const [x, y] = [c + Math.cos(t) * (r - 14), c + Math.sin(t) * (r - 14)];
    line(ctx, wood, c, c, x, y, 9, 6);
    line(ctx, light(0.25), c - 1.5, c - 1.5, x - 1.5, y - 1.5, 2);
  }
  ring(wood, 15); ring(dark(0.3), 12); ring(tyre, 8); ring(light(0.35), 3);
  for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4; oval(ctx, light(0.45), c + Math.cos(t) * (r - 4), c + Math.sin(t) * (r - 4), 1.6); }
}

const DRAW: Record<string, (ctx: Ctx, color: string, other: string) => void> = {
  plank: (ctx) => boards(ctx, false, 4, true),
  plankUp: (ctx) => boards(ctx, true, 5, true),
  grain: (ctx) => boards(ctx, true, 3, false),
  end(ctx) {
    for (let r = 58; r > 4; r -= 9) { oval(ctx, dark(0.22), 64, 64, r, r * 0.95); oval(ctx, light(0.07), 64, 64, r - 3, (r - 3) * 0.95); }
    for (let k = 0; k < 5; k++) line(ctx, dark(0.3), 64, 64, 64 + Math.cos(k * 1.4) * 50, 64 + Math.sin(k * 1.4) * 50, 1.6, 0.6);
  },
  iron(ctx) {
    blotches(ctx, 1, 26, 16, 0.08);
    marks(ctx, 2, 260, 2, 2, (i) => (i % 2 ? dark(0.14) : light(0.12)));
    for (let y = 16; y < T; y += 32) { dot(ctx, light(0.14), 0, y, T, 3); for (let x = 12; x < T; x += 26) { oval(ctx, dark(0.45), x + 1, y + 11, 3.2); oval(ctx, light(0.32), x, y + 10, 2.2); } }
  },
  metal(ctx) {
    for (let y = 0; y < T; y += 2) dot(ctx, chance(y, 7) > 0.5 ? light(0.07 * chance(y, 8)) : dark(0.09 * chance(y, 9)), 0, y, T, 2);
    marks(ctx, 3, 40, 12, 1, () => light(0.16));
  },
  paint(ctx) {
    blotches(ctx, 4, 14, 24, 0.022);
    marks(ctx, 5, 70, 7, 1.4, (i) => (i % 2 ? dark(0.14) : light(0.12)));
    marks(ctx, 6, 14, 3, 3, () => dark(0.22));
  },
  panel(ctx) {
    blotches(ctx, 7, 10, 24, 0.022);
    for (let k = 0; k < T; k += 64) { dot(ctx, dark(0.34), 0, k + 62, T, 2); dot(ctx, light(0.2), 0, k, T, 2); dot(ctx, dark(0.34), k + 62, 0, 2, T); dot(ctx, light(0.16), k, 0, 2, T); }
    for (let x = 8; x < T; x += 16) for (const y of [7, 71]) { dot(ctx, dark(0.3), x, y, 3, 3); dot(ctx, light(0.25), x, y, 2, 1.4); }
  },
  cloth(ctx) {
    for (let x = 0; x < T; x += 2) { const v = Math.sin(x * 0.11) + 0.6 * Math.sin(x * 0.047 + 2); dot(ctx, v > 0 ? light(v * 0.09) : dark(-v * 0.1), x, 0, 2, T); }
    marks(ctx, 8, 420, 3, 1, (i) => (i % 2 ? dark(0.08) : light(0.09)));
  },
  quilt(ctx, _, stitch) {
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) {
      const [x, y] = [i * 32 + (j % 2) * 16, j * 32];
      oval(ctx, light(0.07), x - 2, y - 2, 13); oval(ctx, light(0.08), x - 4, y - 4, 7);
    }
    for (let k = -T; k < T * 2; k += 32) for (let s = 0; s < T; s += 5) { dot(ctx, dark(0.3), k + s, s, 3, 3); dot(ctx, dark(0.3), k + T - s, s, 3, 3); }
    if (stitch) for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) oval(ctx, stitch, i * 32 + 16 + (j % 2) * 16, j * 32, 3);
    marks(ctx, 9, 260, 3, 1, () => dark(0.08));
  },
  canvas(ctx) {
    for (let x = 0; x < T; x += 2) { const v = Math.sin(x * 0.098); dot(ctx, v > 0 ? light(v * 0.1) : dark(-v * 0.1), x, 0, 2, T); }
    for (let x = 0; x < T; x += 32) { dot(ctx, dark(0.2), x, 0, 1.6, T); dot(ctx, light(0.22), x + 1.6, 0, 1.6, T); }
    marks(ctx, 10, 300, 8, 1, (i) => (i % 2 ? dark(0.07) : light(0.1)));
  },
  stripes(ctx, _, other) {
    for (let x = 16; x < T; x += 32) dot(ctx, other, x, 0, 16, T);
    DRAW.canvas!(ctx, '', '');
  },
  band(ctx, _, other) {
    for (let y = 0; y < T; y += 64) dot(ctx, other, 0, y, T, 32);
    DRAW.cloth!(ctx, '', '');
  },
  stone(ctx) {
    blotches(ctx, 11, 44, 13, 0.05);
    marks(ctx, 12, 340, 2, 2, (i) => (i % 3 ? dark(0.16) : light(0.16)));
    for (let k = 0; k < 4; k++) { let [x, y] = [chance(k, 13) * T, chance(k, 14) * T]; for (let s = 0; s < 6; s++) { const [a, b] = [x + (chance(k, s, 15) - 0.3) * 16, y + (chance(k, s, 16) - 0.5) * 14]; line(ctx, dark(0.28), x, y, a, b, 1.2); [x, y] = [a, b]; } }
  },
  ashlar(ctx) {
    DRAW.stone!(ctx, '', '');
    for (let j = 0; j < 3; j++) { const y = j * 43; dot(ctx, dark(0.4), 0, y, T, 3); dot(ctx, light(0.22), 0, y + 3, T, 2); for (let x = (j % 2) * 32; x < T; x += 64) { dot(ctx, dark(0.4), x, y, 3, 43); dot(ctx, light(0.2), x + 3, y + 3, 2, 40); } }
  },
  thatch(ctx) {
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k < 90; k++) { const [x, y] = [chance(k, row, 17) * T, row * 27 - 6 + chance(k, row, 18) * 9]; line(ctx, k % 3 ? dark(0.2 * chance(k, row, 19)) : light(0.26), x, y, x + (chance(k, row, 20) - 0.5) * 6, y + 22 + chance(k, row, 21) * 10, 1.8); }
      dot(ctx, dark(0.28), 0, row * 27 + 24, T, 3);
    }
  },
  tile(ctx) {
    for (let j = 0; j < 6; j++) for (let i = -1; i < 9; i++) {
      const [x, y] = [i * 16 + (j % 2) * 8, j * 22];
      const tone = chance(i, j, 23);
      dot(ctx, tone > 0.5 ? light((tone - 0.5) * 0.18) : dark((0.5 - tone) * 0.22), x, y, 15, 22);
      dot(ctx, light(0.18), x + 3, y, 4, 19); dot(ctx, dark(0.3), x + 14, y, 2, 22); dot(ctx, dark(0.34), x, y + 19, 16, 3);
    }
  },
  glass(ctx) {
    for (let y = 0; y < T; y += 4) dot(ctx, dark(0.4 * (y / T)), 0, y, T, 4);
    for (const [x, w] of [[24, 16], [52, 6]] as const) line(ctx, light(0.22), x + 46, 6, x - 16, 122, w);
  },
  bark(ctx) {
    for (let k = 0; k < 60; k++) { const [x, y] = [chance(k, 24) * T, chance(k, 25) * T]; const long = 18 + chance(k, 26) * 40; line(ctx, dark(0.34), x, y, x + (chance(k, 27) - 0.5) * 10, y + long, 4, 1.4); line(ctx, light(0.18), x + 4, y, x + 4 + (chance(k, 27) - 0.5) * 10, y + long, 2, 1); }
  },
  leaf(ctx) {
    for (let k = 0; k < 190; k++) { const [x, y] = [chance(k, 28) * T, chance(k, 29) * T]; const tone = chance(k, 30); oval(ctx, dark(0.3), x + 2, y + 3, 8, 6); oval(ctx, tone > 0.55 ? light((tone - 0.55) * 0.55) : dark((0.55 - tone) * 0.5), x, y, 7, 5); oval(ctx, light(0.1), x - 2, y - 2, 3.4, 2.4); }
  },
  bone(ctx) {
    blotches(ctx, 31, 30, 14, 0.08);
    marks(ctx, 32, 160, 2, 2, () => dark(0.18));
    marks(ctx, 33, 26, 14, 1.4, () => dark(0.24));
  },
  rope(ctx) {
    for (let k = -T; k < T * 2; k += 16) { line(ctx, dark(0.36), k, 0, k + 64, T, 4); line(ctx, light(0.24), k + 7, 0, k + 71, T, 3); }
  },
  /** Once round a pipe or a pole: the light on one side of it. */
  round(ctx) {
    for (let x = 0; x < T; x += 2) { const v = Math.cos((x / T) * Math.PI * 2 - 2); dot(ctx, v > 0 ? light(v * v * v * 0.5) : dark(-v * 0.42), x, 0, 2, T); }
    for (let y = 6; y < T; y += 40) dot(ctx, dark(0.2), 0, y, T, 2);
  },
  flat: () => {},
};

/** All the tiles of a piece on one canvas. `picture`: one of the pictures of its upright boards, as it is painted now. */
export function skinAtlas(piece: Large, picture: (name: string) => HTMLCanvasElement): HTMLCanvasElement {
  const { skins, cols, rows } = skinsOf(piece);
  const [all, out] = blank(cols * T, rows * T);
  skins.forEach((skin, i) => {
    const [kind, color = '', other = ''] = skin.split(' ') as [string, string?, string?];
    const [tile, ctx] = blank(T, T);
    if (kind === 'pic') {
      const from = picture(color);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(from, 0, 0, T, T);
    } else if (kind === 'spokes') spokes(ctx, color, other);
    else {
      dot(ctx, color, 0, 0, T, T);
      DRAW[kind]!(ctx, color, other);
    }
    out.drawImage(tile, (i % cols) * T, Math.floor(i / cols) * T);
  });
  return all;
}

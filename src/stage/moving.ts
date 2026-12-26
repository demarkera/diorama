/** The pictures of vehicles and critters, as pieces.ts has those of rooms: from the front, 40 dots a square, and from above, 32. */
import type { Thing } from '../core/scenery.js';
import { tint } from './dye.js';
import { dot, DOTS, GREYS, line, oval, WOOD, worn, type Ctx } from './pens.js';

const IRON = ['#1f2226', '#34383e', '#4c5159', '#6f757f', '#9ba1ab'];
const S = DOTS;
const m = S / 2;
type Coat = readonly [dark: string, mid: string, light: string];
const pick = <T>(of: readonly T[], shape: number) => of[shape % of.length]!;

// ---------- critters ----------

const COATS: Partial<Record<Thing, readonly Coat[]>> = {
  rat: [['#3a332e', '#5e534a', '#7d7064'], ['#2a2726', '#474240', '#645d59'], ['#5a4836', '#7f6850', '#a08869']],
  cat: [['#7a4a1c', '#b8752e', '#dc9c4c'], ['#1d1c20', '#35343b', '#55535d'], ['#6a6a6e', '#97979c', '#c3c3c7']],
  dog: [['#4b3018', '#7c5429', '#a67a44'], ['#26221f', '#453d37', '#6b5f55'], ['#8c7350', '#bfa276', '#e0c9a0']],
  chicken: [['#8d8a80', '#d9d5c8', '#f8f5ea'], ['#4a2613', '#8a4a22', '#b9703a'], ['#22201f', '#3d3a39', '#5f5b59']],
  pig: [['#a8636a', '#d58f94', '#efb7b8']],
  sheep: [['#a39e90', '#d8d3c4', '#f4f0e4']],
  cow: [['#8f8a80', '#dad5ca', '#f3efe6'], ['#4a2a15', '#7b4a26', '#a06a3c']],
  horse: [['#3b2110', '#6b3f1f', '#925d33'], ['#232021', '#3f3a3b', '#5f5858'], ['#8b8579', '#c4beb0', '#e6e1d5']],
  rabbit: [['#6f5a43', '#a08663', '#cbb492'], ['#9a968c', '#dcd8cd', '#f7f5ee'], ['#3f3d3c', '#6b6866', '#94908d']],
  crow: [['#0f1014', '#22242c', '#3f4350']],
  spider: [['#17130f', '#2e2620', '#51443a']],
  frog: [['#2b4a1c', '#4c7a2c', '#7fae48']],
};
/** Whose second color is the light part of the coat; the others have it on a part of its own. */
const LIGHT_IS_SECOND: readonly Thing[] = ['cat', 'frog', 'spider'];
const coatOf = (t: Thing, shape: number): Coat => {
  const [own, { primary, secondary }] = [pick(COATS[t]!, shape), worn()];
  const [dark, mid, light] = primary ? [tint(primary, 0.6), primary, tint(primary, 1.25)] : own;
  return [dark, mid, secondary && LIGHT_IS_SECOND.includes(t) ? secondary : light];
};
/** The part of another color: as it is, or as it was painted. */
const other = (own: string, by = 1) => { const { secondary } = worn(); return secondary ? tint(secondary, by) : own; };

/** On four legs, from the side: its size in parts of the picture. */
interface Beast { body: [x: number, y: number, rx: number, ry: number]; head: [x: number, y: number, rx: number, ry: number]; leg: number; tail: [x: number, y: number]; neck?: number }
const BEASTS: Partial<Record<Thing, Beast>> = {
  rat: { body: [0.48, 0.6, 0.26, 0.3], head: [0.78, 0.62, 0.14, 0.2], leg: 2, tail: [0.02, 0.9] },
  cat: { body: [0.44, 0.58, 0.27, 0.19], head: [0.79, 0.36, 0.15, 0.17], leg: 2, tail: [0.05, 0.12] },
  dog: { body: [0.43, 0.52, 0.27, 0.18], head: [0.78, 0.28, 0.14, 0.14], leg: 3, tail: [0.05, 0.2], neck: 6 },
  pig: { body: [0.45, 0.5, 0.36, 0.32], head: [0.82, 0.5, 0.14, 0.2], leg: 4, tail: [0.05, 0.3] },
  sheep: { body: [0.45, 0.45, 0.36, 0.3], head: [0.84, 0.36, 0.11, 0.17], leg: 3, tail: [0.08, 0.42] },
  cow: { body: [0.43, 0.45, 0.34, 0.21], head: [0.85, 0.3, 0.11, 0.15], leg: 5, tail: [0.06, 0.65], neck: 11 },
  horse: { body: [0.42, 0.48, 0.29, 0.15], head: [0.86, 0.2, 0.11, 0.07], leg: 4, tail: [0.06, 0.72], neck: 11 },
};
function beast(ctx: Ctx, w: number, h: number, thing: Thing, shape: number) {
  const [{ body, head, leg, tail, neck }, coat] = [BEASTS[thing]!, coatOf(thing, shape)];
  const [bx, by, rx, ry] = [body[0] * w, body[1] * h, body[2] * w, body[3] * h];
  const [hx, hy, hrx, hry] = [head[0] * w, head[1] * h, head[2] * w, head[3] * h];
  line(ctx, thing === 'rat' ? other('#b08a80') : thing === 'horse' ? other(coat[0], 0.8) : coat[0], bx - rx * 0.85, by - ry * 0.3, tail[0] * w, tail[1] * h, thing === 'horse' ? 4 : 2, thing === 'rat' ? 1 : 2);
  // The far legs, then the near ones.
  for (const [at, color] of [[-0.55, coat[0]], [0.78, coat[0]], [-0.78, coat[1]], [0.5, coat[1]]] as const) { dot(ctx, color, bx + rx * at - leg / 2, by + ry * 0.4, leg, h - by - ry * 0.4 - 1); if (leg > 3) dot(ctx, '#241d18', bx + rx * at - leg / 2, h - 3, leg, 2); }
  if (neck) line(ctx, coat[1], bx + rx * 0.7, by - ry * 0.2, hx - hrx * 0.3, hy, neck, neck * 0.65);
  oval(ctx, coat[0], bx, by, rx, ry); oval(ctx, coat[1], bx, by - 1, rx * 0.96, ry * 0.88); oval(ctx, coat[2], bx - rx * 0.1, by - ry * 0.42, rx * 0.66, ry * 0.34);
  oval(ctx, coat[1], hx, hy, hrx, hry); oval(ctx, coat[2], hx - hrx * 0.1, hy - hry * 0.4, hrx * 0.6, hry * 0.4);
  const eye = () => dot(ctx, '#17110e', hx + hrx * 0.25, hy - hry * 0.25, Math.max(1, w / 30), Math.max(1, w / 30));
  if (thing === 'rat') { oval(ctx, other('#b08a80'), hx - 2, hy - hry * 0.8, 2, 2); dot(ctx, '#c79a90', w - 2, hy + 1, 1, 1); }
  if (thing === 'cat') for (const x of [-0.7, 0.35]) { dot(ctx, coat[1], hx + hrx * x, hy - hry - 2, 2, 4); }
  if (thing === 'dog') { oval(ctx, coat[1], hx + hrx * 0.9, hy + hry * 0.3, hrx * 0.7, hry * 0.45); dot(ctx, '#17110e', hx + hrx * 1.4, hy + hry * 0.05, 2, 2); dot(ctx, other(coat[0]), hx - hrx * 0.8, hy - hry * 0.7, 3, 6); }
  if (thing === 'pig') { oval(ctx, other(coat[2]), hx + hrx * 0.9, hy + hry * 0.2, 2.5, 3); dot(ctx, coat[0], hx + hrx * 0.9 + 1, hy, 1, 2); dot(ctx, other(coat[0]), hx - hrx * 0.5, hy - hry, 3, 4); }
  if (thing === 'sheep') {
    for (let i = 0; i < 16; i++) oval(ctx, i % 3 ? coat[2] : coat[1], bx + Math.cos(i * 2.4) * rx * 0.8, by + Math.sin(i * 1.7) * ry * 0.75, 3, 2.5);
    oval(ctx, other('#3b342e'), hx, hy, hrx, hry); oval(ctx, coat[2], hx - 1, hy - hry * 0.8, hrx, hry * 0.45);
  }
  if (thing === 'cow') {
    if (shape % 2 === 0 || worn().secondary) for (const [x, y, r] of [[-0.45, -0.1, 5], [0.3, 0.25, 4], [0.65, -0.4, 3.5]] as const) oval(ctx, other('#2d2826'), bx + rx * x, by + ry * y, r, r * 0.8);
    oval(ctx, '#d9a9a0', hx + hrx * 0.5, hy + hry * 0.6, hrx * 0.55, hry * 0.4); for (const x of [-0.5, 0.3]) line(ctx, '#e8e0cc', hx + hrx * x, hy - hry, hx + hrx * x + 1, hy - hry - 4, 2);
    oval(ctx, '#d9a9a0', bx - rx * 0.35, by + ry * 0.95, 4, 3);
  }
  if (thing === 'horse') {
    line(ctx, other('#1c1613'), bx + rx * 0.62, by - ry * 1.1, hx - hrx * 0.9, hy - hry, 4, 3); dot(ctx, coat[0], hx - hrx * 0.5, hy - hry - 4, 2, 5);
    oval(ctx, coat[0], hx + hrx * 0.8, hy + hry * 0.4, hrx * 0.35, hry * 0.7);
  }
  if (thing === 'sheep') dot(ctx, '#f4f0e4', hx + 1, hy - 1, 2, 1); else eye();
}

type Fronts = Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>>;
const beasts = (wide: Partial<Record<Thing, number>>): Fronts =>
  Object.fromEntries(Object.entries(wide).map(([t, w]) => [t, { wide: w, draw: (ctx: Ctx, cw: number, ch: number, seed: number) => beast(ctx, cw, ch, t as Thing, seed) }]));
const wheel = (ctx: Ctx, x: number, y: number, r: number) => {
  oval(ctx, WOOD[0]!, x, y, r); oval(ctx, WOOD[3]!, x, y, r - 1); oval(ctx, '#2a1d12', x, y, r - 3);
  for (let k = 0; k < 4; k++) { const [cx, cy] = [Math.cos((k * Math.PI) / 4) * (r - 2), Math.sin((k * Math.PI) / 4) * (r - 2)]; line(ctx, WOOD[3]!, x - cx, y - cy, x + cx, y + cy, 1); }
  oval(ctx, IRON[3]!, x, y, 2);
};
/** Boards one over the other, with a lit edge. */
const boards = (ctx: Ctx, x: number, y: number, w: number, h: number, n: number) => {
  for (let k = 0; k < n; k++) { const at = y + (k * h) / n; dot(ctx, WOOD[2 + (k % 2)]!, x, at, w, h / n); dot(ctx, WOOD[4]!, x, at, w, 1); dot(ctx, WOOD[0]!, x, at + h / n - 1, w, 1); }
};

export const MOVING_FRONTS: Fronts = {
  ...beasts({ rat: 0.6, cat: 0.65, dog: 0.95, pig: 0.95, sheep: 0.95, cow: 1.4, horse: 1.5 }),
  chicken: {
    wide: 0.5,
    draw(ctx, w, h, seed) {
      const coat = coatOf('chicken', seed);
      for (const x of [0.42, 0.56]) dot(ctx, '#d79a2b', w * x, h * 0.72, 1, h * 0.28);
      for (const [x, y] of [[0.06, 0.2], [0.02, 0.32], [0.08, 0.44]] as const) line(ctx, other(coat[0]), w * 0.3, h * 0.5, w * x, h * y, 3, 2);
      oval(ctx, coat[1], w * 0.46, h * 0.54, w * 0.3, h * 0.24); oval(ctx, coat[2], w * 0.44, h * 0.48, w * 0.2, h * 0.12); oval(ctx, coat[0], w * 0.4, h * 0.58, w * 0.15, h * 0.09);
      line(ctx, coat[1], w * 0.66, h * 0.45, w * 0.74, h * 0.22, 5, 4); oval(ctx, coat[2], w * 0.75, h * 0.2, 3, 3);
      dot(ctx, '#c23c3c', w * 0.68, h * 0.02, 4, 3); dot(ctx, '#c23c3c', w * 0.8, h * 0.32, 2, 3); dot(ctx, '#e6a52e', w * 0.89, h * 0.2, 2, 2); dot(ctx, '#17110e', w * 0.78, h * 0.17, 1, 1);
    },
  },
  crow: {
    wide: 0.5,
    draw(ctx, w, h) {
      const coat = coatOf('crow', 0);
      for (const x of [0.46, 0.58]) dot(ctx, '#4c4238', w * x, h * 0.74, 1, h * 0.26);
      line(ctx, coat[0], w * 0.4, h * 0.6, w * 0.04, h * 0.84, 5, 3);
      oval(ctx, coat[1], w * 0.5, h * 0.55, w * 0.26, h * 0.22); oval(ctx, coat[2], w * 0.45, h * 0.5, w * 0.17, h * 0.08); oval(ctx, coat[1], w * 0.74, h * 0.27, 3.5, 3.5);
      line(ctx, other('#6b6458'), w * 0.86, h * 0.28, w - 1, h * 0.34, 2, 1); dot(ctx, '#e8e4d2', w * 0.77, h * 0.2, 1, 1);
    },
  },
  rabbit: {
    wide: 0.55,
    draw(ctx, w, h, seed) {
      const coat = coatOf('rabbit', seed);
      oval(ctx, other('#f7f5ee'), w * 0.13, h * 0.74, 2.4, 2.4);
      line(ctx, coat[0], w * 0.62, h * 0.42, w * 0.5, h * 0.04, 3, 3); line(ctx, coat[1], w * 0.74, h * 0.4, w * 0.72, 1, 3, 3); line(ctx, '#d9a9a0', w * 0.74, h * 0.34, w * 0.72, h * 0.1, 1);
      oval(ctx, coat[0], w * 0.38, h * 0.7, w * 0.28, h * 0.28); oval(ctx, coat[1], w * 0.38, h * 0.67, w * 0.26, h * 0.25); oval(ctx, coat[2], w * 0.36, h * 0.56, w * 0.17, h * 0.1);
      oval(ctx, coat[0], w * 0.3, h * 0.82, w * 0.15, h * 0.13); dot(ctx, coat[2], w * 0.2, h - 3, w * 0.3, 2); dot(ctx, coat[1], w * 0.6, h * 0.76, 2, h * 0.22);
      oval(ctx, coat[1], w * 0.72, h * 0.5, w * 0.17, h * 0.17); oval(ctx, coat[2], w * 0.7, h * 0.44, w * 0.1, h * 0.07);
      dot(ctx, '#17110e', w * 0.75, h * 0.44, 2, 2); dot(ctx, '#d9a9a0', w * 0.87, h * 0.5, 2, 1);
    },
  },
  frog: {
    wide: 0.45,
    draw(ctx, w, h) {
      const coat = coatOf('frog', 0);
      for (const x of [0.2, 0.8]) { oval(ctx, coat[0], w * x, h * 0.74, w * 0.17, h * 0.2); dot(ctx, coat[1], w * x - 3, h - 2, 6, 1); }
      oval(ctx, coat[1], w / 2, h * 0.6, w * 0.32, h * 0.32); oval(ctx, other('#d7dc9a'), w / 2, h * 0.76, w * 0.22, h * 0.16);
      for (const x of [0.3, 0.7]) { oval(ctx, coat[2], w * x, h * 0.22, 2.4, 2.4); dot(ctx, '#17110e', w * x, h * 0.2, 1, 2); }
      dot(ctx, coat[0], w * 0.33, h * 0.52, w * 0.36, 1);
    },
  },
  spider: {
    wide: 1.05,
    draw(ctx, w, h) {
      const coat = coatOf('spider', 0);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const [kx, ky] = [w / 2 + s * w * (0.2 + k * 0.1), h * (0.36 - k * 0.13)]; line(ctx, coat[2], w / 2, h * 0.6, kx, ky, 1); line(ctx, coat[2], kx, ky, w / 2 + s * w * (0.21 + k * 0.125), h - 2, 1); }
      oval(ctx, coat[1], w / 2, h * 0.5, w * 0.13, h * 0.27); oval(ctx, coat[2], w / 2 - 1, h * 0.38, w * 0.07, h * 0.08); oval(ctx, coat[1], w / 2, h * 0.76, w * 0.08, h * 0.14);
      for (const x of [-2, 1]) dot(ctx, '#d8433a', w / 2 + x, h * 0.74, 1, 1);
    },
  },
  handcart: {
    wide: 1.35,
    draw(ctx, w, h) {
      line(ctx, WOOD[1]!, w * 0.6, h * 0.55, w - 1, h * 0.36, 3); dot(ctx, WOOD[1]!, w * 0.8, h * 0.45, 3, h * 0.55);
      for (const [x, y, r, c] of [[0.2, 0.24, 6, '#b99c62'], [0.38, 0.17, 7, '#cdb178'], [0.55, 0.24, 6, '#a98a50']] as const) { oval(ctx, c, w * x, h * y, r, r * 0.85); dot(ctx, '#7c6233', w * x - 1, h * y - r * 0.8, 3, 2); }
      boards(ctx, w * 0.03, h * 0.32, w * 0.68, h * 0.3, 3); for (const x of [0.03, 0.36, 0.67]) dot(ctx, WOOD[1]!, w * x, h * 0.28, 3, h * 0.36);
      wheel(ctx, w * 0.34, h * 0.7, h * 0.29);
    },
  },
  wheelbarrow: {
    wide: 1.05,
    draw(ctx, w, h) {
      line(ctx, WOOD[2]!, w * 0.16, h * 0.76, w - 1, h * 0.38, 3); dot(ctx, WOOD[1]!, w * 0.66, h * 0.5, 3, h * 0.5);
      oval(ctx, '#5b4026', w * 0.45, h * 0.26, w * 0.24, h * 0.18); oval(ctx, '#77552f', w * 0.42, h * 0.2, w * 0.15, h * 0.09);
      for (let y = 0; y < h * 0.36; y++) { const a = w * 0.12 + y * 0.45; dot(ctx, WOOD[y % 6 < 1 ? 1 : 3]!, a, h * 0.25 + y, w * 0.78 - y * 0.35 - a, 1); }
      dot(ctx, WOOD[4]!, w * 0.12, h * 0.25, w * 0.66, 1); wheel(ctx, w * 0.19, h * 0.76, h * 0.22);
    },
  },
  mineCart: {
    wide: 1.05,
    draw(ctx, w, h) {
      for (let i = 0; i < 9; i++) oval(ctx, [GREYS[1]!, GREYS[2]!, '#c9a13b'][i % 3]!, w * (0.14 + i * 0.09), h * (0.17 - (i % 2) * 0.05), 4.5, 4);
      for (let y = 0; y < h * 0.56; y++) dot(ctx, IRON[2]!, w * 0.04 + y * 0.2, h * 0.2 + y, w * 0.92 - y * 0.4, 1);
      dot(ctx, IRON[4]!, w * 0.03, h * 0.18, w * 0.94, 3); dot(ctx, IRON[1]!, w * 0.12, h * 0.7, w * 0.76, 3);
      for (const x of [0.2, 0.5, 0.79]) { dot(ctx, IRON[1]!, w * x, h * 0.24, 2, h * 0.46); for (const y of [0.3, 0.6]) dot(ctx, IRON[4]!, w * x, h * y, 1, 1); }
      for (const x of [0.27, 0.74]) { oval(ctx, IRON[0]!, w * x, h * 0.86, h * 0.14); oval(ctx, IRON[3]!, w * x, h * 0.86, h * 0.09); oval(ctx, IRON[1]!, w * x, h * 0.86, 1.5); }
    },
  },
  rowboat: {
    wide: 1.6,
    draw(ctx, w, h) {
      for (let y = 0; y < h * 0.66; y++) { const k = (y / (h * 0.66)) ** 2 * w * 0.16; dot(ctx, WOOD[y % 5 === 4 ? 1 : 2 + (Math.floor(y / 5) % 2)]!, w * 0.02 + k, h * 0.33 + y, w * 0.96 - k * 2, 1); }
      for (let i = 0; i < w - 2; i++) dot(ctx, WOOD[4]!, 1 + i, h * (0.33 - 0.17 * Math.abs((i / (w - 2)) * 2 - 1) ** 3), 1, 3);
      line(ctx, WOOD[3]!, w * 0.44, h * 0.3, w * 0.72, h * 0.95, 2); oval(ctx, WOOD[4]!, w * 0.735, h * 0.9, 3, 4); line(ctx, WOOD[3]!, w * 0.44, h * 0.3, w * 0.37, h * 0.04, 2);
    },
  },
  sled: {
    wide: 1.3,
    draw(ctx, w, h) {
      boards(ctx, w * 0.06, h * 0.36, w * 0.74, h * 0.2, 2); for (const x of [0.14, 0.42, 0.7]) dot(ctx, WOOD[1]!, w * x, h * 0.54, 3, h * 0.36);
      oval(ctx, '#8d6a49', w * 0.3, h * 0.24, w * 0.17, h * 0.15); oval(ctx, '#a98560', w * 0.29, h * 0.19, w * 0.1, h * 0.07); dot(ctx, '#d9c79a', w * 0.29, h * 0.1, 2, h * 0.27);
      dot(ctx, IRON[3]!, w * 0.04, h * 0.88, w * 0.82, 3); for (let i = 0; i < 12; i++) dot(ctx, IRON[3]!, w * 0.86 + Math.sin((i / 11) * 1.6) * w * 0.11, h * 0.88 - (1 - Math.cos((i / 11) * 1.6)) * h * 0.42, 3, 3);
    },
  },
};

// ---------- from above ----------

/** Looking right or, for one shape, left: a body, a head, ears and a tail. */
const beastAbove = (thing: Thing, long: number, wide: number, head: number, tail: number) => (ctx: Ctx, shape: number) => {
  const coat = coatOf(thing, shape);
  const way = shape === 1 ? -1 : 1;
  const x = m - way * head * 0.5;
  const nose = x + way * (long + head * 0.5);
  line(ctx, thing === 'rat' ? other('#b08a80') : thing === 'horse' ? other(coat[0], 0.8) : coat[0], x - way * long * 0.8, m, x - way * (long + tail), m + 2, thing === 'horse' ? 3 : 2, 1);
  oval(ctx, coat[0], x, m, long, wide); oval(ctx, coat[1], x, m - 0.5, long * 0.92, wide * 0.84); oval(ctx, coat[2], x, m - wide * 0.3, long * 0.66, wide * 0.4);
  if (thing === 'cow' && (shape !== 1 || worn().secondary)) for (const [dx, dy, r] of [[-5, -2, 3], [2, 2, 2.6], [5, -3, 2]] as const) oval(ctx, other('#2d2826'), x + dx, m + dy, r, r * 0.8);
  const face = thing === 'sheep' ? other('#3b342e') : coat[1];
  const ears = thing === 'cow' ? '#e8e0cc' : thing === 'dog' || thing === 'pig' ? other(coat[0]) : coat[0];
  oval(ctx, coat[0], nose, m, head * 1.05, head * 0.8); oval(ctx, face, nose, m - 0.5, head * 0.9, head * 0.64);
  for (const s of [-1, 1]) dot(ctx, ears, nose - way * head * 0.5 - 1, m + s * head * 0.8 - 1, 2, 2);
  if (thing === 'horse') line(ctx, other('#1c1613'), x + way * long * 0.45, m, nose, m, 2);
};
const birdAbove = (thing: Thing) => (ctx: Ctx, shape: number) => {
  const coat = coatOf(thing, shape);
  line(ctx, thing === 'chicken' ? other(coat[0]) : coat[0], 12, m, 6, m, 6, 3); oval(ctx, coat[0], 15, m, 7, 5.6); oval(ctx, coat[1], 15, m - 0.5, 6, 4.6); oval(ctx, coat[2], 14, m - 1.5, 3.6, 1.8); oval(ctx, coat[1], 22, m, 3, 2.8);
  dot(ctx, thing === 'crow' ? other('#6b6458') : '#e6a52e', 25, m - 1, 2, 2); if (thing === 'chicken') dot(ctx, '#c23c3c', 20, m - 1, 4, 2);
};
const wheels = (ctx: Ctx, ...at: (readonly [number, number])[]) => { for (const [x, y] of at) { dot(ctx, WOOD[0]!, x, y, 9, 3); dot(ctx, WOOD[3]!, x + 1, y + 1, 7, 1); } };
const planksAbove = (ctx: Ctx, x: number, y: number, w: number, h: number) => { dot(ctx, WOOD[0]!, x, y, w, h); for (let k = 0; k < h - 2; k += 4) dot(ctx, WOOD[k % 8 ? 2 : 3]!, x + 1, y + 1 + k, w - 2, Math.min(3, h - 2 - k)); };

export const MOVING_ABOVES: Partial<Record<Thing, (ctx: Ctx, shape: number) => void>> = {
  rat: beastAbove('rat', 6, 3.8, 3.2, 7), cat: beastAbove('cat', 7, 3.8, 3.8, 6), dog: beastAbove('dog', 8.5, 4.4, 4.2, 4), pig: beastAbove('pig', 9.5, 6.4, 4.4, 2),
  sheep: beastAbove('sheep', 9.5, 7, 3.6, 1), cow: beastAbove('cow', 11, 6.6, 4.4, 4), horse: beastAbove('horse', 11, 5.2, 4.2, 5), chicken: birdAbove('chicken'), crow: birdAbove('crow'),
  snake(ctx, shape) {
    const [pattern, coat] = pick([['#2f4a1e', '#6b8f3a'], ['#4a2a18', '#a5713a'], ['#26262c', '#5d5d68']] as const, shape);
    const [dark, mid] = [other(pattern), worn().primary ?? coat];
    for (const [color, thick, up] of [[dark, 5, 1], [mid, 3, 0]] as const) for (let i = 0; i < 44; i++) { const t = i / 43; const r = thick * (0.45 + 0.55 * Math.min(1, t * 3)) * 0.5; oval(ctx, color, 5 + t * 21, m + up * 0.5 + Math.sin(t * 9.5 + shape) * 7 * (1 - t * 0.35), Math.max(1, r), Math.max(1, r)); }
    const y = m + Math.sin(9.5 + shape) * 4.6;
    oval(ctx, dark, 27, y, 3.4, 2.8); oval(ctx, mid, 27, y - 0.5, 2.4, 1.8); dot(ctx, '#17110e', 28, y - 1, 1, 1); dot(ctx, '#c23c3c', 30, y, 2, 1);
  },
  spider(ctx) {
    const coat = coatOf('spider', 0);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const [x, y] = [m - 8 + k * 5.6, m + s * 7]; line(ctx, coat[2], m + (k - 1.5) * 1.5, m, x, y, 1); line(ctx, coat[2], x, y, x + (k - 1.5) * 2.6, m + s * 13, 1); }
    oval(ctx, coat[0], m - 3, m, 6, 5); oval(ctx, coat[1], m - 3, m - 0.5, 5, 4); oval(ctx, coat[2], m - 4, m - 1.5, 2.4, 1.4); oval(ctx, coat[1], m + 4.5, m, 3, 2.7); for (const y of [-2, 1]) dot(ctx, '#d8433a', m + 6, m + y, 1, 1);
  },
  rabbit(ctx, shape) {
    const [coat, way] = [coatOf('rabbit', shape), shape === 1 ? -1 : 1];
    const at = (x: number) => m + way * x;
    oval(ctx, other('#f7f5ee'), at(-8), m, 2.2, 2.2); oval(ctx, coat[0], at(-2), m, 6.4, 5); oval(ctx, coat[1], at(-2), m - 0.5, 5.6, 4.2); oval(ctx, coat[2], at(-3), m - 1.5, 3.6, 1.8);
    oval(ctx, coat[0], at(6), m, 3.8, 3.4); oval(ctx, coat[1], at(6), m - 0.5, 3.2, 2.7);
    for (const s of [-1, 1]) { line(ctx, coat[0], at(5), m + s * 1.6, at(-2), m + s * 3.6, 3); line(ctx, '#d9a9a0', at(4), m + s * 1.8, at(-1), m + s * 3.4, 1); }
  },
  frog(ctx) {
    const coat = coatOf('frog', 0);
    for (const s of [-1, 1]) { line(ctx, coat[0], m - 3, m + s * 3, m - 7, m + s * 7, 3); line(ctx, coat[0], m + 3, m + s * 3, m + 6, m + s * 7, 2); }
    oval(ctx, coat[0], m, m, 6.4, 5); oval(ctx, coat[1], m, m - 0.5, 5.4, 4); dot(ctx, coat[2], m - 4, m - 1, 7, 1); for (const s of [-1, 1]) oval(ctx, coat[2], m + 4, m + s * 3, 1.6, 1.6);
  },
  handcart(ctx) { wheels(ctx, [7, 3], [7, 26]); for (const y of [9, 21]) line(ctx, WOOD[2]!, 20, y, 31, y, 2); dot(ctx, WOOD[2]!, 29, 9, 2, 13); planksAbove(ctx, 2, 6, 20, 20); for (const [x, y] of [[8, 12], [15, 14], [10, 20]] as const) { oval(ctx, '#7c6233', x, y, 4.6, 4); oval(ctx, '#cdb178', x - 0.5, y - 0.5, 3.6, 3); } },
  wheelbarrow(ctx) { wheels(ctx, [1, 15]); for (const y of [9, 21]) line(ctx, WOOD[2]!, 20, y, 31, y, 2); planksAbove(ctx, 7, 7, 16, 18); oval(ctx, '#5b4026', 15, m, 6, 6.5); oval(ctx, '#77552f', 14, m - 1, 3.6, 4); },
  mineCart(ctx) { for (const y of [7, 24]) { dot(ctx, IRON[3]!, 0, y, S, 2); } dot(ctx, IRON[0]!, 4, 4, 24, 24); dot(ctx, IRON[3]!, 5, 5, 22, 22); dot(ctx, IRON[1]!, 7, 7, 18, 18); for (let i = 0; i < 12; i++) oval(ctx, [GREYS[2]!, GREYS[3]!, '#c9a13b'][i % 3]!, 10 + (i % 4) * 4, 10 + Math.floor(i / 4) * 6, 3, 2.8); },
  rowboat(ctx) {
    for (const [color, less] of [[WOOD[0]!, 0], [WOOD[4]!, 1], [WOOD[1]!, 3]] as const) for (let x = less; x < S - less; x++) { const half = 9.5 * (1 - Math.abs((x / (S - 1)) * 2 - 1) ** 3) - less; if (half > 0) dot(ctx, color, x, m - half, 1, half * 2); }
    for (const x of [9, 19]) { dot(ctx, WOOD[3]!, x, 9, 4, 14); dot(ctx, WOOD[4]!, x, 9, 1, 14); } for (const y of [5, 26]) { line(ctx, WOOD[3]!, 15, m, 22, y, 2); dot(ctx, WOOD[4]!, 21, y - 1, 4, 3); }
  },
  sled(ctx) { for (const y of [6, 24]) { dot(ctx, IRON[1]!, 1, y, 30, 3); dot(ctx, IRON[4]!, 1, y, 30, 1); } planksAbove(ctx, 3, 8, 22, 16); oval(ctx, '#6b4d32', 12, m, 7, 6); oval(ctx, '#a98560', 11.5, m - 1, 5.4, 4.4); dot(ctx, '#d9c79a', 11, 10, 2, 12); },
};

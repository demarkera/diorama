/** The pictures of what stands in dungeons, taverns and castles, and of their floors: the second set of the scenery (sceneryArt.ts has the first, and puts both on the map). */
import type { Ground, Thing } from '../core/scenery.js';
import { chance, dot, DOTS, GREYS, line, once, oval, stone, WOOD, type Ctx } from './pens.js';
import { RES, block, canvas, disc, doubled, earth, fill, footShade, line as brush, pebble, scatter, shape, soft, stroke, type Painter, wrapped } from './softPens.js';

export const IRON = ['#1f2226', '#34383e', '#4c5159', '#6f757f', '#9ba1ab', '#c9ced6'];
export const GOLD = ['#5e4615', '#8c6a20', '#c9a13b', '#ecd07a'];
export const RED = ['#4d0f14', '#74171d', '#9b2329', '#c23c3c'];
const S = DOTS;
const m = S / 2;

/** From dark to light and to dark again: something round, of so many rows. */
export const tube = (ctx: Ctx, tones: readonly string[], x: number, y: number, w: number, h: number) => {
  const shades = [2, 4, 3, 2, 1, 0];
  shades.forEach((t, i) => dot(ctx, tones[Math.min(tones.length - 1, t)]!, x + (i * w) / 6, y, Math.ceil(w / 6), h));
};
const flameless = (ctx: Ctx, x: number, y: number, h: number, w = 4) => {
  dot(ctx, '#e9dfc2', x - w / 2, y - h, w, h);
  dot(ctx, '#fff8e2', x - w / 2, y - h, Math.max(1, w / 3), h);
  dot(ctx, '#2b2320', x, y - h - 2, 1, 2);
};

// ---------- from the front, 40 dots a square ----------

export const PIECE_FRONTS: Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>> = {
  stalagmites: {
    wide: 1,
    draw(ctx, w, h, seed) {
      const spike = (x: number, foot: number, half: number, tall: number, k: number) => {
        for (let y = 0; y < tall; y++) {
          const wide = half * (1 - y / tall) ** 0.8 + 0.8 + (chance(Math.floor(y / 5), k, seed) - 0.5) * 2;
          for (let i = -Math.round(wide); i <= wide; i++) dot(ctx, GREYS[Math.max(0, Math.min(5, Math.floor(2.8 - (i / wide) * 1.9 + (chance(Math.floor((x + i) / 2), Math.floor(y / 4), k) - 0.5) * 1.4)))]!, x + i, foot - y);
        }
      };
      spike(w * 0.62, h - 3, w * 0.16, h * 0.58, 1);
      spike(w * (0.38 + seed * 0.05), h - 1, w * 0.2, h * (0.94 - seed * 0.08), 2);
      spike(w * 0.82, h - 1, w * 0.12, h * 0.32, 3);
      spike(w * 0.14, h - 1, w * 0.11, h * (0.26 + seed * 0.07), 4);
    },
  },
  torch: {
    wide: 0.45,
    draw(ctx, w, h) {
      const x = w / 2;
      for (const s of [-1, 1]) line(ctx, IRON[2]!, x, h * 0.8, x + s * w * 0.42, h - 1, 2);
      dot(ctx, WOOD[1]!, x - 2, h * 0.16, 4, h * 0.8); dot(ctx, WOOD[3]!, x - 2, h * 0.16, 1, h * 0.8);
      for (let y = 0; y < h * 0.13; y++) { const half = w * (0.36 - (y / h) * 1.5); dot(ctx, IRON[y < 2 ? 4 : 2]!, x - half, h * 0.08 + y, half * 2, 1); }
      oval(ctx, '#ff8a2a', x, h * 0.08, w * 0.26, 2);
    },
  },
  cage: {
    wide: 0.95,
    draw(ctx, w, h) {
      dot(ctx, 'rgba(12,12,14,.55)', 3, h * 0.12, w - 6, h * 0.82);
      for (let i = 0; i < 8; i++) { const x = 2 + (i * (w - 6)) / 7; dot(ctx, IRON[2]!, x, h * 0.1, 2, h * 0.86); dot(ctx, IRON[4]!, x, h * 0.1, 1, h * 0.86); }
      for (const y of [0.08, 0.5, 0.92]) { dot(ctx, IRON[1]!, 1, h * y, w - 2, 4); dot(ctx, IRON[4]!, 1, h * y, w - 2, 1); }
      for (let i = 0; i < w - 8; i++) dot(ctx, IRON[3]!, 4 + i, h * 0.08 - Math.sin((i / (w - 8)) * Math.PI) * 4, 1, 2);
      dot(ctx, GOLD[2]!, w * 0.6, h * 0.5, 5, 6); dot(ctx, IRON[0]!, w * 0.6 + 2, h * 0.5 + 2, 1, 2);
    },
  },
  roundTable: {
    wide: 1,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, w * 0.44, h * 0.4, w * 0.12, h * 0.5); dot(ctx, WOOD[2]!, w * 0.44, h * 0.4, w * 0.04, h * 0.5);
      for (const s of [-1, 1]) line(ctx, WOOD[1]!, w * 0.5, h * 0.72, w * (0.5 + s * 0.26), h - 2, 4, 3);
      oval(ctx, WOOD[1]!, w / 2, h * 0.34, w * 0.48, h * 0.2);
      oval(ctx, WOOD[4]!, w / 2, h * 0.27, w * 0.48, h * 0.2);
      for (const y of [0.18, 0.27, 0.36]) dot(ctx, WOOD[3]!, w * 0.1, h * y, w * 0.8, 1);
      // A mug and a plate.
      dot(ctx, WOOD[2]!, w * 0.62, h * 0.06, 6, 6); dot(ctx, '#f3ead2', w * 0.62, h * 0.06, 6, 2);
      oval(ctx, '#c6c0b4', w * 0.35, h * 0.25, 5, 2);
    },
  },
  stool: {
    wide: 0.55,
    draw(ctx, w, h) {
      for (const [a, b] of [[0.28, 0.1], [0.72, 0.9], [0.5, 0.5]] as const) line(ctx, WOOD[b === 0.5 ? 1 : 2]!, w * a, h * 0.3, w * b, h - 1, 3, 2);
      oval(ctx, WOOD[1]!, w / 2, h * 0.3, w * 0.45, h * 0.2);
      oval(ctx, WOOD[4]!, w / 2, h * 0.2, w * 0.45, h * 0.18);
    },
  },
  kegs: {
    wide: 1.05,
    draw(ctx, w, h) {
      const keg = (x: number, y: number, r: number) => {
        oval(ctx, WOOD[1]!, x, y, r); oval(ctx, IRON[3]!, x, y, r - 1); oval(ctx, WOOD[3]!, x, y, r - 3);
        for (let i = -2; i <= 2; i++) dot(ctx, WOOD[1]!, x + i * r * 0.32, y - Math.sqrt(1 - (i * 0.32) ** 2) * (r - 3), 1, Math.sqrt(1 - (i * 0.32) ** 2) * (r - 3) * 2);
        dot(ctx, WOOD[4]!, x - r * 0.6, y - r * 0.3, r * 0.25, 2);
        dot(ctx, GOLD[2]!, x - 1, y + r * 0.4, 3, 4); dot(ctx, GOLD[3]!, x - 2, y + r * 0.4, 5, 1);
      };
      const r = w * 0.245;
      for (const x of [0.02, 0.44, 0.86]) dot(ctx, WOOD[0]!, w * x, h - 6, w * 0.12, 6);
      keg(w * 0.26, h - 4 - r, r); keg(w * 0.74, h - 4 - r, r); keg(w * 0.5, h - 4 - r * 2.72, r);
    },
  },
  hearth: {
    wide: 1.15,
    draw(ctx, w, h) {
      dot(ctx, GREYS[1]!, w * 0.2, 0, w * 0.6, h * 0.45);
      dot(ctx, GREYS[1]!, 1, h * 0.42, w - 2, h * 0.58);
      for (let j = 0; j < 12; j++) for (let i = -1; i < 6; i++) {
        const [x, y] = [i * 10 + (j % 2) * 5, (j * h) / 12];
        const [from, to] = y < h * 0.42 ? [w * 0.2, w * 0.8] : [1, w - 1];
        const [a, b] = [Math.max(from + 1, x), Math.min(to - 1, x + 9)];
        if (b > a) { dot(ctx, GREYS[2 + Math.floor(chance(i, j) * 3)]!, a, y + 1, b - a, h / 12 - 1); dot(ctx, 'rgba(255,255,255,.2)', a, y + 1, b - a, 1); }
      }
      dot(ctx, WOOD[1]!, 0, h * 0.4, w, 6); dot(ctx, WOOD[4]!, 0, h * 0.4, w, 2);
      for (let y = 0; y < h * 0.4; y++) { const half = w * 0.3 * Math.min(1, Math.sqrt((y + 1) / (h * 0.12))); dot(ctx, '#17110e', w / 2 - half, h * 0.57 + y, half * 2, 1); }
      for (const [x, c] of [[0.32, 1], [0.44, 2], [0.38, 3]] as const) { dot(ctx, WOOD[c]!, w * x, h - 8 + (c - 2) * 2, w * 0.26, 4); }
      oval(ctx, '#ff7a22', w / 2, h - 9, w * 0.17, 4); oval(ctx, '#ffc14a', w / 2, h - 9, w * 0.1, 2.5);
    },
  },
  wardrobe: {
    wide: 0.95,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, 1, 4, w - 2, h - 7);
      dot(ctx, WOOD[3]!, 0, 0, w, 5); dot(ctx, WOOD[4]!, 0, 0, w, 2); dot(ctx, WOOD[2]!, 0, h - 8, w, 5);
      for (const x of [0.07, 0.53]) {
        dot(ctx, WOOD[2]!, w * x, h * 0.1, w * 0.4, h * 0.78);
        for (const y of [0.14, 0.52]) { dot(ctx, WOOD[0]!, w * (x + 0.05), h * y, w * 0.3, h * 0.31); dot(ctx, WOOD[3]!, w * (x + 0.07), h * y + 2, w * 0.26, h * 0.31 - 4); dot(ctx, WOOD[4]!, w * (x + 0.07), h * y + 2, w * 0.26, 1); }
      }
      for (const x of [0.43, 0.55]) dot(ctx, GOLD[2]!, w * x, h * 0.48, 2, 4);
      for (const x of [0.04, 0.84]) dot(ctx, WOOD[0]!, w * x, h - 4, w * 0.12, 4);
    },
  },
  candles: {
    wide: 0.6,
    draw(ctx, w, h) {
      oval(ctx, IRON[1]!, w / 2, h - 3, w * 0.45, 3); oval(ctx, IRON[4]!, w / 2, h - 4, w * 0.4, 2);
      flameless(ctx, w * 0.24, h - 4, h * 0.34); flameless(ctx, w * 0.78, h - 4, h * 0.46); flameless(ctx, w * 0.5, h - 3, h * 0.72, 5);
      for (const [x, y] of [[0.24, 0.52], [0.78, 0.38]] as const) { oval(ctx, '#ffb52e', w * x, h * y - 2, 1.8, 3); dot(ctx, '#fff6c0', w * x, h * y - 2, 1, 2); }
    },
  },
  throne: {
    wide: 0.95,
    draw(ctx, w, h) {
      dot(ctx, GOLD[1]!, w * 0.16, h * 0.07, w * 0.68, h * 0.75);
      dot(ctx, GOLD[2]!, w * 0.16, h * 0.07, 3, h * 0.75); dot(ctx, GOLD[0]!, w * 0.8, h * 0.07, 2, h * 0.75);
      for (const [x, y] of [[0.2, 0.04], [0.5, 0], [0.8, 0.04]] as const) { oval(ctx, GOLD[2]!, w * x, h * y + 5, 4, 4); oval(ctx, x === 0.5 ? RED[3]! : GOLD[3]!, w * x - 1, h * y + 4, 1.6, 1.6); }
      dot(ctx, RED[1]!, w * 0.25, h * 0.13, w * 0.5, h * 0.42); dot(ctx, RED[2]!, w * 0.25, h * 0.13, w * 0.2, h * 0.42);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) dot(ctx, GOLD[2]!, w * (0.32 + i * 0.16), h * (0.18 + j * 0.09), 1, 1);
      dot(ctx, RED[3]!, w * 0.18, h * 0.55, w * 0.64, h * 0.08); dot(ctx, RED[1]!, w * 0.18, h * 0.63, w * 0.64, h * 0.05);
      for (const x of [0.04, 0.82]) { dot(ctx, GOLD[1]!, w * x, h * 0.44, w * 0.14, h * 0.46); dot(ctx, GOLD[3]!, w * x, h * 0.44, w * 0.14, 3); oval(ctx, GOLD[2]!, w * (x + 0.07), h * 0.44, 4, 3); }
      dot(ctx, GOLD[0]!, w * 0.18, h * 0.68, w * 0.64, h * 0.2);
      dot(ctx, GREYS[1]!, 0, h * 0.88, w, h * 0.12); dot(ctx, GREYS[4]!, 0, h * 0.88, w, 2);
    },
  },
  banner: {
    wide: 0.75,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, w / 2 - 1, 2, 3, h - 4); dot(ctx, WOOD[3]!, w / 2 - 1, 2, 1, h - 4);
      dot(ctx, IRON[1]!, w * 0.22, h - 4, w * 0.56, 4); dot(ctx, IRON[3]!, w * 0.22, h - 4, w * 0.56, 1);
      oval(ctx, GOLD[2]!, w / 2, 3, 3, 3);
      dot(ctx, WOOD[2]!, 1, h * 0.07, w - 2, 3);
      for (let i = 0; i < w - 4; i++) {
        const tail = h * 0.62 - Math.abs(i - (w - 4) / 2) * -0.55;
        const fold = Math.sin(i * 0.75);
        dot(ctx, RED[fold > 0.45 ? 3 : fold < -0.45 ? 1 : 2]!, 2 + i, h * 0.09, 1, tail - h * 0.02);
        dot(ctx, GOLD[2]!, 2 + i, h * 0.07 + tail - 2, 1, 2);
      }
      // A tower, in gold.
      const [x, y] = [w / 2, h * 0.32];
      dot(ctx, GOLD[3]!, x - 5, y - 4, 10, 14); for (const i of [-6, -1, 4]) dot(ctx, GOLD[3]!, x + i, y - 8, 3, 4); dot(ctx, RED[1]!, x - 1, y + 4, 3, 6);
    },
  },
  armor: {
    wide: 0.62,
    draw(ctx, w, h) {
      const x = w / 2;
      dot(ctx, GREYS[1]!, w * 0.1, h * 0.92, w * 0.8, h * 0.08); dot(ctx, GREYS[4]!, w * 0.1, h * 0.92, w * 0.8, 1);
      for (const s of [-1, 1]) { tube(ctx, IRON.slice(1), x + (s < 0 ? -w * 0.22 : w * 0.05), h * 0.56, w * 0.17, h * 0.36); tube(ctx, IRON.slice(1), x + (s < 0 ? -w * 0.42 : w * 0.28), h * 0.26, w * 0.14, h * 0.28); oval(ctx, IRON[4]!, x + s * w * 0.32, h * 0.27, w * 0.13, h * 0.05); }
      for (let y = 0; y < h * 0.34; y++) { const half = w * (0.27 - (y / h) * 0.28); dot(ctx, IRON[3]!, x - half, h * 0.23 + y, half * 2, 1); dot(ctx, IRON[5]!, x - half * 0.6, h * 0.23 + y, half * 0.4, 1); dot(ctx, IRON[1]!, x + half * 0.7, h * 0.23 + y, half * 0.3, 1); }
      dot(ctx, WOOD[1]!, x - w * 0.2, h * 0.53, w * 0.4, 3); dot(ctx, GOLD[2]!, x - 1, h * 0.53, 3, 3);
      oval(ctx, IRON[3]!, x, h * 0.13, w * 0.16, h * 0.09); oval(ctx, IRON[5]!, x - 2, h * 0.1, w * 0.06, h * 0.04); dot(ctx, IRON[0]!, x - w * 0.12, h * 0.13, w * 0.24, 2); dot(ctx, IRON[1]!, x, h * 0.15, 1, h * 0.06);
      for (let i = 0; i < 5; i++) dot(ctx, RED[2 + (i % 2)]!, x - 1 + i, h * 0.03 - 1 + i, 3, 3);
    },
  },
  weaponRack: {
    wide: 1,
    draw(ctx, w, h) {
      const blade = (x: number, top: number, long: number) => { dot(ctx, IRON[4]!, x - 1, h * top, 3, h * long); dot(ctx, IRON[5]!, x - 1, h * top, 1, h * long); dot(ctx, GOLD[2]!, x - 4, h * (top + long), 9, 2); dot(ctx, WOOD[1]!, x - 1, h * (top + long) + 2, 3, 7); };
      blade(w * 0.2, 0.12, 0.45); blade(w * 0.38, 0.06, 0.52);
      dot(ctx, WOOD[3]!, w * 0.58, h * 0.05, 2, h * 0.86); for (let y = 0; y < 9; y++) dot(ctx, IRON[4]!, w * 0.58 + 1 - y / 3, y, (y / 3) * 2, 1);
      dot(ctx, WOOD[2]!, w * 0.8, h * 0.1, 2, h * 0.82); for (let y = 0; y < 14; y++) { const wide = 4 + Math.sin((y / 13) * Math.PI) * 5; dot(ctx, IRON[y < 7 ? 4 : 3]!, w * 0.8 + 2, h * 0.12 + y, wide, 1); }
      for (const y of [0.42, 0.84]) { dot(ctx, WOOD[1]!, 1, h * y, w - 2, 5); dot(ctx, WOOD[4]!, 1, h * y, w - 2, 1); }
      for (const x of [0, 0.93]) { dot(ctx, WOOD[2]!, w * x, h * 0.3, w * 0.07, h * 0.7); dot(ctx, WOOD[4]!, w * x, h * 0.3, 1, h * 0.7); }
    },
  },
  fountain: {
    wide: 1.25,
    draw(ctx, w, h) {
      const bowl = (y: number, half: number, deep: number) => { for (let i = 0; i < deep; i++) { const k = half * (1 - (i / deep) ** 2 * 0.45); dot(ctx, GREYS[2]!, w / 2 - k, y + i, k * 2, 1); dot(ctx, GREYS[4]!, w / 2 - k * 0.8, y + i, k * 0.45, 1); dot(ctx, GREYS[1]!, w / 2 + k * 0.65, y + i, k * 0.35, 1); } oval(ctx, GREYS[5]!, w / 2, y, half, half * 0.16); oval(ctx, '#3f86b0', w / 2, y, half * 0.86, half * 0.11); dot(ctx, '#a9d2e6', w / 2 - half * 0.4, y, half * 0.5, 1); };
      bowl(h * 0.62, w * 0.48, h * 0.37);
      tube(ctx, GREYS, w * 0.45, h * 0.3, w * 0.1, h * 0.34);
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) dot(ctx, i % 3 ? '#8fc3dd' : '#dff2fa', w / 2 + s * (w * 0.22 + i * 0.5), h * 0.32 + i * h * 0.027, 2, 3);
      bowl(h * 0.27, w * 0.24, h * 0.12);
      for (let i = 0; i < 7; i++) dot(ctx, i % 2 ? '#8fc3dd' : '#dff2fa', w / 2 + (i - 3) * 1.6, h * 0.03 + Math.abs(i - 3) * 3, 2, h * 0.2 - Math.abs(i - 3) * 2);
    },
  },
  candelabra: {
    wide: 0.7,
    draw(ctx, w, h) {
      const x = w / 2;
      for (const s of [-1, 1]) line(ctx, GOLD[1]!, x, h * 0.9, x + s * w * 0.32, h - 1, 3);
      tube(ctx, GOLD, x - 2, h * 0.2, 5, h * 0.74); for (const y of [0.45, 0.7]) oval(ctx, GOLD[2]!, x, h * y, 4, 2.5);
      for (const s of [-1, 1]) { line(ctx, GOLD[2]!, x, h * 0.42, x + s * w * 0.36, h * 0.33, 2); line(ctx, GOLD[2]!, x + s * w * 0.36, h * 0.33, x + s * w * 0.38, h * 0.22, 2); }
      for (const [at, y] of [[0.12, 0.22], [0.5, 0.19], [0.88, 0.22]] as const) { dot(ctx, GOLD[3]!, w * at - 3, h * y, 7, 2); flameless(ctx, w * at, h * y, h * 0.1, 3); if (at !== 0.5) { oval(ctx, '#ffb52e', w * at, h * (y - 0.13), 1.8, 3); dot(ctx, '#fff6c0', w * at, h * (y - 0.13), 1, 2); } }
    },
  },
};

// ---------- the sides of what is raised ----------

/** Rough rock, four squares of it, in broad faces, darker at its foot. */
export const rockPicture = () => once('side rock', () => {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  fill(ctx, '#4a4742', 0, 0, c.width, c.height);
  // From the foot up, each row over the one below, their places shaken.
  for (let row = 4; row >= 0; row--) for (let k = 0; k < 7; k++) {
    const [rx, ry] = [(0.34 + chance(row, k, 1) * 0.3) * RES, (0.27 + chance(row, k, 2) * 0.2) * RES];
    const color = ['#57534c', '#46433e', '#69645c', '#57534c'][Math.floor(chance(row, k, 3) * 4)]!;
    wrapped(c.width, c.height * 3, ((k + chance(row, k, 4) * 0.8) / 7) * c.width, ((row + 0.3 + chance(row, k, 5) * 0.5) / 5) * c.height, rx + ry, (x, y) => {
      const at = Array.from({ length: 7 }, (_, i) => {
        const [turn, far] = [(i / 7) * Math.PI * 2 + chance(row, k, i) * 0.5, 0.75 + chance(i, k, row) * 0.4];
        return [x + Math.cos(turn) * rx * far, y + Math.sin(turn) * ry * far] as const;
      });
      shape(ctx, '#36332f', at.map(([px, py]) => [px + 2, py + 5] as const), 0.8);
      shape(ctx, color, at);
      // Its upper face, that the light meets.
      shape(ctx, '#7c776d', [at[4]!, at[5]!, at[6]!, [x, y - ry * 0.15]], 0.45);
      shape(ctx, '#36332f', [at[1]!, at[2]!, [x, y + ry * 0.15]], 0.3);
    });
  }
  footShade(ctx, c.width, c.height);
  return c;
});
/** Plaster between beams: a post on each square, four squares of it, here a brace and there none. */
export const timberPicture = () => once('side timber', () => {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, '#cbb890', 0, 0, w, h);
  for (let i = 0; i < 90; i++) soft(ctx, i % 2 ? '#bfa97f' : '#d8c8a4', chance(i, 1) * w, chance(i, 2) * h, 10 + chance(i, 3) * 22, 8 + chance(i, 4) * 18, 0.7);
  const beam = (x: number, y: number, wide: number, high: number) => {
    block(ctx, WOOD[1]!, x, y, wide, high, 2, 0.16, 0.3);
    const flat = wide > high;
    for (let g = 0; g < 3; g++) {
      const off = ((g + 0.7) / 3.4) * (flat ? high : wide);
      stroke(ctx, g % 2 ? WOOD[3]! : WOOD[0]!, 1.1, flat ? [[x + 3, y + off], [x + wide * 0.5, y + off + 1], [x + wide - 3, y + off]] : [[x + off, y + 3], [x + off + 1, y + high * 0.5], [x + off, y + high - 3]], 0.55);
    }
  };
  const [middle, foot] = [h * 0.5, h - 13];
  for (const [from, to] of [[0, 1], [2, 3]] as const) {
    const [a, b] = from ? [(from + 1) * RES, to * RES] : [from * RES, to * RES];
    stroke(ctx, '#2a1b10', 13, [[a + 2, middle + 8], [b + 2, foot + 2]], 0.35);
    stroke(ctx, WOOD[1]!, 11, [[a, middle + 6], [b, foot]]);
    stroke(ctx, WOOD[3]!, 2, [[a, middle + 2], [b, foot - 4]], 0.7);
  }
  // The shade under each beam, on the plaster.
  for (const y of [13, middle + 11]) fill(ctx, '#2a1b10', 0, y, w, 4, 0.22);
  for (let x = -5; x <= w; x += RES) beam(x, 0, 10, h);
  beam(0, 0, w, 13); beam(0, middle, w, 11); beam(0, h - 13, w, 13);
  footShade(ctx, w, h);
  return c;
});
/** Large, smooth blocks. */
export const ashlarPicture = () => once('side ashlar', () => {
  const [c, ctx] = canvas(3.2 * RES, 1.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, '#77736b', 0, 0, w, h);
  for (let row = 0; row < 3; row++) {
    const [top, high] = [Math.round((row * h) / 3), Math.round(((row + 1) * h) / 3) - Math.round((row * h) / 3)];
    for (let k = 0; k < 3; k++) {
      const v = 166 + Math.floor(chance(row, k, 5) * 26);
      const left = (k * w) / 3 + row * 23;
      for (const over of [0, -w]) {
        block(ctx, `rgb(${v},${v - 4},${v - 14})`, left + over + 1.5, top + 1.5, w / 3 - 3, high - 3, 4, 0.26, 0.2);
        for (let i = 0; i < 4; i++) soft(ctx, i % 2 ? '#8b867c' : '#cfc9bc', left + over + 8 + chance(row, k, i) * (w / 3 - 16), top + 7 + chance(i, k, row) * (high - 14), 12, 7, 0.45);
      }
    }
  }
  return c;
});
export const portcullisPicture = () => once('portcullis', () => {
  const [c, ctx] = doubled(36, 84);
  for (let y = 8; y < 84; y += 13) block(ctx, IRON[1]!, 0, y, 36, 3, 1, 0.34, 0.2);
  for (let x = 1; x < 36; x += 7) {
    block(ctx, IRON[2]!, x, -2, 3, 83, 1.5, 0.34, 0.2);
    shape(ctx, IRON[4]!, [[x, 80], [x + 3, 80], [x + 1.5, 84]]);
    for (let y = 8; y < 84; y += 13) disc(ctx, IRON[5]!, x + 1.5, y + 1.5, 0.9);
  }
  return c;
});

// ---------- from above, one square of 32 dots with its corner at 0,0 ----------

type Joins = readonly [left: boolean, right: boolean, up: boolean, down: boolean];
/** A thick line where a thing ends, not where the same goes on. */
const rim = (ctx: Ctx, color: string, [left, right, up, down]: Joins, thick = 3) => {
  for (const [on, x, y, w, h] of [[left, 0, 0, thick, S], [right, S - thick, 0, thick, S], [up, 0, 0, S, thick], [down, 0, S - thick, S, thick]] as const) if (!on) dot(ctx, color, x, y, w, h);
};
/** A stone or wooden top, a little in from the edge of its square. */
export const top = (ctx: Ctx, dark: string, light: string, lit: string, [left, right, up, down]: Joins, inset = 3) => {
  const [x0, y0, x1, y1] = [left ? 0 : inset, up ? 0 : inset, right ? S : S - inset, down ? S : S - inset];
  fill(ctx, dark, x0, y0, x1 - x0, y1 - y0);
  const [a, b, c, d] = [left ? 0 : inset + 1.5, up ? 0 : inset + 1.5, right ? S : S - inset - 1.5, down ? S : S - inset - 1.5];
  // Its light is the same over all that joins, or each square would show.
  fill(ctx, light, a, b, c - a, d - b);
  if (!up) fill(ctx, lit, a, b, c - a, 1.2);
  if (!left) fill(ctx, lit, a, b, 1.2, d - b);
};

export const PIECE_ABOVES: Partial<Record<Thing, (ctx: Ctx, shape: number, joins: Joins) => void>> = {
  // Rock from above: lumps in the light from the top left, and here and there a crack. A square is painted after the one at its left and
  // the one above, so its rocks reach over into those, and no line of squares shows.
  caveWall(ctx, which, joins) {
    const [left, , up] = joins;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S, S);
    if (left) ctx.rect(-8, 0, 8, S);
    if (up) ctx.rect(0, -8, S, 8);
    ctx.clip();
    fill(ctx, '#423f39', 0, 0, S, S);
    for (let i = 0; i < 6; i++) {
      const [rx, ry] = [5.5 + chance(which, i, 83) * 4.5, 4.5 + chance(i, which, 84) * 3.5];
      // Three rows of two: the first ones reach out over the top and the left, none over the bottom or the right.
      let x = Math.min(S - rx * 1.05 - 1, (i % 2) * 15 + chance(which, i, 81) * 12);
      const y = Math.min(S - ry * 1.05 - 1.6, Math.floor(i / 2) * 11 + chance(i, which, 82) * 8);
      // Never over both edges at once: the square at that corner may be floor.
      if (x < rx * 1.05 && y < ry * 1.05) x = rx * 1.05;
      const at = Array.from({ length: 7 }, (_, k) => {
        const [turn, far] = [(k / 7) * Math.PI * 2 + chance(which, i, k) * 0.6, 0.75 + chance(k, i, which) * 0.3];
        return [x + Math.cos(turn) * rx * far, y + Math.sin(turn) * ry * far] as const;
      });
      const peak = [x - rx * 0.2, y - ry * 0.2] as const;
      shape(ctx, '#2d2b27', at.map(([a, b]) => [a + 1, b + 1.6] as const), 0.75);
      shape(ctx, i % 2 ? '#4c4942' : '#565249', at);
      shape(ctx, '#777164', [at[3]!, at[4]!, at[5]!, at[6]!, peak], 0.55);
      shape(ctx, '#3a3732', [at[0]!, at[1]!, at[2]!, peak], 0.55);
    }
    if (which !== 1) {
      const x = 6 + chance(which, 89) * 12;
      const y = 8 + chance(which, 90) * 14;
      const crack = [[x, y], [x + 4, y + 1.5 - which], [x + 7, y + 4 - which], [x + 12, y + 4.5 - which * 2]] as const;
      stroke(ctx, '#24221e', 0.9, crack, 0.85);
    }
    ctx.restore();
    rim(ctx, '#25221e', joins, 2);
  },
  timberWall(ctx, _, joins) {
    const across = joins[0] || joins[1] || !(joins[2] || joins[3]);
    fill(ctx, WOOD[0]!, 0, 0, S, S);
    // Boards along the wall, three to a square.
    for (let k = 0; k < 3; k++) {
      const [at, wide] = [(k * S) / 3 + 0.3, S / 3 - 0.6];
      block(ctx, WOOD[2 + (k % 2)]!, across ? 0 : at, across ? at : 0, across ? S : wide, across ? wide : S, 1, 0.14, 0.18);
    }
    rim(ctx, '#2a1b10', joins);
  },
  castleWall(ctx, _, joins) {
    fill(ctx, '#87827a', 0, 0, S, S);
    for (let k = 0; k < 2; k++) for (let i = -1; i < 2; i++) {
      const v = 170 + Math.floor(chance(k, i + 1, 9) * 24);
      const x = i * 24 + k * 12;
      if (x < S && x + 24 > 0) block(ctx, `rgb(${v},${v - 4},${v - 13})`, Math.max(0, x) + 0.4, k * 16 + 0.4, Math.min(S, x + 24) - Math.max(0, x) - 0.8, 15.2, 2, 0.18, 0.14);
    }
    rim(ctx, '#3a3732', joins);
  },
  battlement(ctx, _, joins) {
    top(ctx, '#3a3732', '#a9a498', '#cfc9bc', joins, 1);
    // Every other half of it is a gap to shoot through.
    if (joins[2] || joins[3]) for (const y of [4, 20]) block(ctx, '#6d685f', 3, y, S - 6, 7, 1.5, 0, 0.3);
    else for (const x of [4, 20]) block(ctx, '#6d685f', x, 3, 7, S - 6, 1.5, 0, 0.3);
  },
  stairs(ctx) {
    fill(ctx, '#2a2723', 1, 1, S - 2, S - 2);
    for (let k = 0; k < 6; k++) {
      const v = 176 - k * 25;
      block(ctx, `rgb(${v},${v - 5},${v - 14})`, 3, 3 + k * 4.4, S - 6, 4.2, 1, 0.3, 0.16);
    }
    block(ctx, '#8b8478', 1, 1, 2.4, S - 2, 1);
    block(ctx, '#5d5a55', S - 3.4, 1, 2.4, S - 2, 1);
  },
  trapdoor(ctx) {
    block(ctx, '#1f160d', 3, 3, 26, 26, 2, 0, 0);
    for (let k = 0; k < 5; k++) block(ctx, WOOD[k % 2 ? 2 : 3]!, 4 + k * 4.8, 4, 4.4, 24, 1);
    for (const y of [7, 21]) block(ctx, IRON[2]!, 4, y, 24, 3.2, 1.2, 0.3, 0.2);
    disc(ctx, IRON[4]!, m, m + 2, 4, 3);
    disc(ctx, WOOD[1]!, m, m + 2, 2.4, 1.5);
  },
  bones(ctx, which) {
    const bone = (x: number, y: number, turn: number, long: number) => {
      const [ex, ey] = [x + Math.cos(turn) * long, y + Math.sin(turn) * long];
      brush(ctx, '#7d7660', 2.2, x + 0.8, y + 1, ex + 0.8, ey + 1);
      brush(ctx, '#e4dcc4', 2, x, y, ex, ey);
      for (const [a, b] of [[x, y], [ex, ey]] as const) disc(ctx, '#f3edd9', a, b, 1.8);
    };
    for (let i = 0; i < 6; i++) bone(6 + chance(i, which, 1) * 16, 7 + chance(i, which, 2) * 17, chance(i, which, 3) * 6.3, 7 + chance(i, 4) * 4);
    const [x, y] = [10 + which * 5, 11 + which * 3];
    disc(ctx, '#8b846c', x + 1, y + 1, 5.5, 5);
    disc(ctx, '#ece5cf', x, y, 5, 4.6);
    block(ctx, '#ece5cf', x - 2.5, y + 3, 5, 3.6, 1.4, 0, 0.1);
    for (const dx of [-2, 2]) disc(ctx, '#2b2620', x + dx, y + 0.8, 1.3);
    disc(ctx, '#5b5442', x, y + 3, 0.7);
  },
  stalagmites(ctx, shape) {
    for (const [i, [x, y, r]] of ([[11, 12, 8], [22, 20, 6.5], [8, 24, 4], [23, 7, 4]] as const).entries()) { stone(ctx, x, y, r, r * 0.92, GREYS.slice(0, 5), i + shape * 4); oval(ctx, GREYS[5]!, x - 1, y - 1, r * 0.24); }
  },
  torch(ctx) { oval(ctx, IRON[1]!, m, m, 6); oval(ctx, IRON[3]!, m, m, 4.6); oval(ctx, '#f0541e', m, m, 3.8); oval(ctx, '#ffb52e', m, m, 2.6); oval(ctx, '#fff6c0', m, m, 1.3); },
  cage(ctx) {
    dot(ctx, IRON[0]!, 2, 2, 28, 28); dot(ctx, '#2f2b27', 4, 4, 24, 24);
    for (let k = 0; k < 6; k++) { dot(ctx, IRON[3]!, 3 + k * 5, 2, 2, 28); dot(ctx, IRON[4]!, 3 + k * 5, 2, 1, 28); }
    for (const y of [2, 15, 28]) dot(ctx, IRON[4]!, 2, y, 28, 2);
  },
  sarcophagus(ctx) {
    top(ctx, '#4b4843', '#a49e92', '#c6c0b4', [false, false, false, false], 2);
    // Who lies in it, carved on the lid.
    disc(ctx, '#7d786e', m, 9, 4, 3.6);
    block(ctx, '#7d786e', m - 5, 13, 10, 13, 3, 0, 0.1);
    disc(ctx, '#bdb7aa', m - 0.5, 8.5, 3, 2.8);
    block(ctx, '#b3ada0', m - 4, 13, 8, 12, 2.5, 0.2, 0.1);
    brush(ctx, '#7d786e', 1.4, m, 13, m, 23);
    brush(ctx, '#7d786e', 1.2, m - 2.5, 14.5, m + 2.5, 14.5);
  },
  altar(ctx, _, joins) {
    top(ctx, '#4b4843', '#b4aea2', '#d6d0c4', joins, 3);
    const [from, to] = [joins[2] ? 0 : 4, joins[3] ? S : S - 4];
    fill(ctx, RED[1]!, 10, from, 12, to - from);
    fill(ctx, RED[2]!, 11.2, from, 9.6, to - from);
    disc(ctx, GOLD[1]!, m, m, 4);
    disc(ctx, GOLD[3]!, m - 0.3, m - 0.3, 2.8);
    disc(ctx, GOLD[0]!, m, m, 1.5);
  },
  counter(ctx, which, joins) {
    top(ctx, WOOD[0]!, '#b48651', '#d2a56c', joins, 2);
    const across = joins[0] || joins[1] || !(joins[2] || joins[3]);
    for (const k of [11, 21]) fill(ctx, '#956b3d', across ? (joins[0] ? 0 : 4) : k, across ? k : (joins[2] ? 0 : 4), across ? S - (joins[0] ? 0 : 4) - (joins[1] ? 0 : 4) : 1, across ? 1 : S - (joins[2] ? 0 : 4) - (joins[3] ? 0 : 4));
    // A mug here, a bottle there.
    if (which === 0) { brush(ctx, WOOD[1]!, 2, 15, 13, 17.5, 13); disc(ctx, WOOD[1]!, 12, 13, 3.6); disc(ctx, '#f3ead2', 12, 13, 2.5); }
    if (which === 1) { disc(ctx, '#23401d', 20, 17, 3.2); disc(ctx, '#62943f', 19.5, 16.5, 1.8); }
  },
  roundTable(ctx) {
    oval(ctx, '#2e1d10', m, m, 14.5); oval(ctx, '#ae814d', m, m, 13);
    for (const x of [-7, 0, 7]) dot(ctx, '#8d6335', m + x, m - Math.sqrt(169 - x * x) + 1, 1, Math.sqrt(169 - x * x) * 2 - 2);
    oval(ctx, '#c6c0b4', 11, 13, 4); oval(ctx, '#918c83', 11, 13, 2.4); oval(ctx, WOOD[1]!, 21, 18, 3.2); oval(ctx, '#f3ead2', 21, 18, 2.1);
  },
  stool(ctx) { oval(ctx, WOOD[0]!, m, m, 7.5); oval(ctx, WOOD[4]!, m, m, 6); oval(ctx, WOOD[3]!, m + 1, m + 1, 4); },
  kegs(ctx) {
    for (const x of [2, 17]) {
      dot(ctx, WOOD[0]!, x, 3, 13, 26);
      for (let i = 0; i < 4; i++) dot(ctx, WOOD[[2, 4, 3, 2][i]!]!, x + 1 + i * 3, 4, 2, 24);
      for (const y of [6, 23]) { dot(ctx, IRON[2]!, x, y, 13, 3); dot(ctx, IRON[4]!, x + 3, y, 3, 1); }
    }
  },
  hearth(ctx) {
    dot(ctx, '#37322c', 1, 2, 30, 28);
    for (let i = 0; i < 4; i++) for (const y of [3, 9]) dot(ctx, GREYS[3 + ((i + y) % 2)]!, 2 + i * 7, y, 6, 5);
    dot(ctx, '#17110e', 7, 14, 18, 14); for (const x of [2, 26]) { dot(ctx, GREYS[3]!, x, 15, 4, 6); dot(ctx, GREYS[4]!, x, 22, 4, 6); }
    line(ctx, WOOD[2]!, 10, 20, 22, 23, 3); oval(ctx, '#f0541e', m, 21, 5.5, 4.5); oval(ctx, '#ffb52e', m, 21, 3.5, 3); oval(ctx, '#fff6c0', m, 21, 1.6);
  },
  wardrobe(ctx) {
    dot(ctx, WOOD[0]!, 2, 5, 28, 20); dot(ctx, WOOD[3]!, 3, 6, 26, 16); dot(ctx, WOOD[4]!, 3, 6, 26, 1); dot(ctx, WOOD[1]!, 3, 22, 26, 2); dot(ctx, WOOD[1]!, 15, 6, 1, 18);
    for (const x of [12, 18]) dot(ctx, GOLD[2]!, x, 24, 2, 2);
  },
  candles(ctx) { oval(ctx, IRON[1]!, m, m, 8); oval(ctx, IRON[4]!, m, m, 6.8); for (const [x, y] of [[13, 13], [20, 15], [15, 20]] as const) { oval(ctx, '#efe6cb', x, y, 2.8); oval(ctx, '#ffb52e', x, y, 1.6); dot(ctx, '#fff6c0', x, y, 1, 1); } },
  throne(ctx) {
    dot(ctx, GOLD[0]!, 4, 3, 24, 26); dot(ctx, GOLD[2]!, 5, 4, 22, 6); dot(ctx, GOLD[3]!, 5, 4, 22, 1); for (const x of [5, 23]) { dot(ctx, GOLD[2]!, x, 10, 4, 16); dot(ctx, GOLD[3]!, x, 10, 1, 16); }
    dot(ctx, RED[2]!, 10, 10, 12, 17); dot(ctx, RED[3]!, 10, 10, 12, 2); for (const x of [6, 16, 26]) oval(ctx, x === 16 ? RED[3]! : GOLD[3]!, x, 6, 1.8);
  },
  banner(ctx) { dot(ctx, RED[0]!, 3, 12, 26, 9); for (let i = 0; i < 24; i++) { const f = Math.sin(i * 0.8); dot(ctx, RED[f > 0.4 ? 3 : f < -0.4 ? 1 : 2]!, 4 + i, 13, 1, 7); } dot(ctx, WOOD[3]!, 2, 11, 28, 2); dot(ctx, GOLD[2]!, 4, 19, 24, 1); oval(ctx, GOLD[3]!, m, 12, 2.6); },
  armor(ctx) { dot(ctx, GREYS[1]!, 6, 6, 20, 20); dot(ctx, GREYS[3]!, 7, 7, 18, 18); for (const x of [10, 22]) { oval(ctx, IRON[1]!, x, m, 4.6, 4); oval(ctx, IRON[4]!, x - 0.5, m - 0.5, 3.4, 2.8); } oval(ctx, IRON[2]!, m, m, 6, 5); oval(ctx, IRON[4]!, m, m - 0.5, 4); dot(ctx, RED[3]!, m - 1, m - 4, 2, 7); },
  weaponRack(ctx) {
    dot(ctx, WOOD[0]!, 2, 9, 28, 14); dot(ctx, WOOD[3]!, 3, 10, 26, 3); dot(ctx, WOOD[2]!, 3, 19, 26, 3);
    for (const [x, c] of [[6, IRON[5]!], [12, IRON[5]!], [18, WOOD[4]!], [24, IRON[4]!]] as const) { dot(ctx, IRON[1]!, x, 6, 3, 20); dot(ctx, c, x, 6, 2, 19); }
    dot(ctx, IRON[4]!, 22, 7, 7, 5);
  },
  fountain(ctx) {
    oval(ctx, '#4b4843', m, m, 15.5); oval(ctx, GREYS[4]!, m, m, 14.5); oval(ctx, GREYS[2]!, m, m, 12); oval(ctx, '#2f6690', m, m, 11); oval(ctx, '#4c8fb8', m - 1, m - 1, 8.5);
    for (let i = 0; i < 9; i++) dot(ctx, '#a9d2e6', m + Math.cos(i * 0.7) * 8 - 1, m + Math.sin(i * 0.7) * 8, 3, 1);
    oval(ctx, GREYS[1]!, m, m, 5); oval(ctx, GREYS[4]!, m, m, 4); oval(ctx, '#dff2fa', m, m, 2.2);
  },
  candelabra(ctx) { line(ctx, GOLD[0]!, 6, m + 1, 26, m + 1, 3); line(ctx, GOLD[2]!, 6, m, 26, m, 2); line(ctx, GOLD[2]!, m, 9, m, 23, 2); for (const [x, y] of [[6, m], [m, m], [26, m]] as const) { oval(ctx, GOLD[1]!, x, y, 3.8); oval(ctx, '#efe6cb', x, y, 2.6); oval(ctx, '#ffb52e', x, y, 1.5); dot(ctx, '#fff6c0', x, y, 1, 1); } },
};

/** The way through a wall, over its sill and between its jambs: a leaf that is shut, or bars. */
export const shutFromAbove = (ctx: Ctx, bars: boolean, across: boolean) => {
  const box = (color: string, along: number, deep: number, long: number, wide: number) => block(ctx, color, across ? along : deep, across ? deep : along, across ? long : wide, across ? wide : long, 1, 0.16, 0.18);
  if (bars) {
    box(IRON[0]!, 4, 13, 24, 6);
    for (let i = 0; i < 5; i++) box(IRON[4]!, 6 + i * 5, 14, 2, 4);
    return;
  }
  box(WOOD[0]!, 4, 12, 24, 8);
  box(WOOD[3]!, 4, 13, 24, 6);
  box(WOOD[4]!, 4, 13, 24, 1.2);
  for (const a of [8, 22]) box(IRON[2]!, a, 12, 3, 8);
  box(GOLD[3]!, 18, 15, 2, 2);
};

// ---------- the floors ----------

export const PIECE_GROUNDS: Partial<Record<Ground, Painter>> = {
  cobbles(ctx: Ctx, n: number) {
    fill(ctx, '#4a463f', 0, 0, n * RES, n * RES);
    // Three round stones a square, every other row half a stone on.
    const [step, many] = [RES / 3, n * 3];
    for (let y = 0; y < many; y++) for (let x = 0; x < many; x++) {
      const color = ['#5d5952', '#726d64', '#868076', '#7a756b'][Math.floor(chance(x, y, 3) * 4)]!;
      wrapped(n * RES, n * RES, (x + (y % 2) * 0.5 + 0.35 + chance(x, y, 4) * 0.2) * step, (y + 0.4 + chance(y, x, 5) * 0.2) * step, step, (px, py) => pebble(ctx, color, px, py, step * 0.46, step * 0.42));
    }
  },
  cave(ctx: Ctx, n: number) {
    earth(ctx, n, '#57524a', ['#4b4740', '#645e55', '#79736a', '#3a3731'], 19, 0.36, 4.5, 20, 90);
    scatter(n, 1.1, 58, 20, (x, y, i) => pebble(ctx, GREYS[1 + (i % 3)]!, x, y, 3 + chance(i, 59) * 6));
  },
  moss(ctx: Ctx, n: number) {
    earth(ctx, n, '#4c5a35', ['#5a6a3b', '#3f4b2d', '#71834a'], 23, 0.55, 5, 18, 70);
    // Cushions of it, and a stone that looks through.
    scatter(n, 7, 60, 16, (x, y, i) => {
      if (i % 19 === 0) return pebble(ctx, '#6b665b', x, y, 8, 5);
      const r = 3 + chance(i, 61) * 5;
      disc(ctx, '#3f4b2d', x + 1, y + 2, r, r * 0.8, 0.7);
      disc(ctx, i % 2 ? '#5a6a3b' : '#71834a', x, y, r, r * 0.8, 0.8);
    });
  },
  flagstones(ctx: Ctx, n: number) {
    fill(ctx, '#3f3c37', 0, 0, n * RES, n * RES);
    // A row of slabs for each row of squares, of uneven length: darker and longer than a floor of stone.
    for (let row = 0; row < n; row++) {
      const from = chance(row, 71) * n * RES;
      for (let at = 0, k = 0; at < n * RES; k++) {
        let long = (0.7 + chance(row, k, 72) * 0.8) * RES;
        if (n * RES - at - long < 0.6 * RES) long = n * RES - at;
        const v = 104 + Math.floor(chance(row, k, 3) * 30);
        const left = (from + at) % (n * RES);
        for (const over of [0, -n * RES]) if (left + over < n * RES && left + over + long > 0) block(ctx, `rgb(${v},${v - 3},${v - 9})`, left + over + 2, row * RES + 2, long - 4, RES - 4, 9, 0.16, 0.2);
        at += long;
      }
    }
    scatter(n, 3, 73, 16, (x, y, i) => soft(ctx, i % 2 ? '#47443f' : '#8d8980', x, y, 10, 7, 0.3));
  },
  marble(ctx: Ctx, n: number) {
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) block(ctx, (x + y) % 2 ? '#dedad0' : '#626874', (x * RES) / 2 + 0.5, (y * RES) / 2 + 0.5, RES / 2 - 1, RES / 2 - 1, 1, 0.16, 0.1);
    // Veins through it.
    scatter(n, 3, 74, 30, (x, y, i) => stroke(ctx, i % 2 ? '#ffffff' : '#3c3c46', 1.2, [[x, y], [x + 8, y + 3 + chance(i, 1) * 6], [x + 13, y + 9 + chance(i, 2) * 8], [x + 24, y + 13 + chance(i, 3) * 8]], 0.22));
  },
  rug(ctx: Ctx, n: number) {
    fill(ctx, '#2f4a63', 0, 0, n * RES, n * RES);
    // A lozenge on each square.
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const [cx, cy] = [(x + 0.5) * RES, (y + 0.5) * RES];
      const lozenge = (color: string, far: number) => shape(ctx, color, [[cx - far, cy], [cx, cy - far], [cx + far, cy], [cx, cy + far]]);
      lozenge(RED[1]!, 29); lozenge(GOLD[2]!, 23); lozenge(RED[2]!, 18); lozenge(GOLD[3]!, 5);
    }
    scatter(n, 5, 75, 14, (x, y, i) => soft(ctx, i % 2 ? '#22364a' : '#3b5a76', x, y, 12, 9, 0.25));
  },
  carpet(ctx: Ctx, n: number) {
    earth(ctx, n, RED[2]!, [RED[1]!, '#ab2b30'], 76, 0.4, 5, 14, 56);
    // Its pile.
    scatter(n, 14, 77, 8, (x, y, i) => stroke(ctx, i % 2 ? RED[1]! : '#ab2b30', 1.5, [[x, y], [x + 1, y + 5]], 0.55));
  },
};

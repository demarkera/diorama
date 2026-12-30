/** The pictures of a city, a bar, a lab and a server room. What is a solid thing is painted from its parts (solid.ts); the rest is drawn here. */
import { THINGS, type Ground, type Thing } from '../core/scenery.js';
import { CITY_BUILDS } from './figures/cityThings.js';
import { blank, chance, dot, DOTS, line, once, oval, type Ctx } from './pens.js';
import { IRON, top } from './pieces.js';
import { paintAbove, paintFront, widthOf, type Solid } from './solid.js';
import { RES, block, disc, earth, fill, line as brush, scatter, soft, stroke, type Painter } from './softPens.js';

const S = DOTS;
type Joins = readonly [boolean, boolean, boolean, boolean];
type Front = { readonly wide: number; draw(ctx: Ctx, w: number, h: number, kind: number): void };
/** Their signs differ from square to square. */
export const CITY_KINDS: readonly Thing[] = ['neonSign'];
export type Above = (ctx: Ctx, shape: number, joins: Joins) => void;
/** The flat pictures of solid things, from their parts; `three`: those that are of three kinds. */
export function solidPictures(builds: Partial<Record<Thing, Solid>>, three: readonly Thing[]): { fronts: Partial<Record<Thing, Front>>; aboves: Partial<Record<Thing, Above>> } {
  const all = Object.entries(builds) as [Thing, Solid][];
  const measured = (thing: Thing, build: Solid): Front => {
    let wide = 0;
    return { get wide() { return (wide ||= widthOf(build, three.includes(thing) ? 3 : 1)); }, draw: (ctx, w, h, kind) => paintFront(ctx, w, h, build, kind) };
  };
  return {
    fronts: Object.fromEntries(all.map(([thing, build]) => [thing, measured(thing, build)])),
    aboves: Object.fromEntries(all.map(([thing, build]) => [thing, (ctx: Ctx, shape: number) => paintAbove(ctx, S, build, shape)])),
  };
}
const solid = solidPictures(CITY_BUILDS, CITY_KINDS);
export const CITY_FRONTS = solid.fronts;

/** Half a square of what joins from square to square. */
export const meshPicture = () => once('chain-link', () => {
  const [c, ctx] = blank(20, 80);
  for (let y = 6; y < 80; y++) for (const x of [y % 8, 7 - (y % 8), 8 + (y % 8), 15 - (y % 8), 16 + (y % 8), 23 - (y % 8)]) if (x < 20) dot(ctx, IRON[4]!, x, y);
  for (const y of [2, 77]) { dot(ctx, IRON[2]!, 0, y, 20, 3); dot(ctx, IRON[4]!, 0, y, 20, 1); }
  dot(ctx, IRON[2]!, 0, 0, 3, 80); dot(ctx, IRON[5]!, 0, 0, 1, 80);
  return c;
});
export const railingPicture = () => once('metal railing', () => {
  const [c, ctx] = blank(20, 30);
  for (const y of [1, 14]) { dot(ctx, IRON[2]!, 0, y, 20, 4); dot(ctx, IRON[5]!, 0, y, 20, 1); }
  dot(ctx, IRON[2]!, 0, 0, 4, 30); dot(ctx, IRON[4]!, 0, 0, 1, 30); dot(ctx, IRON[1]!, 0, 28, 6, 2);
  return c;
});
/** What a wall of poured concrete is made of: large plates, and the holes that their moulds left. */
const CONCRETE = { joint: '#5b5b58', dark: '#767671', plain: '#90908a', light: '#a9a9a2' };
export const concretePicture = () => once('side concrete', () => {
  const [c, ctx] = blank(64, 104);
  dot(ctx, CONCRETE.plain, 0, 0, 64, 104);
  for (let i = 0; i < 170; i++) dot(ctx, i % 2 ? '#898983' : '#979790', chance(i, 1) * 62, chance(i, 2) * 102, 2 + chance(i, 3) * 4, 1 + (i % 2));
  for (const x of [0, 32]) for (const y of [0, 52]) {
    dot(ctx, CONCRETE.joint, x, y, 32, 1); dot(ctx, CONCRETE.joint, x, y, 1, 52); dot(ctx, CONCRETE.light, x + 1, y + 1, 31, 1);
    for (const dx of [7, 24]) for (const dy of [12, 38]) { dot(ctx, CONCRETE.joint, x + dx, y + dy, 2, 2); dot(ctx, CONCRETE.light, x + dx, y + dy + 2, 2, 1); }
  }
  // Damp at its foot, and what ran down it.
  for (let x = 0; x < 64; x++) { const high = 5 + chance(x >> 2, 4) * 7; dot(ctx, CONCRETE.dark, x, 104 - high, 1, high); }
  for (const x of [13, 46]) dot(ctx, CONCRETE.dark, x, 14, 1, 26);
  return c;
});
const PLATE = { seam: '#33383f', dark: '#565e68', plain: '#69727d', light: '#8b95a1' };
const LINE = ['#2b8fb4', '#62d6f4'] as const;
export const steelPicture = () => once('side steel', () => {
  const [c, ctx] = blank(40, 104);
  dot(ctx, PLATE.plain, 0, 0, 40, 104);
  for (let i = 0; i < 60; i++) dot(ctx, i % 2 ? '#646d78' : '#6f7883', chance(i, 5) * 40, chance(i, 6) * 104, 5, 1);
  for (const [y, h] of [[0, 34], [42, 62]] as const) {
    dot(ctx, PLATE.seam, 0, y, 1, h); dot(ctx, PLATE.seam, 0, y + h - 1, 40, 1); dot(ctx, PLATE.light, 1, y, 39, 1); dot(ctx, PLATE.light, 1, y, 1, h - 1); dot(ctx, PLATE.dark, 38, y + 1, 2, h - 2);
    for (const x of [4, 34]) for (const dy of [4, h - 7]) { dot(ctx, PLATE.seam, x, y + dy, 2, 2); dot(ctx, PLATE.light, x, y + dy, 1, 1); }
  }
  dot(ctx, PLATE.seam, 0, 34, 40, 8); dot(ctx, LINE[0], 0, 36, 40, 4); dot(ctx, LINE[1], 0, 37, 40, 2);
  dot(ctx, PLATE.dark, 6, 86, 28, 11); for (const y of [88, 91, 94]) dot(ctx, PLATE.seam, 7, y, 26, 1);
  return c;
});
/** The front of a bar: black, with a line of light. */
export const barPicture = () => once('side bar', () => {
  const [c, ctx] = blank(40, 26);
  dot(ctx, IRON[0]!, 0, 0, 40, 26); dot(ctx, IRON[4]!, 0, 0, 40, 3); dot(ctx, IRON[5]!, 0, 0, 40, 1);
  for (const x of [0, 20]) { dot(ctx, IRON[1]!, x + 1, 9, 18, 14); dot(ctx, IRON[2]!, x + 1, 9, 18, 1); }
  dot(ctx, '#c22f86', 0, 4, 40, 3); dot(ctx, '#ff5cb8', 0, 5, 40, 1);
  return c;
});

/** Whether a doorway or a lone shelf goes across the map: along what it joins. */
export const goesAcross = ([left, right, up, down]: readonly boolean[]) => !!(left || right || !(up || down));
export const edge = (ctx: Ctx, color: string, joins: Joins, thick: number) => { for (const [on, x, y, w, h] of [[joins[0], 0, 0, thick, S], [joins[1], S - thick, 0, thick, S], [joins[2], 0, 0, S, thick], [joins[3], 0, S - thick, S, thick]] as const) if (!on) dot(ctx, color, x, y, w, h); };
/** The halves of a square that something goes over: towards what it joins, or across if it stands alone. */
export const halves = (joins: Joins, draw: (flat: boolean, from: number) => void) => (joins.some(Boolean) ? joins : [true, true, false, false]).forEach((on, k) => { if (on) draw(k < 2, k % 2 ? S / 2 : 0); });

/** What shines, seen from above, with its light round it on the ground. */
export function shining(thing: Thing, above: HTMLCanvasElement): HTMLCanvasElement {
  const color = THINGS[thing].fire?.glow;
  if (!color) return above;
  const [c, ctx] = blank(above.width, above.height);
  ctx.globalAlpha = 0.13;
  for (const r of [22, 17, 12]) oval(ctx, color, c.width / 2, c.height / 2, r);
  ctx.globalAlpha = 1;
  ctx.drawImage(above, 0, 0);
  return c;
}
export const CITY_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  concreteWall(ctx, _, joins) {
    dot(ctx, CONCRETE.plain, 0, 0, S, S);
    for (let i = 0; i < 26; i++) dot(ctx, i % 2 ? '#898983' : '#979790', chance(i, 7) * 28, chance(i, 8) * 30, 4, 2);
    dot(ctx, CONCRETE.joint, 0, 0, S, 1); dot(ctx, CONCRETE.joint, 0, 0, 1, S); for (const x of [8, 23]) for (const y of [8, 23]) dot(ctx, CONCRETE.joint, x, y, 2, 2);
    edge(ctx, '#3b3b39', joins, 3);
  },
  steelWall(ctx, _, joins) {
    dot(ctx, PLATE.plain, 0, 0, S, S);
    const across = joins[0] || joins[1] || !(joins[2] || joins[3]);
    dot(ctx, PLATE.light, 0, 0, S, 1); dot(ctx, PLATE.seam, across ? 15 : 0, across ? 0 : 15, across ? 1 : S, across ? S : 1);
    for (const [color, at, thick] of [[LINE[0], 14, 4], [LINE[1], 15, 2]] as const) { dot(ctx, color, at, at, thick, thick); halves(joins, (flat, from) => dot(ctx, color, flat ? from : at, flat ? at : from, flat ? 16 : thick, flat ? thick : 16)); }
    for (const x of [6, 25]) for (const y of [6, 25]) dot(ctx, PLATE.seam, x, y, 2, 2);
    edge(ctx, '#23272d', joins, 3);
  },
  chainFence(ctx, _, joins) {
    halves(joins, (flat, from) => { dot(ctx, IRON[2]!, flat ? from : 15, flat ? 15 : from, flat ? 16 : 3, flat ? 3 : 16); for (let i = 0; i < 16; i += 4) dot(ctx, IRON[5]!, flat ? from + i : 15 + ((i / 4) % 2) * 2, flat ? 15 + ((i / 4) % 2) * 2 : from + i, flat ? 3 : 1, flat ? 1 : 3); });
    oval(ctx, IRON[1]!, 16, 16, 3.4); oval(ctx, IRON[4]!, 15.5, 15.5, 2.2);
  },
  railing(ctx, _, joins) {
    halves(joins, (flat, from) => { dot(ctx, IRON[1]!, flat ? from : 13, flat ? 13 : from, flat ? 16 : 6, flat ? 6 : 16); dot(ctx, IRON[3]!, flat ? from : 14, flat ? 14 : from, flat ? 16 : 4, flat ? 4 : 16); dot(ctx, IRON[5]!, flat ? from : 14, flat ? 14 : from, flat ? 16 : 1, flat ? 1 : 16); });
    dot(ctx, IRON[1]!, 12, 12, 8, 8); dot(ctx, IRON[4]!, 13, 13, 6, 6);
  },
  barCounter(ctx, _, joins) {
    top(ctx, IRON[0]!, IRON[3]!, IRON[5]!, joins, 2);
    const [left, right, up, down] = joins;
    const [across, along] = [left || right || !(up || down), up || down];
    // Round a corner each line goes only as far as where it meets itself.
    for (const [k, color] of [[9, IRON[4]!], [21, '#ff5cb8']] as const) {
      const from = (on: boolean, corner: boolean) => (on ? 0 : corner ? k : 4);
      const to = (on: boolean, corner: boolean) => (on ? S : corner ? k + 2 : S - 4);
      if (across) { const x = from(left, along); dot(ctx, color, x, k, to(right, along) - x, 2); }
      if (along) { const y = from(up, across); dot(ctx, color, k, y, 2, to(down, across) - y); }
    }
    oval(ctx, IRON[1]!, 13, 15, 3); oval(ctx, '#f2b13c', 13, 15, 2);
  },
  labBench(ctx, _, joins) {
    top(ctx, IRON[3]!, '#e9e7e0', '#ffffff', joins, 2);
    // A microscope, flasks and a dish.
    dot(ctx, IRON[1]!, 6, 7, 7, 9); dot(ctx, IRON[3]!, 7, 8, 3, 7); oval(ctx, IRON[0]!, 9, 16, 2.4);
    for (const [x, y, dark, lit] of [[19, 9, '#2f9a5c', '#6fe09a'], [25, 12, '#2c86b8', '#7ad2f6'], [20, 17, '#2f9a5c', '#6fe09a']] as const) { oval(ctx, dark, x, y, 3); oval(ctx, lit, x - 0.4, y - 0.4, 1.8); }
    oval(ctx, IRON[4]!, 11, 24, 4); oval(ctx, '#f7f5ee', 11, 24, 3); dot(ctx, IRON[4]!, 19, 23, 8, 4); dot(ctx, '#7ad2f6', 20, 24, 6, 2);
  },
  cables(ctx, _) {
    for (const [i, [dark, lit]] of ([['#1d1e22', '#3b3e46'], ['#7c2126', '#c2383e'], ['#22507c', '#3f86c4']] as const).entries()) for (const [color, thick, off] of [[dark, 3, 0.6], [lit, 2, 0]] as const) {
      let [x, y] = [-1, 7 + i * 8];
      for (let k = 1; k <= 40; k++) { const t = k / 40; const [nx, ny] = [t * 34 - 1 + Math.sin(t * 9 + i * 2) * 4 * Math.sin(t * Math.PI), 7 + i * 8 + Math.sin(t * 6.283 + i * 1.7) * 7 * Math.sin(t * Math.PI)]; line(ctx, color, x, y + off, nx, ny + off, thick); [x, y] = [nx, ny]; }
    }
  },
};

const LIT = ['#d8439a', '#7a4fd8', '#3a7be0', '#a23ec4'];
export const CITY_GROUNDS: Partial<Record<Ground, Painter>> = {
  asphalt(ctx: Ctx, n: number) {
    earth(ctx, n, '#383a3f', ['#33353a', '#3f4147', '#2b2d31'], 41, 0.45);
    scatter(n, 12, 79, 6, (x, y, i) => disc(ctx, i % 3 ? '#4b4e55' : '#2b2d31', x, y, 1.6));
    scatter(n, 0.2, 42, 36, (x, y, i) => stroke(ctx, '#222428', 1.6, Array.from({ length: 6 }, (_, k) => [x + k * 6, y + (chance(i, k, 44) - 0.5) * 14 + k * (chance(i, 43) - 0.5) * 8] as const), 0.85));
  },
  metalFloor(ctx: Ctx, n: number) {
    earth(ctx, n, '#5b646d', ['#646d78', '#545c65'], 80, 0.5);
    // Raised dashes that hold a boot, turned one way and the other.
    for (let y = 8; y < n * RES; y += 16) for (let x = 8; x < n * RES; x += 16) {
      const slant = (x + y - 16) % 32 ? 4 : -4;
      brush(ctx, '#474f57', 3, x - 4, y - slant + 1.5, x + 4, y + slant + 1.5, 0.8);
      brush(ctx, '#858f99', 2.4, x - 4, y - slant, x + 4, y + slant);
    }
    // Plates of two squares each way.
    for (let at = 0; at <= n * RES; at += 2 * RES) for (const [color, off] of [['#3c434a', 0], ['#737d87', 2]] as const) {
      fill(ctx, color, at + off - 1, 0, 2, n * RES);
      fill(ctx, color, 0, at + off - 1, n * RES, 2);
    }
  },
  danceFloor(ctx: Ctx, n: number) {
    fill(ctx, '#1f1b2b', 0, 0, n * RES, n * RES);
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) {
      const color = LIT[(x + y * 3 + Math.floor(chance(x % 8, y % 8, 45) * 2)) % 4]!;
      block(ctx, color, (x * RES) / 2 + 2, (y * RES) / 2 + 2, RES / 2 - 4, RES / 2 - 4, 4, 0.22, 0.2);
      soft(ctx, '#ffffff', (x + 0.5) * (RES / 2), (y + 0.5) * (RES / 2), 13, 13, 0.34);
    }
  },
};

/** The pictures of a city, a bar, a lab and a server room. What is a solid thing is painted from its parts (solid.ts); the rest is drawn here. */
import { THINGS, type Ground, type Thing } from '../core/scenery.js';
import { CITY_BUILDS } from './figures/cityThings.js';
import { chance, DOTS, once, type Ctx } from './pens.js';
import { IRON, top } from './pieces.js';
import { paintAbove, paintFront, widthOf, type Solid } from './solid.js';
import { RES, block, canvas, disc, doubled, earth, fill, footShade, line as brush, scatter, soft, stroke, type Painter } from './softPens.js';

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

export const meshPicture = () => once('chain-link', () => {
  const [c, ctx] = doubled(20, 80);
  // Wire in lozenges.
  for (let y = -24; y < 80; y += 8) {
    brush(ctx, IRON[4]!, 0.9, 0, y, 20, y + 20);
    brush(ctx, IRON[4]!, 0.9, 0, y + 20, 20, y);
  }
  for (const y of [2, 77]) block(ctx, IRON[2]!, 0, y, 20, 3, 1, 0.34, 0.2);
  block(ctx, IRON[2]!, 0, 0, 3, 80, 1.5, 0.4, 0.2);
  return c;
});
export const railingPicture = () => once('metal railing', () => {
  const [c, ctx] = doubled(20, 30);
  for (const y of [1, 14]) { block(ctx, IRON[2]!, 0, y, 20, 4, 1.5, 0.4, 0.2); fill(ctx, '#c3c9d3', 4, y + 0.5, 15, 1); }
  block(ctx, IRON[2]!, 0, 0, 4, 30, 1.5, 0.3, 0.2);
  fill(ctx, '#9aa1ad', 0.5, 1, 1, 28);
  block(ctx, IRON[1]!, 0, 28, 6, 2, 1, 0, 0);
  return c;
});
/** What a wall of poured concrete is made of: large plates, and the holes that their moulds left. */
const CONCRETE = { joint: '#5b5b58', dark: '#767671', plain: '#90908a', light: '#a9a9a2' };
export const concretePicture = () => once('side concrete', () => {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, CONCRETE.plain, 0, 0, w, h);
  for (let i = 0; i < 110; i++) soft(ctx, i % 2 ? '#898983' : '#979790', chance(i, 1) * w, chance(i, 2) * h, 10 + chance(i, 3) * 26, 7 + chance(i, 4) * 16, 0.8);
  // Slabs as they were cast, each with the four holes of its mould.
  for (let x = 0; x < w; x += RES) for (const y of [0, h / 2]) {
    fill(ctx, CONCRETE.joint, x, y, RES, 2);
    fill(ctx, CONCRETE.joint, x, y, 2, h / 2);
    fill(ctx, CONCRETE.light, x + 2, y + 2, RES - 2, 1.5);
    for (const dx of [14, 48]) for (const dy of [22, 62]) {
      disc(ctx, CONCRETE.light, x + dx, y + dy + 1.6, 3);
      disc(ctx, CONCRETE.joint, x + dx, y + dy, 3);
    }
  }
  // Damp at its foot, and what ran down it.
  for (let i = 0; i < 46; i++) soft(ctx, CONCRETE.dark, (i / 46) * w + 3, h, 11, 14 + chance(i, 5) * 20, 0.9);
  for (let i = 0; i < 7; i++) soft(ctx, CONCRETE.dark, chance(i, 6) * w, 46, 4, 42, 0.8);
  footShade(ctx, w, h);
  return c;
});
const PLATE = { seam: '#33383f', dark: '#565e68', plain: '#69727d', light: '#8b95a1' };
const LINE = ['#2b8fb4', '#62d6f4'] as const;
export const steelPicture = () => once('side steel', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, PLATE.plain, 0, 0, w, h);
  for (let i = 0; i < 70; i++) brush(ctx, i % 2 ? '#646d78' : '#6f7883', 1.5, chance(i, 5) * w, chance(i, 6) * h, chance(i, 5) * w + 14, chance(i, 6) * h, 0.8);
  for (let x = 0; x < w; x += RES) {
    for (const [y, high] of [[1, 52], [68, h - 69]] as const) {
      block(ctx, PLATE.plain, x + 1.5, y, RES - 3, high, 3, 0.2, 0.24);
      for (const dx of [8, RES - 8]) for (const dy of [7, high - 7]) {
        disc(ctx, PLATE.seam, x + dx, y + dy, 2.4);
        disc(ctx, PLATE.light, x + dx - 0.7, y + dy - 0.7, 1);
      }
    }
    // A grille below.
    block(ctx, PLATE.dark, x + 10, 134, RES - 20, 19, 3, 0.1, 0.2);
    for (const y of [139, 144, 149]) brush(ctx, PLATE.seam, 2, x + 13, y, x + RES - 13, y);
  }
  // A light all along it.
  fill(ctx, PLATE.seam, 0, 54, w, 13);
  fill(ctx, LINE[0], 0, 57, w, 7);
  fill(ctx, LINE[1], 0, 59, w, 3);
  footShade(ctx, w, h);
  return c;
});
export const barPicture = () => once('side bar', () => {
  const [c, ctx] = canvas(RES, 0.65 * RES);
  const h = c.height;
  fill(ctx, IRON[0]!, 0, 0, RES, h);
  block(ctx, IRON[4]!, 0, 0, RES, 7, 2, 0.34, 0.2);
  for (const x of [0, RES / 2]) block(ctx, IRON[1]!, x + 2, 15, RES / 2 - 4, h - 19, 3, 0.2, 0.2);
  fill(ctx, '#c22f86', 0, 8, RES, 5);
  fill(ctx, '#ff5cb8', 0, 9.5, RES, 2);
  return c;
});

/** Whether a doorway or a lone shelf goes across the map: along what it joins. */
export const goesAcross = ([left, right, up, down]: readonly boolean[]) => !!(left || right || !(up || down));
export const edge = (ctx: Ctx, color: string, joins: Joins, thick: number) => { for (const [on, x, y, w, h] of [[joins[0], 0, 0, thick, S], [joins[1], S - thick, 0, thick, S], [joins[2], 0, 0, S, thick], [joins[3], 0, S - thick, S, thick]] as const) if (!on) fill(ctx, color, x, y, w, h); };
/** The halves of a square that something goes over: towards what it joins, or across if it stands alone. */
export const halves = (joins: Joins, draw: (flat: boolean, from: number) => void) => (joins.some(Boolean) ? joins : [true, true, false, false]).forEach((on, k) => { if (on) draw(k < 2, k % 2 ? S / 2 : 0); });

/** What shines, seen from above, with its light round it on the ground. */
export function shining(thing: Thing, above: HTMLCanvasElement): HTMLCanvasElement {
  const color = THINGS[thing].fire?.glow;
  if (!color) return above;
  const [c, ctx] = canvas(above.width, above.height);
  const fine = above.width / (3 * S);
  for (const r of [22, 17, 12]) disc(ctx, color, c.width / 2, c.height / 2, r * fine, r * fine, 0.13);
  ctx.drawImage(above, 0, 0);
  return c;
}
export const CITY_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  concreteWall(ctx, _, joins) {
    fill(ctx, CONCRETE.plain, 0, 0, S, S);
    for (let i = 0; i < 10; i++) soft(ctx, i % 2 ? '#898983' : '#979790', 3 + chance(i, 7) * 26, 3 + chance(i, 8) * 26, 5, 3.5, 0.8);
    fill(ctx, CONCRETE.joint, 0, 0, S, 0.8);
    fill(ctx, CONCRETE.joint, 0, 0, 0.8, S);
    for (const x of [8, 24]) for (const y of [8, 24]) disc(ctx, CONCRETE.joint, x, y, 1.1);
    edge(ctx, '#3b3b39', joins, 3);
  },
  steelWall(ctx, _, joins) {
    fill(ctx, PLATE.plain, 0, 0, S, S);
    const across = joins[0] || joins[1] || !(joins[2] || joins[3]);
    fill(ctx, PLATE.light, 0, 0, S, 1);
    fill(ctx, PLATE.seam, across ? 15 : 0, across ? 0 : 15, across ? 1 : S, across ? S : 1);
    for (const [color, at, thick] of [[LINE[0], 14, 4], [LINE[1], 15, 2]] as const) {
      fill(ctx, color, at, at, thick, thick);
      halves(joins, (flat, from) => fill(ctx, color, flat ? from : at, flat ? at : from, flat ? 16 : thick, flat ? thick : 16));
    }
    for (const x of [6, 26]) for (const y of [6, 26]) disc(ctx, PLATE.seam, x, y, 1.3);
    edge(ctx, '#23272d', joins, 3);
  },
  chainFence(ctx, _, joins) {
    halves(joins, (flat, from) => {
      fill(ctx, IRON[2]!, flat ? from : 15, flat ? 15 : from, flat ? 16 : 2.4, flat ? 2.4 : 16);
      stroke(ctx, IRON[5]!, 0.8, Array.from({ length: 9 }, (_, i) => (flat ? [from + i * 2, 15 + (i % 2) * 2.4] : [15 + (i % 2) * 2.4, from + i * 2]) as [number, number]));
    });
    disc(ctx, IRON[1]!, 16, 16, 3.4);
    disc(ctx, IRON[4]!, 15.5, 15.5, 2.2);
  },
  railing(ctx, _, joins) {
    halves(joins, (flat, from) => {
      for (const [color, at, thick] of [[IRON[1]!, 13, 6], [IRON[3]!, 14, 4], [IRON[5]!, 14, 1.2]] as const) fill(ctx, color, flat ? from : at, flat ? at : from, flat ? 16 : thick, flat ? thick : 16);
    });
    block(ctx, IRON[1]!, 12, 12, 8, 8, 2, 0, 0);
    block(ctx, IRON[4]!, 13, 13, 6, 6, 2, 0.3, 0.3);
  },
  barCounter(ctx, _, joins) {
    top(ctx, IRON[0]!, IRON[3]!, IRON[5]!, joins, 2);
    const [left, right, up, down] = joins;
    const [across, along] = [left || right || !(up || down), up || down];
    // Round a corner each line goes only as far as where it meets itself.
    for (const [k, color] of [[9, IRON[4]!], [21, '#ff5cb8']] as const) {
      const from = (on: boolean, corner: boolean) => (on ? 0 : corner ? k : 4);
      const to = (on: boolean, corner: boolean) => (on ? S : corner ? k + 2 : S - 4);
      if (across) { const x = from(left, along); fill(ctx, color, x, k, to(right, along) - x, 2); }
      if (along) { const y = from(up, across); fill(ctx, color, k, y, 2, to(down, across) - y); }
    }
    disc(ctx, IRON[1]!, 13, 15, 3);
    disc(ctx, '#f2b13c', 13, 15, 2);
    disc(ctx, '#ffffff', 12.2, 14.2, 0.7);
  },
  labBench(ctx, _, joins) {
    top(ctx, IRON[3]!, '#e9e7e0', '#ffffff', joins, 2);
    // A microscope, flasks and a dish.
    block(ctx, IRON[1]!, 6, 7, 7, 9, 2, 0.2, 0.2);
    block(ctx, IRON[3]!, 7.5, 8, 3, 7, 1.5, 0.3, 0.2);
    disc(ctx, IRON[0]!, 9.5, 16, 2.4);
    for (const [x, y, dark, lit] of [[19, 9, '#2f9a5c', '#6fe09a'], [25, 12, '#2c86b8', '#7ad2f6'], [20, 17, '#2f9a5c', '#6fe09a']] as const) {
      disc(ctx, dark, x, y, 3);
      disc(ctx, lit, x - 0.4, y - 0.4, 1.9);
      disc(ctx, '#ffffff', x - 1, y - 1.1, 0.6);
    }
    disc(ctx, IRON[4]!, 11, 24, 4);
    disc(ctx, '#f7f5ee', 11, 24, 3);
    block(ctx, IRON[4]!, 19, 23, 8, 4, 1.5, 0, 0);
    block(ctx, '#7ad2f6', 20, 24, 6, 2, 1, 0, 0);
  },
  cables(ctx, _) {
    for (const [i, [dark, lit]] of ([['#1d1e22', '#3b3e46'], ['#7c2126', '#c2383e'], ['#22507c', '#3f86c4']] as const).entries()) {
      const at = Array.from({ length: 33 }, (_, k) => { const t = k / 32; return [t * 34 - 1 + Math.sin(t * 9 + i * 2) * 4 * Math.sin(t * Math.PI), 7 + i * 8 + Math.sin(t * 6.283 + i * 1.7) * 7 * Math.sin(t * Math.PI)] as const; });
      stroke(ctx, dark, 3, at.map(([x, y]) => [x, y + 0.6] as const));
      stroke(ctx, lit, 1.6, at);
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

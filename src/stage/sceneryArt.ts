/**
 * The pictures of what the game master builds (packages/tabletop scenery.ts), drawn in code: from above for the flat map
 * and the ground in 3D, from the front for what stands up in 3D and for the Build palette. Light falls from the top left.
 */
import { FRONTS as LOOKS, groundAt, heightAt, largesOf, roughAt, secretAt, shapeAt, colorsAt, THINGS, thingAt, type Ground, type Rough, wallOf, WALLS, WAYS, isWay, type Scenery, type Side, type Thing, type Wall, type Way } from '../core/scenery.js';
import type { Colors } from '../core/colors.js';
import { drawnLook, lookOf } from '../core/fronts.js';
import type { Large } from '../core/large.js';
import { isOwn } from '../core/large.js';
import { isDeck, largeAbove } from './largeArt.js';
import { dyeOf, type Dye } from './dye.js';
import { blank, BUSH, chance, dot, DOTS, dyed, GREYS, LEAF, leaves, line, lifted, once, outlined, oval, PINE, stone, WOOD, type Ctx } from './pens.js';
import { RES, SPAN, block, canvas, disc, doubled, earth, fill, footShade, line as brush, pebble, scatter, shape, soft, stroke, wrapped, type Painter } from './softPens.js';
import { MOVING_ABOVES, MOVING_FRONTS } from './moving.js';
import { FOLK_ABOVES, FOLK_FRONTS } from './folk.js';
import { ironFencePicture, MORE_ABOVES, MORE_FRONTS, MORE_GROUNDS, shipRailPicture } from './morePlaces.js';
import { barPicture, CITY_ABOVES, CITY_FRONTS, CITY_GROUNDS, CITY_KINDS, concretePicture, goesAcross, meshPicture, railingPicture, shining, steelPicture } from './cityPlaces.js';
import { boardsPicture, hitchingPicture, swingFromAbove, swingPicture, WEST_ABOVES, WEST_FRONTS, WEST_GROUNDS, WEST_KINDS } from './westPlaces.js';
import { bambooPicture, hullPicture, SEA_ABOVES, SEA_FRONTS, SEA_GROUNDS, SEA_KINDS } from './seaPlaces.js';
import { panelsPicture, SPACE_ABOVES, SPACE_FRONTS, SPACE_GROUNDS, SPACE_KINDS } from './spacePlaces.js';
import { NIGHT_ABOVES, NIGHT_FRONTS, NIGHT_GROUNDS, sootPicture, wallpaperPicture } from './nightPlaces.js';
import { mudPicture, paintedPicture, TALE_ABOVES, TALE_FRONTS, TALE_GROUNDS, TALE_KINDS } from './talePlaces.js';
import { barsPicture, PLACE_ABOVES, PLACE_FRONTS, PLACE_GROUNDS } from './places.js';
import { IRON, ashlarPicture, PIECE_ABOVES, PIECE_FRONTS, PIECE_GROUNDS, portcullisPicture, rockPicture, shutFromAbove, timberPicture } from './pieces.js';

const FRONT = 40;
/** How many shapes the grown things have. */
const SHAPES = 3;
const GROWN: readonly Thing[] = ['tree', 'pine', 'deadTree', 'bush', 'rock', 'boulder', 'grass', 'stalagmites', 'caveWall', 'bones', 'counter', 'rat', 'cat', 'dog', 'chicken', 'pig', 'sheep', 'cow', 'horse', 'rabbit', 'snake',
  'guard', 'merchant', 'clerk', 'priest', 'townsman', 'townswoman', 'child', 'farmer', 'blacksmith', 'innkeeper', 'noble', 'minstrel',
  'alchemy', 'desk', 'fruit', 'crystals', 'books', 'plant', 'blood', 'spectators', 'reeds', 'lilies', 'flowers', 'tombstone', 'ore', 'mushrooms', 'slime', 'bartender', 'scientist', 'officeWorker', 'cowhand', 'sheriff', 'prospector', 'sailor', 'seaCaptain', 'shipCook', 'astronaut', 'pilot', 'starTraveler', 'accordionist', 'festivalDancer', 'foodSeller', 'riverFisher', 'constable', 'lamplighter', 'newsSeller', 'chimneySweep', 'sleepwalker', 'crossLady', ...CITY_KINDS, ...WEST_KINDS, ...SEA_KINDS, ...SPACE_KINDS, ...TALE_KINDS];
export const shapesOf = (t: Thing) => (GROWN.includes(t) ? SHAPES : 1);

// ---------- from the front ----------

const FRONTS: Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>> = {
  ...PIECE_FRONTS,
  ...MOVING_FRONTS,
  ...PLACE_FRONTS,
  ...MORE_FRONTS,
  ...FOLK_FRONTS,
  ...CITY_FRONTS,
  ...WEST_FRONTS,
  ...SEA_FRONTS,
  ...SPACE_FRONTS,
  ...TALE_FRONTS,
  ...NIGHT_FRONTS,
  tree: {
    wide: 2.5,
    draw(ctx, w, h, seed) {
      const [x, lean] = [w / 2, (chance(seed, 9) - 0.5) * 8];
      line(ctx, WOOD[1]!, x, h - 1, x + lean, h * 0.5, 13, 8);
      line(ctx, WOOD[3]!, x - 3, h - 1, x + lean - 2, h * 0.5, 4, 3);
      line(ctx, WOOD[1]!, x - 2, h - 2, x - 11, h - 1, 5, 2);
      line(ctx, WOOD[0]!, x + 3, h - 2, x + 11, h - 1, 5, 2);
      line(ctx, WOOD[1]!, x + lean, h * 0.62, x + lean + 17, h * 0.45, 5, 3);
      const [rx, ry] = [w * (0.38 + chance(seed, 1) * 0.04), h * (0.29 + chance(seed, 2) * 0.03)];
      leaves(ctx, x + lean, h * 0.385, rx, ry, 9.5, 95, LEAF, seed);
    },
  },
  pine: {
    wide: 2,
    draw(ctx, w, h, seed) {
      const x = w / 2;
      line(ctx, WOOD[1]!, x, h - 1, x, h * 0.7, 8, 6);
      line(ctx, WOOD[2]!, x - 2, h - 1, x - 2, h * 0.7, 2);
      const tiers = 7;
      for (let t = 0; t < tiers; t++) {
        const [top, foot] = [h * (0.68 - (t / tiers) * 0.68), h * (0.92 - (t / tiers) * 0.72)];
        const wide = w * 0.47 * (1 - t / (tiers + 1.2)) * (0.93 + chance(seed, t) * 0.14);
        for (let y = Math.round(top); y < foot; y++) {
          const k = (y - top) / (foot - top);
          const half = wide * k ** 0.85;
          for (let i = -Math.round(half); i <= half; i++) {
            // Boughs hang down in points.
            if (y > foot - 6 && chance(Math.floor((x + i) / 4), t, seed) * 6 < y - foot + 6) continue;
            const lit = 0.75 - k * 0.55 - (i / wide) * 0.35 + (chance(Math.floor(i / 3), Math.floor((y + i * 0.5) / 3), t + seed) - 0.5) * 0.5;
            dot(ctx, PINE[Math.max(0, Math.min(4, Math.floor(lit * 5)))]!, x + i, y);
          }
        }
      }
    },
  },
  deadTree: {
    wide: 2.1,
    draw(ctx, w, h, seed) {
      const branch = (x: number, y: number, turn: number, long: number, thick: number, n: number) => {
        const [ex, ey] = [x + Math.cos(turn) * long, y + Math.sin(turn) * long];
        line(ctx, '#4d4036', x, y, ex, ey, thick, thick * 0.65);
        line(ctx, '#857261', x - thick * 0.2, y - thick * 0.1, ex - thick * 0.15, ey, thick * 0.35, thick * 0.25);
        if (n > 0) for (const side of [-1, 1]) branch(ex, ey, turn + side * (0.35 + chance(seed, n, side + 2, long) * 0.4), long * (0.62 + chance(long, seed, side + 3) * 0.16), thick * 0.62, n - 1);
      };
      branch(w / 2, h - 1, -Math.PI / 2 + (chance(seed, 5) - 0.5) * 0.25, h * 0.36, 11, 4);
      line(ctx, '#4d4036', w / 2, h - 2, w / 2 - 10, h - 1, 4, 2);
      line(ctx, '#4d4036', w / 2, h - 2, w / 2 + 10, h - 1, 4, 2);
    },
  },
  bush: {
    wide: 1.15,
    draw(ctx, w, h, seed) {
      leaves(ctx, w / 2, h * 0.58, w * 0.42, h * 0.38, 5.5, 46, BUSH, seed);
      dot(ctx, BUSH[0]!, w * 0.16, h - 4, w * 0.68, 3);
      if (seed === 1) for (let i = 0; i < 9; i++) oval(ctx, '#c23b3b', w * (0.2 + chance(i, 3) * 0.6), h * (0.3 + chance(i, 4) * 0.5), 1.5);
    },
  },
  rock: { wide: 0.9, draw: (ctx, w, h, seed) => stone(ctx, w / 2, h * 0.6, w * 0.48, h * 0.56, GREYS, seed + 2, 0.66) },
  boulder: {
    wide: 1.35,
    draw(ctx, w, h, seed) {
      stone(ctx, w * 0.52, h * 0.55, w * 0.48, h * 0.56, GREYS, seed + 11, 0.78);
      stone(ctx, w * 0.2, h * 0.86, w * 0.17, h * 0.17, GREYS, seed + 5, 0.7);
      for (let i = 0; i < 26; i++) dot(ctx, i % 2 ? '#5b7a3a' : '#48642e', w * (0.3 + chance(i, seed) * 0.4), h * (0.13 + chance(i, seed, 2) * 0.12), 3, 1);
    },
  },
  grass: {
    wide: 1.1,
    draw(ctx, w, h, seed) {
      for (let i = 0; i < 46; i++) {
        const [x, tall] = [w * (0.12 + chance(i, seed) * 0.76), h * (0.45 + chance(i, seed, 2) * 0.52)];
        line(ctx, ['#4d6b27', '#67862f', '#86a03d', '#a8b554', '#c2c06a'][i % 5]!, x, h - 1, x + (chance(i, seed, 3) - 0.5) * 14, h - tall, 2, 1);
      }
    },
  },
  stump: {
    wide: 0.75,
    draw(ctx, w, h) {
      dot(ctx, WOOD[1]!, w * 0.16, h * 0.32, w * 0.68, h * 0.68);
      dot(ctx, WOOD[2]!, w * 0.2, h * 0.32, w * 0.22, h * 0.68);
      dot(ctx, WOOD[1]!, w * 0.06, h * 0.82, w * 0.88, h * 0.18);
      for (let i = 0; i < 6; i++) dot(ctx, WOOD[0]!, w * (0.22 + i * 0.1), h * 0.5, 1, h * 0.45);
      oval(ctx, '#c79a62', w / 2, h * 0.3, w * 0.34, h * 0.24);
      oval(ctx, '#a87b48', w / 2, h * 0.3, w * 0.22, h * 0.15);
      oval(ctx, '#c79a62', w / 2, h * 0.3, w * 0.13, h * 0.08);
    },
  },
  campfire: {
    wide: 0.95,
    draw(ctx, w, h) {
      line(ctx, WOOD[1]!, w * 0.2, h * 0.75, w * 0.75, h * 0.3, 5);
      line(ctx, WOOD[2]!, w * 0.8, h * 0.75, w * 0.25, h * 0.3, 5);
      oval(ctx, '#ff8a2a', w / 2, h * 0.55, w * 0.16, h * 0.15);
      for (let i = 0; i < 5; i++) stone(ctx, w * (0.12 + i * 0.19), h * 0.82, 4.5, 3.6, GREYS, i + 3, 0.7);
    },
  },
  chair: {
    wide: 0.6,
    draw(ctx, w, h) {
      for (const x of [0.14, 0.74]) { dot(ctx, WOOD[2]!, w * x, 1, 4, h - 1); dot(ctx, WOOD[3]!, w * x, 1, 1, h - 1); }
      for (const y of [0.08, 0.24]) dot(ctx, WOOD[3]!, w * 0.14, h * y, w * 0.74, 3);
      dot(ctx, WOOD[4]!, w * 0.06, h * 0.5, w * 0.88, 3);
      dot(ctx, WOOD[2]!, w * 0.06, h * 0.5 + 3, w * 0.88, 2);
    },
  },
  barrel: {
    wide: 0.66,
    draw(ctx, w, h) {
      for (let y = 0; y < h; y++) {
        const half = w * (0.36 + 0.11 * Math.sin((y / h) * Math.PI));
        for (let i = -Math.round(half); i < half; i++) {
          const k = i / half;
          dot(ctx, WOOD[k < -0.55 ? 2 : k < -0.05 ? 4 : k < 0.45 ? 3 : 1]!, w / 2 + i, y);
          if (Math.round(i + 100) % 5 === 0) dot(ctx, WOOD[0]!, w / 2 + i, y);
        }
        if (Math.abs(y / h - 0.2) < 0.05 || Math.abs(y / h - 0.78) < 0.05) { dot(ctx, '#55585e', w / 2 - half, y, half * 2, 1); dot(ctx, '#9a9ea6', w / 2 - half * 0.6, y, half * 0.4, 1); }
      }
      dot(ctx, WOOD[4]!, w * 0.16, 0, w * 0.68, 2);
    },
  },
  chest: {
    wide: 0.8,
    draw(ctx, w, h) {
      dot(ctx, WOOD[2]!, 1, h * 0.42, w - 2, h * 0.58 - 1);
      dot(ctx, WOOD[1]!, 1, h * 0.72, w - 2, 1);
      for (let y = 0; y < h * 0.4; y++) dot(ctx, WOOD[y < h * 0.12 ? 4 : y < h * 0.26 ? 3 : 2]!, 1 + Math.max(0, 4 - y), 1 + y, w - 2 - 2 * Math.max(0, 4 - y), 1);
      for (const x of [0.04, 0.47, 0.88]) dot(ctx, '#c9a13b', w * x, 2, w * 0.09, h - 3);
      dot(ctx, '#7d6120', 1, h * 0.4, w - 2, 2);
      dot(ctx, '#e6c35a', w * 0.42, h * 0.36, w * 0.18, h * 0.22);
      dot(ctx, '#2b2115', w * 0.49, h * 0.43, 2, 3);
    },
  },
  statue: {
    wide: 1,
    draw(ctx, w, h) {
      const g = GREYS;
      dot(ctx, g[1]!, w * 0.12, h * 0.8, w * 0.76, h * 0.2); dot(ctx, g[3]!, w * 0.12, h * 0.8, w * 0.76, 3); dot(ctx, g[2]!, w * 0.12, h * 0.8, w * 0.2, h * 0.2);
      dot(ctx, g[1]!, w * 0.36, h * 0.52, w * 0.12, h * 0.28); dot(ctx, g[2]!, w * 0.53, h * 0.52, w * 0.12, h * 0.28);
      for (let y = 0; y < h * 0.36; y++) { const half = w * (0.13 + (y / h) * 0.24); dot(ctx, g[3]!, w * 0.5 - half, h * 0.24 + y, half, 1); dot(ctx, g[2]!, w * 0.5, h * 0.24 + y, half, 1); }
      dot(ctx, g[4]!, w * 0.28, h * 0.25, w * 0.42, 5);
      dot(ctx, g[3]!, w * 0.24, h * 0.26, w * 0.09, h * 0.24); dot(ctx, g[2]!, w * 0.68, h * 0.26, w * 0.09, h * 0.2);
      oval(ctx, g[3]!, w * 0.5, h * 0.15, w * 0.12, h * 0.085); oval(ctx, g[5]!, w * 0.46, h * 0.13, w * 0.06, h * 0.045); dot(ctx, g[1]!, w * 0.41, h * 0.155, w * 0.18, 1);
      // Both hands on a sword that stands before them.
      dot(ctx, g[5]!, w * 0.48, h * 0.42, 3, h * 0.37); dot(ctx, g[4]!, w * 0.36, h * 0.42, w * 0.3, 3);
    },
  },
  brazier: {
    wide: 0.75,
    draw(ctx, w, h) {
      line(ctx, '#3a3d43', w * 0.5, h * 0.4, w * 0.15, h - 1, 3);
      line(ctx, '#3a3d43', w * 0.5, h * 0.4, w * 0.85, h - 1, 3);
      line(ctx, '#575b63', w * 0.5, h * 0.4, w * 0.5, h - 1, 3);
      for (let y = 0; y < h * 0.24; y++) { const half = w * (0.42 - (y / h) * 0.9); dot(ctx, y < 2 ? '#8d929b' : '#4a4e55', w * 0.5 - half, h * 0.2 + y, half * 2, 1); dot(ctx, '#6d727b', w * 0.5 - half, h * 0.2 + y, half * 0.6, 1); }
      for (let i = 0; i < 8; i++) oval(ctx, i % 2 ? '#ff7a22' : '#ffc14a', w * (0.18 + i * 0.09), h * 0.17, 3, 2);
    },
  },
};

/** Upright, as it stands in 3D; null for what is no picture but raised from the ground, or joins. `wide` and `tall` in squares. */
export function frontOf(thing: Thing, shape: number, colors: Colors | null = null): { picture: HTMLCanvasElement; wide: number; tall: number } | null {
  const [front, { stands }] = [FRONTS[thing], THINGS[thing]];
  if (!front || !('tall' in stands)) return null;
  const which = shape % shapesOf(thing);
  return {
    wide: front.wide,
    tall: stands.tall,
    picture: dyed(dyeOf(thing, colors), () => once(`${thing} ${which}`, () => {
      const [c, ctx] = blank(front.wide * FRONT, stands.tall * FRONT);
      front.draw(ctx, c.width, c.height, which);
      return outlined(c);
    })),
  };
}
export const shapeOf = (thing: Thing, x: number, y: number) => shapeAt(x, y, shapesOf(thing));

/** What a raised thing's sides are made of; it goes on over its edges. */
const SIDE_ART: Record<Side, { picture(): HTMLCanvasElement; long: number; tall: number }> = {
  brick: { picture: masonryPicture, long: 4, tall: 2.6 },
  books: { picture: booksPicture, long: 1, tall: 1.7 / 3 },
  planks: { picture: planksPicture, long: 1, tall: 0.6 },
  rock: { picture: rockPicture, long: 4, tall: 2.6 },
  timber: { picture: timberPicture, long: 4, tall: 2.6 },
  ashlar: { picture: ashlarPicture, long: 3.2, tall: 1.6 },
  concrete: { picture: concretePicture, long: 4, tall: 2.6 },
  steel: { picture: steelPicture, long: 2, tall: 2.6 },
  bar: { picture: barPicture, long: 1, tall: 0.65 },
  ribbed: { picture: ribbedPicture, long: 1, tall: 0.9 },
  glass: { picture: glassPicture, long: 1, tall: 0.9 },
  boards: { picture: boardsPicture, long: 4, tall: 2.6 },
  hull: { picture: hullPicture, long: 2, tall: 2.6 },
  bamboo: { picture: bambooPicture, long: 2, tall: 2.6 },
  panels: { picture: panelsPicture, long: 2, tall: 2.6 },
  painted: { picture: paintedPicture, long: 2, tall: 2.6 },
  mud: { picture: mudPicture, long: 4, tall: 2.6 },
  soot: { picture: sootPicture, long: 2, tall: 2.6 },
  wallpaper: { picture: wallpaperPicture, long: 2, tall: 2.6 },
};
export const sidePicture = (side: Side, dye: Dye | null = null) => dyed(dye, () => once(`side of ${side}`, SIDE_ART[side].picture));
/** How long and how high, in squares, one of those pictures is. */
export const sideSize = (side: Side): { long: number; tall: number } => SIDE_ART[side];

/** Of a wall's side, and of a way's jambs in it. */
export const sideOfWall = (wall: Wall): Side => { const { stands } = THINGS[wall]; return ('block' in stands && stands.side) || 'brick'; };

/** The side of a wall of stone: five courses of blocks, four squares long, darker at its foot. */
export function masonryPicture(): HTMLCanvasElement {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  fill(ctx, '#6d675f', 0, 0, c.width, c.height);
  const high = c.height / 5;
  for (let row = 0; row < 5; row++) {
    for (let at = 0, k = 0; at < c.width; k++) {
      let long = (0.62 + chance(row, k, 91) * 0.55) * RES;
      if (c.width - at - long < 0.55 * RES) long = c.width - at;
      const v = 140 + Math.floor(chance(row, k, 92) * 26);
      const left = (at + chance(row, 93) * c.width) % c.width;
      for (const over of [0, -c.width]) {
        const x = left + over;
        if (x >= c.width || x + long <= 0) continue;
        block(ctx, `rgb(${v},${v - 6},${v - 15})`, x + 2, row * high + 2, long - 4, high - 4, 7, 0.22, 0.24);
        for (let i = 0; i < 3; i++) soft(ctx, i % 2 ? '#6d675f' : '#a8a195', x + 8 + chance(row, k, i) * (long - 16), row * high + 8 + chance(i, k, row) * (high - 16), 8 + chance(i, 94) * 9, 5 + chance(i, 95) * 5, 0.4);
      }
      at += long;
    }
  }
  footShade(ctx, c.width, c.height);
  return lifted(c, 0.27);
}
/** A square of stone as it is on the walls of a map that is only a picture, and in the small pictures of ways. */
export function brickPicture(): HTMLCanvasElement {
  const [c, ctx] = canvas(128, 128);
  fill(ctx, '#6d675f', 0, 0, 128, 128);
  for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) {
    const v = 150 + Math.floor(chance(row, (k + 2) % 2) * 30);
    block(ctx, `rgb(${v},${v - 6},${v - 14})`, k * 64 + (row % 2) * 32 + 2, row * 32 + 2, 60, 28, 6, 0.2, 0.24);
  }
  return c;
}
function booksPicture(): HTMLCanvasElement {
  const [c, ctx] = canvas(RES, (1.7 / 3) * RES);
  fill(ctx, '#2a1b10', 0, 0, RES, c.height);
  const spines = ['#8c2f2a', '#2f5d7c', '#3f6b3a', '#b08a3a', '#5b3a6e', '#7a5230', '#a3a094'];
  for (let x = 0, i = 0; x < RES; i++) {
    const [w, h] = [5 + Math.floor(chance(i, 1) * 5), 21 + Math.floor(chance(i, 2) * 8)];
    const color = spines[Math.floor(chance(i, 3) * spines.length)]!;
    const wide = Math.min(w, RES - x);
    block(ctx, color, x + 0.3, 30 - h, wide - 0.6, h, 1.5, 0.28, 0.25);
    fill(ctx, '#ffe696', x + 1.5, 26, Math.max(1, wide - 3), 2, 0.65);
    x += w;
  }
  block(ctx, WOOD[3]!, 0, 30, RES, c.height - 30, 1, 0.2, 0.25);
  return c;
}
function planksPicture(): HTMLCanvasElement {
  const [c, ctx] = canvas(RES, 0.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, WOOD[0]!, 0, 0, w, h);
  for (let k = 0; k < 4; k++) block(ctx, WOOD[k % 2 ? 3 : 2]!, 0, (k * h) / 4, w, h / 4 - 1, 1.5, 0.14, 0.18);
  brush(ctx, WOOD[4]!, 6, 10, h - 7, w - 10, 7);
  for (const [x, y, wide, high] of [[0, 0, w, 7], [0, h - 7, w, 7], [5, 0, 8, h], [w - 13, 0, 8, h]] as const) block(ctx, WOOD[4]!, x, y, wide, high, 2, 0.16, 0.24);
  for (const x of [9, w - 9]) for (const y of [3.5, h - 3.5]) disc(ctx, WOOD[1]!, x, y, 1.6);
  return c;
}
/** The window of a car or of a shop: dark, with a little of the sky in it. */
function glassPicture(): HTMLCanvasElement { return once('side glass', () => {
  const [c, ctx] = canvas(RES, 0.9 * RES);
  fill(ctx, '#141819', 0, 0, RES, c.height);
  shape(ctx, '#8fb4c8', [[10, c.height], [28, 0], [40, 0], [22, c.height]], 0.12);
  fill(ctx, IRON[1]!, 0, 0, RES, 3);
  return c;
}); }
/** The side of a container: sheet metal in ribs. */
function ribbedPicture(): HTMLCanvasElement { return once('side ribbed', () => {
  const [c, ctx] = canvas(RES, 0.9 * RES);
  const [dark, plain, light] = ['#24432f', '#3b6b4c', '#5c9470'];
  fill(ctx, plain!, 0, 0, RES, c.height);
  for (let x = 6; x < RES; x += 16) {
    brush(ctx, light!, 4, x, 9, x, c.height - 11, 0.9);
    brush(ctx, dark!, 4, x + 6, 9, x + 6, c.height - 11, 0.9);
  }
  scatter(1, 14, 95, 4, (x, y) => disc(ctx, dark!, x, Math.min(y, c.height - 12), 2.5, 1.2, 0.7));
  block(ctx, IRON[1]!, 0, 0, RES, 7, 2, 0.3, 0.2);
  fill(ctx, dark!, 0, c.height - 10, RES, 4);
  fill(ctx, IRON[0]!, 0, c.height - 5, RES, 5);
  return c;
}); }
export const doorPicture = (dye: Dye | null = null) => dyed(dye, () => once('door', () => {
  const [c, ctx] = doubled(36, 84);
  fill(ctx, WOOD[0]!, 0, 0, 36, 84);
  for (let k = 0; k < 6; k++) {
    block(ctx, WOOD[k % 2 ? 2 : 3]!, k * 6 + 0.3, 0.5, 5.2, 83, 1, 0.14, 0.2);
    for (let g = 0; g < 2; g++) brush(ctx, WOOD[1]!, 0.6, k * 6 + 2 + g * 2, 8 + chance(k, g) * 30, k * 6 + 2.4 + g * 2, 44 + chance(g, k) * 34, 0.6);
  }
  for (const y of [10, 66]) {
    block(ctx, '#3f4247', 0, y, 36, 6, 1, 0.3, 0.2);
    for (const x of [3, 15, 27, 33]) disc(ctx, '#777c85', x, y + 3, 1.2);
  }
  disc(ctx, '#3f4247', 29, 44, 4);
  disc(ctx, '#c9a13b', 29, 44, 3);
  disc(ctx, '#ecd07a', 28.2, 43.2, 1);
  return c;
}));
/** Half a square of what joins from square to square without being a wall. */
export const railingOf = (thing: Thing, colors: Colors | null = null) => dyed(dyeOf(thing, colors), () => RAILINGS[thing]?.() ?? null);
const RAILINGS: Partial<Record<Thing, () => HTMLCanvasElement>> = { fence: () => fencePicture(), bars: barsPicture, shipRail: shipRailPicture, ironFence: ironFencePicture, chainFence: meshPicture, railing: railingPicture, hitchingRail: hitchingPicture };
const fencePicture = () => once('fence', () => {
  const [c, ctx] = doubled(20, 30);
  for (const y of [8, 19]) block(ctx, WOOD[3]!, 0, y, 20, 4, 1.2, 0.2, 0.3);
  block(ctx, WOOD[2]!, 0, 1, 3.4, 29, 1.4, 0.3, 0.3);
  return c;
});
export const postPicture = (dye: Dye | null = null) => dyed(dye, () => once('post', () => {
  const [c, ctx] = doubled(6, 30);
  block(ctx, WOOD[2]!, 0, 0, 6, 30, 1.6, 0.34, 0.34);
  disc(ctx, WOOD[4]!, 3, 1.4, 2.6, 1.3);
  return c;
}));

// ---------- the ground ----------

/**
 * How a ground is painted: `n` squares wide and high, so that it goes on into itself. Smooth, and calm and not bright: who stands on it is
 * what one looks at.
 */
const GROUND_TILES: Partial<Record<Ground, Painter>> = {
  ...PIECE_GROUNDS,
  ...PLACE_GROUNDS,
  ...MORE_GROUNDS,
  ...CITY_GROUNDS,
  ...WEST_GROUNDS,
  ...SEA_GROUNDS,
  ...SPACE_GROUNDS,
  ...TALE_GROUNDS,
  ...NIGHT_GROUNDS,
  grass(ctx, n) {
    earth(ctx, n, '#58753a', ['#68853f', '#4a6834', '#6f8440', '#4f7040'], 3);
    // Tufts, each a few blades from one root.
    scatter(n, 4, 41, 20, (x, y, i) => {
      const color = ['#7f9a48', '#3f5c2c', '#728f40'][i % 3]!;
      for (let k = -1; k <= 1; k++) {
        const [lean, tall] = [k * 5 + (chance(i, k + 2, 43) - 0.5) * 5, 7 + chance(i, k + 2, 44) * 7 - Math.abs(k) * 2];
        shape(ctx, color, [[x + k * 2 - 2, y], [x + lean, y - tall], [x + k * 2 + 2, y]], 0.75);
      }
    });
  },
  dirt(ctx, n) {
    earth(ctx, n, '#8b6d4b', ['#9d8059', '#77593c', '#93714a', '#836a4e'], 7, 0.45, 3.9, 24, 100);
    // Few small stones, trodden in.
    scatter(n, 2, 51, 16, (x, y, i) => {
      const r = 2 + chance(i, 51) ** 2 * 5;
      pebble(ctx, i % 3 ? '#a58d6c' : '#8d8272', x, y, r, r * 0.7);
    });
  },
  stone(ctx, n) {
    fill(ctx, '#524e47', 0, 0, n * RES, n * RES);
    // A row of slabs for each row of squares, their joints on its lines: one counts the squares by them.
    for (let row = 0; row < n; row++) {
      const from = Math.floor(chance(row, 61) * n);
      for (let at = 0, k = 0; at < n; k++) {
        const long = Math.min(n - at, chance(row, k, 62) < 0.3 ? 2 : 1);
        const v = Math.round((chance(row, k, 63) - 0.5) * 16);
        const color = `rgb(${132 + v},${127 + v},${116 + v})`;
        const [left, top, w] = [((from + at) % n) * RES, row * RES, long * RES];
        for (const over of [0, -n * RES]) {
          if (left + over >= n * RES || left + over + w <= 0) continue;
          const x = left + over;
          block(ctx, color, x + 1.5, top + 1.5, w - 3, RES - 3, 6, 0.13, 0.14);
          for (let i = 0; i < 3 * long; i++) soft(ctx, i % 2 ? '#6c675d' : '#9d988b', x + 10 + chance(row, k, i) * (w - 20), top + 10 + chance(i, k, row) * (RES - 20), 9 + chance(i, 64) * 12, 7 + chance(i, 65) * 8, 0.35);
          if (chance(row, k, 66) < 0.16) {
            const [cx, cy] = [x + w * (0.25 + chance(row, k, 67) * 0.5), top + 3];
            stroke(ctx, '#57524a', 1.5, [[cx, cy], [cx - 6 + chance(k, 68) * 12, cy + RES * 0.22], [cx - 8 + chance(k, 69) * 16, cy + RES * 0.42]], 0.7);
          }
        }
        at += long;
      }
    }
  },
  wood(ctx, n) {
    fill(ctx, '#46301c', 0, 0, n * RES, n * RES);
    // Three planks a square, each two to four squares long.
    const high = RES / 3;
    for (let row = 0; row < n * 3; row++) {
      const [from, top] = [chance(row, 71) * n * RES, row * high];
      for (let at = 0, k = 0; at < n * RES; k++) {
        let long = Math.min(n, 2 + chance(row, k, 72) * 2) * RES;
        if (n * RES - at - long < Math.min(1.2, n / 3) * RES) long = n * RES - at;
        const color = ['#8a6440', '#846039', '#916a44', '#7e5a37'][Math.floor(chance(row, k, 73) * 4)]!;
        const left = (from + at) % (n * RES);
        for (const over of [0, -n * RES]) {
          if (left + over >= n * RES || left + over + long <= 0) continue;
          const x = left + over;
          block(ctx, color, x + 0.8, top + 0.8, long - 1.6, high - 1.6, 2.5, 0.1, 0.16);
          // Its grain: a few long strokes that sway.
          for (let g = 0; g < 4; g++) {
            const [a, y, w] = [x + 4 + chance(row, k, g) * long * 0.45, top + 4 + chance(g, k, row) * (high - 8), long * (0.25 + chance(g, row, k) * 0.3)];
            const sway = (chance(g, k, 74) - 0.5) * 5;
            stroke(ctx, g % 2 ? '#5f4125' : '#a47f55', 1.2, [[a, y], [a + w * 0.33, y + sway * 0.6], [a + w * 0.66, y + sway * 0.8], [a + w, y]].map(([px, py]) => [Math.min(px!, x + long - 4), py!] as const), 0.45);
          }
          if (chance(row, k, 75) < 0.18) soft(ctx, '#3d2915', x + long * (0.2 + chance(row, k, 76) * 0.6), top + high / 2, 7, 4, 0.9);
          for (const nx of [x + 5, x + long - 5]) soft(ctx, '#2c1d10', nx, top + high / 2, 2.6, 2.6, 0.85);
        }
        at += long;
      }
    }
  },
  water(ctx, n) {
    earth(ctx, n, '#356581', ['#2a5270', '#427a93', '#2f6079', '#3c6f8c'], 9, 0.5, 3, 40, 120);
    // Here and there a short light on it, all lying the same way.
    scatter(n, 0.5, 83, 40, (x, y, i) => {
      const long = 10 + chance(i, 81) * 14;
      brush(ctx, '#a6cad6', 4, x - long / 2, y, x + long / 2, y - long * 0.08, 0.1);
      brush(ctx, '#a6cad6', 1.6, x - long / 2, y, x + long / 2, y - long * 0.08, 0.28);
    });
  },
  sand(ctx, n) {
    earth(ctx, n, '#cdb27c', ['#c2a670', '#dac191', '#d4bc86'], 11, 0.5);
    // Ripples of the wind, short and all across it.
    scatter(n, 2.2, 45, 40, (x, y, i) => {
      const long = 18 + chance(i, 46) * 26;
      for (const [color, down] of [['#e2cd9d', 0], ['#b3965f', 3]] as const) stroke(ctx, color, 2.5, [[x - long / 2, y + down + 2], [x - long / 6, y + down - 1], [x + long / 6, y + down - 1], [x + long / 2, y + down + 2]], 0.5);
    });
  },
  snow(ctx, n) {
    earth(ctx, n, '#dfe7ee', ['#cbd8e5', '#eef4f9', '#d0dbe6'], 13, 0.55);
    scatter(n, 1.6, 47, 8, (x, y, i) => (i % 3 ? disc(ctx, '#ffffff', x, y, 1.5 + chance(i, 48)) : disc(ctx, '#bccbd9', x, y, 5 + chance(i, 49) * 5, 2.5, 0.6)));
  },
  lava(ctx, n) {
    earth(ctx, n, '#e2571b', ['#f27d24', '#ffb23c', '#c8401a', '#ffe07a'], 17, 0.6, 5, 16, 60);
    // Plates of black crust that swim on it, a glow at their edges.
    scatter(n, 2.4, 55, 30, (x, y, i) => {
      const r = 9 + chance(i, 56) * 13;
      const at = (k: number) => Array.from({ length: 8 }, (_, a) => { const far = r * k * (0.7 + chance(i, a, 57) * 0.5); return [x + Math.cos(a * 0.785) * far, y + Math.sin(a * 0.785) * far * 0.7] as const; });
      shape(ctx, '#ffb23c', at(1.18), 0.7);
      shape(ctx, '#2c1a17', at(1));
      shape(ctx, '#43261f', at(0.6));
    });
  },
};
/** After so many squares its picture comes again: a pattern sooner than what has no order. */
const REGULAR: readonly Ground[] = ['marble', 'tiles', 'rug', 'metalFloor', 'danceFloor', 'wavePaving', 'checkers', 'parquet'];
const spanOf = (g: Ground) => (REGULAR.includes(g) ? 4 : SPAN);
const groundPicture = (g: Ground, n: number) => {
  const [c, ctx] = canvas(n * RES, n * RES);
  GROUND_TILES[g]?.(ctx, n);
  return c;
};
const groundTile = (g: Ground) => once(`ground ${g}`, () => groundPicture(g, spanOf(g)));
/** Grass, earth or water over the edge of its neighbour: a soft wave that goes on from square to square. `t`: how far along the map's line, in squares. */
const wave = (t: number, side: number) => 4 + Math.sin(t * 5.3 + side * 2.1) * 1.6 + Math.sin(t * 13.7 + side * 5.7) * 1.1 + Math.sin(t * 29 + side) * 0.5;
/** What grows or lies loose goes a little over its neighbour's edge, the later over the earlier; what was laid ends straight. */
const LOOSE: readonly Ground[] = ['water', 'sewage', 'lava', 'cave', 'dirt', 'gravel', 'sand', 'snow', 'moss', 'straw', 'grass', 'jungle', 'moonDust', 'alienGrass', 'redEarth', 'brownWater', 'blackWater'];
/** Laid on the floor, with a border round all of it. */
const LAID: readonly Ground[] = ['rug', 'carpet'];

/** The side of a hill or of a pit: two squares of it, going on into the next. */
export const earthPicture = () => once('earth', () => {
  const [c, ctx] = canvas(2 * RES, 2 * RES);
  earth(ctx, 2, '#6b4f35', ['#5d432c', '#7a5c40', '#4d3724'], 92, 0.6, 5, 10, 34);
  // Its layers.
  for (let y = 20; y < 128; y += 42) stroke(ctx, '#3a291a', 3, Array.from({ length: 17 }, (_, i) => [i * 8, y + Math.sin((i * Math.PI) / 4 + y) * 4] as const), 0.45);
  scatter(2, 5.5, 93, 16, (x, y, i) => pebble(ctx, GREYS[1 + (i % 3)]!, x, y, 4 + chance(i, 94) * 7));
  return c;
});

/** Difficult ground, over whatever lies there: four by four squares that go on into each other. */
const ROUGH = 4;
const ROUGH_TILES: Record<Rough, (ctx: Ctx) => void> = {
  roots: (ctx) => {
    for (let i = 0; i < 15; i++) {
      let [x, y, turn] = [chance(i, 1) * ROUGH * RES, chance(i, 2) * ROUGH * RES, chance(i, 3) * 6.3];
      const way: [number, number][] = [[x, y]];
      for (let n = 0; n < 15; n++) {
        turn += (chance(i, n, 4) - 0.5) * 1.1;
        way.push([(x += Math.cos(turn) * 10), (y += Math.sin(turn) * 10)]);
      }
      // All its shade, then all its wood, then the light on it: no part lies across the one before.
      for (const [color, off, wide] of [['#2f1f12', 2, 1.2], [WOOD[2]!, 0, 1], [WOOD[4]!, -2, 0.32]] as const) {
        for (let n = 0; n < 15; n++) {
          const [[x0, y0], [x1, y1]] = [way[n]!, way[n + 1]!];
          wrapped(ROUGH * RES, ROUGH * RES, x0 + off, y0 + off, 24, (ax, ay) => brush(ctx, color, (10 - n * 0.54) * wide, ax, ay, ax + x1 - x0, ay + y1 - y0));
        }
      }
    }
  },
  mud: (ctx) => {
    earth(ctx, ROUGH, '#4a3a28', ['#3d2f20', '#594733'], 61, 0.7, 7, 14, 50);
    scatter(ROUGH, 1.7, 62, 30, (x, y, i) => {
      const r = 8 + chance(i, 7) * 14;
      disc(ctx, '#2f241a', x, y, r, r * 0.55);
      disc(ctx, '#6f6250', x - 2, y - 2, r * 0.6, r * 0.2, 0.85);
    });
  },
  rubble: (ctx) => {
    scatter(ROUGH, 9, 63, 6, (x, y, i) => disc(ctx, i % 2 ? '#282420' : '#96908a', x, y, 2.4, 2, 0.7));
    // Broken stone: corners, a shade under each, and one face in the light.
    scatter(ROUGH, 3.9, 64, 22, (x, y, i) => {
      const r = 8 + chance(i, 7) * 10;
      const at = (k: number, big: number): [number, number] => {
        const [turn, long] = [(k / 6) * 6.283 + chance(i, k, 8) * 0.8, r * big * (0.7 + chance(i, k, 9) * 0.5)];
        return [x + Math.cos(turn) * long, y + Math.sin(turn) * long * 0.8];
      };
      const corners = [0, 1, 2, 3, 4, 5].map((k) => at(k, 1));
      shape(ctx, '#000000', corners.map(([a, b]) => [a + 3, b + 4]), 0.4);
      shape(ctx, GREYS[1 + (i % 3)]!, corners);
      shape(ctx, GREYS[3 + (i % 3)]!, [corners[3]!, corners[4]!, corners[5]!, [x, y]]);
    });
  },
  undergrowth: (ctx) => scatter(ROUGH, 7.5, 65, 24, (x, y, i) => {
    for (let k = 0; k < 6; k++) brush(ctx, BUSH[(i + k) % 4]!, 6, x, y, x + Math.cos(k + i) * 14, y - 4 + Math.sin(k + i) * 10);
    disc(ctx, BUSH[3]!, x - 2, y - 4, 4);
  }),
  shallows: (ctx) => {
    fill(ctx, 'rgba(74,140,176,.68)', 0, 0, ROUGH * RES, ROUGH * RES);
    scatter(ROUGH, 4.4, 66, 34, (x, y, i) => {
      const w = 10 + chance(i, 7) * 18;
      brush(ctx, 'rgba(190,228,240,.75)', 2.5, x, y, x + w, y);
      brush(ctx, 'rgba(30,80,110,.4)', 2.5, x + 4, y + 4, x + w, y + 4);
    });
    scatter(ROUGH, 1, 67, 12, (x, y, i) => pebble(ctx, GREYS[2 + (i % 3)]!, x, y, 6, 4));
  },
  ice: (ctx) => {
    fill(ctx, 'rgba(176,216,236,.86)', 0, 0, ROUGH * RES, ROUGH * RES);
    scatter(ROUGH, 2.5, 68, 36, (x, y, i) => brush(ctx, 'rgba(240,250,255,.8)', 2.5, x, y, x + 10 + chance(i, 7) * 24, y));
    for (let i = 0; i < 9; i++) {
      let [x, y] = [chance(i, 1) * ROUGH * RES, chance(i, 2) * ROUGH * RES];
      const way = chance(i, 3) * 6.3;
      for (let n = 0; n < 6; n++) {
        const turn = way + (chance(i, n, 5) - 0.5) * 1.6;
        const [dx, dy] = [Math.cos(turn) * 16, Math.sin(turn) * 16];
        wrapped(ROUGH * RES, ROUGH * RES, x, y, 20, (ax, ay) => brush(ctx, '#6f9fb8', 2 - n * 0.2, ax, ay, ax + dx, ay + dy));
        [x, y] = [x + dx, y + dy];
      }
    }
  },
  deepSnow: (ctx) => {
    earth(ctx, ROUGH, '#e8eff5', ['#dbe5ee', '#f7fafc'], 69, 0.8, 8, 12, 40);
    scatter(ROUGH, 1.9, 70, 36, (x, y, i) => {
      const r = 14 + chance(i, 7) * 18;
      soft(ctx, '#8fa6bd', x + 3, y + 7, r * 1.2, r * 0.6, 0.8);
      soft(ctx, '#ffffff', x, y, r * 1.2, r * 0.55, 1);
      soft(ctx, '#ffffff', x, y - 2, r * 0.8, r * 0.35, 1);
    });
  },
};
const roughTile = (r: Rough) => once(`rough ${r}`, () => {
  const [c, ctx] = canvas(ROUGH * RES, ROUGH * RES);
  ROUGH_TILES[r](ctx);
  return c;
});

/** Lines over a square of it, light and dark, to be seen on mud and on snow. */
const hatching = () => once('hatching', () => {
  const [c, ctx] = canvas(RES, RES);
  // From corner to corner, and on into the next square.
  for (const at of [0, RES / 2, RES, RES * 1.5, RES * 2]) {
    brush(ctx, 'rgba(255,236,170,.5)', 2, at + 2, -2, at - RES - 2, RES + 2);
    brush(ctx, 'rgba(40,28,14,.4)', 2, at + 4, -2, at - RES, RES + 2);
  }
  return c;
});

// ---------- from above ----------

/** The neighbours of a square that its thing goes on into, as bits: left, right, up, down. */
const SIDES4 = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;
const JOINS: Partial<Record<Thing, readonly Thing[]>> = {
  ...Object.fromEntries(WALLS.map((w) => [w, [...WALLS, ...WAYS]])), ...Object.fromEntries(WAYS.map((w) => [w, [...WALLS, ...WAYS, 'pillar']])),
  fence: ['fence', ...WALLS, ...WAYS, 'pillar'], battlement: ['battlement', ...WALLS], table: ['table'], shelf: ['shelf'], counter: ['counter'], altar: ['altar'], alchemy: ['alchemy'], desk: ['desk'],
  bars: ['bars', ...WALLS, ...WAYS, 'pillar'], ironFence: ['ironFence', ...WALLS, ...WAYS, 'pillar'], shipRail: ['shipRail', ...WALLS, ...WAYS, 'pillar'], rails: ['rails'],
  chainFence: ['chainFence', ...WALLS, ...WAYS, 'pillar'], railing: ['railing', ...WALLS, ...WAYS, 'pillar'], barCounter: ['barCounter'], labBench: ['labBench'], hitchingRail: ['hitchingRail'],
};
export const joinsOf = (s: Scenery, cols: number, x: number, y: number, thing: Thing) =>
  SIDES4.map(([dx, dy]) => { const other = thingAt(s, cols, x + dx, y + dy); return !!other && !!JOINS[thing]?.includes(other); }) as [boolean, boolean, boolean, boolean];

/** A wall from above where it goes on over a way, one square of it. */
export const topOfWall = (wall: Wall, across: boolean, dye: Dye | null = null) => dyed(dye, () => once(`top ${wall} ${across}`, () => {
  const above = aboveOf(wall, 0, [across, across, !across, !across], { dye });
  const size = above.width / 3;
  const [c, ctx] = canvas(size, size);
  ctx.drawImage(above, -size, -size);
  return c;
}));
/** The two ends of a wall at each side of a way: dark, light. */
const JAMBS: Record<Wall, readonly [string, string]> = { wall: ['#37322c', '#a39c8f'], caveWall: ['#25221e', '#6e6960'], timberWall: [WOOD[0]!, WOOD[4]!], castleWall: ['#3a3732', '#cfc9bc'], concreteWall: ['#3b3b39', '#a9a9a2'], steelWall: ['#23272d', '#8b95a1'], plankWall: [WOOD[1]!, '#b98d5c'], hullWall: ['#1f150e', '#8d6040'], bambooWall: ['#6d5620', '#dcc274'], shipWall: ['#4b505a', '#e2dccb'], paintedWall: ['#1f4a86', '#efe6d0'], mudWall: ['#54381f', '#b97b4e'], sootWall: ['#2f2a2c', '#b0a698'], paperWall: ['#3a2216', '#8a5c38'] };

/** The same dots, so many eighths round with the clock: each full or not there, for the line that goes round them after. */
function turnedDots(c: HTMLCanvasElement, eighths: number): HTMLCanvasElement {
  const { width: n } = c;
  const from = c.getContext('2d')!.getImageData(0, 0, n, n).data;
  const [to, ctx] = blank(n, n);
  const picture = ctx.createImageData(n, n);
  const [cos, sin, m] = [Math.cos((eighths * Math.PI) / 4), Math.sin((eighths * Math.PI) / 4), n / 2];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const [dx, dy] = [x + 0.5 - m, y + 0.5 - m];
    const [fx, fy] = [Math.floor(m + dx * cos + dy * sin + 1e-6), Math.floor(m - dx * sin + dy * cos + 1e-6)];
    if (fx < 0 || fy < 0 || fx >= n || fy >= n) continue;
    const [i, o] = [(fy * n + fx) * 4, (y * n + x) * 4];
    if (from[i + 3]! < 128) continue;
    picture.data.set([from[i]!, from[i + 1]!, from[i + 2]!, 255], o);
  }
  ctx.putImageData(picture, 0, 0);
  return to;
}

/** What has no body: from above it is painted smooth. */
const SMOOTH_ABOVES: readonly Thing[] = ['wall', 'doorway', 'pillar', 'fence', 'table', 'crate', 'shelf', 'caveWall', 'timberWall', 'castleWall', 'battlement', 'door', 'portcullis', 'stairs', 'trapdoor', 'bones', 'sarcophagus', 'altar', 'counter', 'alchemy', 'desk', 'fruit', 'magicCircle', 'bars', 'blood', 'lilies', 'shipRail', 'openGrave', 'ironFence', 'rails', 'grate', 'slime', 'chainFence', 'railing', 'barCounter', 'labBench', 'cables', 'concreteWall', 'steelWall', 'plankWall', 'swingDoors', 'hitchingRail', 'hullWall', 'bambooWall', 'shipWall', 'paintedWall', 'mudWall', 'sootWall', 'paperWall', 'openDoor', 'lockedDoor', 'openPortcullis'];
/** Drawn round the middle of a square, on three by three. `wall`: what a way goes through, and its colors; `turn`: so many eighths round. */
function aboveOf(thing: Thing, shape: number, joins: readonly boolean[], { wall = 'wall', wallDye = null, turn = 0, dye = null }: { wall?: Wall; wallDye?: Dye | null; turn?: number; dye?: Dye | null } = {}): HTMLCanvasElement {
  const [left, right, up, down] = joins as [boolean, boolean, boolean, boolean];
  return dyed(dye, () => once(`above ${thing} ${shape} ${joins.map(Number).join('')} ${wall} ${turn} ${wallDye?.key ?? ''}`, () => {
    const S = DOTS;
    // What is painted smooth has finer dots; it is drawn as wide all the same.
    const fine = SMOOTH_ABOVES.includes(thing) ? RES / DOTS : 1;
    const [c, ctx] = canvas(S * 3 * fine, S * 3 * fine);
    ctx.scale(fine, fine);
    ctx.translate(S, S);
    const m = S / 2;
    const box = (color: string, inset: number, lit?: string) => {
      const [x0, y0, x1, y1] = [left ? 0 : inset, up ? 0 : inset, right ? S : S - inset, down ? S : S - inset];
      fill(ctx, color, x0, y0, x1 - x0, y1 - y0);
      if (lit) { if (!up) fill(ctx, lit, x0, y0, x1 - x0, 1); if (!left) fill(ctx, lit, x0, y0, 1, y1 - y0); }
    };
    PIECE_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    MOVING_ABOVES[thing]?.(ctx, shape);
    PLACE_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    MORE_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    FOLK_ABOVES[thing]?.(ctx, shape);
    CITY_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    WEST_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    SEA_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    SPACE_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    TALE_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    NIGHT_ABOVES[thing]?.(ctx, shape, [left, right, up, down]);
    switch (thing) {
      case 'tree': leaves(ctx, m, m, S * (0.72 + shape * 0.05), S * (0.7 + shape * 0.04), 6.5, 90, LEAF, shape); break;
      case 'pine': {
        const n = 11;
        for (let ring = 0; ring < 4; ring++) for (let k = 0; k < n; k++) {
          const turn = ((k + ring * 0.5) / n) * Math.PI * 2 + shape;
          const far = S * (0.68 - ring * 0.16);
          line(ctx, PINE[Math.min(4, ring + (Math.cos(turn + 2.3) > 0 ? 1 : 0))]!, m, m, m + Math.cos(turn) * far, m + Math.sin(turn) * far, 8 - ring, 2);
        }
        oval(ctx, PINE[4]!, m - 1, m - 1, 2.5);
        break;
      }
      case 'deadTree':
        for (let k = 0; k < 7; k++) {
          const turn = (k / 7) * Math.PI * 2 + shape + chance(k, shape) * 0.5;
          const [x, y] = [m + Math.cos(turn) * S * 0.36, m + Math.sin(turn) * S * 0.36];
          line(ctx, '#6b5a4b', m, m, x, y, 4, 2);
          for (const side of [-0.5, 0.5]) line(ctx, '#857261', x, y, x + Math.cos(turn + side) * S * 0.24, y + Math.sin(turn + side) * S * 0.24, 2, 1);
        }
        oval(ctx, '#4d4036', m, m, 5); oval(ctx, '#857261', m - 1, m - 1, 3);
        break;
      case 'bush':
        leaves(ctx, m, m, S * 0.42, S * 0.4, 4.5, 40, BUSH, shape);
        if (shape === 1) for (let i = 0; i < 7; i++) oval(ctx, '#c23b3b', S * (0.2 + chance(i, 3) * 0.6), S * (0.2 + chance(i, 4) * 0.6), 1.3);
        break;
      case 'rock': stone(ctx, m, m, S * 0.36, S * 0.31, GREYS, shape + 2); break;
      case 'boulder': stone(ctx, m, m, S * 0.56, S * 0.5, GREYS, shape + 11); stone(ctx, S * 0.05, S * 0.86, 5, 4, GREYS, shape); break;
      case 'grass':
        for (let i = 0; i < 40; i++) {
          const [x, y] = [S * (0.12 + chance(i, shape) * 0.76), S * (0.2 + chance(i, shape, 2) * 0.72)];
          line(ctx, ['#4d6b27', '#67862f', '#86a03d', '#a8b554', '#c2c06a'][i % 5]!, x, y, x + (chance(i, shape, 3) - 0.5) * 9, y - 7, 2, 1);
        }
        break;
      case 'stump': oval(ctx, WOOD[1]!, m, m, 10); oval(ctx, '#c79a62', m, m, 8); oval(ctx, '#a87b48', m, m, 5.5); oval(ctx, '#c79a62', m, m, 3.5); break;
      case 'campfire':
        oval(ctx, '#2b2320', m, m, 9);
        for (let k = 0; k < 9; k++) stone(ctx, m + Math.cos((k / 9) * 6.283) * 11, m + Math.sin((k / 9) * 6.283) * 11, 3.6, 3.2, GREYS, k);
        line(ctx, WOOD[2]!, 9, 21, 23, 11, 3); line(ctx, WOOD[3]!, 10, 10, 22, 22, 3);
        oval(ctx, '#f0541e', m, m, 5.5); oval(ctx, '#ffb52e', m, m, 3.5); oval(ctx, '#fff6c0', m, m, 1.7);
        break;
      case 'wall': {
        // Cap stones, two along a square of it.
        const across = left || right || !(up || down);
        fill(ctx, '#6d675f', 0, 0, S, S);
        for (const i of [0, 1]) {
          const v = 146 + Math.floor(chance(i, shape, 4) * 14);
          block(ctx, `rgb(${v},${v - 6},${v - 15})`, across ? i * m + 0.4 : 0.4, across ? 0.4 : i * m + 0.4, across ? m - 0.8 : S - 0.8, across ? S - 0.8 : m - 0.8, 2.5, 0.18, 0.14);
        }
        for (const [on, x, y, w, h] of [[left, 0, 0, 3, S], [right, S - 3, 0, 3, S], [up, 0, 0, S, 3], [down, 0, S - 3, S, 3]] as const) if (!on) fill(ctx, '#37322c', x, y, w, h);
        break;
      }
      case 'door':
      case 'portcullis':
      case 'doorway':
      case 'swingDoors':
      case 'openDoor':
      case 'lockedDoor':
      case 'openPortcullis':
        // A worn sill between two jambs, and the leaf: standing open, or shut.
        fill(ctx, '#5f5a51', 0, 0, S, S);
        for (let i = 0; i < 12; i++) soft(ctx, i % 2 ? '#6d675d' : '#524d45', 2 + chance(i, 1) * 28, 2 + chance(i, 2) * 28, 6, 4, 0.9);
        dyed(wallDye, () => {
          for (const at of [0, S - 4]) {
            const [dark, light] = JAMBS[wall];
            if (goesAcross(joins)) { fill(ctx, dark, at, 0, 4, S); fill(ctx, light, at + 1, 0, 2, S); } else { fill(ctx, dark, 0, at, S, 4); fill(ctx, light, 0, at + 1, S, 2); }
          }
        });
        if (leafOf(thing) === 'shut' || leafOf(thing) === 'bars') {
          shutFromAbove(ctx, thing === 'portcullis', goesAcross(joins));
          // Its keyhole: only the game master's map has one.
          if (thing === 'lockedDoor') { disc(ctx, '#15110e', m, m, 5.6); disc(ctx, '#e6c35a', m, m, 4.4); disc(ctx, '#15110e', m, m - 0.8, 1.4); fill(ctx, '#15110e', m - 0.7, m - 0.5, 1.4, 3); }
        } else if (leafOf(thing) === 'swing') swingFromAbove(ctx, goesAcross(joins));
        else if (leafOf(thing) !== 'open') break;
        else if (goesAcross(joins)) { block(ctx, WOOD[0]!, 4, 2, 7, 28, 1.5, 0, 0); block(ctx, WOOD[3]!, 5, 3, 5, 26, 1); disc(ctx, '#e6c35a', 8, 25, 1.2); }
        else { block(ctx, WOOD[0]!, 2, 4, 28, 7, 1.5, 0, 0); block(ctx, WOOD[3]!, 3, 5, 26, 5, 1); disc(ctx, '#e6c35a', 25, 8, 1.2); }
        break;
      case 'pillar': disc(ctx, '#37322c', m, m, 11.5); disc(ctx, '#8b8478', m, m, 9.6); disc(ctx, '#a8a195', m - 1, m - 1, 7); disc(ctx, '#8b8478', m, m, 4); soft(ctx, '#ffffff', m - 3, m - 3.5, 5, 5, 0.3); break;
      case 'fence': {
        const go = joins.some(Boolean) ? joins : [true, true, false, false];
        SIDES4.forEach(([dx, dy], k) => {
          if (!go[k]) return;
          for (const off of [-2, 2]) brush(ctx, WOOD[off < 0 ? 4 : 2]!, 2, m + (dy ? off : 0), m + (dx ? off : 0), m + dx * m + (dy ? off : 0), m + dy * m + (dx ? off : 0));
        });
        block(ctx, WOOD[0]!, m - 4, m - 4, 8, 8, 2, 0, 0);
        block(ctx, WOOD[4]!, m - 3, m - 3, 6, 6, 1.6, 0.2, 0.2);
        break;
      }
      case 'table': {
        box('#2e1d10', 2);
        const [x0, x1] = [left ? 0 : 3.6, right ? S : S - 3.6];
        for (let k = 0; k < 4; k++) {
          const [y0, y1] = [Math.max(k * 8, up ? 0 : 3.6), Math.min(k * 8 + 7.4, down ? S : S - 3.6)];
          fill(ctx, k % 2 ? '#ae814d' : '#bd915c', x0, y0, x1 - x0, y1 - y0);
          fill(ctx, '#d2a56c', x0, y0, x1 - x0, 0.8, 0.7);
        }
        break;
      }
      case 'chair': dot(ctx, WOOD[1]!, 8, 7, 16, 18); dot(ctx, WOOD[4]!, 9, 12, 14, 12); dot(ctx, WOOD[3]!, 9, 17, 14, 1); dot(ctx, WOOD[2]!, 8, 7, 16, 4); break;
      case 'barrel': oval(ctx, '#3f4247', m, m, 11.5); oval(ctx, WOOD[3]!, m, m, 9.5); for (const x of [-5, 0, 5]) dot(ctx, WOOD[1]!, m + x, m - 8, 1, 16); oval(ctx, WOOD[0]!, m + 3, m + 3, 1.5); break;
      case 'crate':
        block(ctx, WOOD[0]!, 3, 3, 26, 26, 2.5, 0, 0);
        for (let k = 0; k < 4; k++) block(ctx, WOOD[k % 2 ? 3 : 2]!, 4, 4 + k * 6, 24, 5.4, 1);
        brush(ctx, WOOD[4]!, 3, 7, 25, 25, 7);
        for (const [x, y, w, h] of [[4, 4, 24, 3], [4, 25, 24, 3], [4, 4, 3, 24], [25, 4, 3, 24]] as const) block(ctx, WOOD[4]!, x, y, w, h, 1, 0.16, 0.2);
        for (const x of [5.5, 26.5]) for (const y of [5.5, 26.5]) disc(ctx, WOOD[1]!, x, y, 0.8);
        break;
      case 'chest': dot(ctx, WOOD[0]!, 3, 7, 26, 18); dot(ctx, WOOD[3]!, 4, 8, 24, 15); dot(ctx, WOOD[4]!, 4, 9, 24, 4); for (const x of [5, 14, 24]) dot(ctx, '#c9a13b', x, 8, 3, 16); dot(ctx, '#e6c35a', 13, 21, 5, 4); break;
      case 'shelf':
        box(WOOD[1]!, 0, WOOD[4]);
        for (let at = 2, i = 0; at < S - 3; i++, at += 4) {
          const color = ['#8c2f2a', '#2f5d7c', '#3f6b3a', '#b08a3a', '#5b3a6e'][Math.floor(chance(i, 4) * 5)]!;
          if (goesAcross(joins)) block(ctx, color, at, 6, 3.4, 20, 1, 0.3, 0.2);
          else block(ctx, color, 6, at, 20, 3.4, 1, 0.3, 0.2);
        }
        break;
      case 'statue': dot(ctx, GREYS[1]!, 3, 3, 26, 26); dot(ctx, GREYS[3]!, 5, 5, 22, 22); oval(ctx, GREYS[2]!, m, m, 10, 5.5); oval(ctx, GREYS[4]!, m, m, 4.5); oval(ctx, GREYS[5]!, m - 1, m - 1, 2.5); break;
      case 'brazier': oval(ctx, '#2c2f34', m, m, 10); oval(ctx, '#6d727b', m, m, 8.5); oval(ctx, '#c4431a', m, m, 6.5); for (let i = 0; i < 9; i++) oval(ctx, i % 2 ? '#ffc14a' : '#ff7a22', m + Math.cos(i * 2.4) * 4, m + Math.sin(i * 2.4) * 4, 1.8); break;
    }
    // What is raised in 3D keeps its edges: there its sides begin.
    return 'block' in THINGS[thing].stands || 'joins' in THINGS[thing].stands ? c : shining(thing, outlined(turn ? turnedDots(c, turn) : c));
  }));
}
const ALONE = [false, false, false, false] as const;
/** How far round its picture from above goes, to look as it does there. */
const roundOn = (s: Scenery, cols: number, x: number, y: number, thing: Thing): number => {
  const [drawn, look] = [drawnLook(thing, x, y), lookOf(s, cols, x, y)];
  return drawn === null || look === null ? 0 : (look - drawn + 8) % 8;
};
/** A thing in the hand that looks that way, on three by three squares. */
export function turnedUrl(thing: Thing, look: number, colors: Colors | null = null): string {
  const dye = dyeOf(thing, colors);
  const key = `turned ${thing} ${look} ${dye?.key ?? ''}`;
  if (!signs.has(key)) signs.set(key, aboveOf(thing, 0, ALONE, { turn: (look - (LOOKS[thing] ?? 0) + 8) % 8, dye }).toDataURL());
  return signs.get(key)!;
}

/** What lies on the ground under something that stands up in 3D. */
const shade = () => once('shade', () => {
  const [c, ctx] = blank(DOTS * 3, DOTS * 3);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if ((x + y) % 2 && Math.hypot(x - c.width / 2, y - c.height / 2) < DOTS * 0.9) dot(ctx, 'rgba(0,0,0,.5)', x, y);
  return c;
});

/** Small copies of pictures; over so many dots all are let go. */
const KEPT = 8e6;
const small = new Map<HTMLCanvasElement, HTMLCanvasElement>();
let held = 0;
function madeSmall(picture: HTMLCanvasElement, width: number): HTMLCanvasElement {
  const was = small.get(picture);
  if (was?.width === width) return was;
  if (held > KEPT) { small.clear(); held = 0; }
  const [c, pen] = canvas(width, (width * picture.height) / picture.width);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, 0, 0, c.width, c.height);
  small.set(picture, c);
  held += c.width * c.height;
  return c;
}

/**
 * Draws a part of the map, its corner at 0,0 and each square `size` wide. What grows over the edge of its square is drawn
 * from the squares around too, so that parts fit together. `raised`: the ground of the 3D view, where things stand up by
 * themselves and leave only their shade. `hatched`: difficult ground has lines over it, where it counts for a rule.
 */
export function drawScenery(ctx: Ctx, s: Scenery, { cols, rows }: { cols: number; rows: number }, part: { x: number; y: number; w: number; h: number }, size: number, { raised = false, hatched = false } = {}) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  ctx.rect(0, 0, part.w * size, part.h * size);
  ctx.clip();
  // Whole dots, also where a square isn't a whole number of them wide.
  const [px, py] = [(x: number) => Math.round((x - part.x) * size), (y: number) => Math.round((y - part.y) * size)];
  const k = size / DOTS;
  // Small whole squares: copied dot for dot.
  const t = ctx.getTransform?.();
  const whole = t?.a === 1 && t.d === 1 && !t.b && !t.c && [size, t.e, t.f].every(Number.isInteger);
  const cut = whole && size < RES ? size : RES;
  const fit = (picture: HTMLCanvasElement, squares: number) => (cut < RES ? madeSmall(picture, squares * cut) : picture);
  // Made once a drawing.
  const tiles = new Map<Ground, HTMLCanvasElement>();
  const tileOf = (g: Ground) => tiles.get(g) ?? tiles.set(g, fit(groundTile(g), spanOf(g))).get(g)!;
  for (let y = part.y; y < Math.min(rows, part.y + part.h); y++) for (let x = part.x; x < Math.min(cols, part.x + part.w); x++) {
    const g = groundAt(s, cols, x, y);
    if (!g) continue;
    const [left, top] = [px(x), py(y)];
    const [wide, tall] = [px(x + 1) - left, py(y + 1) - top];
    /** A part of a ground's picture, given in dots of pens.ts from the corner of this square, at its place. */
    const lay = (ground: Ground, ox: number, oy: number, w: number, h: number) => {
      const [span, f, tile] = [spanOf(ground), cut / DOTS, tileOf(ground)];
      ctx.imageSmoothingEnabled = !(whole && size === cut);
      ctx.drawImage(tile, (x % span) * cut + ox * f, (y % span) * cut + oy * f, w * f, h * f, left + (ox * wide) / DOTS, top + (oy * tall) / DOTS, (w * wide) / DOTS, (h * tall) / DOTS);
      ctx.imageSmoothingEnabled = false;
    };
    lay(g, 0, 0, DOTS, DOTS);
    if (LAID.includes(g)) for (const [dx, dy] of SIDES4) {
      if (groundAt(s, cols, x + dx, y + dy) === g) continue;
      for (const [color, from, thick] of [['#3a0c10', 0, 1], ['#c9a13b', 1, 3], ['#5e4615', 4, 1]] as const) {
        ctx.fillStyle = color;
        const at = (dx || dy) < 0 ? from : DOTS - from - thick;
        if (dx) ctx.fillRect(left + at * k, top, thick * k, DOTS * k);
        else ctx.fillRect(left, top + at * k, DOTS * k, thick * k);
      }
    }
    if (!LOOSE.includes(g)) continue;
    SIDES4.forEach(([dx, dy], side) => {
      const over = groundAt(s, cols, x + dx, y + dy);
      if (!over || LOOSE.indexOf(over) <= LOOSE.indexOf(g)) return;
      /** The edge of the wave, `more` dots further in, from one end of the side to the other. */
      const edge = (more: number) => Array.from({ length: 17 }, (_, i) => {
        const [along, deep] = [i * 2, wave((dx ? y : x) + i / 16, side) + more];
        const [ex, ey] = dx ? [dx < 0 ? deep : DOTS - deep, along] : [along, dy < 0 ? deep : DOTS - deep];
        return [left + (ex * wide) / DOTS, top + (ey * tall) / DOTS] as const;
      });
      const rim = dx < 0 ? [[left, top + tall], [left, top]] : dx > 0 ? [[left + wide, top + tall], [left + wide, top]] : dy < 0 ? [[left + wide, top], [left, top]] : [[left + wide, top + tall], [left, top + tall]];
      // A shade where it ends (inside its square, for parts of a map), then itself.
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, wide, tall);
      ctx.clip();
      stroke(ctx, '#140e08', 2.4 * k, edge(0.6), g === 'water' ? 0.45 : 0.18);
      ctx.restore();
      for (const [more, alpha] of [[1.4, 0.45], [0, 1]] as const) {
        ctx.save();
        ctx.beginPath();
        for (const [px0, py0] of [...edge(more), ...(rim as [number, number][])]) ctx.lineTo(px0, py0);
        ctx.clip();
        ctx.globalAlpha = alpha;
        const deep = 10;
        lay(over, dx > 0 ? DOTS - deep : 0, dy > 0 ? DOTS - deep : 0, dx ? deep : DOTS, dy ? deep : DOTS);
        ctx.restore();
      }
    });
  }
  if (s.rough) {
    const [one, pen] = canvas(RES, RES);
    /** Dots of it for one dot of pens.ts. */
    const fine = RES / DOTS;
    ctx.imageSmoothingEnabled = true;
    for (let y = part.y; y < Math.min(rows, part.y + part.h); y++) for (let x = part.x; x < Math.min(cols, part.x + part.w); x++) {
      const r = roughAt(s, cols, x, y);
      if (!r) continue;
      pen.clearRect(0, 0, RES, RES);
      pen.drawImage(roughTile(r), -(x % ROUGH) * RES, -(y % ROUGH) * RES);
      if (hatched) pen.drawImage(hatching(), 0, 0);
      // It ends unevenly.
      pen.globalCompositeOperation = 'destination-out';
      for (const [dx, dy] of SIDES4) {
        if (roughAt(s, cols, x + dx, y + dy) === r) continue;
        /** So far from the edge, so far along it. */
        const at = (along: number, deep: number): [number, number] => (dx ? [dx < 0 ? deep : RES - deep, along] : [along, dy < 0 ? deep : RES - deep]);
        const edge: [number, number][] = [at(0, -1)];
        for (let i = 0; i <= DOTS; i += 4) edge.push(at(i * fine, chance(Math.floor((dx ? y : x) * DOTS + i) >> 2, dx ? x : y, dx ? 3 + dx : 7 + dy) * 5 * fine));
        edge.push(at(RES, -1));
        shape(pen, '#000000', edge);
      }
      pen.globalCompositeOperation = 'source-over';
      ctx.drawImage(one, px(x), py(y), px(x + 1) - px(x), py(y + 1) - py(y));
    }
    ctx.imageSmoothingEnabled = false;
  }
  // In 3D it is high itself.
  if (s.heights && !raised) for (let y = part.y; y < Math.min(rows, part.y + part.h); y++) for (let x = part.x; x < Math.min(cols, part.x + part.w); x++) {
    const [feet, left, top] = [heightAt(s, cols, x, y), px(x), py(y)];
    const [w, h] = [px(x + 1) - left, py(y + 1) - top];
    if (feet) {
      ctx.fillStyle = feet > 0 ? `rgba(255,240,205,${0.08 + Math.min(30, feet) * 0.007})` : `rgba(8,10,24,${0.2 + Math.min(20, -feet) * 0.015})`;
      ctx.fillRect(left, top, w, h);
    }
    for (const [dx, dy] of SIDES4) {
      const [nx, ny] = [x + dx, y + dy];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const other = heightAt(s, cols, nx, ny);
      if (other === feet) continue;
      /** Along the edge from `i`, so many dots, from so far in to so far in. */
      const band = (color: string, i: number, long: number, from: number, to: number) => {
        ctx.fillStyle = color;
        const at = (dx || dy) < 0 ? from : DOTS - to;
        if (dx) ctx.fillRect(left + at * k, top + i * k, (to - from) * k, long * k);
        else ctx.fillRect(left + i * k, top + at * k, long * k, (to - from) * k);
      };
      if (feet > other) {
        band('rgba(20,14,8,.85)', 0, DOTS, 0, 1.5);
        band('rgba(255,245,215,.5)', 0, DOTS, 1.5, 3);
      } else {
        // Its shade, longer on the side away from the light, and strokes that point down.
        const long = (dx || dy) < 0 ? 9 : 5;
        for (let n = 0; n < 3; n++) band('rgba(0,0,0,.17)', 0, DOTS, 0, long * (1 - n / 3));
        for (let i = 2; i < DOTS; i += 5) band('rgba(20,14,8,.7)', i, 1.5, 0, 4 + (i % 2) * 3);
      }
    }
  }
  for (const l of largesOf(s, cols)) {
    const { piece } = l;
    // A picture that has to be fetched first: the flat map lays it over this one, and the 3D scene has it by itself.
    if (isOwn(piece)) continue;
    if (l.x >= part.x + part.w || l.y >= part.y + part.h || l.x + l.w <= part.x || l.y + l.h <= part.y) continue;
    const [left, top] = [px(l.x), py(l.y)];
    const [w, h] = [px(l.x + l.w) - left, py(l.y + l.h) - top];
    // In 3D a bridge is over the ground and leaves its shade there.
    if (raised && isDeck(piece)) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(left, top, w, h); }
    else ctx.drawImage(largeAbove(piece, l.turn, raised, dyeOf(piece, colorsAt(s, cols, l.x, l.y))), left, top, w, h);
  }
  const crown = (t: Thing) => t === 'tree' || t === 'pine' || t === 'deadTree' || t === 'palmTree' || t === 'bubbleTree';
  const over = (test: (t: Thing) => boolean) => {
    for (let y = Math.max(0, part.y - 1); y < Math.min(rows, part.y + part.h + 1); y++) for (let x = Math.max(0, part.x - 1); x < Math.min(cols, part.x + part.w + 1); x++) {
      const thing = thingAt(s, cols, x, y);
      if (!thing || !test(thing)) continue;
      // The sill of a way is on the ground in 3D too.
      const stands = raised && 'tall' in THINGS[thing].stands && !isWay(thing);
      // Under a crown the shade is as wide as it; small things have less, or it would look like the foot of them from above.
      const reach = stands ? Math.min(1, (FRONTS[thing]?.wide ?? 0) * (crown(thing) ? 0.5 : 0.36)) : 1;
      if (!reach) continue;
      const [at, big] = [(px(x) + px(x + 1)) / 2, size * 3 * reach];
      const beside = isWay(thing) ? wallOf(s, cols, x, y) : null;
      const painted = { dye: dyeOf(thing, colorsAt(s, cols, x, y)), turn: roundOn(s, cols, x, y, thing), ...(beside && { wall: beside.wall, wallDye: dyeOf(beside.wall, beside.colors) }) };
      // Finer dots than the map has: without smoothing each second one is left out, and thin lines break.
      ctx.imageSmoothingEnabled = !stands && SMOOTH_ABOVES.includes(thing);
      const picture = stands ? shade() : aboveOf(thing, shapeOf(thing, x, y), joinsOf(s, cols, x, y, thing), painted);
      ctx.drawImage(ctx.imageSmoothingEnabled ? fit(picture, 3) : picture, at - big / 2, (py(y) + py(y + 1)) / 2 - big / 2, big, big);
    }
  };
  // The crowns of trees over everything else.
  over((t) => !crown(t));
  over(crown);
  ctx.imageSmoothingEnabled = false;
  // For the game master alone, the only one who has them.
  if (s.secret && !raised) for (let y = part.y; y < Math.min(rows, part.y + part.h); y++) for (let x = part.x; x < Math.min(cols, part.x + part.w); x++) if (secretAt(s, cols, x, y)) secretMark(ctx, px(x), py(y), px(x + 1) - px(x));
  ctx.restore();
}

/** A door drawn in dashes over its wall. */
function secretMark(ctx: Ctx, x: number, y: number, size: number) {
  ctx.save();
  const [left, top, w, h] = [x + size * 0.24, y + size * 0.12, size * 0.52, size * 0.76];
  ctx.fillStyle = 'rgba(12,10,20,.55)';
  ctx.fillRect(left, top, w, h);
  ctx.strokeStyle = '#ffd34a';
  ctx.lineWidth = Math.max(1, size / 16);
  ctx.setLineDash([size / 8, size / 12]);
  ctx.strokeRect(left, top, w, h);
  ctx.fillStyle = '#ffd34a';
  ctx.fillRect(left + w * 0.7, top + h * 0.48, size / 12, size / 12);
  ctx.restore();
}

/** Ground that goes up to a step, or down into a pit; level for 0. */
const heightPicture = (feet: number) => once(`height ${feet}`, () => {
  const [c, ctx] = blank(64, 64);
  const [level, step] = [feet < 0 ? 22 : 50, Math.round((Math.abs(feet) / (feet < 0 ? 20 : 30)) * 26 + (feet ? 8 : 0))];
  const land = (x: number, y: number, w: number) => { ctx.drawImage(earthPicture(), 0, 0, w, 64 - y, x, y, w, 64 - y); dot(ctx, '#55793a', x, y, w, 5); dot(ctx, '#77994a', x, y, w, 2); };
  land(0, level, 64);
  if (feet > 0) land(18, level - step, 46);
  if (feet < 0) { ctx.clearRect(16, level, 32, step); land(16, level + step, 32); }
  return c;
});

export function secretSign(): string {
  let url = signs.get('secret');
  if (!url) {
    const [c, ctx] = blank(64, 64);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pictureFor('wall'), 0, 0, 64, 64);
    secretMark(ctx, 0, 0, 64);
    signs.set('secret', (url = c.toDataURL()));
  }
  return url;
}
/** A small picture for the Build palette. */
export function signOf(what: Thing | Ground | Rough | Large | number, kind: 'thing' | 'ground' | 'rough' | 'height' | 'large', colors: Colors | null = null): string {
  const dye = kind === 'thing' || kind === 'large' ? dyeOf(what as Thing | Large, colors) : null;
  const key = `${kind} ${what} ${dye?.key ?? ''}`;
  let url = signs.get(key);
  if (!url) {
    const picture = kind === 'ground' ? groundPicture(what as Ground, 1) : kind === 'rough' ? roughTile(what as Rough) : kind === 'height' ? heightPicture(what as number) : kind === 'large' ? largeAbove(what as Large, 0, false, dye) : pictureFor(what as Thing, colors);
    const [c, ctx] = blank(64, 64);
    ctx.imageSmoothingEnabled = kind === 'ground' || picture.width > 128 || SMOOTH_ABOVES.includes(what as Thing);
    if (kind === 'ground') ctx.drawImage(picture, 0, 0, RES, RES, 0, 0, 64, 64);
    else if (kind === 'rough') ctx.drawImage(picture, 0, 0, RES, RES, 0, 0, 64, 64);
    else {
      const k = Math.min(64 / picture.width, 64 / picture.height, 2);
      ctx.drawImage(picture, (64 - picture.width * k) / 2, 64 - picture.height * k - (64 - picture.height * k) / 2, picture.width * k, picture.height * k);
    }
    signs.set(key, (url = c.toDataURL()));
  }
  return url;
}
const signs = new Map<string, string>();
function pictureFor(thing: Thing, colors: Colors | null = null): HTMLCanvasElement {
  const dye = dyeOf(thing, colors);
  const front = frontOf(thing, 0, colors);
  if (front) return front.picture;
  const { stands } = THINGS[thing];
  if ('block' in stands && stands.side && (stands.block > 1 || thing === 'crate') && thing !== 'pillar') {
    // As wide as it is high, by going on to the side.
    const side = sidePicture(stands.side, dye);
    if (side.height === side.width) return side;
    if (side.height < side.width) {
      const [c, ctx] = canvas(side.height, side.height);
      ctx.drawImage(side, 0, 0);
      return c;
    }
    const [c, ctx] = blank(side.height, side.height);
    for (let x = 0; x < side.height; x += side.width) ctx.drawImage(side, x, 0);
    return c;
  }
  if (isWay(thing)) return wayPicture(thing, dye);
  if (thing === 'fence') {
    const [c, ctx] = canvas(86, 60);
    for (const x of [0, 40]) ctx.drawImage(railingOf(thing, colors)!, x, 0);
    ctx.drawImage(postPicture(dye), 0, 0, 6, 60, 80, 0, 6, 60);
    return c;
  }
  const railing = railingOf(thing, colors);
  if (railing) {
    const [c, ctx] = canvas(82, railing.height);
    for (const x of [0, 40]) ctx.drawImage(railing, x, 0);
    return c;
  }
  const above = aboveOf(thing, 0, ALONE, { dye });
  const size = above.width / 3;
  const [c, ctx] = canvas(size, size);
  ctx.drawImage(above, -size, -size);
  return c;
}
/** What is in the gap of a way: a door standing open or shut, bars, two short leaves that anybody pushes open, or nothing. */
const LEAVES: Record<Way, 'open' | 'shut' | 'bars' | 'swing' | null> = { doorway: 'open', openDoor: 'open', door: 'shut', lockedDoor: 'shut', portcullis: 'bars', openPortcullis: null, swingDoors: 'swing' };
export const leafOf = (way: Way) => LEAVES[way];
/** A gap in a wall, and what shuts it. */
function wayPicture(way: Way, dye: Dye | null): HTMLCanvasElement {
  const [c, ctx] = blank(64, 64);
  ctx.drawImage(brickPicture(), 0, 0, 64, 64);
  dot(ctx, '#15110e', 14, 10, 36, 54);
  const leaf = leafOf(way);
  if (leaf === 'shut' || leaf === 'bars') ctx.drawImage(leaf === 'shut' ? doorPicture(dye) : dyed(dye, portcullisPicture), 0, 0, 72, 108, 14, 10, 36, 54);
  if (leaf === 'swing') ctx.drawImage(dyed(dye, swingPicture), 0, 0, 72, 168, 14, 10, 36, 54);
  return c;
}

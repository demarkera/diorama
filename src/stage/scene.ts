/** The film's picture: the map raised into a place (mapRelief), the sprites in it, the camera and what the blows look like. */
import * as THREE from 'three';
import { FEET_PER_CELL, tokenCells } from '../core/cells.js';
import { FINE, floorAt, type Made, type Relief } from '../core/mapRelief.js';
import { areaMiddle, areaPoint, edgeOf, runsOut, type Area } from '../core/area.js';
import { withHeroes, type Actor, type Beat, type Recap, type Style } from '../core/story.js';
import { LANDS, middle, type OnStage, type Scene } from '../core/recapFilm.js';
import type { OwnByNumber } from '../core/ownThings.js';
import { isWay, thingAt, type Scenery } from '../core/scenery.js';
import { dyeOf } from './dye.js';
import { sceneryOnStage } from './scenery3d.js';
import { brickPicture, earthPicture, sidePicture, sideSize } from './sceneryArt.js';
import { aboveGround, insideHall, solid, type Cam } from './viewCamera.js';
import { cutter } from './cutter.js';
import { HOURS, VOID, type Hour } from './hours.js';
import type { CutAway } from './thirdPerson.js';
import { marksOnStage, type Mark } from './marksOnStage.js';
import { photosTaken } from './figures/built.js';
import { filtered, photosReady } from './figures/kit.js';
import { CASTERS_ONLY, castersIn } from './shadows.js';
import { sideSeen, wayOf } from '../core/facing.js';
import { CELL_H, FLOOR } from '../core/spriteSheet.js';
import { actAt, doesOf, HIGH as FIGURE_HIGH, LEAVES, stanceOfAct, PHOTO_H, PHOTO_W, STEPS, type Act, type Figure, type Stance, under } from './figures/index.js';
import { weaponOfStrike, type Weapon } from '../core/weaponNames.js';
import { isShot } from './people.js';
import { FRAME_SHAPE, frameOf, posedShown, sideShown, SIZES, stanceOf, swungFor, usesThing, type Magic, type Sprite } from './sprites.js';

/** Drawn this small and shown large: the look of an old 3D game, and quick on any computer. */
const WIDE = 480;
const HIGH = 270;

const STYLE_COLORS: Record<Style, [string, string]> = {
  slash: ['#ffffff', '#c9d4e2'], pierce: ['#ffffff', '#c9d4e2'], blunt: ['#ffe9b0', '#c9a24a'], claw: ['#ff5a4a', '#8a1420'], arrow: ['#e8d3a8', '#8a5a2c'], throw: ['#e8e8e8', '#9a9a9a'],
  fire: ['#ffd34a', '#ff5a1f'], cold: ['#e6fbff', '#5bc0eb'], lightning: ['#ffffff', '#7fb4ff'], acid: ['#d8ff5a', '#5fae1f'], poison: ['#a5e05a', '#3f7d2a'],
  radiant: ['#fff7c9', '#ffd34a'], necrotic: ['#9be08a', '#3a1f4a'], force: ['#e3c9ff', '#8a5bff'], psychic: ['#ffb3f2', '#b13fd6'], thunder: ['#dfe9ff', '#6f8fd6'], magic: ['#d9c9ff', '#6f5bff'], heal: ['#e9ffd1', '#5fd67a'],
};
const MELEE = new Set<Style>(['slash', 'pierce', 'blunt', 'claw']);
/** Everything else is magic, whether the log has it as a spell or as an attack. */
/** Who strikes with one of these in a magic way casts. */
const STAVES = new Set<Weapon>(['staff', 'quarterstaff', 'crook', 'skullStaff', 'gravityStaff']);
const isMagic = (style: Style) => !MELEE.has(style) && style !== 'arrow' && style !== 'throw';

/** The same "chance" for the same numbers, every time: a film must not change when it is played again. */
const chance = (...n: number[]) => {
  const v = Math.sin(n.reduce((a, x, i) => a + x * [127.1, 311.7, 74.7, 269.5][i % 4]!, 0.5)) * 43758.5453;
  return v - Math.floor(v);
};
/** How much of a frame is under the feet. */
const UNDER_FEET = 1 - FLOOR / CELL_H;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Rectangles that cover every sample with the same value, as few as a simple sweep finds. */
function rectangles(w: number, h: number, valueAt: (x: number, y: number) => number | null): { x: number; y: number; w: number; h: number; value: number }[] {
  const out = [];
  const done = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (done[y * w + x]) continue;
    const value = valueAt(x, y);
    if (value === null) continue;
    let rw = 1;
    while (x + rw < w && !done[y * w + x + rw] && valueAt(x + rw, y) === value) rw++;
    let rh = 1;
    grow: while (y + rh < h) {
      for (let k = 0; k < rw; k++) if (done[(y + rh) * w + x + k] || valueAt(x + k, y + rh) !== value) break grow;
      rh++;
    }
    for (let j = 0; j < rh; j++) done.fill(1, (y + j) * w + x, (y + j) * w + x + rw);
    out.push({ x, y, w: rw, h: rh, value });
  }
  return out;
}

/** Added to the height of a wall's top, to tell it from a hill's as high. */
const TOP_OF_WALL = 1000;

class Faces {
  private at: number[] = [];
  private uv: number[] = [];
  private tint: number[] = [];
  /** Four corners in order, and where each is in the picture. */
  add(corners: [number, number, number][], uv: [number, number][], light: number) {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.at.push(...corners[i]!);
      this.uv.push(...uv[i]!);
      this.tint.push(light, light, light);
    }
  }
  mesh(material: THREE.Material): THREE.Mesh {
    return new THREE.Mesh(this.geometry(), material);
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.tint, 3));
    return g;
  }
}

/** Lines between the squares, as thin near as far, fading where they would run together, and what is drawn on the ground; not on what stands upright. */
const withGrid = (own: Record<string, THREE.IUniform>) => (shader: { uniforms: Record<string, THREE.IUniform>; vertexShader: string; fragmentShader: string }) => {
  Object.assign(shader.uniforms, own);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;\nuniform sampler2D drawn;\nuniform vec2 squares;\nuniform float lines;')
    .replace('#include <map_fragment>', `#include <map_fragment>
      vec3 upwards = normalize(cross(dFdx(vSpot), dFdy(vSpot)));
      if (abs(upwards.y) > 0.9) {
        vec2 wide = fwidth(vSpot.xz);
        vec2 off = abs(fract(vSpot.xz - 0.5) - 0.5) / max(wide, vec2(1e-5));
        vec2 line = (1.0 - min(off, 1.0)) * clamp(1.2 - wide * 3.0, 0.0, 1.0);
        // Dark on snow and sand, light on the rest.
        vec3 ink = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) > 0.4 ? vec3(0.0) : vec3(1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, ink, max(line.x, line.y) * 0.3 * lines);
        vec4 over = texture2D(drawn, vec2(vSpot.x / squares.x, 1.0 - vSpot.z / squares.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, over.rgb, over.a);
      }`);
};

/** Dots, large from near; `smooth`: without ragged edges from far, and from near where it has the dots for it. */
function pixels(c: HTMLCanvasElement, smooth = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = smooth && c.width > PHOTO_W ? THREE.LinearFilter : THREE.NearestFilter;
  t.minFilter = smooth ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
  t.generateMipmaps = smooth;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Trees from the side: leaves in clumps, dark between them; in greys, for the map's own colour to tint. */
function leafPicture(): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4c4c4c';
  ctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 90; i++) {
    const [x, y, s] = [Math.floor(chance(i, 1) * 64), Math.floor(chance(i, 2) * 64), 4 + Math.floor(chance(i, 3) * 6)];
    const v = 95 + Math.floor(chance(i, 4) * 110);
    // Round clumps, lit from above, and going on over the edge.
    for (const dx of [0, -64]) for (const dy of [0, -64]) for (let k = 0; k < s; k++) {
      const wide = Math.round(Math.sqrt(1 - ((k - s / 2) / (s / 2)) ** 2) * s);
      const w = Math.round(v * (1.1 - (k / s) * 0.6));
      ctx.fillStyle = `rgb(${w},${w},${w})`;
      ctx.fillRect(x + dx - (wide >> 1), y + dy + k, wide, 1);
    }
  }
  return c;
}

/** The shine round a fire, or a white one for a lamp to color. */
function glowPicture(white = false): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const ctx = c.getContext('2d')!;
  const shine = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, colour, pale] of [[0, 'rgba(255,190,110,.9)', '.8'], [0.25, 'rgba(255,140,50,.35)', '.3'], [1, 'rgba(255,90,20,0)', '0']] as const) shine.addColorStop(at, white ? `rgba(255,255,255,${pale})` : colour);
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function flamePicture(step: number): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 16, height: 24 });
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) {
    const up = 1 - y / 24;
    const sway = Math.sin(up * 5 + step * 2.1) * 2.4 * up;
    const wide = 6.5 * Math.sqrt(1 - up) * (0.6 + 0.4 * Math.min(1, (24 - y) / 6)) - chance(x, y, step) * 1.4;
    const off = Math.abs(x - 7.5 - sway);
    if (off > wide) continue;
    ctx.fillStyle = off < wide * 0.35 && up < 0.5 ? '#fff6c0' : off < wide * 0.7 ? '#ffb52e' : '#f0541e';
    ctx.fillRect(x, y, 1, 1);
  }
  return c;
}

export interface Stage {
  /** Draws a moment into the small picture: as the film looks at it, or from a camera of one's own. `near`: that camera comes closer rather than look through a wall. True while something built still waits for its photos: drawn again, it looks better. */
  draw(scene: Scene, second: number, own?: Cam, near?: boolean, marks?: readonly Mark[]): boolean;
  /** Who will strike whom, as far as it is known: the photos of that attack are taken now, one at a time, and not in the middle of it. Null: nobody. */
  ready(next: { who: string; target: string } | null): void;
  /** Takes all the photos that are still to be taken, before a video begins. */
  settle(): void;
  /** What is drawn on the ground, all over the map; null for nothing. Again after each change of that canvas. */
  onGround(canvas: HTMLCanvasElement | null): void;
  /** Whom a click at this place of the picture meets, 0 to 1 across and down; else the place on the ground. */
  pick(x: number, y: number): { who: string } | { x: number; y: number } | null;
  /** The place on the map there, whoever stands before it; null off the map. */
  spotUnder(x: number, y: number): { x: number; y: number } | null;
  /** How the film looks at a moment. */
  filmView(scene: Scene): Cam;
  canvas: HTMLCanvasElement;
  /** How high the feet are of who stands there, so many squares wide. */
  footing(at: { x: number; y: number }, squares: number): number;
  /** Where a place in the hall is on the picture, 0 to 1 across and down; null when it is behind the camera. `z`: over the ground there, or over the feet of who stands there so many `squares` wide. */
  onScreen(x: number, y: number, z: number, squares?: number): { x: number; y: number } | null;
  topOf(id: string): number;
  /** How far of that is air under their feet. */
  liftOf(id: string): number;
  /** The top of their head on the picture, as they were last drawn: also when they lean back or stand tall in the air. */
  headOf(id: string): { x: number; y: number } | null;
  /** Who can be on it from now on: a live table's people come and go. */
  setCast(cast: readonly { actor: Actor; sprite: Sprite }[]): void;
  /** The place again, of the same map: other fog, something built, or floor where somebody stands. The map's picture may have been painted on. */
  raise(relief: Relief, scenery: Scenery | null, repainted: boolean, own: OwnByNumber): void;
  resize(wide: number, high: number): void;
  /** `degrees` from the top to the bottom of the picture, 52 without a word: an upright phone needs more to show the same squares. `up`: the picture is moved up by this part of its height, so that what it looks at stands clear of a panel below. */
  lens(degrees: number, up?: number): void;
  /** The lines of the squares on and off, in a stage that was built with `grid`: on for a fight, off for a walk. */
  showGrid(on: boolean): void;
  /** For a camera behind somebody (thirdPerson.ts), with each picture: the upper part of a wall between the eye and those it must show is left out. Null: all walls are whole. */
  cutAway(view: CutAway | null): void;
  /** The sky and how much light there is; `room`: with a roof or rock over it, there is no sky. Lamps and fires keep theirs. */
  hour(now: Hour, room?: boolean): void;
  /** The scene itself, for things of one's own: the map's x and y are its x and z, and y is up. Take out what you put in before `dispose`. */
  world: THREE.Scene;
  /** What hangs on a wall goes with the part of it that is cut away. */
  cutsWith(material: THREE.Material): void;
  /** How many milliseconds the last picture takes with all its shadows, waiting for the graphics card: an app that finds it slow builds a stage without `shadows`. Draw once before. */
  cost(): number;
  dispose(): void;
}

export function buildStage({ recap, relief: first, scenery: built = null, own, map, cols, rows, sprites, grid = false, shadows = false }: { /** Figures and built things throw a shadow, the sun is warm, fires glow and the ground is rough. A device without a graphics card is too slow for it. */ shadows?: boolean; /** What the game master built; it is in the relief and painted on the map already. */ scenery?: Scenery | null; /** The game master's own things in it. */ own?: OwnByNumber; /** The lines of the squares, on the ground and on what stands on it. */ grid?: boolean; recap: Recap; relief: Relief; map: HTMLCanvasElement; cols: number; rows: number; sprites: Map<string, Sprite> }): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: shadows, preserveDrawingBuffer: true });
  if (shadows) {
    renderer.shadowMap.enabled = true;
    // Only when somebody moved: they cost as much as all the rest.
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = THREE.NeutralToneMapping;
  }
  renderer.setPixelRatio(1);
  renderer.setSize(WIDE, HIGH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const world = new THREE.Scene();
  world.background = new THREE.Color('#050407');
  const haze = new THREE.Fog('#050407', 14, 34);
  world.fog = haze;
  const camera = new THREE.PerspectiveCamera(52, WIDE / HIGH, 0.1, 80);
  const trash: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(t: T) => (trash.push(t), t);

  // ---- the place ----
  let relief = first;
  const { width: rw, height: rh } = first;
  /** What stands on the floor there. */
  const stands = (x: number, y: number) => {
    const [fx, fy] = [Math.floor(x * FINE), Math.floor(y * FINE)];
    return fx < 0 || fy < 0 || fx >= rw || fy >= rh ? 0 : relief.heights[fy * rw + fx]!;
  };
  const ground = (x: number, y: number) => floorAt(relief, x, y) + stands(x, y);
  /** Where somebody has their feet: on a table, but in a wall's place on the floor. */
  const standAt = (x: number, y: number) => {
    const deck = relief.decks?.get(`${Math.floor(x)},${Math.floor(y)}`);
    if (deck !== undefined) return deck;
    const on = stands(x, y);
    return floorAt(relief, x, y) + (on < 1 ? on : 0);
  };
  /** The highest of what a creature stands on, or half of a large one would be in the hill or in the bed. */
  const footing = (at: { x: number; y: number }, squares: number) => {
    let z = standAt(at.x, at.y);
    if (squares > 1) for (let j = 0; j < squares; j++) for (let i = 0; i < squares; i++) z = Math.max(z, standAt(at.x - squares / 2 + i + 0.5, at.y - squares / 2 + j + 0.5));
    return z;
  };
  const seenAt = (fx: number, fy: number) => !relief.hidden(fx / FINE, fy / FINE);
  /** Lit as it was painted: what is dark lies deeper. */
  const holes = cutter();
  const surface = (t: THREE.Texture) => {
    const made = keep(new THREE.MeshLambertMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, ...(shadows && { bumpMap: t, bumpScale: 1.6 }) }));
    holes.add(made);
    return made;
  };
  const picture = keep(filtered(pixels(map)));
  const shown = surface(picture);
  const blank = () => pixels(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));
  const drawn: THREE.IUniform<THREE.CanvasTexture> = { value: blank() };
  // Where a player sees no ground there is still what was drawn over it, as on the flat map.
  const over = new THREE.Mesh(new THREE.BufferGeometry(), keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })));
  over.visible = false;
  if (grid) world.add(over);
  const lines = { value: 1 };
  if (grid) shown.onBeforeCompile = withGrid({ drawn, lines, squares: { value: new THREE.Vector2(cols, rows) } });
  const brick = keep(pixels(relief.leafy ? leafPicture() : brickPicture()));
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  // The walls take the map's own colour, brought up: maps draw them near black.
  const wallTint = () => {
    const tint = new THREE.Color(0, 0, 0);
    const { data } = map.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, map.width, map.height);
    let n = 0;
    const { heights } = relief;
    for (let i = 0; i < heights.length; i += 7) if (heights[i]! >= 1 && !relief.sides?.[i]) {
      const px = Math.floor((((i % rw) + 0.5) / rw) * map.width);
      const py = Math.floor(((Math.floor(i / rw) + 0.5) / rh) * map.height);
      const o = (py * map.width + px) * 4;
      tint.r += data[o]!; tint.g += data[o + 1]!; tint.b += data[o + 2]!;
      n++;
    }
    const top = Math.max(tint.r, tint.g, tint.b, 1);
    if (n) tint.multiplyScalar(0.95 / top); else tint.set(0.8, 0.76, 0.7);
    return tint;
  };
  const wall = surface(brick);

  /** The surface of a side, made for the first that has it. */
  const surfaces = new Map<HTMLCanvasElement, ReturnType<typeof surface>>();
  const placed = ({ side, of, colors }: Made) => {
    const picture = sidePicture(side, of ? dyeOf(of, colors) : null);
    let made = surfaces.get(picture);
    if (!made) {
      const t = keep(filtered(pixels(picture)));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      surfaces.set(picture, (made = surface(t)));
    }
    return made;
  };
  const earth = keep(pixels(earthPicture()));
  earth.wrapS = earth.wrapT = THREE.RepeatWrapping;
  const cliff = surface(earth);
  let ground3d: THREE.Mesh[] = [];
  const uvAt = (fx: number, fy: number): [number, number] => [fx / rw, 1 - fy / rh];
  const raise = (now: Relief) => {
    relief = now;
    const { heights, floor } = relief;
    wall.color.copy(wallTint());
    const flat = new Faces();
    const bricks = new Faces();
    const kinds = relief.made ?? [];
    const sides = kinds.map(() => new Faces());
    const cliffs = new Faces();
    const floorOf = (fx: number, fy: number) => (floor ? floor[Math.floor(fy / FINE) * cols + Math.floor(fx / FINE)]! : 0);
    const sideAt = (fx: number, fy: number) => relief.sides?.[fy * rw + fx] ?? 0;
    /** The light on a sample: less where only the game master sees. */
    const lit = (fx: number, fy: number) => (relief.dim?.(fx / FINE, fy / FINE) ? 0.3 : 1);
    for (const part of relief.dim ? [1, 0.3] : [1]) for (const r of rectangles(rw, rh, (x, y) => {
      if (!seenAt(x, y) || lit(x, y) !== part) return null;
      const on = heights[y * rw + x]!;
      return floorOf(x, y) + on + (on >= 1 ? TOP_OF_WALL : 0);
    })) {
      const walled = r.value > TOP_OF_WALL / 2;
      const [x0, x1, z0, z1, top] = [r.x / FINE, (r.x + r.w) / FINE, r.y / FINE, (r.y + r.h) / FINE, r.value - (walled ? TOP_OF_WALL : 0)];
      // Long floors are cut up, so that a torch lights the part it is near.
      flat.add([[x0, top, z0], [x0, top, z1], [x1, top, z1], [x1, top, z0]], [uvAt(r.x, r.y), uvAt(r.x, r.y + r.h), uvAt(r.x + r.w, r.y + r.h), uvAt(r.x + r.w, r.y)], (walled ? 0.55 : 1) * part);
    }
    /** Null where there is nothing to see: off the map, or under the fog. */
    const heightAt = (x: number, y: number) => (x < 0 || y < 0 || x >= rw || y >= rh || !seenAt(x, y) ? null : floorOf(x, y) + heights[y * rw + x]!);
    /** The upright faces between two samples of different height, joined along the line they stand on. */
    const upright = (lines: number, long: number, pair: (line: number, k: number) => [number | null, number | null], place: (line: number, k: number) => [number, number], into: (line: number, k: number) => [number, number]) => {
      for (let l = 0; l <= lines; l++) {
        for (let k = 0; k < long; ) {
          const [one, other] = pair(l, k);
          // Beside nothing a hill goes down to where the map lies, and a pit has no side.
          const a = one ?? Math.min(0, other ?? 0);
          const b = other ?? Math.min(0, one ?? 0);
          if (a === b) {
            k++;
            continue;
          }
          const from = a > b ? into(l - 1, k) : into(l, k);
          const dark = lit(...from);
          const made = sideAt(...from);
          const foot = floorOf(...from);
          const same = (n: number) => {
            const of = a > b ? into(l - 1, n) : into(l, n);
            return pair(l, n)[0] === one && pair(l, n)[1] === other && lit(...of) === dark && sideAt(...of) === made && floorOf(...of) === foot;
          };
          let end = k + 1;
          while (end < long && end - k < FINE * 4 && same(end)) end++;
          const [ax, az] = place(l, k);
          const [bx, bz] = place(l, end);
          const [low, hi] = [Math.min(a, b), Math.max(a, b)];
          if (low < foot) cliffs.add([[ax / FINE, low, az / FINE], [bx / FINE, low, bz / FINE], [bx / FINE, foot, bz / FINE], [ax / FINE, foot, az / FINE]], [[k / FINE / 2, low / 2], [end / FINE / 2, low / 2], [end / FINE / 2, foot / 2], [k / FINE / 2, foot / 2]], (az === bz ? 0.9 : 0.7) * dark);
          // And what stands on it.
          const lo = Math.max(low, foot);
          if (hi > lo) {
            const corners: [number, number, number][] = [[ax / FINE, lo, az / FINE], [bx / FINE, lo, bz / FINE], [bx / FINE, hi, bz / FINE], [ax / FINE, hi, az / FINE]];
            if (made) {
              const { long, tall: high } = sideSize(kinds[made - 1]!.side);
              sides[made - 1]!.add(corners, [[k / FINE / long, (lo - foot) / high], [end / FINE / long, (lo - foot) / high], [end / FINE / long, (hi - foot) / high], [k / FINE / long, (hi - foot) / high]], (az === bz ? 0.85 : 0.68) * dark);
            } else if (hi - foot >= 1) {
              const u = (end - k) / FINE;
              const at = k / FINE;
              bricks.add(corners, [[at / 1.6, (lo - foot) / 1.6], [(at + u) / 1.6, (lo - foot) / 1.6], [(at + u) / 1.6, (hi - foot) / 1.6], [at / 1.6, (hi - foot) / 1.6]], (az === bz ? 0.85 : 0.68) * dark);
            } else {
              // A thing's side has the colour of its edge.
              const side = a > b ? -1 : 0;
              const [ux, uy] = into(l + side, k);
              const [vx, vy] = into(l + side, end - 1);
              const [u, v] = [uvAt(ux + 0.5, uy + 0.5), uvAt(vx + 0.5, vy + 0.5)];
              flat.add(corners, [u, v, v, u], (az === bz ? 0.62 : 0.48) * dark);
            }
          }
          k = end;
        }
      }
    };
    upright(rh, rw, (l, k) => [heightAt(k, l - 1), heightAt(k, l)], (l, k) => [k, l], (l, k) => [k, l]);
    upright(rw, rh, (l, k) => [heightAt(l - 1, k), heightAt(l, k)], (l, k) => [l, k], (l, k) => [l, k]);
    for (const m of ground3d) {
      m.geometry.dispose();
      world.remove(m);
    }
    ground3d = [flat.mesh(shown), bricks.mesh(wall), cliffs.mesh(cliff), ...sides.map((f, i) => f.mesh(placed(kinds[i]!)))];
    for (const m of ground3d) {
      m.geometry.computeVertexNormals();
      m.castShadow = m.receiveShadow = shadows;
      world.add(m);
    }
  };
  /** Under the fog of whoever sees none of the ground there. */
  const unseen = () => {
    const faces = new Faces();
    if (grid) for (const r of rectangles(cols, rows, (x, y) => (relief.hidden(x + 0.5, y + 0.5) ? 0 : null))) {
      const [x0, x1, z0, z1] = [r.x, r.x + r.w, r.y, r.y + r.h];
      faces.add([[x0, 0, z0], [x0, 0, z1], [x1, 0, z1], [x1, 0, z0]], [[x0 / cols, 1 - z0 / rows], [x0 / cols, 1 - z1 / rows], [x1 / cols, 1 - z1 / rows], [x1 / cols, 1 - z0 / rows]], 1);
    }
    over.geometry.dispose();
    over.geometry = faces.geometry();
  };
  raise(first);
  unseen();
  const casters = shadows ? castersIn(world) : null;
  if (casters) renderer.domElement.addEventListener('webglcontextrestored', casters.changed);
  const things = sceneryOnStage(world, casters);
  things.set(built, cols, rows, first, own);

  // ---- light ----
  if (shadows) {
    world.add(new THREE.HemisphereLight('#a9b4d4', '#5a4a40', 1.75));
    const sun = keep(new THREE.DirectionalLight('#fff0d8', 3.3));
    // One light for the whole map, from so far that the farthest corner is before it.
    // Who stands on a cliff at the far edge is above it.
    const [half, off, HIGHEST] = [Math.hypot(cols, rows) / 2 + 1, Math.hypot(cols, rows) / 2 + 12, 6];
    sun.target.position.set(cols / 2, 0, rows / 2);
    sun.position.set(-8, 17, 7).setLength(off).add(sun.target.position);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half + HIGHEST, bottom: -half, near: 1, far: off * 2 });
    sun.shadow.camera.layers.enable(CASTERS_ONLY);
    Object.assign(sun.shadow, { bias: -0.03 / (off * 2), normalBias: 0.02, radius: 2.5 });
    world.add(sun, sun.target);
  } else {
    const moon = new THREE.DirectionalLight('#cfd8ff', 1.1);
    moon.position.set(-6, 14, 9);
    world.add(new THREE.AmbientLight('#fff1dd', 2.5), moon);
  }
  /** The light of the sky, as strong as it is by day. */
  const daylight = world.children.flatMap((o) => (o instanceof THREE.AmbientLight || o instanceof THREE.HemisphereLight || o instanceof THREE.DirectionalLight ? [{ lamp: o as THREE.Light, full: o.intensity }] : []));
  const halo = shadows ? keep(new THREE.SpriteMaterial({ map: keep(new THREE.CanvasTexture(glowPicture())), opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })) : null;
  const gleam = keep(new THREE.CanvasTexture(glowPicture(true)));
  const flames = [0, 1, 2, 3].map((s) => keep(pixels(flamePicture(s))));
  const pane = keep(new THREE.PlaneGeometry(2, 2));
  const fireOf = ({ x, y, power, z = 0, tall = 0.5 + power * 0.7, glow, of, in: within, looks, colors }: Relief['lights'][number], i: number) => {
    // Painted, it shines in that color.
    const lamp = glow && ((of && dyeOf(of, colors)?.css(glow)) ?? glow);
    const base = ground(x, y) + z;
    const flame = lamp
      ? new THREE.Mesh(pane, new THREE.MeshBasicMaterial({ map: gleam, color: lamp, opacity: 0.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
      : new THREE.Sprite(new THREE.SpriteMaterial({ map: flames[0]!, alphaTest: 0.5, fog: true }));
    if (!lamp) flame.scale.set(tall * 0.66, tall, 1);
    const way = looks === undefined ? null : wayOf(looks);
    // In the mouth of its hearth or stove.
    const foot = new THREE.Vector3(x + (way?.x ?? 0) * 0.15, ground(x, y), y + (way?.y ?? 0) * 0.15);
    flame.position.set(foot.x, base + tall / 2, foot.z);
    world.add(flame);
    // With the flame it comes and goes.
    if (halo && !lamp) {
      const glow = new THREE.Sprite(halo);
      glow.scale.set(2.4 / 0.66, 2.4, 1);
      flame.add(glow);
    }
    // On something that was built, it leans back with it.
    return { flame, lamp, power, i, x, y, way, colors, foot, over: z ? z + tall / 2 : null, z: base + 0.9, within };
  };
  type Fire = ReturnType<typeof fireOf>;
  let fires: Fire[] = [];
  /** Real light is dear: only so many, for the fires nearest to what is looked at. */
  const LAMPS = 8;
  let lamps: THREE.PointLight[] = [];
  const WARM = shadows ? '#ff8a30' : '#ff9a3c';
  let fireKey = '';
  const kindle = (lights: Relief['lights']) => {
    const key = JSON.stringify(lights.map((l) => ({ ...l, on: ground(l.x, l.y) })));
    if (key === fireKey) return;
    fireKey = key;
    for (const f of fires) {
      world.remove(f.flame);
      f.flame.material.dispose();
    }
    fires = lights.map(fireOf);
    const n = Math.min(LAMPS, fires.length);
    if (n === lamps.length) return;
    lamps.forEach((l) => { world.remove(l); l.dispose(); });
    lamps = Array.from({ length: n }, () => new THREE.PointLight(WARM, 0, shadows ? 11 : 9, 1.4));
    if (n) world.add(...lamps);
  };
  kindle(first.lights);
  const flash = new THREE.PointLight('#ffffff', 0, 12, 1.2);
  world.add(flash);

  // ---- the fighters ----
  const board = keep(new THREE.PlaneGeometry(1, 1));
  const thread = keep(new THREE.CylinderGeometry(0.025, 0.025, 1, 6));
  const shadowPicture = (() => {
    const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(16, 16, 14, 0, 7); ctx.fill();
    return keep(pixels(c));
  })();
  /** A figure's photo as it is shown; `lying` ones are taken from higher up. */
  interface Photo { picture: HTMLCanvasElement; lying: boolean }
  const enter = (actor: Actor, sprite: Sprite) => {
    const theirs: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(t: T) => (theirs.push(t), t);
    const magic = Object.fromEntries(Object.entries(sprite.magic).map(([m, c]) => [m, keep(pixels(c))])) as Partial<Record<Magic, THREE.Texture>>;
    const material = keep(new THREE.MeshBasicMaterial({ map: shadowPicture, alphaTest: 0.5, side: THREE.DoubleSide, fog: true, transparent: true, toneMapped: false }));
    const mesh = new THREE.Mesh(board, material);
    const shadow = new THREE.Mesh(board, keep(new THREE.MeshBasicMaterial({ map: shadowPicture, transparent: true, opacity: 0.45, depthWrite: false })));
    shadow.rotation.x = -Math.PI / 2;
    // Whose they are: a ring in the token's colour, as on the map.
    const ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.4, 0.47, 20)), keep(new THREE.MeshBasicMaterial({ color: colourOf(actor), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })));
    ring.rotation.x = -Math.PI / 2;
    const stem = new THREE.Mesh(thread, ring.material);
    world.add(mesh, shadow, ring, stem);
    return { actor, sprite, stone: new Map<HTMLCanvasElement, THREE.Texture>(), magic, material, mesh, shadow, ring, stem, lift: 0, theirs, side: undefined as number | undefined, shot: -1, photo: null as Photo | null, head: 0.5 };
  };
  type Person = ReturnType<typeof enter>;
  /** Of everybody together: two who look the same share theirs. */
  const shownOf = new Map<HTMLCanvasElement, THREE.Texture>();
  const textureOf = (p: Person, picture: HTMLCanvasElement): THREE.Texture => {
    const t = shownOf.get(picture) ?? pixels(picture, !!p.sprite.figure);
    // The one that was shown last goes to the end; the first gives its place when there are many.
    shownOf.delete(picture);
    shownOf.set(picture, t);
    if (shownOf.size > Math.max(160, people.size * 2)) {
      const [old, first] = shownOf.entries().next().value!;
      first.dispose();
      shownOf.delete(old);
    }
    return t;
  };
  /** The same picture in grey, for the petrified. */
  const stoneOf = (p: Person, picture: HTMLCanvasElement): THREE.Texture => {
    const made = p.stone.get(picture);
    if (made) return made;
    const c = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height });
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(picture, 0, 0);
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, c.width, c.height);
    // That filled the empty part of it too.
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(picture, 0, 0);
    const t = pixels(c, !!p.sprite.figure);
    p.theirs.push(t);
    p.stone.set(picture, t);
    return t;
  };
  /** Stands a figure's photo on a place, turned to the camera; `lean`: so far back, for who looks from high up. Gives back where the top of the head is on it. */
  const standPhoto = (mesh: THREE.Mesh, { lying }: Photo, tall: number, at: { x: number; y: number; z: number }, yaw: number, lean: number, high = FIGURE_HIGH): number => {
    const dot = tall / FIGURE_HIGH;
    const feet = under(lying);
    mesh.rotation.set(-lean, yaw, 0, 'YXZ');
    mesh.scale.set(PHOTO_W * dot, PHOTO_H * dot, 1);
    const middle = (PHOTO_H / 2 - feet) * dot;
    const back = Math.sin(lean) * middle;
    // Who lies is raised until the near side of the body touches the ground.
    const up = lying ? 30 * dot * Math.cos(lean) + 0.03 : 0;
    mesh.position.set(at.x - Math.sin(yaw) * back, at.z + up + middle * Math.cos(lean) + lean * 0.05, at.y - Math.cos(yaw) * back);
    return (feet + (lying ? 34 : high)) / PHOTO_H - 0.5;
  };
  const marked = marksOnStage(world, footing);
  /** Where somebody means to go, as they will stand there. */
  const ghosts = new Map<string, THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>();
  const noGhost = (id: string) => {
    const g = ghosts.get(id);
    if (!g) return;
    world.remove(g);
    g.material.dispose();
    ghosts.delete(id);
  };
  const colourOf = (actor: Actor) => recap.cast.find((a) => a.id === actor.by)?.color ?? actor.color;
  const people = new Map<string, Person>();
  const leave = (id: string) => {
    const p = people.get(id);
    if (!p) return;
    world.remove(p.mesh, p.shadow, p.ring, p.stem);
    p.theirs.forEach((t) => t.dispose());
    people.delete(id);
    noGhost(id);
  };
  const setCast = (cast: readonly { actor: Actor; sprite: Sprite }[]) => {
    for (const id of [...people.keys()]) if (!cast.some((c) => c.actor.id === id)) leave(id);
    for (const { actor, sprite } of cast) {
      const was = people.get(actor.id);
      if (was?.sprite === sprite) {
        was.actor = actor;
        was.ring.material.color.set(colourOf(actor));
        continue;
      }
      leave(actor.id);
      people.set(actor.id, enter(actor, sprite));
    }
  };
  setCast(recap.cast.flatMap((actor) => { const sprite = sprites.get(actor.id); return sprite ? [{ actor, sprite }] : []; }));

  /** How far down they are: 1 on the floor. */
  const downOf = (a: OnStage) => (a.lying ? 1 : a.pose === 'fall' ? ease(a.part) : a.pose === 'rise' ? 1 - ease(a.part) : 0);
  /** How high they are drawn, in squares: higher is always higher, but never more than three, or the camera, which looks down, would lose them. */
  const liftOf = (a: OnStage) => { const up = (a.high ?? 0) / FEET_PER_CELL; return ((3 * up) / (up + 3)) * (1 - downOf(a)); };
  const spot = (a: OnStage) => {
    const p = people.get(a.id)!;
    const at = middle(a, p.actor.size);
    return { x: at.x, y: at.y, z: footing(at, tokenCells(p.actor.size)) + liftOf(a) };
  };

  // ---- what blows look like ----
  const SPARKS = 700;
  const sparkAt = new Float32Array(SPARKS * 3);
  const sparkColor = new Float32Array(SPARKS * 3);
  const sparkGeometry = keep(new THREE.BufferGeometry());
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkAt, 3));
  sparkGeometry.setAttribute('color', new THREE.BufferAttribute(sparkColor, 3));
  const sparks = new THREE.Points(sparkGeometry, keep(new THREE.PointsMaterial({ size: 0.11, vertexColors: true, sizeAttenuation: true, fog: false })));
  sparks.frustumCulled = false;
  world.add(sparks);
  let used = 0;
  const colour = new THREE.Color();
  const spark = (x: number, z: number, y: number, c: string) => {
    if (used >= SPARKS) return;
    colour.set(c);
    sparkAt.set([x, z, y], used * 3);
    sparkColor.set([colour.r, colour.g, colour.b], used * 3);
    used++;
  };
  const slashPicture = (() => {
    const c = Object.assign(document.createElement('canvas'), { width: 48, height: 48 });
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(24, 24, 22, -1.9, 0.9); ctx.arc(17, 29, 20, 0.75, -1.75, true); ctx.fill();
    return keep(pixels(c));
  })();
  const slash = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: slashPicture, transparent: true, depthTest: false, fog: false })));
  const shaft = new THREE.Mesh(keep(new THREE.BoxGeometry(1, 1, 1)), keep(new THREE.MeshBasicMaterial({ color: '#e8d3a8', fog: false })));
  const beam = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.5, 0.5, 6, 10, 1, true)), keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  const wave = new THREE.Mesh(keep(new THREE.RingGeometry(0.86, 1, 24)), keep(new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })));
  wave.rotation.x = -Math.PI / 2;
  world.add(slash, shaft, beam, wave);
  /** The magic of an uploaded sheet: pictures that face the camera, over what is there, as many as the shot needs. */
  const pictures: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  let magicUsed = 0;
  function showMagic(map: THREE.Texture, at: { x: number; y: number; z: number }, high: number, { turn = 0, opacity = 1, flipX = 1, flipY = 1 } = {}) {
    let m = pictures[magicUsed];
    if (!m) {
      m = new THREE.Mesh(board, keep(new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false })));
      m.renderOrder = 5;
      pictures.push(m);
      world.add(m);
    }
    magicUsed++;
    m.visible = true;
    m.material.map = map;
    m.material.opacity = opacity;
    m.position.set(at.x, at.z, at.y);
    m.quaternion.copy(camera.quaternion);
    m.rotateZ(turn);
    m.scale.set(high * FRAME_SHAPE * flipX, high * flipY, 1);
  }

  /** The ground a spell covers lights up from where it begins to its edge, and dies down. */
  function covers(area: Area, part: number, seed: number, bright: string, deep: string) {
    // A breath or a bolt leaves the caster; a ball bursts where it lands.
    const starts = runsOut(area) ? LANDS - 0.16 : LANDS;
    const k = (part - starts) / 0.18;
    const fades = clamp((part - 0.72) / 0.2, 0, 1);
    if (k < 0 || fades >= 1) return;
    const many = 420;
    for (let i = 0; i < many; i++) {
      if (chance(i, 11) < fades) continue;
      // Every third on the edge, or nobody could tell what shape it is.
      const p = i % 3 ? areaPoint(area, chance(i, seed), chance(seed, i + 7)) : edgeOf(area, i / many);
      if (p.far > k || p.x < 0 || p.y < 0 || p.x > cols || p.y > rows) continue;
      const rise = i % 3 ? chance(i, 5) * 0.55 * (0.4 + 0.6 * chance(i, Math.floor(part * 40))) : 0.05;
      spark(p.x, footing(p, 1) + 0.04 + rise, p.y, i % 4 ? bright : deep);
    }
    const at = areaMiddle(area);
    flash.color.set(bright); flash.intensity = 30 * Math.min(1, k) * (1 - fades); flash.position.set(at.x, footing(at, 1) + 1.4, at.y);
  }

  /** So far from who strikes, a blade was thrown. */
  const outOfReach = (from: { x: number; y: number }, to: { x: number; y: number }) => Math.hypot(from.x - to.x, from.y - to.y) > 4.5;
  /** How this attack goes: it is seen in the arms of who makes it. Null for a potion. */
  const wayOfBlow = (b: Beat, scene: Scene): Parameters<typeof actAt>[0] | null => {
    if (b.kind === 'cast') return usesThing(b.name) ? null : 'spell';
    if (b.kind !== 'strike') return null;
    // A flaming sword is a sword; a wizard's staff casts.
    const weapon = weaponOfStrike(b);
    if (isMagic(b.style) && (weapon === 'none' || STAVES.has(weapon))) return 'spell';
    if (isShot(weapon) || weapon === 'sling') return 'shot';
    if (b.style === 'arrow') return weapon === 'none' ? 'shot' : 'throw';
    if (b.style === 'throw') return weapon === 'none' ? 'toss' : 'throw';
    if (weapon === 'none') return 'fist';
    const [from, to] = [b.who, b.target].map((id) => scene.actors.find((a) => a.id === id));
    return from && to && outOfReach(spot(from), spot(to)) ? 'throw' : 'blade';
  };
  /** Who holds what now: with another weapon it is another figure. */
  const figureNow = ({ sprite }: Person, a: OnStage): Figure | undefined => (a.struck && sprite.armed ? sprite.armed(a.struck) : sprite.figure);
  /** An app's own figure may know no more than the poses. */
  const known = (figure: Figure, does: Stance | Act) => (typeof does === 'string' || figure.has ? does : stanceOfAct(does));

  /** Who strikes whom next (`ready`). */
  let next: { who: string; target: string } | null = null;
  /** So many photos were taken for this picture. */
  let fresh = 0;
  /** Somebody kept an older one, for a picture or two. */
  let heldBack = false;
  /** One photo more at most: of the attack that is shown, or else of the one that comes. */
  const prepare = (scene: Scene) => {
    const b = scene.shot.beat;
    const plays = b?.kind === 'strike' || b?.kind === 'cast';
    const way = plays ? wayOfBlow(b, scene) : next ? 'blade' : null;
    const [who, target] = plays ? [b.who, b.target] : [next?.who, next?.target];
    const [a, o] = [who, target].map((id) => scene.actors.find((q) => q.id === id));
    const p = a && people.get(a.id);
    if (fresh || !photosReady() || !way || !p || a.lying || a.shown <= 0 || p.side === undefined) return;
    const [at, to] = [spot(a), o && o !== a ? spot(o) : null];
    if (!plays && !to) return;
    const side = plays || !to ? p.side : sideSeen({ x: to.x - at.x, y: to.y - at.y }, { x: camera.position.x - at.x, y: camera.position.z - at.y });
    const figure = figureNow(p, a);
    const does = doesOf(way);
    const missing = figure?.has && STEPS.map((step): Act => ({ does, step })).find((act) => !figure.has!(act, side));
    if (missing) figure!.photo(missing, side);
  };

  /** `part`: of the shot. From one to where it lands, and what it does there. */
  function effects(b: Extract<Beat, { kind: 'strike' | 'cast' }>, part: number, seed: number, from: OnStage | undefined, victims: OnStage[], onto: { x: number; y: number; z: number } | null, side: number, way: ReturnType<typeof wayOfBlow>) {
    const [bright, deep] = STYLE_COLORS[b.style];
    const source = from && spot(from);
    const chest = from ? middleOf(from) + 0.05 : 0.7;
    const melee = way === 'blade' || way === 'fist';
    const missed = b.kind === 'strike' && (b.outcome === 'miss' || b.outcome === 'dodged');
    const wide = b.kind === 'cast' && victims.length > 1;
    const area = b.kind === 'cast' ? b.area : undefined;
    const outward = !!area && runsOut(area);
    const magic = (from && isMagic(b.style) && people.get(from.id)?.magic) || {};
    // Healing, or a spell that hurts nobody, on themselves or on no one in particular: a light over each, no bolt and no burst.
    const soothes = b.style === 'heal' || (b.kind === 'cast' && b.damage === null && !area && !victims.some((v) => v.id !== from?.id));
    const light = soothes ? magic.light : undefined;

    // Gathering in the caster's hand, on the side they look to.
    const falls = b.kind === 'cast' && (b.style === 'radiant' || b.style === 'heal' || b.style === 'psychic');
    const leaves = way === 'spell' ? LEAVES.spell : LEAVES.shot;
    /** Until the light leaves the hand. */
    const gathers = melee || falls || soothes || area ? LANDS - 0.05 : leaves;
    if (magic.hand && source && from && !from.lying && part < gathers) {
      const k = part / gathers;
      const { tall, flies } = people.get(from.id)!.sprite;
      showMagic(magic.hand, { x: source.x + right.x * side * tall * 0.5, y: source.y + right.z * side * tall * 0.5, z: source.z + flies + tall * 0.62 }, tall * mix(0.12, 0.4, ease(k)), { flipX: side });
      flash.color.set(deep); flash.intensity = 10 * k; flash.position.set(source.x, source.z + 1.2, source.y);
    } else if (b.kind === 'cast' && source && part < gathers) {
      const k = part / gathers;
      for (let i = 0; i < 26; i++) {
        const turn = i * 2.4 + part * 14;
        const r = (1 - k) * 0.9 * chance(i, seed) + 0.12;
        spark(source.x + Math.cos(turn) * r, source.z + chest + 0.45 + Math.sin(turn * 1.3) * r * 0.6, source.y + Math.sin(turn) * r, i % 3 ? deep : bright);
      }
      flash.color.set(deep); flash.intensity = 10 * k; flash.position.set(source.x, source.z + 1.2, source.y);
    }
    if (area) covers(area, part, seed, bright, deep);
    if (light && from && part > LANDS - 0.14) {
      const k = clamp((part - LANDS + 0.14) / 0.14, 0, 1) * (1 - clamp((part - 0.7) / 0.2, 0, 1));
      for (const a of victims.length ? victims : [from]) {
        const s = spot(a);
        const high = Math.max(1.2, topOf(a.id)) * 1.3;
        showMagic(light, { ...s, z: s.z + high * 0.5 }, high, { opacity: k * 0.6 });
        flash.color.set(bright); flash.intensity = 16 * k; flash.position.set(s.x, s.z + 1.5, s.y);
      }
    }
    if (light) return;
    if (!onto) {
      // On nobody in particular (a step through the mist, a blessing): it blooms where they stand.
      if (source && part >= LANDS - 0.05) burst(source, chest, part - LANDS + 0.05, seed, bright, deep, 40, 1.3, b.style === 'heal');
      return;
    }
    const aim = victims[0] ? middleOf(victims[0]) : 0.7;
    // By the body, not by how high it flies.
    const half = victims[0] ? people.get(victims[0].id)!.sprite.tall * 0.5 : 0.7;
    // On its way.
    if (source && !melee && !falls && !outward && part > leaves && part < LANDS + (missed ? 0.2 : 0)) {
      const k = (part - leaves) / (LANDS - leaves);
      const over = missed ? 0.35 : 0;
      const at = (q: number, i: number) => {
        const side = b.style === 'force' ? Math.sin(q * Math.PI) * (i - 1) * 0.9 : 0;
        const [dx, dy] = [onto.x - source.x, onto.y - source.y];
        const long = Math.hypot(dx, dy) || 1;
        return new THREE.Vector3(source.x + dx * q - (dy / long) * (side + over * q), mix(source.z + chest + 0.2, onto.z + aim, q) + Math.sin(q * Math.PI) * (b.style === 'throw' ? 0.8 : 0.15), source.y + dy * q + (dx / long) * (side + over * q));
      };
      if (b.style === 'arrow' || b.style === 'throw' || b.style === 'pierce' || b.style === 'slash') {
        const p = at(k, 1);
        const q = at(k + 0.04, 1);
        shaft.visible = true;
        shaft.position.copy(p);
        shaft.lookAt(q);
        shaft.scale.set(0.05, 0.05, b.style === 'arrow' ? 0.7 : 0.35);
      } else if (magic.bolt && !soothes && victims.some((v) => v.id !== from?.id)) {
        const p = at(k, 1);
        const way = at(k + 0.04, 1).sub(p);
        const [across, up] = [way.dot(right), way.dot(place.setFromMatrixColumn(camera.matrixWorld, 1))];
        // To the left it is turned round, and then stands on its head: so it is turned over too.
        showMagic(magic.bolt, { x: p.x, y: p.z, z: p.y }, 0.8, { turn: Math.atan2(up, across), flipY: across < 0 ? -1 : 1 });
      } else if (b.style === 'lightning') {
        for (let i = 0; i < 70; i++) {
          const q = (i / 70) * Math.min(1, k * 1.6);
          const p = at(q, 1);
          const step = Math.floor(part * 60);
          spark(p.x + (chance(Math.floor(i / 5), step) - 0.5) * 0.7, p.y + (chance(step, Math.floor(i / 5)) - 0.5) * 0.7, p.z, i % 4 ? bright : deep);
        }
      } else {
        for (let bolt = 0; bolt < (b.style === 'force' ? 3 : 1); bolt++) for (let i = 0; i < 22; i++) {
          const p = at(Math.max(0, k - i * 0.012), b.style === 'force' ? bolt : 1);
          const r = (b.style === 'force' ? 0.05 : 0.2) * (1 - i / 26);
          spark(p.x + (chance(i, seed, bolt) - 0.5) * r * 2, p.y + (chance(seed, i, bolt) - 0.5) * r * 2, p.z + (chance(bolt, seed, i) - 0.5) * r * 2, i < 8 ? bright : deep);
        }
      }
      const head = at(k, 1);
      flash.color.set(deep); flash.intensity = b.style === 'arrow' || b.style === 'throw' ? 0 : 14; flash.position.copy(head);
    }
    if (missed) return;
    const since = part - LANDS;
    if (falls && part > LANDS - 0.14 && part < 0.85) {
      const k = clamp((part - LANDS + 0.14) / 0.14, 0, 1);
      beam.visible = true;
      (beam.material as THREE.MeshBasicMaterial).color.set(deep);
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.38 * k * (1 - clamp((part - 0.65) / 0.2, 0, 1));
      beam.scale.set(0.9 + half * 0.5, 1, 0.9 + half * 0.5);
      beam.position.set(onto.x, onto.z + 3 + (1 - k) * 3, onto.y);
      flash.color.set(bright); flash.intensity = 16 * k * (1 - clamp((part - 0.65) / 0.2, 0, 1)); flash.position.set(onto.x, onto.z + 1.5, onto.y);
    }
    // A breath is all along its way, not where it ends.
    if (since < 0 || outward) return;
    if (melee && since < 0.16) {
      const k = since / 0.16;
      const size = Math.min(2.6, (0.9 + half) * (b.kind === 'strike' && b.crit ? 1.5 : 1.15));
      slash.visible = true;
      slash.material.color.set(b.style === 'claw' ? deep : bright);
      slash.material.opacity = 1 - k * 0.6;
      slash.material.rotation = mix(1.2, -1.4, k);
      slash.scale.set(size, size, 1);
      slash.position.set(onto.x, onto.z + aim * 1.05, onto.y);
    }
    if (b.kind === 'cast' && (wide || b.style === 'thunder' || b.style === 'psychic') && since < 0.4) {
      const k = ease(since / 0.4);
      wave.visible = true;
      (wave.material as THREE.MeshBasicMaterial).color.set(bright);
      (wave.material as THREE.MeshBasicMaterial).opacity = 1 - k;
      wave.scale.setScalar(0.4 + k * 3.6);
      wave.position.set(onto.x, onto.z + 0.06, onto.y);
    }
    if (b.kind === 'cast' || b.outcome === 'hit') {
      const big = wide || (b.kind === 'cast' && b.style === 'fire');
      const blood = melee || b.style === 'arrow' || b.style === 'throw';
      if (magic.burst && !soothes) {
        // Over everyone it reaches.
        const reach = Math.max(half * 2.4, 1.5, ...victims.map((v) => { const s = spot(v); return Math.hypot(s.x - onto.x, s.y - onto.y) * 2 + 1.2; }));
        if (since < 0.32) showMagic(magic.burst, { ...onto, z: onto.z + aim }, reach * mix(0.4, 1, ease(clamp(since / 0.1, 0, 1))), { opacity: 1 - clamp((since - 0.18) / 0.14, 0, 1) });
      } else burst(onto, aim, since, seed, blood ? '#e23b2e' : bright, blood ? '#7a1018' : deep, big ? 170 : b.kind === 'strike' && b.crit ? 90 : 46, big ? 3.4 : 1.5, b.style === 'heal');
      if (since < 0.2 && !blood) { flash.color.set(bright); flash.intensity = (big ? 46 : 22) * (1 - since / 0.2); flash.position.set(onto.x, onto.z + 1, onto.y); }
    }
  }

  function burst(at: { x: number; y: number; z: number }, high: number, since: number, seed: number, bright: string, deep: string, n: number, reach: number, rising: boolean) {
    const t = since * 2.6;
    if (t > 1.15) return;
    for (let i = 0; i < n; i++) {
      if (chance(i, 7, seed) < t * 0.75) continue;
      const turn = chance(i, seed) * Math.PI * 2;
      const push = chance(seed, i, 3) * reach;
      const up = rising ? 1.6 * chance(i, 5) * t + 0.1 : high + (chance(i, seed, 9) * 2.2 - 0.3) * t - 2.6 * t * t;
      const r = rising ? 0.35 + chance(i, 2) * 0.3 : push * Math.sqrt(t);
      spark(at.x + Math.cos(turn + (rising ? t * 4 : 0)) * r, at.z + Math.max(0.05, up), at.y + Math.sin(turn + (rising ? t * 4 : 0)) * r, chance(i, 1, seed) > 0.5 ? bright : deep);
    }
  }

  /** Of the body: whoever flies high is hit up there, until they lie on the ground. */
  const middleOf = (a: OnStage) => {
    const { flies, tall } = people.get(a.id)!.sprite;
    return (a.pose === 'lying' ? 0 : flies) + tall * 0.5;
  };
  const topOf = (id: string) => {
    const p = people.get(id);
    if (!p) return 1.3;
    const { tall, flies, figure } = p.sprite;
    return tall * (figure ? figure.high() / FIGURE_HIGH : 1) + flies;
  };

  // ---- the camera ----
  /** Through a door or a gate one looks at its boards or bars, and at the wall round it: as high as the walls beside it. */
  const throughWay = (cam: Cam, x: number, y: number, z: number) => {
    if (!built || (Math.floor(x) === Math.floor(cam.x) && Math.floor(y) === Math.floor(cam.y))) return false;
    const thing = thingAt(built, cols, Math.floor(x), Math.floor(y));
    return !!thing && isWay(thing) && Math.max(ground(x - 1, y), ground(x + 1, y), ground(x, y - 1), ground(x, y + 1)) > z;
  };
  /** How much stands between a place and what it looks at. */
  const blocked = (cam: Cam, standing: OnStage[], ignore: Set<string>) => {
    const [ex, ey] = [cam.x + Math.cos(cam.angle) * cam.far, cam.y + Math.sin(cam.angle) * cam.far];
    let bad = 0;
    for (let k = 1; k <= 12; k++) {
      const q = k / 12;
      const [x, y, z] = [mix(cam.x, ex, q), mix(cam.y, ey, q), mix(cam.z, cam.high, q)];
      if (x < 0.3 || y < 0.3 || x > cols - 0.3 || y > rows - 0.3 || relief.hidden(x, y)) bad += 1;
      else if (ground(x, y) > z || throughWay(cam, x, y, z)) bad += 2;
    }
    for (const a of standing) {
      if (ignore.has(a.id) || !a.here || a.lying) continue;
      const s = spot(a);
      const along = clamp(((s.x - cam.x) * Math.cos(cam.angle) + (s.y - cam.y) * Math.sin(cam.angle)) / cam.far, 0, 1);
      const off = Math.hypot(s.x - cam.x - Math.cos(cam.angle) * cam.far * along, s.y - cam.y - Math.sin(cam.angle) * cam.far * along);
      if (along > 0.15 && off < topOf(a.id) * 0.45) bad += 1.5;
    }
    return bad;
  };
  /** From what it looks at outwards, it stops at the first wall. */
  const before = (cam: Cam): Cam => {
    for (let k = 1; k <= 24; k++) {
      const q = k / 24;
      const [far, high] = [cam.far * q, mix(cam.z, cam.high, q)];
      if (ground(cam.x + Math.cos(cam.angle) * far, cam.y + Math.sin(cam.angle) * far) > high) {
        const to = Math.max(0.12, q - 0.08);
        return { ...cam, far: cam.far * to, high: mix(cam.z, cam.high, to) };
      }
    }
    return cam;
  };
  const inside = (cam: Cam) => insideHall(cam, { cols, rows }, ground);

  const crowd = (actors: OnStage[]) => {
    const here = actors.filter((a) => a.here && people.has(a.id));
    const fighting = here.filter((a) => recap.beats.some((b) => ('who' in b && b.who === a.id) || ('hurts' in b && b.hurts.some((h) => h.who === a.id))));
    const all = (fighting.length ? fighting : here).map(spot);
    if (!all.length) return { x: cols / 2, y: rows / 2, z: 0, top: 0, spread: 6 };
    const [xs, ys] = [all.map((s) => s.x), all.map((s) => s.y)];
    const [x, y] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const zs = all.map((s) => s.z);
    return { x, y, z: zs.reduce((n, z) => n + z, 0) / zs.length, top: Math.max(0, ...zs), spread: Math.max(4, ...all.map((s) => Math.hypot(s.x - x, s.y - y))) };
  };

  function cameraOf({ shot, index, part, actors }: Scene): Cam {
    const b = shot.beat;
    const find = (id: string | null | undefined) => (id && people.has(id) ? actors.find((a) => a.id === id) : undefined);
    const best = (options: Cam[], ignore: (string | undefined)[]) => {
      const skip = new Set(ignore.filter((x): x is string => !!x));
      return options.map((c, i) => ({ c, bad: blocked(c, actors, skip) + i * 0.4 })).sort((p, q) => p.bad - q.bad)[0]!.c;
    };
    if (shot.kind === 'title' || !b || b.kind === 'round' || b.kind === 'scene') {
      if (shot.kind === 'end') {
        const hero = find(recap.result.lastBlow?.who) ?? actors.find((a) => a.here && !a.lying && people.get(a.id)?.actor.hero);
        if (hero) {
          const s = spot(hero);
          return inside({ x: s.x, y: s.y, z: s.z + topOf(hero.id) * 0.6, angle: 1.1 + part * 0.9, far: mix(2.6, 4.6, ease(part)), high: s.z + mix(1.3, 2.6, part) });
        }
      }
      const c = crowd(actors);
      const turn = shot.kind === 'title' ? mix(0.6, 1.75, ease(part)) : 1.2 + (index % 2 ? 0.7 : -0.5) + part * 0.35;
      return { x: c.x, y: c.y, z: c.z + 0.4, angle: turn, far: c.spread * (shot.kind === 'title' ? mix(1.55, 1.05, ease(part)) : 1.25) + 1.5, high: c.top + (shot.kind === 'title' ? mix(9, 5, ease(part)) : 6) };
    }
    const first = 'who' in b ? find(b.who) : find(b.hurts[0]?.who);
    if (!first) return { x: cols / 2, y: rows / 2, z: 0.5, angle: 1.2, far: 9, high: 6 };
    const a = spot(first);
    const tallA = Math.max(topOf(first.id), b.kind === 'shift' ? topOf(b.into) : 0);
    if (b.kind === 'move') {
      const [s, e] = [b.path[0]!, b.path.at(-1)!];
      const way = Math.atan2(e.y - s.y, e.x - s.x);
      const cam = (off: number): Cam => ({ x: a.x, y: a.y, z: a.z + tallA * 0.55, angle: way + off, far: 2.6 + tallA * 0.9, high: a.z + tallA * 0.8 + 0.8 });
      return inside(best([cam(2.3), cam(-2.3), cam(0.8), cam(-0.8)], [first.id]));
    }
    const target = b.kind === 'strike' || b.kind === 'cast' ? find(b.target ?? b.hurts[0]?.who) : undefined;
    // Where a spell covers the ground, that is looked at; larger ground from further off.
    const ground = b.kind === 'cast' && b.area ? { ...areaMiddle(b.area), far: Math.hypot(b.area.to.x - b.area.from.x, b.area.to.y - b.area.from.y) } : null;
    if (!ground && (!target || target.id === first.id)) {
      const cam = (angle: number): Cam => ({ x: a.x, y: a.y, z: a.z + (first.lying ? 0.3 : tallA * 0.55), angle: angle + part * 0.25, far: 2.4 + tallA * 0.7, high: a.z + tallA * 0.7 + 0.7 });
      return inside(best([cam(1.3), cam(2.1), cam(0.5), cam(-1.2), cam(3)], [first.id]));
    }
    const t = ground ? { x: ground.x, y: ground.y, z: footing(ground, 1) } : spot(target!);
    const tallT = ground ? 1.2 + ground.far * 1.1 : topOf(target!.id);
    const both = [first.id, ...(target && target.id !== first.id ? [target.id] : [])];
    const way = Math.atan2(t.y - a.y, t.x - a.x);
    const apart = Math.hypot(t.x - a.x, t.y - a.y);
    const big = Math.max(tallA, tallT);
    const last = shot.kind === 'last-blow';
    if (apart < 4.5) {
      const push = last ? mix(1.15, 0.8, ease(Math.min(1, part * 2))) : mix(1.08, 0.96, part);
      // Smaller ones are looked at from low and nearer their own side, so that both fit.
      const cam = (off: number): Cam => ({
        x: mix(a.x, t.x, 0.5), y: mix(a.y, t.y, 0.5), z: (a.z + t.z) / 2 + big * 0.42,
        angle: way + off + (last ? part * (off > 0 ? 0.75 : -0.75) : 0), far: (1.5 + apart * 0.75 + big * 0.85) * push, high: Math.max(a.z, t.z) + big * 0.5 + 0.55,
      });
      return inside(best([cam(1.75), cam(-1.75), cam(2.4), cam(-2.4), cam(1.1), cam(-1.1)], both));
    }
    // From afar: over the shoulder of who shoots, then with the shot to who is hit.
    const k = ease(clamp((part - 0.2) / (LANDS - 0.16), 0, 1));
    const cam = (off: number): Cam => ({
      x: mix(a.x, t.x, mix(0.12, 1, k)), y: mix(a.y, t.y, mix(0.12, 1, k)), z: mix(a.z + tallA * 0.65, t.z + tallT * 0.5, k),
      angle: way + Math.PI + off, far: mix(2.2 + tallA * 0.7, 2.2 + tallT * 0.95, k), high: mix(a.z + tallA + 0.45, t.z + tallT * 0.6 + 0.8, k),
    });
    return inside(best([cam(0.5), cam(-0.5), cam(1), cam(-1)], both));
  }

  // Chosen once a shot, from how it begins and ends, so that it doesn't jump about within one.
  const right = new THREE.Vector3();
  const place = new THREE.Vector3();
  /** Which way each faces on the screen; kept in the shot's own numbers, not between frames. */
  const facing = (a: OnStage, scene: Scene): { x: number; y: number } => {
    const b = scene.shot.beat;
    // Who lies, or cannot move, does not turn to follow whoever walks past.
    if (a.lying || a.held || a.pose === 'fall') return a.looks ?? { x: 1, y: 0 };
    if (a.toward && (a.toward.x || a.toward.y)) return a.toward;
    const me = spot(a);
    const to = (id: string | null | undefined) => {
      const o = id && id !== a.id ? scene.actors.find((q) => q.id === id) : undefined;
      return o && people.has(o.id) ? spot(o) : null;
    };
    let aim: { x: number; y: number } | null = null;
    if (b?.kind === 'move' && b.who === a.id) {
      const i = Math.min(b.path.length - 1, Math.floor(scene.part * (b.path.length - 1)) + 1);
      return { x: b.path[i]!.x - b.path[i - 1]!.x || 0.001, y: b.path[i]!.y - b.path[i - 1]!.y };
    }
    if (b && 'who' in b && b.who === a.id && 'target' in b) aim = to(b.target);
    else if (b && ('target' in b || 'hurts' in b) && 'who' in b && (('target' in b && b.target === a.id) || ('hurts' in b && b.hurts.some((h) => h.who === a.id)))) aim = to(b.who);
    if (!aim && a.looks) return a.looks;
    if (!aim) {
      // Towards the nearest on the other side.
      const ours = ({ actor }: Person) => withHeroes(actor);
      const mine = ours(people.get(a.id)!);
      let near = Infinity;
      for (const o of scene.actors) {
        const p = people.get(o.id);
        if (!p || !o.here || o.dead || ours(p) === mine) continue;
        const s = spot(o);
        const d = Math.hypot(s.x - me.x, s.y - me.y);
        if (d < near) { near = d; aim = s; }
      }
    }
    return aim ? { x: aim.x - me.x, y: aim.y - me.y } : { x: 1, y: 0 };
  };

  /** 1 to the right of the screen, -1 to the left. */
  const sideOf = (a: OnStage, scene: Scene) => {
    const face = facing(a, scene);
    // Straight to or from the camera is neither: no trembling between the two.
    return face.x * right.x + face.y * right.z < -0.001 ? -1 : 1;
  };

  /** How steeply the camera looks down. */
  const steep = () => Math.atan2(camera.position.y - look.y, Math.hypot(camera.position.x - look.x, camera.position.z - look.z));
  const leanNow = () => Math.max(0, steep() - 0.8);
  const [stood, scaled] = [new THREE.Matrix4(), new THREE.Vector3()];

  function pose(p: Person, given: OnStage, scene: Scene, second: number, live: boolean) {
    const { mesh, material, shadow, ring, stem, sprite } = p;
    const a: OnStage = sprite.swings ? { ...given, ...swungFor(sprite, given, scene.shot.beat?.kind === 'cast' ? scene.shot.beat.name : '') } : given;
    const s = spot(a);
    const visible = a.here && a.shown > 0.02;
    mesh.visible = ring.visible = visible;
    // Under a picture of somebody's own, which has no shape.
    shadow.visible = visible && !(casters && sprite.figure);
    if (!visible) return void (stem.visible = false);
    const down = downOf(a);
    p.lift = liftOf(a);
    const floor = s.z - p.lift;
    const face = facing(a, scene);
    if (sprite.figure || sprite.sides) {
      // Within a shot a side stays until the camera is well past it; each shot begins anew, or a film would not always be the same.
      p.side = sideSeen(face, { x: camera.position.x - s.x, y: camera.position.z - s.y }, p.shot === scene.index ? p.side : undefined);
      p.shot = scene.index;
    }
    let stance: Stance | Act | null = null;
    const figure = figureNow(p, a);
    if (figure) {
      const beat = scene.shot.beat;
      const way = beat && 'who' in beat && beat.who === a.id && (a.pose === 'windup' || a.pose === 'strike' || a.pose === 'cast') ? wayOfBlow(beat, scene) : null;
      stance = a.lying ? 'down' : way ? (actAt(way, scene.part) ?? 'idle') : stanceOf(a.pose, a.part, second, beat?.kind === 'cast' ? beat.name : '');
      const does = (stance = known(figure, stance));
      const there = !figure.has || figure.has(does, p.side!);
      // Many who turn at once would stop the table: the others keep their last photo for a picture or two. A film waits for all.
      // While the light of the photos is still being made, a live table draws on and shows who they were.
      const early = live && !figure.has?.(does, p.side!) && !photosReady();
      const picture = !early && (there || !live || !p.photo || fresh < 2) ? figure.photo(does, p.side!) : null;
      if (!there && picture) fresh++;
      heldBack ||= early || (!there && !!live && !!p.photo && !picture && fresh >= 2);
      // Where none can be taken now, the last one stays.
      if (picture) p.photo = { picture, lying: stance === 'down' };
    }
    const { photo } = p;
    const lies = a.lying || (sprite.lies && down > 0.5);
    const side = sprite.sides && p.side;
    const does = side === undefined ? null : posedShown(sprite, side, { pose: a.pose, part: a.part, second, lies });
    const posed = does === 'stands' ? null : does;
    const own = side === undefined ? null : (posed ?? (does ? sprite.sides![side]! : sideShown(sprite, side, { pose: a.pose, lies })));
    const picture = photo?.picture ?? own ?? sprite.frames[lies ? 'down' : frameOf(a.pose, a.part, second)];
    material.map = a.held === 'stone' ? stoneOf(p, picture) : textureOf(p, picture);
    // A pose looks the way the side before it did.
    const flip = side === undefined || side % 4 === 0 ? sideOf(a, scene) : side < 4 ? 1 : -1;
    const tall = sprite.tall;
    // A picture of the pose leaves more room round the figure: the frame is larger, and the feet stay where they were.
    const frame = tall * (posed ? sprite.room! : 1);
    const wide = frame * FRAME_SHAPE;
    // A picture that is always the same moves as a whole: it leans back, lunges, and shakes.
    let [tilt, forward, up] = [0, 0, 0];
    // Turned over as they fall, unless they are drawn lying.
    const fall = sprite.lies ? 0 : down;
    const k = Math.sin(Math.PI * Math.min(1, a.part));
    // To or from the camera a body leans forward, not to its side.
    const much = own && side! % 4 === 0 ? 0.3 : does ? 0.45 : sprite.still || own ? 1 : 0.45;
    if (a.pose === 'idle' && !a.held) up = Math.sin(second * 2.6 + chance(p.actor.name.length, tall) * 6) * 0.018 * tall;
    if (a.pose === 'walk') { up = Math.abs(Math.sin(second * 11)) * 0.07 * tall; tilt = Math.sin(second * 11) * 0.05 * much; }
    if (a.pose === 'windup') { tilt = 0.24 * ease(a.part) * much; forward = -0.12 * a.part; }
    if (a.pose === 'strike') { tilt = -0.32 * k * much; forward = 0.42 * k; }
    if (a.pose === 'cast') up = 0.08 * k;
    if (a.pose === 'hurt') { tilt = 0.2 * k; forward = -0.22 * k; }
    if (a.pose === 'dodge') { tilt = 0.3 * k; forward = -0.4 * k; }
    const long = Math.hypot(face.x, face.y) || 1;
    const [px, py] = [s.x + (face.x / long) * forward, s.y + (face.y / long) * forward];
    const fly = sprite.flies * (1 - down) * (a.held ? 1 : 1 + 0.15 * Math.sin(second * 5 + tall));
    // Fallen: laid on the floor, on their back, seen from the camera's side.
    const yaw = Math.atan2(camera.position.x - px, camera.position.z - py);
    mesh.rotation.set(0, yaw, 0, 'YXZ');
    mesh.rotation.z = flip * (tilt + fall * (Math.PI / 2));
    // Seen from high up they lean back, or there would only be their edge.
    const lean = leanNow() * (1 - down);
    mesh.rotation.x = -fall * 0.42 - lean;
    mesh.scale.set(own ? wide : wide * flip, frame * (a.pose === 'windup' && sprite.still && !posed ? 0.96 : 1), 1);
    const half = frame / 2 - (frame - tall) * UNDER_FEET;
    const back = Math.sin(lean) * half;
    mesh.position.set(px - Math.sin(yaw) * back, s.z + fly + up + mix(half * Math.cos(lean), tall * 0.18, fall) + lean * 0.05, py - Math.cos(yaw) * back);
    // A photo has its own lean and fall, and is never mirrored: the weapon stays in the right hand.
    if (photo) p.head = standPhoto(mesh, photo, tall, { x: px, y: py, z: s.z + (photo.lying ? 0 : fly + up) }, yaw, photo.lying ? Math.max(0, steep()) : leanNow(), (sprite.figure ?? figure)?.high());
    // Not for who is only half there yet, nor for who is on the way out. Breath and wing beats don't move it: it would be drawn for each picture.
    if (casters && stance && a.shown > 0.5) casters.person(a.id, figure!.shadow(stance), stood.makeRotationY(-Math.atan2(face.y, face.x)).scale(scaled.setScalar(sprite.tall / 100)).setPosition(px, s.z + (stance === 'down' ? 0 : sprite.flies * (1 - down)), py));
    // Light: the torches near them, a flash of red when hurt.
    let light = 0.86;
    let warm = 0;
    for (const f of fires) {
      if (relief.hidden(f.x, f.y)) continue;
      const d = Math.hypot(f.x - s.x, f.y - s.y);
      warm += (0.5 * f.power) / (1 + d * d * 0.12);
    }
    const lit = flash.intensity > 0 ? Math.min(0.7, flash.intensity / (6 + 5 * flash.position.distanceToSquared(mesh.position))) : 0;
    light = Math.min(1.15, light + warm * 0.4) * (a.out ? 0.62 : 1) * (shadows ? 0.92 : 1);
    material.color.setRGB(light + warm * 0.25 + lit, light + lit, light - warm * 0.1 + lit);
    if (a.pose === 'hurt' && a.part < 0.35) material.color.setRGB(1.6, 0.45, 0.4);
    // A monster between the camera and the scene gives way.
    const cx = camera.position.x;
    const cz = camera.position.z;
    const [tx, tz] = [look.x, look.z];
    const line = Math.hypot(tx - cx, tz - cz) || 1;
    const along = ((s.x - cx) * (tx - cx) + (s.y - cz) * (tz - cz)) / line;
    const off = Math.abs((s.x - cx) * (tz - cz) - (s.y - cz) * (tx - cx)) / line;
    const b = scene.shot.beat;
    const plays = b && (('who' in b && b.who === a.id) || (b.kind === 'shift' && b.into === a.id) || ('target' in b && b.target === a.id) || ('hurts' in b && b.hurts.some((h) => h.who === a.id)));
    const inTheWay = !plays && !a.lying && along > 0 && along < line * 0.85 && off < tall * (along < line * 0.55 ? 1.1 : 0.5);
    material.opacity = solid({ ours: withHeroes(p.actor), inTheWay, shown: a.shown });
    material.alphaTest = material.opacity < 1 ? 0.05 : 0.5;
    // The squares they stand on, as on the map, however high or low they are.
    const foot = Math.max(1, SIZES[p.actor.size] / 1.5);
    shadow.position.set(px, floor + 0.02, py);
    shadow.scale.setScalar(foot * (a.lying ? 1.2 : 0.85));
    ring.position.set(s.x, floor + 0.03, s.y);
    // Down to their square, or nobody could tell which one that is.
    stem.visible = p.lift > 0.1;
    stem.position.set(s.x, floor + p.lift / 2, s.y);
    stem.scale.set(1, p.lift, 1);
    ring.scale.setScalar(foot);
    (ring.material as THREE.MeshBasicMaterial).opacity = a.out ? 0.35 : 0.85;
  }

  const ray = new THREE.Raycaster();
  /** Whether a sprite has anything there: most of its picture is empty. A finger's width off still counts. */
  const onBody = (picture: THREE.Texture, uv: THREE.Vector2) => {
    const c = picture.image as HTMLCanvasElement;
    const near = Math.max(1, Math.round(c.height / 40));
    const { data } = c.getContext('2d')!.getImageData(Math.floor(uv.x * c.width) - near, Math.floor((1 - uv.y) * c.height) - near, near * 2 + 1, near * 2 + 1);
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 40) return true;
    return false;
  };

  /** Looks through this place of the picture: how far it is to the ground, to a wall or to the boards of a bridge. */
  const reach = (x: number, y: number): number => {
    ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
    const { origin: o, direction: d } = ray.ray;
    let stop = 0;
    let over = true;
    while (stop < camera.far) {
      const [px, py, high] = [o.x + d.x * stop, o.z + d.z * stop, o.y + d.y * stop];
      if (high <= ground(px, py)) break;
      // Only from above: from beside one looks in under it.
      const deck = relief.decks?.get(`${Math.floor(px)},${Math.floor(py)}`);
      if (deck !== undefined && over && high <= deck && high > deck - 0.2) break;
      over = deck === undefined || high > deck;
      stop += 0.05;
    }
    return stop;
  };
  const floorOn = (stop: number) => {
    const at = stop < camera.far ? ray.ray.at(stop, new THREE.Vector3()) : null;
    return at && at.x >= 0 && at.z >= 0 && at.x < cols && at.z < rows ? { x: at.x, y: at.z } : null;
  };

  const look = new THREE.Vector3();
  const setCamera = (c: Cam) => {
    look.set(c.x, c.z, c.y);
    camera.position.set(c.x + Math.cos(c.angle) * c.far, c.high, c.y + Math.sin(c.angle) * c.far);
  };

  return {
    canvas: renderer.domElement,
    topOf: (id) => topOf(id) + (people.get(id)?.lift ?? 0),
    liftOf: (id) => people.get(id)?.lift ?? 0,
    filmView: cameraOf,
    setCast,
    raise(relief, scenery, repainted, own) {
      if (repainted) picture.needsUpdate = true;
      raise(relief);
      casters?.changed();
      unseen();
      things.set(scenery, cols, rows, relief, own);
      kindle(relief.lights);
    },
    resize(wide, high) {
      renderer.setSize(wide, high, false);
      camera.aspect = wide / high;
      camera.updateProjectionMatrix();
    },
    lens(degrees, up = 0) {
      camera.fov = degrees;
      // In parts of the picture: so it holds after a change of size. three.js takes the shape of the picture from it too: not here.
      const { aspect } = camera;
      if (up) camera.setViewOffset(1, 1, 0, up, 1, 1); else camera.clearViewOffset();
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    showGrid(on) { lines.value = on ? 1 : 0; },
    cutAway: (view) => holes.set(view),
    cutsWith: (material) => holes.add(material),
    hour(now, room = false) {
      const { sky, light } = HOURS[now];
      (world.background as THREE.Color).set(room ? VOID : sky);
      haze.color.set(room ? VOID : sky);
      for (const { lamp, full } of daylight) lamp.intensity = full * light;
    },
    world,
    onGround(canvas) {
      if (canvas && drawn.value.image === canvas) {
        drawn.value.needsUpdate = true;
        return;
      }
      drawn.value.dispose();
      drawn.value = canvas ? pixels(canvas) : blank();
      // Thin lines, seen from afar.
      if (canvas) Object.assign(drawn.value, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
      over.material.map = drawn.value;
      over.material.needsUpdate = true;
      over.visible = !!canvas;
    },
    pick(x, y) {
      // Whoever is behind the ground or a wall isn't met, unless a step away, leaning on it.
      const stop = reach(x, y);
      const met = [...people].flatMap(([id, p]) => (p.mesh.visible ? ray.intersectObject(p.mesh).filter((h) => h.distance < stop + 0.6 && onBody(p.material.map!, h.uv!)).map((h) => ({ id, far: h.distance, faint: p.material.opacity < 0.5 })) : []));
      // Whoever is seen through, being in the way, comes last.
      const first = met.sort((a, b) => Number(a.faint) - Number(b.faint) || a.far - b.far)[0];
      if (first) return { who: first.id };
      return floorOn(stop);
    },
    spotUnder: (x, y) => floorOn(reach(x, y)),
    draw(scene, second, own, near, marks = []) {
      const { index, part, shot, actors } = scene;
      if (own) {
        setCamera(aboveGround(near ? before(own) : own, ground));
      } else setCamera(aboveGround(cameraOf(scene), ground));
      // Far away there is still something to see.
      const away = camera.position.distanceTo(look);
      haze.near = Math.max(14, away * 1.15);
      haze.far = Math.max(34, away * 2 + 6);
      if (camera.far !== Math.max(80, haze.far)) {
        camera.far = Math.max(80, haze.far);
        camera.updateProjectionMatrix();
      }
      const b = shot.beat;
      // The floor shakes with the heavy ones, under the film's camera.
      if (!own && b && (b.kind === 'strike' || b.kind === 'cast') && part > LANDS && part < LANDS + 0.18) {
        const heavy = b.kind === 'cast' ? (b.damage ? 0.09 : 0) : b.outcome === 'hit' ? (b.crit ? 0.2 : 0.07) : 0;
        const k = heavy * (1 - (part - LANDS) / 0.18);
        const step = Math.floor(second * 30);
        camera.position.x += (chance(step, 1) - 0.5) * k * 2;
        camera.position.y += (chance(step, 2) - 0.5) * k * 2;
      }
      camera.lookAt(look);
      camera.updateMatrixWorld();
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      const more = things.develop();
      things.face(camera, look, index);
      for (const f of fires) {
        // A shine leans as its thing does, a little before it: across it, one half would be behind.
        if (f.lamp) f.flame.quaternion.copy(things.turn);
        if (f.over) f.flame.position.set(0, f.over, f.lamp ? 0.1 : 0).applyQuaternion(things.turn).add(f.foot);
        const step = Math.floor(second * 9 + f.i * 1.7);
        if (!f.lamp) f.flame.material.map = flames[step % 4]!;
        // Right before the camera it would be all there is to see.
        const seen = !relief.hidden(f.x, f.y);
        // Its drawing, until there are photos, has the fire in front whoever looks.
        const front = !f.way || !photosTaken(f.within!, 0, f.colors) || [7, 0, 1].includes(sideSeen(f.way, { x: camera.position.x - f.x, y: camera.position.z - f.y }));
        f.flame.visible = seen && front && camera.position.distanceTo(f.flame.position) > 2.2;
      }
      const lit = fires.filter((f) => !relief.hidden(f.x, f.y));
      if (lit.length > lamps.length) lit.sort((p, q) => Math.hypot(p.x - look.x, p.y - look.z) - Math.hypot(q.x - look.x, q.y - look.z));
      lamps.forEach((lamp, i) => {
        const f = lit[i];
        // What burns flickers.
        lamp.intensity = f ? (shadows ? 20 : 14) * f.power * (f.lamp ? 1 : 0.85 + 0.3 * chance(Math.floor(second * 9 + f.i * 1.7), f.i)) : 0;
        if (!f) return;
        lamp.color.set(f.lamp ?? WARM);
        lamp.position.set(f.x, f.z, f.y);
      });
      used = 0;
      flash.intensity = 0;
      slash.visible = shaft.visible = beam.visible = wave.visible = false;
      for (const m of pictures) m.visible = false;
      magicUsed = 0;
      if (b?.kind === 'strike' || b?.kind === 'cast') {
        const find = (id: string | null) => (id && people.has(id) ? actors.find((a) => a.id === id) : undefined);
        const victims = (b.hurts.length ? b.hurts.map((h) => find(h.who)) : [find(b.target)]).filter((a): a is OnStage => !!a);
        const spots = victims.map(spot);
        const middle = b.kind === 'cast' && b.area ? areaMiddle(b.area) : null;
        const onto = middle ? { ...middle, z: footing(middle, 1) } : spots.length ? { x: spots.reduce((n, s) => n + s.x, 0) / spots.length, y: spots.reduce((n, s) => n + s.y, 0) / spots.length, z: spots[0]!.z } : null;
        const from = find(b.who);
        effects(b, part, index + 1, from, victims, onto, from ? sideOf(from, scene) : 1, wayOfBlow(b, scene));
      }
      if (b?.kind === 'shift') {
        // Leaves and light whirl up round them, and somebody else steps out.
        const a = actors.find((q) => q.id === (part < LANDS ? b.who : b.into));
        if (a) {
          const s = spot(a);
          const k = part < LANDS ? part / LANDS : 1 - clamp((part - LANDS) / 0.4, 0, 1);
          for (let i = 0; i < 150 * k; i++) {
            const turn = i * 2.4 + part * 16;
            const r = (0.35 + chance(i, 4) * 0.9) * (0.5 + k * 0.6);
            spark(s.x + Math.cos(turn) * r, s.z + ((chance(i, 8) + part * 1.6) % 1) * 2.2, s.y + Math.sin(turn) * r, ['#7ee06a', '#3c9a3a', '#d8f08a', '#8a6a3a'][i % 4]!);
          }
          flash.color.set('#8ef07a'); flash.intensity = 34 * k * k; flash.position.set(s.x, s.z + 1.2, s.y);
        }
      }
      sparkGeometry.setDrawRange(0, used);
      sparkGeometry.attributes.position!.needsUpdate = true;
      sparkGeometry.attributes.color!.needsUpdate = true;
      [fresh, heldBack] = [0, false];
      for (const p of people.values()) p.mesh.visible = p.shadow.visible = p.ring.visible = p.stem.visible = false;
      for (const a of actors) {
        const p = people.get(a.id);
        if (p) pose(p, a, scene, second, !!own);
      }
      prepare(scene);
      if (casters?.settled()) renderer.shadowMap.needsUpdate = true;
      const waiting = new Set<string>();
      for (const m of marks) {
        const p = m.kind === 'ghost' && people.get(m.who);
        if (!p || m.kind !== 'ghost') continue;
        waiting.add(m.who);
        let g = ghosts.get(m.who);
        if (!g) {
          ghosts.set(m.who, (g = new THREE.Mesh(board, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, alphaTest: 0.1, side: THREE.DoubleSide, depthWrite: false }))));
          world.add(g);
        }
        const { tall, figure } = p.sprite;
        const [lean, yaw, z] = [leanNow(), Math.atan2(camera.position.x - m.at.x, camera.position.z - m.at.y), footing(m.at, tokenCells(p.actor.size)) + p.lift];
        // They look the way they go.
        const now = actors.find((a) => a.id === m.who);
        const from = now && spot(now);
        const looks = m.looks ?? (from && { x: m.at.x - from.x, y: m.at.y - from.y });
        const side = looks ? sideSeen(looks, { x: camera.position.x - m.at.x, y: camera.position.z - m.at.y }) : 1;
        const early = !!own && !photosReady();
        heldBack ||= early;
        const picture = early ? null : (now && figureNow(p, now) || figure)?.photo('idle', side);
        g.material.map = textureOf(p, picture ?? p.sprite.sides?.[side] ?? p.sprite.frames.idle);
        if (picture) {
          standPhoto(g, { picture, lying: false }, tall, { ...m.at, z: z + p.sprite.flies }, yaw, lean);
          continue;
        }
        g.scale.set(tall * FRAME_SHAPE, tall, 1);
        g.rotation.set(-lean, yaw, 0, 'YXZ');
        g.position.set(m.at.x, z + p.sprite.flies + (tall / 2) * Math.cos(lean), m.at.y);
      }
      for (const id of [...ghosts.keys()]) if (!waiting.has(id)) noGhost(id);
      marked.draw(marks, second);
      renderer.render(world, camera);
      return more || heldBack;
    },
    cost() {
      const gl = renderer.getContext();
      const dot = new Uint8Array(4);
      const times = [0, 1, 2, 3].map(() => {
        const began = performance.now();
        renderer.shadowMap.needsUpdate = shadows;
        renderer.render(world, camera);
        // Reading one dot waits until all of it is drawn.
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
        return performance.now() - began;
      });
      // The first one also prepares; a hiccup is no slow device.
      return Math.min(...times.slice(1));
    },
    ready(to) { next = to; },
    settle: () => void things.develop(true),
    footing,
    onScreen(x, y, z, squares = 1) {
      place.set(x, footing({ x, y }, squares) + z, y).project(camera);
      return place.z > 1 ? null : { x: (place.x + 1) / 2, y: (1 - place.y) / 2 };
    },
    headOf(id) {
      const p = people.get(id);
      if (!p) return null;
      const m = p.mesh;
      m.updateMatrixWorld();
      place.set(0, p.head, 0).applyMatrix4(m.matrixWorld);
      place.y += 0.12;
      place.project(camera);
      return place.z > 1 ? null : { x: (place.x + 1) / 2, y: (1 - place.y) / 2 };
    },
    dispose: () => {
      // A browser keeps only so many of these at once, and forgets the oldest.
      renderer.forceContextLoss();
      ground3d.forEach((m) => m.geometry.dispose());
      over.geometry.dispose();
      things.dispose();
      casters?.dispose();
      marked.dispose();
      drawn.value.dispose();
      kindle([]);
      for (const id of [...people.keys()]) leave(id);
      shownOf.forEach((t) => t.dispose());
      trash.forEach((t) => t.dispose());
    },
  };
}

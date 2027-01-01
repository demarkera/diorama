/**
 * What lies round a map, so that a camera from behind never looks at its end: the same ground as at its corner as far as
 * one sees, what grows there and thins out, and far off a fen, mountains, a wood, a lake, the roofs of a city, a plain or
 * towers of glass; or no ground at all, for a place high over a city, or nothing but the ground. For `Stage.world`.
 */
import * as THREE from 'three';
import { filtered } from './figures/kit.js';
import type { Scenery } from '../core/scenery.js';
import { skyIn, type Air } from './air.js';
import { citySkin, clouds, deepBelow, glassTowers, plain as plainFar, roofs } from './farCities.js';
import { chance } from './glow.js';
import { HOURS, VOID, type Hour } from './hours.js';
import { airOf, BEHIND } from './models/farSkin.js';

/** What can stand on the horizon. `city`: its roofs, as from one of its streets. `below`: the place is high over a city, and round it is only air (`overAir` of core/mapRelief.ts for the squares of the map with nothing on them). `none`: the ground goes on for ever. `plain`: open land, low, with a few trees and roofs far off. `towers`: the same with splinters and towers of glass on it. */
export const FAR_IDS = ['fen', 'peaks', 'wood', 'lake', 'city', 'below', 'none', 'plain', 'towers'] as const;
export type Far = (typeof FAR_IDS)[number];

export interface Around {
  cols: number;
  rows: number;
  /** Under a roof or under the earth there is only the dark. */
  kind: 'open' | 'room';
  /** The painted ground of the map, `cols` squares wide. */
  map: HTMLCanvasElement;
  /** A square of the map with nothing on it: the land round it goes on like this one. */
  plain: { x: number; y: number };
  hour: Hour;
  /** What stands on the horizon, and what grows on the way there; without a word, the fen with its reeds. */
  far?: Far | undefined;
  /** The air of the place (`airOn`): the horizon takes its color too. */
  air?: Air | null | undefined;
}

/** A square at the edge with ground and nothing on it, for `plain`. */
export function plainSquare(cols: number, rows: number, scenery: Scenery | null): { x: number; y: number } {
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x;
    if ((x === 0 || y === 0 || x === cols - 1 || y === rows - 1) && scenery?.things[i] === '.' && scenery.ground[i] !== '.') return { x, y };
  }
  return { x: 0, y: 0 };
}

/** Drawn once on a canvas that goes round, 1024 wide and 128 high; the ground line is at 108. */
type Draw = (ctx: CanvasRenderingContext2D) => void;

const fen: Draw = (ctx) => {
  for (let i = 0; i < 620; i++) {
    const tall = 6 + chance(i, 2) * 22;
    ctx.fillRect(chance(i, 1) * 1024, 108 - tall, 1.5 + chance(i, 3) * 2, tall);
  }
  // Willows and dead trees, here and there.
  for (let i = 0; i < 18; i++) {
    const x = chance(i, 4) * 1024;
    const tall = 28 + chance(i, 5) * 34;
    ctx.fillRect(x, 108 - tall, 2, tall);
    for (let k = 0; k < 22; k++) ctx.fillRect(x + (chance(i * 31 + k, 6) - 0.5) * 34, 104 - tall + chance(i * 31 + k, 7) * 22, 3 + chance(k, 8) * 4, 2 + chance(k, 9) * 7);
  }
};
/** A range of mountains: a ragged line from the seed, filled down to the ground, as dense as `solid`. It meets itself at the seam. */
function range(ctx: CanvasRenderingContext2D, seed: number, peaksIn: number, high: number, solid: number, snow: boolean) {
  const step = 1024 / peaksIn;
  const tops = Array.from({ length: peaksIn }, (_, i) => ({ x: (i + 0.3 + chance(i, seed) * 0.4) * step, y: 108 - high * (0.5 + chance(i, seed + 1) * 0.5) }));
  const low = (i: number) => 108 - high * (0.12 + chance(((i % peaksIn) + peaksIn) % peaksIn, seed + 2) * 0.25);
  /** From a to b with small breaks in it. */
  const ragged = (ax: number, ay: number, bx: number, by: number, n: number): [number, number][] => Array.from({ length: 6 }, (_, k) => {
    const t = (k + 1) / 6;
    return [ax + (bx - ax) * t, ay + (by - ay) * t + (k < 5 ? (chance(n * 7 + k, seed + 3) - 0.5) * high * 0.11 : 0)];
  });
  const line: [number, number][] = [[0, low(-1)]];
  tops.forEach((top, i) => {
    const [ax, ay] = line.at(-1)!;
    line.push(...ragged(ax, ay, top.x, top.y, i * 2));
    const next = i + 1 < peaksIn ? { x: (i + 1) * step, y: low(i) } : { x: 1024, y: low(-1) };
    line.push(...ragged(top.x, top.y, next.x, next.y, i * 2 + 1));
  });
  ctx.globalAlpha = solid;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  for (const [x, y] of line) ctx.lineTo(x, y);
  ctx.lineTo(1024, 128);
  ctx.fill();
  if (!snow) return;
  const ink = ctx.fillStyle;
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.32;
  tops.forEach((top, i) => {
    const deep = (108 - top.y) * 0.3;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(top.x + step * 0.13, top.y + deep * 0.8);
    ctx.lineTo(top.x + step * 0.05, top.y + deep * (0.55 + chance(i, seed + 4) * 0.3));
    ctx.lineTo(top.x, top.y + deep * 1.1);
    ctx.lineTo(top.x - step * 0.06, top.y + deep * 0.6);
    ctx.lineTo(top.x - step * 0.12, top.y + deep * 0.85);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = ink;
}
const peaks: Draw = (ctx) => {
  range(ctx, 41, 9, 100, 0.45, true);
  range(ctx, 45, 13, 62, 0.7, true);
  range(ctx, 49, 19, 30, 1, false);
  ctx.globalAlpha = 1;
  ctx.fillRect(0, 104, 1024, 24);
};
/** A pine: tiers that narrow to a point. */
function pine(ctx: CanvasRenderingContext2D, x: number, tall: number, wide: number) {
  ctx.fillRect(x - 1, 108 - tall * 0.3, 2, tall * 0.3);
  for (let k = 0; k < 4; k++) {
    const foot = 108 - tall * (0.18 + k * 0.19);
    const half = (wide / 2) * (1 - k * 0.2);
    ctx.beginPath();
    ctx.moveTo(x - half, foot);
    ctx.lineTo(x, foot - tall * 0.3);
    ctx.lineTo(x + half, foot);
    ctx.fill();
  }
}
/** A crown of many leaves on a trunk. */
function oak(ctx: CanvasRenderingContext2D, x: number, tall: number, seed: number) {
  ctx.fillRect(x - 2, 108 - tall * 0.7, 4, tall * 0.7);
  for (let k = 0; k < 16; k++) {
    ctx.beginPath();
    ctx.arc(x + (chance(seed * 17 + k, 55) - 0.5) * tall * 0.55, 108 - tall * (0.62 + chance(seed * 17 + k, 56) * 0.34), 3 + chance(seed + k, 57) * 6, 0, Math.PI * 2);
    ctx.fill();
  }
}
const wood: Draw = (ctx) => {
  /** Twice where it crosses the seam. */
  const at = (x: number, draw: (x: number) => void) => { draw(x); if (x < 60) draw(x + 1024); if (x > 964) draw(x - 1024); };
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 150; i++) at(chance(i, 51) * 1024, (x) => (i % 3 ? pine(ctx, x, 55 + chance(i, 52) * 40, 26) : oak(ctx, x, 60 + chance(i, 52) * 36, i)));
  ctx.globalAlpha = 0.72;
  for (let i = 0; i < 110; i++) at(chance(i, 53) * 1024, (x) => (i % 4 ? pine(ctx, x, 36 + chance(i, 54) * 34, 24) : oak(ctx, x, 40 + chance(i, 54) * 30, i + 200)));
  ctx.globalAlpha = 1;
  for (let i = 0; i < 260; i++) at(chance(i, 58) * 1024, (x) => pine(ctx, x, 12 + chance(i, 59) * 20, 14));
  ctx.fillRect(0, 102, 1024, 26);
};
const lake: Draw = (ctx) => {
  range(ctx, 61, 7, 34, 0.4, false);
  range(ctx, 65, 15, 15, 0.75, false);
  // The far shore with its few trees, and under it the water that holds its picture.
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 90; i++) pine(ctx, 8 + chance(i, 62) * 1008, 7 + chance(i, 63) * 10, 7);
  ctx.globalAlpha = 0.3;
  ctx.fillRect(0, 108, 1024, 20);
  const ink = ctx.fillStyle;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 150; i++) {
    ctx.globalAlpha = 0.14 + chance(i, 66) * 0.2;
    ctx.fillRect(chance(i, 64) * 990, 109 + chance(i, 65) * 17, 8 + chance(i, 67) * 40, 1);
  }
  ctx.fillStyle = ink;
  ctx.globalAlpha = 1;
};
/** `tall`: the ring of the horizon, in squares. `growth`: what is near the edge of the map, how many, how high (1: as a reed of the fen) and its colors. */
interface View {
  draw: Draw;
  tall: number;
  growth: { as: 'blades' | 'trunks' | 'stones' | 'walls'; many: number; high?: number; day: string[]; night: string[] } | null;
  water?: Record<Hour, string>;
  /** Drawn twice as fine; and the drawing says how dark and how light, not the color: the haze of the air comes between, and its white lamps can go out. */
  city?: true;
  /** The place is very high: no ground goes on beyond it, and a city lies deep below. */
  sheer?: true;
  /** Nothing at all is there: nobody sees where the ground ends. */
  bare?: true;
}
const FARS: Record<Far, View> = {
  fen: { draw: fen, tall: 7, growth: { as: 'blades', many: 2200, high: 1, day: ['#4c5232', '#6a6440', '#3c4a30'], night: ['#1d2a20', '#243226', '#2e3328'] } },
  peaks: { draw: peaks, tall: 15, growth: { as: 'stones', many: 260, day: ['#6e6a66', '#5a5654', '#827c74'], night: ['#22242a', '#2a2c32', '#1c1e24'] } },
  wood: { draw: wood, tall: 12, growth: { as: 'trunks', many: 420, day: ['#4a5c34', '#3a4c2c', '#5a6638'], night: ['#16201a', '#1c2a1e', '#121c18'] } },
  lake: { draw: lake, tall: 8, growth: { as: 'blades', many: 260, high: 0.6, day: ['#6a705c', '#7a7e68'], night: ['#1c2224', '#232a2c'] }, water: { day: '#1d3644', dusk: '#141d2e', night: '#0c121a', dark: '#0c121a' } },
  city: { draw: roofs, tall: 11, city: true, growth: { as: 'walls', many: 90, day: ['#77736e', '#66625f', '#85807a'], night: ['#3a3d48', '#31343f', '#444652'] } },
  below: { draw: clouds, tall: 13, sheer: true, growth: null },
  none: { draw: () => undefined, tall: 1, bare: true, growth: null },
  plain: { draw: plainFar, tall: 9, city: true, growth: { as: 'blades', many: 500, high: 0.35, day: ['#b8b8a8', '#a8aa9a'], night: ['#2a2c30', '#34363a'] } },
  towers: { draw: glassTowers, tall: 17, city: true, growth: { as: 'stones', many: 60, day: ['#dfe6ec', '#c8d2dc'], night: ['#3a424c', '#2c343c'] } },
};

function horizon(ink: string, { draw, city, sheer }: View): THREE.CanvasTexture {
  const by = city ? 2 : 1;
  const c = Object.assign(document.createElement('canvas'), { width: 1024 * by, height: 128 * by });
  const ctx = c.getContext('2d')!;
  ctx.scale(by, by);
  ctx.fillStyle = ink;
  if (!sheer && !city) ctx.fillRect(0, 106, 1024, 22);
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  if (city) t.premultiplyAlpha = true;
  else t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function surroundings({ cols, rows, kind, map, plain, hour, far: kindOfFar = 'fen', air = null }: Around): { object: THREE.Group; /** The white lamps of a far city burn, or go out, softly; at the start they do. */ lamps(on: boolean): void; dispose(): void } {
  const night = hour === 'night' || hour === 'dark';
  const object = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(t: T) => (trash.push(t), t);

  const view = FARS[kindOfFar];
  const size = map.width / cols;
  const patch = Object.assign(document.createElement('canvas'), { width: Math.round(size), height: Math.round(size) });
  patch.getContext('2d')!.drawImage(map, plain.x * size, plain.y * size, size, size, 0, 0, patch.width, patch.height);
  const ground = keep(new THREE.CanvasTexture(patch));
  ground.colorSpace = THREE.SRGBColorSpace;
  ground.magFilter = THREE.NearestFilter;
  filtered(ground);
  ground.wrapS = ground.wrapT = THREE.RepeatWrapping;
  // Only round the map: under it there may be pits. A little under its edge, or the sky shows between. One picture of the ground for each square.
  const under = 0.12;
  const land = new THREE.Shape([[-45, -45], [cols + 45, -45], [cols + 45, rows + 45], [-45, rows + 45]].map(([x, y]) => new THREE.Vector2(x, y)));
  land.holes.push(new THREE.Path([[under, under], [under, rows - under], [cols - under, rows - under], [cols - under, under]].map(([x, y]) => new THREE.Vector2(x, y))));
  const floor = new THREE.Mesh(keep(new THREE.ShapeGeometry(land)), keep(kind === 'room' ? new THREE.MeshBasicMaterial({ color: VOID, fog: false }) : new THREE.MeshLambertMaterial({ map: ground, color: view.bare ? '#ffffff' : '#c4c4c4' })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.04, rows);
  if (kind === 'room' || !view.sheer) object.add(floor);

  if (kind === 'room' || view.bare) return { object, lamps: () => undefined, dispose: () => trash.forEach((t) => t.dispose()) };

  const { tall: ringTall, growth: grows, water } = view;
  const many = grows?.many ?? 0;
  const tints = (night ? grows?.night : grows?.day) ?? [];
  const color = new THREE.Color();
  const dummy = new THREE.Object3D();
  const field = (shape: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = keep(new THREE.InstancedMesh(keep(shape), keep(material), many));
    object.add(mesh);
    return mesh;
  };
  /** A spot round the map, thick near its edge and thinner farther out; `from`: how near the edge it may be. */
  const spot = (i: number, from: number, to = 14) => {
    const out = from + chance(i, 11) ** 2 * to;
    const side = i % 4;
    const along = chance(i, 12);
    return { x: side < 2 ? along * (cols + 2 * out) - out : side === 2 ? -out : cols + out, z: side > 1 ? along * (rows + 2 * out) - out : side === 0 ? -out : rows + out };
  };
  const set = (mesh: THREE.InstancedMesh, n: number, tint: string) => {
    dummy.updateMatrix();
    mesh.setMatrixAt(n, dummy.matrix);
    mesh.setColorAt(n, color.set(tint));
  };

  if (grows?.as === 'blades') {
    // In tufts.
    const growth = field(new THREE.ConeGeometry(0.035, 1, 3), new THREE.MeshBasicMaterial());
    let n = 0;
    for (let i = 0; n < many && i < many * 6; i++) {
      const { x, z } = spot(i, 0.4);
      for (let k = 0; k < 9 && n < many; k++, n++) {
        const tall = (0.35 + chance(n, 13) * 0.8) * (grows.high ?? 1);
        dummy.position.set(x + (chance(n, 14) - 0.5) * 0.7, tall / 2 - 0.08, z + (chance(n, 15) - 0.5) * 0.7);
        dummy.scale.set(1, tall, 1);
        dummy.rotation.set((chance(n, 16) - 0.5) * 0.3, chance(n, 17) * 6, (chance(n, 18) - 0.5) * 0.3);
        set(growth, n, tints[n % tints.length]!);
      }
    }
    growth.count = n;
  } else if (grows?.as === 'stones') {
    const stones = field(new THREE.DodecahedronGeometry(0.5, 0), new THREE.MeshLambertMaterial({ flatShading: true }));
    for (let n = 0; n < many; n++) {
      const { x, z } = spot(n, 0.6);
      const big = 0.2 + chance(n, 13) ** 3 * 1.7;
      dummy.position.set(x + (chance(n, 14) - 0.5), big * 0.12, z + (chance(n, 15) - 0.5));
      dummy.scale.set(big, big * (0.45 + chance(n, 19) * 0.5), big * (0.7 + chance(n, 20) * 0.6));
      dummy.rotation.set(chance(n, 16), chance(n, 17) * 6, chance(n, 18));
      set(stones, n, tints[n % tints.length]!);
    }
  } else if (grows?.as === 'walls') {
    // Low walls of yards and gardens, along the streets, some broken off.
    const walls = field(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial());
    for (let n = 0; n < many; n++) {
      const { x, z } = spot(n, 1.4, 11);
      const tall = 0.4 + chance(n, 13) * 0.7;
      dummy.position.set(x, tall / 2 - 0.05, z);
      dummy.scale.set(1.2 + chance(n, 19) * 3.2, tall, 0.26);
      dummy.rotation.set(0, n % 3 ? 0 : Math.PI / 2, 0);
      set(walls, n, tints[n % tints.length]!);
    }
  } else if (grows) {
    // Trees: a trunk and two tiers of leaves. None stands where it would be between the camera and the edge of the map.
    const trunks = field(new THREE.CylinderGeometry(0.09, 0.16, 1, 5), new THREE.MeshLambertMaterial());
    const crowns = field(new THREE.ConeGeometry(0.8, 1.6, 7), new THREE.MeshLambertMaterial({ flatShading: true }));
    const tops = field(new THREE.ConeGeometry(0.55, 1.3, 7), new THREE.MeshLambertMaterial({ flatShading: true }));
    for (let n = 0; n < many; n++) {
      const { x, z } = spot(n, 2.2);
      const tall = 1.8 + chance(n, 13) * 1.8;
      const wide = 0.7 + chance(n, 19) * 0.6;
      const place = (y: number, sx: number, sy: number) => { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sx); dummy.rotation.set(0, chance(n, 17) * 6, 0); };
      place(tall / 2 - 0.1, wide, tall);
      set(trunks, n, night ? '#171310' : '#4a3826');
      place(tall, wide, wide);
      set(crowns, n, tints[n % tints.length]!);
      place(tall + 0.75 * wide, wide, wide);
      set(tops, n, tints[(n + 1) % tints.length]!);
    }
  }

  if (water) {
    // The water begins a few squares out and goes to the horizon.
    const shore = 3.5;
    const sheet = keep(new THREE.MeshBasicMaterial({ color: water[hour] }));
    for (const [w, d, x, z] of [[cols + 90, 40, cols / 2, -shore - 20], [cols + 90, 40, cols / 2, rows + shore + 20], [40, rows + 2 * shore, -shore - 20, rows / 2], [40, rows + 2 * shore, cols + shore + 20, rows / 2]] as const) {
      const plane = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d)), sheet);
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, -0.02, z);
      object.add(plane);
    }
  }

  const far = Math.hypot(cols, rows) / 2 + 15;
  const ink = skyIn(air, HOURS[hour].sky).multiplyScalar(0.45).getStyle();
  const line = keep(horizon(ink, view));
  line.wrapS = THREE.RepeatWrapping;
  line.repeat.x = 3;
  const city = view.city ? citySkin(line, ink, hour === 'day') : null;
  const skin = keep(city?.material ?? new THREE.MeshBasicMaterial({ map: line, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: !view.sheer }));
  const round = view.sheer ? far * 0.84 : view.city ? far * 0.88 : far;
  const ring = new THREE.Mesh(keep(new THREE.CylinderGeometry(round, round, ringTall, 48, 1, true)), skin);
  ring.position.set(cols / 2, view.sheer ? 4.8 : ringTall / 2 - 1.2 - (ringTall - 7) * 0.08, rows / 2);
  // It is behind all, also behind what stands farther off than it does; but not where that stands in a city or in clouds.
  ring.renderOrder = view.city || view.sheer ? BEHIND.front : BEHIND.ring;
  object.add(ring);
  city?.watch(ring);
  const deep = view.sheer ? deepBelow(far, night, keep) : null;
  if (deep) {
    deep.object.position.set(cols / 2, 0, rows / 2);
    object.add(deep.object);
    // The clouds take the color of the air.
    const white = new THREE.Color(night ? '#6f82b4' : '#ffffff');
    ring.onBeforeRender = (_r, scene) => { airOf(scene, skin.color, true); skin.color.lerp(white, night ? 0.22 : 0.6); };
  }
  return { object, lamps(on) { city?.lamps.set(on); deep?.lamps.set(on); }, dispose: () => trash.forEach((t) => t.dispose()) };
}

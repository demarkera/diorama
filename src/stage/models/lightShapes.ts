/**
 * A mill wheel and a walk of planks as bodies, built with the kit of the figures: `wheel` is also the model of
 * lightWheel.ts, and `planksBody` and `wheelBody` are somebody who stands among the figures. Their own colors are only light
 * and dark: `ofLight` gives the hue.
 */
import * as THREE from 'three';
import { Kit, type V } from '../figures/kit.js';
import { at, type Stance } from '../figures/person.js';
import { chance } from '../glow.js';
import type { Rgb } from '../looks.js';

export type Built = (kit: Kit, stance: Stance) => void;
const [WOOD, DARK, PALE, WATER]: [Rgb, Rgb, Rgb, Rgb] = [[118, 108, 96], [62, 56, 50], [172, 164, 150], [236, 246, 255]];
const BOTH = [-1, 1] as const;

/** The wheel, `r` from the axle to the rim and `wide` deep, the axle along z at the origin. Two rims, spokes, and a bucket board at every step between them. */
export function wheel(kit: Kit, r: number, wide: number, turn: number, buckets = 12) {
  const on = (a: number, far: number, z: number): V => [Math.cos(a) * far, Math.sin(a) * far, z];
  const step = (Math.PI * 2) / buckets;
  for (const s of BOTH) {
    const z = (s * wide) / 2;
    for (let i = 0; i < buckets; i++) {
      const a = turn + (i + 0.5) * step;
      // The rim: a board from one bucket to the next, and an iron band on it.
      kit.next().box(i % 2 ? WOOD : [130, 119, 105], on(a, r * 0.9, z), [r * 0.13, r * 0.52, r * 0.06], [0, 0, a]);
      kit.box(DARK, on(a, r * 0.972, z), [r * 0.03, r * 0.535, r * 0.085], [0, 0, a]);
    }
    for (let i = 0; i < buckets / 2; i++) { const a = turn + i * step * 2; kit.next().box(PALE, on(a, r * 0.46, z), [r * 0.88, r * 0.075, r * 0.06], [0, 0, a]); }
  }
  for (let i = 0; i < buckets; i++) {
    const a = turn + i * step;
    kit.next().box(PALE, on(a, r * 0.99, 0), [r * 0.26, r * 0.045, wide * 1.02], [0, 0, a + 0.32]);
    kit.box(WOOD, on(a + 0.1, r * 0.875, 0), [r * 0.04, r * 0.2, wide * 0.96], [0, 0, a + 0.1]);
  }
  kit.next().limb(DARK, [0, 0, -wide * 0.95], [0, 0, wide * 0.95], r * 0.09, r * 0.09);
  kit.next().limb(WOOD, [0, 0, -wide * 0.62], [0, 0, wide * 0.62], r * 0.17, r * 0.17);
}

/** It stands a little turned, so that from no side there is only its edge; it walks by rolling, and what it does it does with water. */
export const wheelBody: Built = (kit, stance) => {
  const down = stance === 'down';
  const turn = at({ idle: 0.05, step1: 0.22, step2: 0.4, windup: -0.18, strike: 0.5, cast: 0.3, hurt: -0.1 }, stance);
  const r = 44;
  // It looks along x: so its axle does too, but for a part of a turn.
  const place = down ? new THREE.Matrix4().makeTranslation(0, 13, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.12))
    : new THREE.Matrix4().makeTranslation(at({ strike: 8, windup: -6, hurt: -5 }, stance), r + 5, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ strike: -0.16, windup: 0.14, hurt: 0.16 }, stance))).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 - 0.5));
  kit.within(place, () => wheel(kit, r, 24, turn));
  if (down || kit.coarse) return;
  const water = () => {
    // It runs over the rim on one side, and falls.
    const much = at({ cast: 2, strike: 1.6, windup: 0.6 }, stance, 1);
    const [cos, sin] = [Math.cos(Math.PI / 2 - 0.5), Math.sin(Math.PI / 2 - 0.5)];
    const out = (x: number, y: number, z: number): V => [x * cos + z * sin, y, -x * sin + z * cos];
    for (const z of [-9, -4.5, 0, 4.5, 9]) {
      const x = r * 1.02 + Math.abs(z) * 0.2;
      kit.next().pipe(WATER, [out(r * 0.42, r * 1.94, z), out(r * 0.86, r * 1.66, z), out(x, r * 1.2, z), out(x + 3 * much, r * 0.6, z), out(x + 4 * much, 3, z * 1.4)], 1.9, 1.1 + much * 0.4);
    }
    for (let i = 0; i < 16 * much; i++) { const a = i * 2.4; kit.next().ball(WATER, out(r * 0.95 + Math.cos(a) * (6 + (i % 5) * 3), 2 + ((i * 7) % 11) * (0.7 + much * 0.8), Math.sin(a) * (8 + (i % 4) * 4)), 1.2 + (i % 3) * 0.5); }
  };
  kit.as('glow', water);
};

/** So many boards, as a body and as a model. */
export const BOARDS = 41;
/** A walk of planks that got up to look at you: it lies on the ground behind, rises, and leans its end forward. */
export const planksBody: Built = (kit, stance) => {
  const bow = at({ idle: 0, step1: 0.05, step2: -0.05, windup: -0.28, strike: 0.75, cast: -0.42, hurt: -0.2, down: 0 }, stance);
  const down = stance === 'down';
  // The way that the boards follow, in the plane of x and y.
  const way = down
    ? new THREE.CatmullRomCurve3([[-62, 2], [-20, 2], [20, 2], [62, 2]].map(([x, y]) => new THREE.Vector3(x, y, 0)))
    : new THREE.CatmullRomCurve3([[-46, 2.5], [-24, 2.5], [-4, 5], [7, 24], [3 + bow * 6, 52], [2 + bow * 26, 80 - Math.max(0, bow) * 14], [16 + bow * 42, 99 - Math.abs(bow) * 26], [32 + bow * 40, 93 - bow * 48]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  for (let i = 0; i < BOARDS; i++) {
    const t = (i + 0.5) / BOARDS;
    const [p, d] = [way.getPointAt(t), way.getTangentAt(t)];
    const sway = Math.sin(i * 0.33 + bow * 3) * (down ? 5 : 2.4);
    const crooked = (chance(i, 2) - 0.5) * 0.12;
    const wide = 33 + chance(i, 4) * 5;
    const c = [PALE, WOOD, [146, 136, 122] as Rgb][(i * 5) % 3]!;
    kit.next().box(c, [p.x, p.y, sway], [(way.getLength() / BOARDS) * 0.8, 2.6, wide], [0, crooked, Math.atan2(d.y, d.x)]);
    // Two nails in each.
    const up = [-d.y * 1.5, d.x * 1.5];
    kit.small(() => { for (const s of BOTH) kit.ball(DARK, [p.x + up[0]!, p.y + up[1]!, sway + s * (wide / 2 - 4)], 0.9); });
  }
};

/**
 * What a kit has built, as one shape of light for a model in a place: each part's light and dark in shades of `color`, as
 * `ofLight` does with a photo. `flat` parts that look along z are the lightest, so that it reads well while it turns.
 */
export function shapeOfLight(kit: Kit, color: string): THREE.BufferGeometry {
  const { figure, parts } = kit.shapes();
  parts.dispose();
  const of = new THREE.Color(color).convertLinearToSRGB();
  const [tint, normal] = [figure.getAttribute('color') as THREE.BufferAttribute, figure.getAttribute('normal') as THREE.BufferAttribute];
  const out = new THREE.Color();
  for (let i = 0; i < tint.count; i++) {
    const by = Math.sqrt((tint.getX(i) * 0.3 + tint.getY(i) * 0.59 + tint.getZ(i) * 0.11) * (0.4 + 0.75 * Math.abs(normal.getZ(i))));
    const [r, g, b] = [of.r, of.g, of.b].map((c) => (by < 0.6 ? c * (0.42 + by * 0.96) : c + (1 - c) * Math.min(1, (by - 0.6) / 0.4))) as Rgb;
    out.setRGB(r, g, b, THREE.SRGBColorSpace);
    tint.setXYZ(i, out.r, out.g, out.b);
  }
  return figure.deleteAttribute('normal');
}

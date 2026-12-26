/** What grows or lies outdoors, three kinds of what has three. A square is 100 wide, as in things.ts. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import { chance } from '../pens.js';
import { bend, type Kit, type V } from './kit.js';
import type { Build } from './things.js';

const BARK: Rgb = [112, 76, 46];
const LEAF: Rgb = [84, 140, 56];
const BUSH: Rgb = [78, 128, 52];
const PINE: Rgb = [52, 108, 74];
const GREY: Rgb = [150, 146, 138];
const MOSS: Rgb = [98, 128, 60];

/** Clumps of leaves in the shape of an egg, lighter to the top, with small ones over them. */
const crown = (kit: Kit, c: Rgb, at: V, size: V, n: number, r: number, seed: number) => {
  const spot = (i: number, of: number, k: number): V => {
    // Evenly over a ball, then a little moved.
    const [y, t] = [1 - ((i + 0.5) / of) * 1.75, i * 2.39996 + seed];
    const out = Math.sqrt(Math.max(0, 1 - y * y)) * k * (0.86 + chance(i, seed) * 0.28);
    return [at[0] + Math.cos(t) * out * size[0], at[1] + y * k * size[1], at[2] + Math.sin(t) * out * size[2]];
  };
  const lit = (p: V) => 0.86 + ((p[1] - at[1]) / size[1]) * 0.2;
  kit.next().ball(shade(c, 0.66), at, [size[0] * 0.8, size[1] * 0.8, size[2] * 0.8]);
  for (let i = 0; i < n; i++) { const p = spot(i, n, 0.74); kit.next().ball(shade(c, lit(p) * (0.94 + chance(i, seed, 2) * 0.12)), p, r * (0.85 + chance(i, seed, 3) * 0.35)); }
  for (let i = 0; i < n * 7; i++) { const p = spot(i, n * 7, 1.0); kit.ball(shade(c, lit(p) * (i % 3 ? 1.16 : 0.8)), p, [r * 0.26, r * 0.13, r * 0.26]); }
};
const roots = (kit: Kit, c: Rgb, r: number, seed: number) => { for (let k = 0; k < 5; k++) { const t = (k / 5) * Math.PI * 2 + seed; kit.limb(c, [Math.cos(t) * r * 0.5, 9, Math.sin(t) * r * 0.5], [Math.cos(t) * r * 1.9, 0, Math.sin(t) * r * 1.9], r * 0.5, r * 0.2); } };

const tree: Build = (kit, kind) => {
  const lean = [6, -8, 2][kind % 3]!;
  kit.next().pipe(BARK, [[0, 0, 0], [lean * 0.3, 50, 0], [lean, 120, lean * 0.4]], 16, 9);
  roots(kit, BARK, 16, kind);
  for (const [t, y] of [[0.6 + kind, 92], [3.4 + kind, 104]] as const) kit.next().limb(shade(BARK, 0.9), [lean * 0.7, y, 0], [lean + Math.cos(t) * 52, y + 50, Math.sin(t) * 52], 6, 3.6);
  crown(kit, LEAF, [lean, 205 + (kind % 3) * 3, 0], [[92, 82, 88], [86, 88, 92], [96, 78, 86]][kind % 3] as V, 44, 23, kind * 1.7);
};
const pine: Build = (kit, kind) => {
  kit.next().limb(BARK, [0, 0, 0], [0, 110, 0], 10, 6);
  roots(kit, BARK, 9, kind);
  const tiers = 7;
  for (let t = 0; t < tiers; t++) {
    const q = t / tiers;
    const [low, high, wide] = [46 + q * 262, 132 + q * 236, 82 * (1 - q * 0.86) * (0.94 + chance(kind, t) * 0.12)];
    const c = shade(PINE, 0.82 + q * 0.34);
    kit.next().spike(shade(c, 0.8), [0, low + 10, 0], [0, high, 0], wide * 0.82);
    const n = Math.round(15 - t * 1.3);
    // Boughs that hang down all round it.
    for (let k = 0; k < n; k++) {
      const a = ((k + (t % 2) / 2) / n) * Math.PI * 2 + kind;
      const r = wide * (0.92 + chance(k, t, kind) * 0.16);
      if (k % 2 === 0) kit.next();
      kit.spike(shade(c, 0.9 + chance(k, t, kind + 5) * 0.28), [Math.cos(a) * r * 0.36, low + (high - low) * 0.44, Math.sin(a) * r * 0.36], [Math.cos(a) * r, low - 3, Math.sin(a) * r], wide * 0.23);
    }
  }
};
const deadTree: Build = (kit, kind) => {
  const c: Rgb = [124, 106, 90];
  roots(kit, c, 13, kind);
  const branch = (from: V, way: V, long: number, r: number, n: number, seed: number) => {
    const to: V = [from[0] + way[0] * long, from[1] + way[1] * long, from[2] + way[2] * long];
    kit.limb(shade(c, 0.8 + n * 0.06), from, to, r, r * 0.66);
    kit.ball(shade(c, 0.8 + n * 0.06), to, r * 0.66);
    if (!n) return;
    const many = n === 4 ? 3 : 2;
    for (let k = 0; k < many; k++) {
      const [t, out] = [(k / many) * Math.PI * 2 + chance(seed, k, n) * 1.6 + n * 1.1, 0.5 + chance(seed, k, n + 7) * 0.4];
      const next = new THREE.Vector3(way[0] + Math.cos(t) * out, way[1] * 0.92 + 0.1, way[2] + Math.sin(t) * out).normalize();
      if (n > 2) kit.next();
      branch(to, next.toArray() as V, long * (0.6 + chance(seed, k, 3) * 0.16), r * 0.62, n - 1, seed * 3 + k + 1);
    }
  };
  kit.next();
  branch([0, 0, 0], new THREE.Vector3([0.1, -0.12, 0.04][kind % 3], 1, [0.05, 0.08, -0.12][kind % 3]).normalize().toArray() as V, 96, 14, 4, kind + 1);
};
const bush: Build = (kit, kind) => {
  crown(kit, BUSH, [0, 36, 0], [[48, 40, 46], [50, 38, 44], [44, 42, 48]][kind % 3] as V, 26, 14, kind * 2.1);
  if (kind % 3 === 1) for (let i = 0; i < 22; i++) { const [y, t] = [0.95 - (i / 22) * 1.3, i * 2.4]; const r = Math.sqrt(1 - y * y); kit.next().ball([206, 52, 50], [Math.cos(t) * r * 55, 36 + y * 44, Math.sin(t) * r * 50], 3.8); }
};

/** A stone with flat sides, broken another way by each seed. */
const stone = (kit: Kit, c: Rgb, at: V, size: V, seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    // The same corner is moved the same way on each side that has it.
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 0.8 + chance(Math.round(x * 9) + seed * 13, Math.round(y * 9), Math.round(z * 9)) * 0.34;
    p.setXYZ(i, x * k, Math.max(y * k, -0.5), z * k);
  }
  g.computeVertexNormals();
  kit.next().put(g, c, at, size);
};
const rock: Build = (kit, kind) => {
  stone(kit, GREY, [2, 18, -4], [32, 34, 30], kind + 1);
  stone(kit, shade(GREY, 0.9), [14, 9, 26], [15, 16, 14], kind + 4);
  stone(kit, shade(GREY, 1.06), [22, 6, -26], [10, 10, 11], kind + 8);
};
const boulder: Build = (kit, kind) => {
  stone(kit, GREY, [-3, 42, 5], [54, 68, 50], kind + 11);
  stone(kit, shade(GREY, 0.88), [30, 16, -34], [22, 28, 22], kind + 15);
  stone(kit, shade(GREY, 1.05), [34, 9, 30], [14, 15, 13], kind + 19);
  for (let i = 0; i < 16; i++) { const [t, r] = [i * 2.4, 7 * Math.sqrt(i)]; if (i % 4 === 0) kit.next(); kit.ball(shade(MOSS, 0.9 + (i % 3) * 0.12), [-3 + Math.cos(t) * r, 109 - r * 0.62, 5 + Math.sin(t) * r], [7, 3.4, 7]); }
};
const stalagmites: Build = (kit, kind) => {
  const c: Rgb = [140, 128, 116];
  for (let i = 0; i < 8; i++) {
    const [t, r, high] = [i * 2.4 + kind, i ? 15 + chance(i, kind) * 22 : 4, i ? 32 + chance(i, kind, 2) * 54 : 124];
    const wide = 7 + high * 0.12;
    const at = (y: number, off = 0): V => [Math.cos(t) * r + off, y, Math.sin(t) * r];
    kit.next().limb(shade(c, 0.82), at(0), at(high * 0.34), wide, wide * 0.72);
    kit.limb(c, at(high * 0.32), at(high * 0.68, 1), wide * 0.76, wide * 0.42);
    kit.spike(shade(c, 1.14), at(high * 0.66, 1), at(high, 0.5), wide * 0.46);
    for (const q of [0.33, 0.66]) kit.limb(shade(c, 1.12), at(high * q), at(high * q + 3), wide * (1.06 - q * 0.9), wide * (1 - q * 0.9));
  }
};
const crystals: Build = (kit, kind) => {
  const c: Rgb = [156, 104, 220];
  for (let i = 0; i < 8; i++) {
    const [t, out, long] = [i * 2.4 + kind * 1.3, i ? 0.24 + chance(i, kind) * 0.42 : 0.05, i ? 40 + chance(i, kind, 2) * 34 : 88];
    const at = (d: number): V => [Math.cos(t) * (6 + out * d), d * (1 - out * 0.26), Math.sin(t) * (6 + out * d)];
    const r = 5 + long * 0.09;
    kit.next().limb(shade(c, 0.82 + (i % 3) * 0.16), at(0), at(long), r, r);
    kit.spike(shade(c, 1.24), at(long), at(long + r * 2.4), r);
    kit.limb([222, 196, 255], [at(4)[0] + r * 0.72, at(4)[1], at(4)[2] + r * 0.6], [at(long)[0] + r * 0.72, at(long)[1], at(long)[2] + r * 0.6], 1.6, 1.6);
  }
  for (let i = 0; i < 5; i++) stone(kit, [96, 90, 104], [Math.cos(i * 1.3) * 26, 4, Math.sin(i * 1.3) * 26], [11, 9, 11], i);
};
const BLADES: Rgb[] = [[88, 122, 44], [118, 152, 56], [146, 172, 72], [180, 188, 94]];
const grass: Build = (kit, kind) => {
  for (let i = 0; i < 54; i++) {
    const [t, r, high] = [i * 2.4, 5.4 * Math.sqrt(i), 34 + chance(i, kind) * 34];
    const [x, z, bent] = [Math.cos(t) * r, Math.sin(t) * r, (chance(i, kind, 3) - 0.5) * 26];
    if (i % 5 === 0) kit.next();
    kit.spike(BLADES[i % 4]!, [x, 0, z], [x + bent + Math.cos(t) * 6, high, z + bent * 0.5 + Math.sin(t) * 6], 3);
  }
};
const reeds: Build = (kit, kind) => {
  for (let i = 0; i < 26; i++) {
    const [t, r, high] = [i * 2.4 + kind, 7.4 * Math.sqrt(i), 62 + chance(i, kind) * 40];
    const [x, z] = [Math.cos(t) * r, Math.sin(t) * r];
    const top: V = [x + (chance(i, kind, 2) - 0.5) * 12, high, z + (chance(i, kind, 4) - 0.5) * 12];
    if (i % 3) { if (i % 2) kit.next(); kit.spike(BLADES[i % 3]!, [x, 0, z], [top[0] * 1.24, high * 0.8, top[2] * 1.24], 3.2); continue; }
    kit.next().limb([128, 146, 70], [x, 0, z], top, 1.7, 1.4);
    kit.next().limb([124, 78, 44], [top[0], high - 17, top[2]], [top[0], high - 1, top[2]], 3.6, 3.4);
    kit.spike([170, 150, 90], [top[0], high - 1, top[2]], [top[0], high + 7, top[2]], 1.3);
  }
};
const flowers: Build = (kit, kind) => {
  const colors = ([[[226, 72, 76], [246, 208, 84]], [[242, 238, 228], [148, 108, 210]], [[244, 186, 62], [234, 122, 168]]] as [Rgb, Rgb][])[kind % 3]!;
  for (let i = 0; i < 18; i++) {
    const [t, r, high] = [i * 2.4 + kind, 8.6 * Math.sqrt(i), 20 + chance(i, kind) * 16];
    const [x, z] = [Math.cos(t) * r, Math.sin(t) * r];
    kit.next().limb([82, 128, 56], [x, 0, z], [x, high, z], 1.4, 1.2);
    for (const s of [-1, 1]) kit.spike([96, 146, 62], [x, 2, z], [x + s * 9, 11, z + s * 4], 2.4);
    kit.next();
    for (let k = 0; k < 5; k++) kit.ball(colors[i % 2]!, [x + Math.cos(k * 1.257) * 3.8, high + 1, z + Math.sin(k * 1.257) * 3.8], [2.9, 1.9, 2.9]);
    kit.next().ball(i % 2 ? [120, 78, 40] : [250, 224, 120], [x, high + 2.4, z], 2);
  }
};
const STRAW: Rgb = [216, 184, 98];
const hay: Build = (kit) => {
  kit.next().limb(shade(STRAW, 0.86), [0, 0, 0], [0, 44, 0], 40, 43);
  kit.ball(STRAW, [0, 44, 0], [43, 44, 43]);
  for (let i = 0; i < 84; i++) {
    const [q, t] = [(i + 0.5) / 84, i * 2.4];
    const [r, y] = q < 0.6 ? [42, q * 78] : [42 * Math.cos((q - 0.6) * 3.6), 47 + Math.sin((q - 0.6) * 3.6) * 41];
    if (i % 4 === 0) kit.next();
    kit.spike(shade(STRAW, 0.84 + (i % 4) * 0.12), [Math.cos(t) * r * 0.94, y + 7, Math.sin(t) * r * 0.94], [Math.cos(t + 0.1) * (r + 4), y - 11, Math.sin(t + 0.1) * (r + 4)], 3);
  }
};
const stump: Build = (kit) => {
  kit.next().limb(BARK, [0, 0, 0], [0, 40, 0], 29, 25);
  roots(kit, BARK, 24, 0.4);
  for (let k = 0; k < 9; k++) { const t = (k / 9) * Math.PI * 2; kit.next().limb(shade(BARK, k % 2 ? 0.84 : 1.1), [Math.cos(t) * 27, 3, Math.sin(t) * 27], [Math.cos(t) * 24, 39, Math.sin(t) * 24], 3.4, 2.8); }
  for (const [r, c] of [[24, [214, 170, 112]], [16, [184, 136, 82]], [13, [214, 170, 112]], [6, [184, 136, 82]]] as [number, Rgb][]) kit.next().limb(c, [0, 40, 0], [0, 42 - r * 0.04, 0], r, r);
};
const log: Build = (kit) => {
  kit.next().limb(BARK, [-46, 17, 0], [44, 17, 0], 17, 16);
  for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2; kit.next().limb(shade(BARK, k % 2 ? 0.84 : 1.12), [-45, 17 + Math.cos(t) * 15.6, Math.sin(t) * 15.6], [43, 17 + Math.cos(t) * 14.8, Math.sin(t) * 14.8], 2.8, 2.8); }
  for (const s of [-1, 1]) for (const [r, c] of [[14, [214, 170, 112]], [9, [184, 136, 82]], [6, [214, 170, 112]]] as [number, Rgb][]) kit.next().limb(c, [s * 44, 17, 0], [s * (47.4 - r * 0.1), 17, 0], r, r);
  kit.next().limb(shade(BARK, 0.92), [-12, 26, -8], [-24, 48, -20], 5, 3.4);
  for (let i = 0; i < 11; i++) kit.ball(shade(MOSS, 0.88 + (i % 3) * 0.14), [-30 + i * 6, 32.4, Math.sin(i * 2) * 6], [6, 2.6, 5]);
  kit.next().pipe(shade(BARK, 0.8), bend(3, [18, 30, 6], [24, 38, 10], [26, 40, 12], [30, 44, 14]), 3, 1.6);
};

export const NATURE_BUILDS = { tree, pine, deadTree, bush, rock, boulder, stalagmites, crystals, grass, reeds, flowers, hay, stump, log } as const;

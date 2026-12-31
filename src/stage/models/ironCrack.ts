/**
 * A plate of black iron on one square of a floor or a step, and a crack in it that is deeper than the iron. Without a word
 * it is only a crack. State `eyes`: somebody small looks out of it, and now and then shuts them. `text`: how high the step is
 * that it lies on ('0.6'); the plate is then half as deep and lies on the south half of its square, as the steps of wide
 * stairs do. `color`: of the light in it.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

/** The way of the crack over the plate, and how wide it is there. */
const WAY = Array.from({ length: 11 }, (_, i) => ({ x: -0.44 + i * 0.088, z: Math.sin(i * 0.9) * 0.05 + (chance(i, 5) - 0.5) * 0.15, wide: Math.sin((i / 10) * Math.PI) ** 0.7 * (0.05 + chance(i, 6) * 0.045) }));
const TOP = 0.062;

export const ironCrack: Builder = (p) => {
  const k = kit();
  const step = Number(p.text ?? NaN);
  const deep = Number.isFinite(step) ? 0.46 : 0.96;
  const on = new THREE.Group();
  if (deep < 0.9) on.position.set(0, step, 0.25);
  k.object.add(on);
  const parts = new Parts();
  parts.box('#363b45', [0.96, 0.05, deep], [0, 0, 0], { grain: 'iron', line: 0.012 });
  for (const x of [-0.42, 0.42]) for (const z of [0.06 - deep / 2, deep / 2 - 0.06]) parts.put(new THREE.CylinderGeometry(0.03, 0.04, 0.03, 6), '#59616e', [x, 0.06, z], { grain: 'iron', line: 0 });
  k.mesh(parts.geometry(), k.keep(paintedSkin()).material, 0, 0, 0, on);

  // The broken edge is bright, then comes the black, and a little light far down.
  const tint = new THREE.Color(tintOf(p.color, '#5e1a14'));
  const [spots, tones]: [number[], number[]] = [[], []];
  const tri = (c: THREE.Color, ...all: [number, number, number][]) => { for (const v of all) { spots.push(...v); tones.push(c.r, c.g, c.b); } };
  const strip = (by: number, more: number, y: number, c: THREE.Color, down = 0) => {
    for (let i = 1; i < WAY.length; i++) {
      const [a, b] = [WAY[i - 1]!, WAY[i]!];
      const [ra, rb] = [a.wide * by + more, b.wide * by + more];
      const [p1, p2, p3, p4]: [number, number, number][] = [[a.x, y, a.z - ra + down], [a.x, y, a.z + ra + down], [b.x, y, b.z + rb + down], [b.x, y, b.z - rb + down]] as never;
      tri(c, p1!, p2!, p3!, p1!, p3!, p4!);
    }
  };
  strip(1, 0.012, TOP, new THREE.Color('#8a94a2'), 0.006);
  strip(1, 0, TOP + 0.003, new THREE.Color('#050406'));
  strip(0.16, 0, TOP + 0.006, tint, -0.014);
  for (const [i, dx, dz] of [[2, 0.09, -0.2], [4, -0.05, 0.24], [6, 0.12, -0.26], [8, 0.08, 0.2]] as const) {
    const w = WAY[i]!;
    tri(new THREE.Color('#050406'), [w.x - 0.022, TOP + 0.003, w.z], [w.x + dx, TOP + 0.003, w.z + dz], [w.x + 0.022, TOP + 0.003, w.z]);
  }
  const from = spots.length / 3;
  const amber = new THREE.Color('#ffc04a');
  const middle = WAY[5]!;
  const eyes = [-0.05, 0.05].map((o) => [[middle.x + o - 0.036, middle.z], [middle.x + o, middle.z - 0.03], [middle.x + o + 0.036, middle.z], [middle.x + o, middle.z + 0.03]] as const);
  for (const [a, b, c, d] of eyes) { tri(amber, [a[0], TOP + 0.01, a[1]], [c[0], TOP + 0.01, c[1]], [b[0], TOP + 0.01, b[1]]); tri(amber, [a[0], TOP + 0.01, a[1]], [d[0], TOP + 0.01, d[1]], [c[0], TOP + 0.01, c[1]]); }
  const shape = k.keep(new THREE.BufferGeometry());
  const place = new THREE.Float32BufferAttribute(spots, 3);
  shape.setAttribute('position', place);
  shape.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
  const was = Float32Array.from(place.array);
  k.mesh(shape, k.keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), 0, 0, 0, on).scale.z = deep < 0.9 ? 0.75 : 1;
  let looks = false;
  const lids = (open: number) => {
    for (let i = from; i < place.count; i++) place.setZ(i, middle.z + (was[i * 3 + 2]! - middle.z) * open);
    place.needsUpdate = true;
  };
  const state = (is: string | undefined) => { looks = is === 'eyes'; lids(looks ? 1 : 0); };
  state(undefined);
  return {
    object: k.object, state,
    frame(second, moving) {
      if (!moving || !looks) return;
      // They shut for a moment every five seconds, and are away for one in every fourteen.
      const [blink, away] = [second % 5.2, second % 14];
      lids(away > 13 ? 0 : blink < 0.24 ? Math.abs(blink - 0.12) / 0.12 : 1);
    },
    dispose: k.dispose,
  };
};

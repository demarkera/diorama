/**
 * A white stone as large as a man in a cage of gold. For one square, over something low; with more squares (2 by 2) all of it
 * is larger. States: shut (without a word), 'open' (the front of the cage stands open), 'clear' (open, and a hand from
 * inside), 'dead' (open and grey, without light).
 */
import * as THREE from 'three';
import { paintedSkin, Parts, realLight, type V } from './parts.js';
import { dropGlow, glow } from '../glow.js';
import { kit, type Builder } from './model.js';

const [GOLD, PALE, DARK] = ['#c8a04c', '#e6cc86', '#6a5428'];
const BARS = 10;

export const cagedStone: Builder = (p) => {
  const k = kit();
  // The foot covers its squares; the stone grows less, or it would be no man but a tower.
  const wide = Math.min(p.w, p.h);
  const size = 1 + (wide - 1) * 0.35;
  const metal = { grain: 'iron', line: 0.012 } as const;
  const r = 0.49;
  const angle = (i: number) => ((i + 0.5) / BARS) * Math.PI * 2 + Math.PI / 2;
  /** The bars `from` to `to` with the rings that hold them, round `hinge`. */
  const bars = (parts: Parts, list: number[]) => {
    for (const i of list) {
      const a = angle(i);
      const at = (by: number, y: number): V => [Math.cos(a) * r * by, y, Math.sin(a) * r * by];
      const row = [at(0.92, 0.5), at(1.04, 0.95), at(1.04, 1.7), at(0.8, 2.12)];
      for (let j = 1; j < row.length; j++) parts.bar(j % 2 ? GOLD : PALE, row[j - 1]!, row[j]!, 0.026, 0.026, 5, { ...metal, foot: 0 });
      // A small thorn on each bar, its point to the stone.
      parts.put(new THREE.ConeGeometry(0.03, 0.12, 4), PALE, at(0.92, 1.33), { line: 0.008, turn: [0, -a, Math.PI / 2] });
    }
    for (const [y, by] of [[0.95, 1.04], [1.7, 1.04]] as const) for (const i of list) {
      const [a, b] = [angle(i - 0.5), angle(i + 0.5)];
      parts.bar(GOLD, [Math.cos(a) * r * by, y, Math.sin(a) * r * by], [Math.cos(b) * r * by, y, Math.sin(b) * r * by], 0.03, 0.03, 4, { ...metal, foot: 0 });
    }
  };
  // The door is the two bars on each side of the front.
  const front = [BARS - 2, BARS - 1, 0, 1];
  const rest = Array.from({ length: BARS }, (_, i) => i).filter((i) => !front.includes(i));
  const cage = (open: boolean) => {
    const parts = new Parts();
    // The foot: white stone, eight-sided, with a gold rim; square below, for the block of the map.
    const foot = (1.03 * wide) / size;
    parts.box('#a9a59e', [foot, 0.26, foot], [0, 0, 0], { grain: 'stone', line: 0.014 });
    parts.box('#c3bfb6', [foot, 0.19, foot], [0, 0.265, 0], { grain: 'stone', line: 0.014 });
    parts.put(new THREE.CylinderGeometry(0.49, 0.53, 0.08, 16), GOLD, [0, 0.49, 0], metal);
    for (const s of [-1, 1]) for (const z of [-1, 1]) parts.box(GOLD, [0.12, 0.3, 0.12], [(s * (foot - 0.08)) / 2, 0.17, (z * (foot - 0.08)) / 2], metal);
    bars(parts, rest);
    if (!open) bars(parts, front);
    else for (const s of [-1, 1]) {
      // Each half turns out round its last bar.
      const a = angle(s > 0 ? BARS - 2.5 : 1.5);
      const hinge: V = [Math.cos(a) * r, 0, Math.sin(a) * r];
      parts.within(hinge, [0, s * 1.75, 0], () => parts.within([-hinge[0], 0, -hinge[2]], [0, 0, 0], () => bars(parts, s > 0 ? front.slice(0, 2) : front.slice(2))));
    }
    // The crown.
    parts.ring(PALE, r * 0.8, 0.045, [0, 2.12, 0], { ...metal, turn: [Math.PI / 2, 0, 0] }, 16, 5);
    for (let i = 0; i < 6; i++) { const b = (i / 6) * Math.PI * 2; parts.bar(GOLD, [Math.cos(b) * r * 0.8, 2.12, Math.sin(b) * r * 0.8], [0, 2.46, 0], 0.024, 0.024, 4, metal); }
    parts.put(new THREE.OctahedronGeometry(0.1), PALE, [0, 2.52, 0], { line: 0.012 });
    parts.put(new THREE.ConeGeometry(0.035, 0.3, 5), GOLD, [0, 2.72, 0], metal);
    return k.keep(parts.geometry());
  };
  const gold = k.keep(paintedSkin({ emissive: DARK, emissiveIntensity: 0.25 }));
  const shapes: { shut?: THREE.BufferGeometry; open?: THREE.BufferGeometry } = {};
  const held = new THREE.Mesh((shapes.shut = cage(false)), gold.material);

  // The stone: three rings of facets, cut like a jewel.
  const cut = new Parts();
  const rings: [number, number, number][] = [[0.58, 0.1, 0], [0.84, 0.27, 0.5], [1.22, 0.36, 0], [1.66, 0.29, 0.5], [1.95, 0.13, 0]];
  const at = (n: number, i: number) => { const [y, by, off] = rings[n]!; const a = ((i + off) / 8) * Math.PI * 2 + Math.PI / 8; return new THREE.Vector3(Math.cos(a) * by, y, Math.sin(a) * by); };
  const spots: number[] = [];
  const face = (...all: THREE.Vector3[]) => { for (const v of all) spots.push(v.x, v.y, v.z); };
  const [low, high] = [new THREE.Vector3(0, 0.52, 0), new THREE.Vector3(0, 2.02, 0)];
  for (let i = 0; i < 8; i++) {
    face(low, at(0, i), at(0, i + 1));
    face(at(4, i), high, at(4, i + 1));
    for (let n = 0; n < 4; n++) {
      // The rings are turned by half a facet against each other.
      if (rings[n]![2]) { face(at(n, i), at(n + 1, i + 1), at(n, i + 1)); face(at(n, i), at(n + 1, i), at(n + 1, i + 1)); }
      else { face(at(n, i), at(n + 1, i), at(n, i + 1)); face(at(n, i + 1), at(n + 1, i), at(n + 1, i + 1)); }
    }
  }
  const jewel = new THREE.BufferGeometry();
  jewel.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  const tones = ['#ffffff', '#dfe8f4', '#f6f1e6', '#c9d6ea', '#ffffff', '#e9e4da'];
  cut.put(jewel, '#ffffff', [0, 0, 0], { line: 0.014, foot: 0.12, paint: (_, n) => tones[(n * 7) % 6]! });
  const stone = k.keep(paintedSkin({ emissive: '#eef4ff' }));
  const gem = new THREE.Mesh(k.keep(cut.geometry()), stone.material);

  // The hand: flat against the inside, on the front.
  const palm = new Parts();
  const skin = { line: 0, foot: 0 } as const;
  palm.put(new THREE.SphereGeometry(0.075, 10, 7).scale(1, 1.15, 0.3), '#ffffff', [0, 0, 0], skin);
  ([[-0.055, 0.075, 0.24, 0.1], [-0.019, 0.085, 0.08, 0.125], [0.019, 0.083, -0.06, 0.118], [0.055, 0.068, -0.24, 0.092], [0.07, -0.02, -0.95, 0.09]] as const).forEach(([x, y, lean, long]) => {
    palm.bar('#ffffff', [x, y - 0.03, 0], [x - Math.sin(lean) * long, y + Math.cos(lean) * long, 0], 0.017, 0.014, 6, skin);
    palm.ball('#ffffff', 0.0155, [x - Math.sin(lean) * long, y + Math.cos(lean) * long, 0], 0, skin);
  });
  // Of the arm one sees less and less.
  palm.bar('#ffffff', [0, -0.05, 0], [0.02, -0.32, -0.02], 0.04, 0.034, 7, { ...skin, alpha: (y) => THREE.MathUtils.smoothstep(y, -0.3, -0.05) });
  const flesh = k.keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 }));
  const hand = new THREE.Mesh(k.keep(palm.geometry()), flesh);
  hand.position.set(0, 1.34, 0.36);
  hand.scale.setScalar(1.15);
  hand.renderOrder = 2;
  const halo = glow('#eaf2ff');
  halo.position.y = 1.28;
  const all = new THREE.Group().add(held, gem, hand, halo);
  all.scale.setScalar(size);
  k.object.add(all);
  const lamp = realLight('#eef4ff', 9);
  if (lamp) {
    lamp.light.position.set(0, 1.6 * size, 0.95 * size);
    k.object.add(lamp.light);
  }
  let is: string | undefined;
  const shine = (by: number) => {
    const dead = is === 'dead';
    stone.material.emissiveIntensity = dead ? 0 : (is === 'clear' ? 0.06 : 0.2) * by;
    halo.scale.setScalar((is === 'clear' ? 3 : 2.3) * by);
    if (lamp) lamp.light.intensity = dead ? 0 : (is === 'clear' ? 4.5 : 3) * by;
  };
  const state = (now: string | undefined) => {
    is = now;
    const [open, clear, dead] = [is === 'open' || is === 'clear' || is === 'dead', is === 'clear', is === 'dead'];
    held.geometry = open ? (shapes.open ??= cage(true)) : shapes.shut!;
    stone.material.color.set(dead ? '#a9a49e' : clear ? '#7ea4e6' : '#ffffff');
    // Behind the glass there is somebody: it is drawn over the light, and the hand over it.
    if (stone.material.transparent !== clear) { stone.material.transparent = clear; stone.material.needsUpdate = true; }
    stone.material.opacity = clear ? 0.74 : 1;
    hand.visible = clear;
    halo.visible = !dead;
    halo.material.opacity = clear ? 0.34 : 0.45;
    shine(1);
  };
  state(undefined);
  return {
    object: k.object, state,
    frame(second, moving) {
      if (!moving || is === 'dead') return;
      shine(1 + Math.sin(second * 1.4) * 0.08);
      if (is === 'clear') hand.position.z = 0.362 + Math.sin(second * 0.9) * 0.004;
    },
    dispose() { dropGlow(halo); lamp?.dispose(); k.dispose(); },
  };
};

/**
 * The foot of a needle of black iron, near: a wall of plates that bends away on both sides and goes up into the dark, great
 * ribs that come down as roots, a door for giants, and a script over it that nobody can read. Its front looks south; the
 * door is in the middle, three squares wide. It covers its squares (`seen: 'wall'` under them, and nothing under the three
 * of the door when it is open). States: `shut` (and without a word), `open` (black, and in it a white line of a stair).
 */
import * as THREE from 'three';
import { lightSkin, paintedSkin, Parts, realLight, type V } from './parts.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const PLATES = ['#4a4e5e', '#3f4352', '#545869', '#454958'];
const [EDGE, DARK, STUD] = ['#7c849a', '#2c2f3a', '#98a0b6'];
const DOOR = { half: 1.5, high: 4.3 };

export const towerFoot: Builder = (p) => {
  const k = kit();
  const parts = new Parts();
  const shine = new Parts();
  const [wide, deep] = [p.w > 1 ? p.w : 14, p.h > 1 ? p.h : 4];
  const iron = { grain: 'iron', line: 0.022, foot: 0.12 } as const;
  const bare = { ...iron, line: 0 } as const;
  /** From here to there the wall is lost in the dark. */
  const fade = (y: number) => 1 - THREE.MathUtils.smoothstep(y, 6.5, 17);

  // The wall is a piece of a circle that touches the south side of its squares in the middle.
  const radius = (wide * wide) / 8 / (deep * 0.86) + (deep * 0.86) / 2;
  const mid = deep / 2 - 0.45 - radius;
  const most = Math.asin(Math.min(0.99, wide / 2 / radius));
  /** A spot on the wall: `a` from the middle, `y` high, `out` before it. It leans back the higher it goes. */
  const lean = (y: number) => 1 - 0.011 * y - 0.0009 * y * y;
  const on = (a: number, y: number, out = 0): V => { const r = radius * lean(y) + out; return [Math.sin(a) * r, y, mid + Math.cos(a) * r]; };
  const doorAt = Math.asin((DOOR.half + 0.32) / radius);

  const quad = (a: V, b: V, c: V, d: V, color: string, how: object) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    parts.put(g, color, [0, 0, 0], { ...bare, foot: 0, alpha: fade, ...how });
  };
  // Behind them all is dark, so that no sky is seen between two plates.
  for (let i = 0; i < 10; i++) for (const [y0, y1] of [[0, DOOR.high + 0.3], [DOOR.high + 0.3, 17]] as const) {
    const [a0, a1] = [(i / 5 - 1) * most, ((i + 1) / 5 - 1) * most];
    if (y0 === 0 && Math.abs(a0 + a1) / 2 < doorAt) continue;
    quad(on(a0, y0, -0.12), on(a1, y0, -0.12), on(a1, y1, -0.12), on(a0, y1, -0.12), '#121319', {});
  }

  // ---- the plates: rows, each a little before the one over it ----
  const rows = [0, 1.15, 2.35, 3.6, 4.95, 6.4, 8.1, 10.2, 13, 17];
  for (let row = 1; row < rows.length; row++) {
    const [y0, y1] = [rows[row - 1]!, rows[row]!];
    const many = row > 6 ? 9 : 13;
    for (let i = 0; i < many; i++) {
      const [a0, a1] = [((i + (row % 2) * 0.35) / many) * 2 - 1, ((i + 1 + (row % 2) * 0.35) / many) * 2 - 1].map((t) => Math.max(-1, Math.min(1, t)) * most) as [number, number];
      const sides: [number, number][] = y0 < DOOR.high ? [[Math.min(a0, -doorAt), Math.min(a1, -doorAt)], [Math.max(a0, doorAt), Math.max(a1, doorAt)]] : [[a0, a1]];
      for (const [l, r] of sides) {
        if (r - l < 0.004) continue;
        const color = PLATES[Math.floor(chance(row * 31 + i, 3) * 4)]!;
        const tilt = 0.05 + chance(row * 31 + i, 4) * 0.05;
        quad(on(l, y0, tilt + 0.05), on(r, y0, tilt + 0.05), on(r, y1, tilt - 0.05), on(l, y1, tilt - 0.05), color, {});
        // The lower edge of each plate catches a little light, and there are its rivets.
        quad(on(l, y0 - 0.03, tilt + 0.11), on(r, y0 - 0.03, tilt + 0.11), on(r, y0 + 0.07, tilt + 0.09), on(l, y0 + 0.07, tilt + 0.09), EDGE, {});
        if (row < 5 && r - l > 0.08) for (const t of [0.14, 0.86]) parts.put(new THREE.ConeGeometry(0.1, 0.08, 4, 1, true).rotateX(Math.PI / 2), STUD, on(l + (r - l) * t, y0 + 0.28, tilt + 0.08), { ...bare, foot: 0 });
      }
    }
  }

  // ---- the ribs: they come down out of the dark, go out as roots and end in the ground ----
  const rib = (a: number, thick: number) => {
    const line: [number, number, number][] = [[0, 1.75, 1.15], [0.55, 1.05, 1], [1.7, 0.62, 0.82], [4, 0.42, 0.66], [8, 0.34, 0.5], [13, 0.3, 0.36], [17, 0.26, 0.26]];
    for (let i = 1; i < line.length; i++) {
      const [[y0, o0, w0], [y1, o1, w1]] = [line[i - 1]!, line[i]!];
      const side = (y: number, o: number, w: number, s: number) => on(a + (s * w * thick * 0.5) / radius, y, o > 1 ? 0.02 : -0.02);
      const [e0, e1] = [on(a, y0, o0 * thick), on(a, y1, o1 * thick)];
      quad(side(y0, o0, w0, -1), e0, e1, side(y1, o1, w1, -1), '#646c84', {});
      quad(e0, side(y0, o0, w0, 1), side(y1, o1, w1, 1), e1, '#30333f', {});
      // A thin line of light on its edge.
      const by = 0.035;
      quad(on(a - by / radius, y0, o0 * thick - 0.02), on(a + by / radius, y0, o0 * thick - 0.02), on(a + by / radius, y1, o1 * thick - 0.02), on(a - by / radius, y1, o1 * thick - 0.02), '#c3cee6', {});
    }
    // Barbs that point up and out.
    for (const y of [2.6, 5, 7.4]) {
      const [foot, point] = [on(a, y, 0.3 * thick), on(a, y + 0.85, 1.15 * thick)];
      parts.bar(DARK, foot, point, 0.13 * thick, 0.004, 4, { ...bare, alpha: fade });
    }
  };
  for (const s of [-1, 1]) {
    rib(s * (doorAt + 0.72 / radius), 1.15);
    rib(s * (doorAt + (most - doorAt) * 0.52), 0.95);
    rib(s * most * 0.96, 1);
  }

  // ---- the door ----
  const front = on(0, 0)[2];
  const { half, high } = DOOR;
  // The hole behind it, and in it the stair.
  parts.box('#050506', [half * 2 + 0.7, high + 0.5, 0.05], [0, 0, front - 1.5], { line: 0, foot: 0 });
  for (const s of [-1, 1]) parts.box('#0a0b0f', [0.05, high + 0.4, 1.6], [s * (half + 0.12), 0, front - 0.72], { line: 0, foot: 0 });
  parts.box('#0a0b0f', [half * 2 + 0.6, 0.05, 1.6], [0, high + 0.05, front - 0.72], { line: 0, foot: 0 });
  // Its frame: posts like two more ribs, and a pointed beam.
  for (const s of [-1, 1]) {
    parts.box('#5b6074', [0.42, high + 0.1, 0.62], [s * (half + 0.2), 0, front - 0.02], iron);
    parts.box(EDGE, [0.56, 0.3, 0.8], [s * (half + 0.2), 0, front + 0.02], iron);
    for (let i = 0; i < 5; i++) parts.ball(STUD, 0.085, [s * (half + 0.2), 0.6 + i * 0.82, front + 0.31], 0, { line: 0 });
  }
  parts.slab('#5b6074', [[-half - 0.5, 0], [half + 0.5, 0], [half + 0.5, 0.42], [0, 1.0], [-half - 0.5, 0.42]], 0.66, [0, high, front], iron);
  for (const s of [-1, 0, 1]) parts.put(new THREE.ConeGeometry(0.13, s ? 0.7 : 1.15, 4), DARK, [s * (half + 0.2), high + (s ? 0.75 : 1.5), front + 0.1], iron);

  // The script over the door: three lines, cut in, with light in them. Nobody can read it.
  parts.box(DARK, [half * 2 + 0.5, 0.92, 0.1], [0, high + 1.32, front - 0.02], { ...iron, turn: [-0.05, 0, 0] });
  for (let line = 0; line < 3; line++) for (let x = -half - 0.02, i = 0; x < half + 0.05; i++) {
    const n = line * 40 + i;
    const w = 0.07 + chance(n, 11) * 0.13;
    const [y, z] = [high + 1.98 - line * 0.27, front + 0.055 - line * 0.012];
    if (chance(n, 12) > 0.13) {
      const tall = 0.1 + chance(n, 13) * 0.08;
      const cut = (w: number, h: number, x: number, y: number, turn = 0) => shine.put(new THREE.PlaneGeometry(w, h), '#ffffff', [x, y + h / 2, z], { line: 0, foot: 0, turn: [0, 0, turn] });
      cut(0.026, tall, x, y);
      if (chance(n, 14) < 0.7) cut(w, 0.024, x + w / 2, y + (chance(n, 15) < 0.5 ? tall : tall * 0.45));
      if (chance(n, 16) < 0.45) cut(0.022, tall * 0.7, x + w, y - 0.03, 0.35);
    }
    x += w + 0.075;
  }

  // Two leaves, each on its hinge: a group of its own, so that they swing.
  const skin = k.keep(paintedSkin({ transparent: true }));
  const leaves = [-1, 1].map((s) => {
    const leaf = new Parts();
    // The leaf reaches from its hinge at x 0 to the middle.
    const x = (at: number) => -s * at;
    leaf.box('#343846', [half - 0.02, high, 0.2], [x(half / 2), 0, 0], iron);
    for (let i = 0; i < 4; i++) leaf.box(i % 2 ? '#4a4f60' : '#40444f', [half / 4 - 0.05, high - 0.2, 0.05], [x((i + 0.5) * (half / 4)), 0.1, 0.11], bare);
    for (const y of [0.45, 1.55, 2.65, 3.7]) {
      leaf.box(EDGE, [half - 0.04, 0.26, 0.08], [x(half / 2), y, 0.14], iron);
      // Rivets as large as a head.
      for (let i = 0; i < 3; i++) leaf.ball(STUD, 0.13, [x(0.24 + i * 0.5), y + 0.13, 0.19], 0, { line: 0 });
    }
    // The ring: nobody of our size could lift it.
    leaf.ball('#a3acc4', 0.17, [x(half - 0.26), 2.3, 0.2], 0, { line: 0.014 });
    leaf.ring('#a3acc4', 0.3, 0.05, [x(half - 0.26), 2.02, 0.27], { line: 0.014 }, 12, 5);
    const made = k.mesh(leaf.geometry(), skin.material, s * half, 0, front - 0.02);
    return { made, s };
  });
  const wall = k.mesh(parts.geometry(), skin.material);
  wall.renderOrder = -1;

  // The white line: steps that turn away, seen only through the open door.
  for (let i = 0; i < 11; i++) {
    const [x, y, w] = [0.1 * i - 0.25, 0.1 + i * 0.27, 1.5 - i * 0.09];
    const line = (wide: number, tall: number, x: number, y: number) => shine.put(new THREE.PlaneGeometry(wide, tall), '#ffffff', [x, y, front - 1.42], { line: 0, foot: 0 });
    line(w, 0.035, x, y);
    line(0.03, 0.27, x + w / 2, y + 0.135);
  }
  const white = k.keep(lightSkin(tintOf(p.color, '#dfeaff')));
  k.mesh(shine.geometry(), white);

  const halo = glow('#cfe0ff');
  halo.position.set(0.15, 1.5, front - 0.9);
  halo.scale.set(3.4, 4.6, 1);
  k.object.add(halo);
  const lamp = realLight('#dce8ff', 11);
  if (lamp) { lamp.light.position.set(0, 3.4, front + 2.2); k.object.add(lamp.light); }

  let [open, want, last]: [number, number, number | null] = [0, 0, null];
  const show = () => {
    // Slow, and heavy at the start.
    const by = open * open * (3 - 2 * open);
    for (const { made, s } of leaves) made.rotation.y = s * by * 1.42;
    halo.visible = open > 0.02;
    halo.material.opacity = by * 0.32;
    if (lamp) lamp.light.intensity = 7 + by * 5;
  };
  show();
  return {
    object: k.object,
    state(is) { want = is === 'open' ? 1 : 0; if (last === null) { open = want; show(); } },
    frame(second, moving) {
      const by = last === null || !moving ? 1 : Math.max(0, second - last) / 2.6;
      last = second;
      if (open !== want) { open = want > open ? Math.min(want, open + by) : Math.max(want, open - by); show(); }
      if (moving) white.emissiveIntensity = 0.82 + Math.sin(second * 0.8) * 0.12;
    },
    dispose() { dropGlow(halo); lamp?.dispose(); k.dispose(); },
  };
};

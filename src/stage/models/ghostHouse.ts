/**
 * Burnt stumps of walls and a chimney, and over them, as if drawn with light, the house that stood there. States: `gone`
 * (without a word: only the stumps), `faint` (lines and a breath of a wall; one can walk through it), `whole` (warm, nearly
 * solid). `text`: which of three forms, `1` (without a word), `2` or `3`, so that a street is not one house again and again.
 * Made for 4 by 3.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type V } from './parts.js';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder, type ModelIn } from './model.js';

/** Half as wide and as deep as its walls, how high they are and the ridge; `front`: the gable looks to the front. */
interface Form { wide: number; deep: number; wall: number; ridge: number; front?: true; /** The chimney. */ smoke: [number, number]; face(pen: Pen): void }
const FORMS: Form[] = [
  { wide: 1.5, deep: 1.28, wall: 1.65, ridge: 3.4, front: true, smoke: [1.02, -0.72], face(pen) {
    for (const x of [-1.44, 1.44]) pen.beam([x, 0], [x, 1.65]);
    pen.beam([-1.5, 1.62], [1.5, 1.62], 0.13).beam([-1.5, 1.65], [0, 3.36]).beam([1.5, 1.65], [0, 3.36]).beam([-0.62, 2.62], [0.62, 2.62]).beam([0.12, 0], [0.12, 1.62]);
    pen.beam([-1.4, 0.05], [-1.12, 0.66]).beam([-1.4, 0.7], [0.12, 0.7]).beam([-0.62, 1.7], [-0.3, 2.6]).beam([0.62, 1.7], [0.3, 2.6]);
    pen.door(0.42, 0.72, 1.36).window(-0.95, 0.84, 0.74, 0.62).window(-0.21, 1.86, 0.42, 0.54);
  } },
  { wide: 1.78, deep: 1.2, wall: 1.55, ridge: 3.05, smoke: [-1.28, -0.5], face(pen) {
    for (const x of [-1.72, -0.5, 0.5, 1.72]) pen.beam([x, 0], [x, 1.55]);
    pen.beam([-1.78, 1.5], [1.78, 1.5], 0.13).beam([-1.72, 0.52], [-0.5, 0.52]).beam([0.5, 0.52], [1.72, 0.52]);
    for (const s of [-1, 1]) pen.beam([s * 1.66, 0.02], [s * 1.2, 0.5]).beam([s * 0.56, 0.02], [s * 0.98, 0.5]).window(s * 1.11 - 0.32, 0.68, 0.64, 0.6, true);
    pen.door(-0.35, 0.7, 1.3);
  } },
  { wide: 1.2, deep: 1.28, wall: 2.3, ridge: 3.4, smoke: [0.72, -0.72], face(pen) {
    for (const x of [-1.14, 1.14]) pen.beam([x, 0], [x, 2.3]);
    pen.beam([-1.2, 1.2], [1.2, 1.2], 0.15).beam([-1.2, 2.26], [1.2, 2.26], 0.12).beam([-1.2, 1.5], [1.2, 1.5]);
    for (const x of [-0.4, 0.4]) pen.beam([x, 1.2], [x, 2.26]);
    for (const s of [-1, 1]) pen.beam([s * 1.1, 1.26], [s * 0.8, 1.5]);
    pen.window(-0.98, 0.42, 0.98, 0.64).door(0.3, 0.64, 1.12);
    for (const x of [-0.77, 0, 0.77]) pen.window(x - 0.2, 1.62, 0.4, 0.5);
  } },
];
const formOf = ({ text }: ModelIn): number => (Number(text) || 1) % FORMS.length;

// ---- the drawing: all sides of a house on one sheet, once in lines of light and once in paint ----
const [SHEET, DOT] = [512, 64];
/** Where on the sheet the middle of the foot of each side is, in dots from above. */
const PLACE = { face: [128, 230], side: [366, 230], roof: [136, 420], stack: [330, 420] } as const;
type Side = keyof typeof PLACE;
type P = [number, number];
class Pen {
  constructor(readonly c: CanvasRenderingContext2D, readonly solid: boolean, readonly light: string) {}
  on(side: Side, draw: () => void) {
    this.c.save();
    this.c.translate(PLACE[side][0], PLACE[side][1]);
    this.c.scale(DOT, -DOT);
    draw();
    this.c.restore();
  }
  private line(from: P, to: P, wide: number, color: string) {
    Object.assign(this.c, { strokeStyle: color, lineWidth: wide, lineCap: 'butt' });
    this.c.beginPath();
    this.c.moveTo(...from);
    this.c.lineTo(...to);
    this.c.stroke();
  }
  /** Light has a core and a soft edge. */
  private ray(from: P, to: P, power = 1) {
    for (const [wide, by] of [[0.17, 0.1], [0.09, 0.22], [0.034, 0.95]] as const) { this.c.globalAlpha = by * power; this.line(from, to, wide, this.light); }
    this.c.globalAlpha = 1;
  }
  wall(outline: P[]) {
    this.c.beginPath();
    outline.forEach((p, i) => (i ? this.c.lineTo(...p) : this.c.moveTo(...p)));
    this.c.closePath();
    const high = Math.max(...outline.map(([, y]) => y));
    const tone = this.c.createLinearGradient(0, 0, 0, high);
    // A breath of a wall: it is lost toward the ground.
    if (this.solid) { tone.addColorStop(0, '#a87a4c'); tone.addColorStop(0.35, '#d0a468'); tone.addColorStop(1, '#e2bd80'); }
    else { this.c.globalAlpha = 0.24; tone.addColorStop(0, '#000000'); tone.addColorStop(1, this.light); }
    this.c.fillStyle = tone;
    this.c.fill();
    this.c.globalAlpha = 1;
  }
  beam(from: P, to: P, wide = 0.1) {
    if (this.solid) { this.line(from, to, wide + 0.035, '#2a170e'); this.line(from, to, wide, '#6d4327'); } else this.ray(from, to);
    return this;
  }
  private frame(x: number, y: number, w: number, h: number) {
    for (const [a, b] of [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + h]], [[x + w, y + h], [x, y + h]], [[x, y + h], [x, y]]] as [P, P][]) this.beam(a, b, 0.055);
  }
  window(x: number, y: number, w: number, h: number, shutters = false) {
    const shine = this.c.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, Math.max(w, h) * 0.8);
    shine.addColorStop(0, '#ffe7a6');
    shine.addColorStop(1, this.solid ? '#f0a848' : '#c98a3c');
    this.c.fillStyle = shine;
    this.c.fillRect(x, y, w, h);
    this.beam([x + w / 2, y], [x + w / 2, y + h], 0.04).beam([x, y + h * 0.55], [x + w, y + h * 0.55], 0.04).frame(x, y, w, h);
    if (shutters) for (const s of [x - 0.2, x + w + 0.03]) {
      if (this.solid) { this.c.fillStyle = '#2a170e'; this.c.fillRect(s - 0.02, y - 0.02, 0.21, h + 0.04); this.c.fillStyle = '#5f7a5c'; this.c.fillRect(s, y, 0.17, h); }
      else this.frame(s, y, 0.17, h);
    }
    return this;
  }
  door(x: number, w: number, h: number) {
    this.c.fillStyle = this.solid ? '#7e3f2a' : '#000000';
    this.c.fillRect(x, 0, w, h);
    for (let i = 1; i < 4; i++) { this.c.globalAlpha = 0.5; this.line([x + (w * i) / 4, 0], [x + (w * i) / 4, h], 0.02, this.solid ? '#3a1a10' : this.light); this.c.globalAlpha = 1; }
    this.beam([x, 0], [x, h], 0.08).beam([x + w, 0], [x + w, h], 0.08).beam([x - 0.04, h], [x + w + 0.04, h], 0.09);
    this.c.fillStyle = this.solid ? '#e8c060' : this.light;
    this.c.fillRect(x + w * 0.76, h * 0.45, 0.07, 0.07);
    return this;
  }
  brick(x: number, y: number) {
    this.c.globalAlpha = 0.45;
    this.line([x, y], [x + 0.14, y], 0.025, this.solid ? '#7a4a30' : this.light);
    this.c.globalAlpha = 1;
  }
  /** Rows of tiles, `w` wide and `h` along the slope. */
  roof(w: number, h: number) {
    if (this.solid) { this.c.fillStyle = '#54261c'; this.c.fillRect(-w / 2, 0, w, h); }
    else { this.c.globalAlpha = 0.16; this.c.fillStyle = this.light; this.c.fillRect(-w / 2, 0, w, h); this.c.globalAlpha = 1; }
    const rows = Math.round(h / 0.2);
    for (let r = 0; r < rows; r++) for (let i = -1; i < w / 0.24; i++) {
      const [x, y] = [-w / 2 + (i + (r % 2) / 2) * 0.24, (r * h) / rows];
      if (this.solid) { this.c.fillStyle = ['#a5533a', '#94452f', '#b0603f'][Math.floor(chance(i + r * 41, 3) * 3)]!; this.c.fillRect(x + 0.012, y + 0.02, 0.216, h / rows - 0.035); }
      else if (chance(i + r * 41, 4) < 0.6) { this.c.globalAlpha = 0.4; this.line([x + 0.02, y], [x + 0.21, y], 0.022, this.light); this.c.globalAlpha = 1; }
    }
    if (!this.solid) for (const [a, b] of [[[-w / 2, 0.02], [w / 2, 0.02]], [[-w / 2, h - 0.02], [w / 2, h - 0.02]], [[-w / 2 + 0.02, 0], [-w / 2 + 0.02, h]], [[w / 2 - 0.02, 0], [w / 2 - 0.02, h]]] as [P, P][]) this.ray(a, b);
    else this.beam([-w / 2, 0.03], [w / 2, 0.03], 0.07);
  }
}
const gable = (half: number, f: Form): P[] => [[-half, 0], [half, 0], [half, f.wall], [0, f.ridge], [-half, f.wall]];
const plain = (half: number, f: Form): P[] => [[-half, 0], [half, 0], [half, f.wall], [-half, f.wall]];
const slope = (f: Form) => { const half = f.front ? f.wide : f.deep; return Math.hypot(half, f.ridge - f.wall) * 1.13; };
const eave = (f: Form) => 2 * (f.front ? f.deep : f.wide) + 0.3;

function sheet(f: Form, solid: boolean, light: string): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: SHEET, height: SHEET });
  const pen = new Pen(c.getContext('2d')!, solid, light);
  if (!solid) { pen.c.fillStyle = '#000000'; pen.c.fillRect(0, 0, SHEET, SHEET); }
  pen.on('face', () => { pen.wall((f.front ? gable : plain)(f.wide, f)); f.face(pen); });
  pen.on('side', () => {
    pen.wall((f.front ? plain : gable)(f.deep, f));
    for (const s of [-1, 1]) pen.beam([s * (f.deep - 0.06), 0], [s * (f.deep - 0.06), f.wall]);
    pen.beam([-f.deep, f.wall - 0.04], [f.deep, f.wall - 0.04], 0.12).beam([0, 0], [0, f.wall]);
    if (!f.front) for (const s of [-1, 1]) pen.beam([s * f.deep, f.wall], [0, f.ridge - 0.04]);
    pen.window(-f.deep / 2 - 0.26, f.wall * 0.46, 0.52, 0.5);
  });
  pen.on('roof', () => pen.roof(eave(f), slope(f)));
  pen.on('stack', () => {
    pen.wall([[-0.24, 0], [0.24, 0], [0.24, 2], [-0.24, 2]]);
    for (let y = 0.2, i = 0; y < 1.8; y += 0.2, i++) pen.brick(i % 2 ? -0.16 : 0.02, y);
    pen.beam([-0.22, 0], [-0.22, 2], 0.04).beam([0.22, 0], [0.22, 2], 0.04).beam([-0.24, 1.96], [0.24, 1.96], 0.1);
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
/** A street has the same house more than once: its sheets are drawn once, for as long as one of them stands. */
const sheets = new Map<string, { map: THREE.CanvasTexture; users: number }>();
function sheetOf(form: number, solid: boolean, light: string) {
  const key = `${form} ${solid} ${light}`;
  const has = sheets.get(key) ?? { map: sheet(FORMS[form]!, solid, light), users: 0 };
  sheets.set(key, has);
  has.users++;
  return { map: has.map, dispose() { if (--has.users === 0) { has.map.dispose(); sheets.delete(key); } } };
}

/** Its walls and roof as flat pieces; nothing is behind them. */
function shell(f: Form, stack: number): THREE.BufferGeometry {
  const [at, spots]: [number[], number[]] = [[], []];
  const face = (side: Side, corners: P[], place: (x: number, y: number) => V) => {
    const put = ([x, y]: P) => { at.push(...place(x, y)); spots.push((PLACE[side][0] + x * DOT) / SHEET, 1 - (PLACE[side][1] - y * DOT) / SHEET); };
    for (let i = 1; i < corners.length - 1; i++) [corners[0]!, corners[i]!, corners[i + 1]!].forEach(put);
  };
  const { wide: w, deep: d, wall, ridge } = f;
  const [ends, sides] = [(f.front ? gable : plain)(w, f), (f.front ? plain : gable)(d, f)];
  face('face', ends, (x, y) => [x, y, d]);
  face('face', ends, (x, y) => [-x, y, -d]);
  face('side', sides, (x, y) => [w, y, -x]);
  face('side', sides, (x, y) => [-w, y, x]);
  // The roof goes on a little beyond the walls.
  const [half, long, run] = [f.front ? w : d, eave(f) / 2, slope(f)];
  const lean = Math.atan2(ridge - wall, half);
  const tiles: P[] = [[-long, 0], [long, 0], [long, run], [-long, run]];
  for (const s of [1, -1]) face('roof', tiles, (x, y) => {
    const [out, up] = [(run - y) * Math.cos(lean), ridge + 0.05 - (run - y) * Math.sin(lean)];
    return f.front ? [s * out, up, -s * x] : [s * x, up, s * out];
  });
  // What is missing of the chimney.
  const [cx, cz] = f.smoke;
  for (let i = 0; i < 4; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
    face('stack', [[-0.24, 0], [0.24, 0], [0.24, 2], [-0.24, 2]], (x, y) => [cx + c * x + s * 0.24, stack + (y / 2) * (3.62 - stack), cz - s * x + c * 0.24]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(spots, 2));
  g.computeVertexNormals();
  return g;
}

/** What is there by day too. */
function stumps(f: Form, form: number, stack: number): THREE.BufferGeometry {
  const parts = new Parts();
  const [w, d] = [f.wide - 0.13, f.deep - 0.13];
  // Black in the wall, ash on every edge.
  const burnt = (v: THREE.Vector3) => (v.y > 0.16 ? '#d2d0d0' : '#6b6d76');
  const wall = (from: number, to: number, seed: number, at: V, turn: number) => {
    // Course by course, as stones break: steps and no teeth. One end stands higher than the other.
    const many = Math.max(2, Math.round((to - from) / 0.36));
    const high = (i: number) => 0.14 + Math.round(chance(i + seed, form + 41) * 3 + (seed % 2 ? i : many - i) * (1.6 / many)) * 0.15;
    const top = Array.from({ length: many }, (_, i) => ([0, 0.94] as const).map((k): [number, number] => [to - ((to - from) * (i + k)) / many, high(i) - k * 0.05])).flat();
    parts.slab('#6b6d76', [[from, 0], [to, 0], ...top], 0.2, at, { turn: [0, turn, 0], grain: 'stone', paint: burnt, line: 0.014 });
  };
  wall(-w, 0.05, 1, [0, 0, d], 0);
  wall(w - 0.42, w, 12, [0, 0, d], 0);
  wall(-w, w * 0.2, 23, [0, 0, -d], 0);
  wall(-d, d, 34, [w, 0, 0], Math.PI / 2);
  wall(-d, d * 0.35, 45, [-w, 0, 0], Math.PI / 2);
  const [x, z] = f.smoke;
  parts.box('#777880', [0.62, 0.5, 0.6], [x, 0, z], { grain: 'stone' }).box('#777880', [0.42, stack - 0.5, 0.42], [x, 0.5, z], { grain: 'stone' });
  parts.box('#14110f', [0.32, 0.3, 0.03], [x, 0.04, z + 0.3], { line: 0 });
  parts.box('#d2d0d0', [0.2, 0.16, 0.42], [x - 0.11, stack, z], { grain: 'stone' });
  for (const [a, b] of [[[-w * 0.7, 0.05, 0.3], [w * 0.1, 0.14, -d * 0.7]], [[w * 0.2, 0.05, 0.62], [-w * 0.35, 0.36, 0.05]]] as [V, V][]) parts.bar('#46424a', a, b, 0.075, 0.05, 4, { grain: 'wood' });
  parts.put(new THREE.ConeGeometry(0.6, 0.16, 7), '#b4b4ba', [-w * 0.15, 0.08, 0.1], { line: 0, foot: 0 });
  return parts.geometry();
}

export const ghostHouse: Builder = (p) => {
  const k = kit();
  const form = formOf(p);
  const f = FORMS[form]!;
  const light = tintOf(p.color, '#a8c4cc');
  const stack = 1.55;
  const skin = k.keep(paintedSkin());
  k.mesh(stumps(f, form, stack), skin.material);
  const shape = k.keep(shell(f, stack));
  const drawn = k.keep(new THREE.MeshBasicMaterial({ map: k.keep(sheetOf(form, false, light)).map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const lines = new THREE.Mesh(shape, drawn);
  // It has its own light, as what one remembers.
  const paint = k.keep(sheetOf(form, true, light)).map;
  const warm = k.keep(new THREE.MeshLambertMaterial({ color: '#000000', map: paint, emissive: '#ffffff', emissiveMap: paint, transparent: true, side: THREE.DoubleSide }));
  const house = new THREE.Mesh(shape, warm);
  lines.renderOrder = 2;
  k.object.add(house, lines);
  k.object.scale.set((p.w > 1 ? p.w : 4) / 4, 1, (p.h > 1 ? p.h : 3) / 3);

  let [seen, breath] = [0, 0.9];
  const shine = () => { drawn.opacity = seen * breath; lines.visible = seen > 0; };
  const there = fade(2, (now) => { seen = now; shine(); });
  const solid = fade(2, (now) => { warm.opacity = now * 0.95; house.visible = now > 0; });
  return {
    object: k.object,
    state(is) {
      there.to(is === 'faint' ? 1 : is === 'whole' ? 0.18 : 0);
      solid.to(is === 'whole' ? 1 : 0);
    },
    frame(second, moving) {
      there.frame(second, moving);
      solid.frame(second, moving);
      if (!moving || seen === 0) return;
      breath = 0.8 + Math.sin(second * 0.8 + form * 2.1) * 0.14;
      shine();
    },
    dispose: k.dispose,
  };
};

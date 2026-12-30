/**
 * Boards of light, over a soft light on the ground. States: a bridge or a floor (without a word; 4 by 1 to 6 by 3 squares),
 * 'wall' (along its longer side, 1.9 high) and 'roof' (two slopes, 2 to 2.8 high). They lay themselves one by one when the
 * state is told, in `LAYS` seconds; with 'laid', 'wall laid' and 'roof laid' they are there at once, and so they are with
 * "less motion". A number ('12', 'wall 12') leaves it at so many. As somebody who walks: `planksBody` of lightShapes.ts.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { BOARDS } from './lightShapes.js';
import { kit, tintOf, type Builder } from './model.js';

/** All of them, one after the other: as slow as somebody counts who hurries. */
export const LAYS = 9;
/** One board: from where it comes to where it lies. */
const FALLS = 0.45;

/** Boards that are light: nearly white, with a grain, an edge and nails in the color itself. */
function grain(color: string): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 16 });
  const pen = c.getContext('2d')!;
  const tint = new THREE.Color(color);
  const line = (white: number, x: number, y: number, w: number, h: number) => { pen.fillStyle = `#${tint.clone().lerp(new THREE.Color(white < 0 ? '#000000' : '#ffffff'), Math.abs(white)).getHexString()}`; pen.fillRect(x, y, w, h); };
  line(0.25, 0, 0, 64, 16);
  for (let i = 0; i < 15; i++) line(i % 3 ? 0.02 : 0.8, (i * 23) % 60, 2 + ((i * 5) % 12), 8 + ((i * 7) % 14), 1);
  for (const [x, y, w, h] of [[0, 0, 64, 1], [0, 15, 64, 1], [0, 0, 1, 16], [63, 0, 1, 16]] as const) line(-0.12, x, y, w, h);
  for (const x of [4, 58]) for (const y of [4, 11]) line(-0.3, x, y, 2, 2);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return map;
}
/** A soft pool on the ground. */
function pool(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const pen = c.getContext('2d')!;
  const shine = pen.createRadialGradient(32, 32, 4, 32, 32, 32);
  shine.addColorStop(0, '#ffffff'); shine.addColorStop(0.5, '#ffffff88'); shine.addColorStop(1, '#ffffff00');
  pen.fillStyle = shine;
  pen.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
/** Always the same crooked: -1 to 1. */
const off = (i: number, n: number) => chance(i, n) * 2 - 1;

export const lightPlanks: Builder = (p) => {
  const k = kit();
  const color = tintOf(p.color, '#f0d28a');
  // A board is 1 long (x), 1 thick (y) and 1 wide (z): lighter above than at its edges.
  const board = k.keep(new THREE.BoxGeometry(1, 1, 1));
  const sides = [0.7, 0.7, 1, 0.6, 0.8, 0.8].flatMap((v) => Array.from({ length: 12 }, () => v));
  board.setAttribute('color', new THREE.Float32BufferAttribute(sides, 3));
  const light = k.keep(new THREE.MeshBasicMaterial({ map: k.keep(grain(color)), vertexColors: true, transparent: true, opacity: 0.92, fog: false }));
  const boards = k.keep(new THREE.InstancedMesh(board, light, BOARDS));
  boards.frustumCulled = false;
  for (let i = 0; i < BOARDS; i++) boards.setColorAt(i, new THREE.Color().setScalar(0.94 + off(i, 1) * 0.06));
  const shine = k.mesh(new THREE.PlaneGeometry(p.w + 1.2, p.h + 1.2).rotateX(-Math.PI / 2), k.keep(new THREE.MeshBasicMaterial({ map: k.keep(pool()), color, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), 0, 0.02, 0);
  // All that follows is built as if the longer side went along x.
  const [long, wide] = [Math.max(p.w, p.h), Math.min(p.w, p.h)];
  boards.rotation.y = p.h > p.w ? Math.PI / 2 : 0;
  k.object.add(boards);

  const at = new THREE.Object3D();
  let [form, given, since, laid] = ['bridge', null as number | null, null as number | null, 0];
  /** Where the board `i` lies in the end. */
  const lies = (i: number) => {
    at.rotation.set(0, 0, 0, 'XYZ');
    if (form === 'wall') {
      // Upright, in two rows where they would be too thin in one.
      const rows = long / BOARDS < 0.12 ? 2 : 1;
      const [step, row] = [(long * rows) / BOARDS, i % rows];
      const high = 1.9 + off(i, 2) * 0.09;
      at.position.set(-long / 2 + step * (Math.floor(i / rows) + 0.5 + row * 0.5) * (long / (long + step * 0.5)), high / 2, (row - (rows - 1) / 2) * 0.1);
      // First its width along the wall, then up on its end.
      at.rotation.set(Math.PI / 2, 0, Math.PI / 2 + off(i, 3) * 0.02, 'ZYX');
      at.scale.set(high, 0.06, step * 0.88);
    } else if (form === 'roof') {
      // Twenty on each slope, from the eaves up, and one on the ridge.
      const [rise, half] = [0.75, wide / 2 + 0.12];
      const slope = Math.hypot(rise, half);
      const last = i === BOARDS - 1;
      const [side, row] = [i % 2 ? 1 : -1, Math.floor(i / 2)];
      // Two beside each other in a row, ten rows up.
      const [q, part] = [(Math.floor(row / 2) + 0.5) / 10, row % 2 ? 1 : -1];
      const joint = off(Math.floor(row / 2), 4) * long * 0.12;
      const [from, to] = part < 0 ? [-long / 2 - 0.1, joint - 0.015] : [joint + 0.015, long / 2 + 0.1];
      at.position.set(last ? 0 : (from + to) / 2, 2.05 + rise * (last ? 1.04 : q), last ? 0 : side * half * (1 - q));
      at.rotation.x = last ? 0 : side * Math.atan2(rise, half);
      at.scale.set(last ? long + 0.3 : to - from, last ? 0.07 : 0.05, last ? 0.2 : (slope / 10) * 1.12);
    } else {
      // Across the way. Where one row of all would be sticks, two lie beside each other, as over a pond.
      const beside = (long / BOARDS) < 0.13 && wide <= long ? 2 : 1;
      const rows = Math.ceil(BOARDS / beside);
      const row = Math.floor(i / beside);
      const alone = beside === 1 || i === BOARDS - 1;
      const joint = off(row, 5) * wide * 0.14;
      const [from, to] = alone ? [-wide * 0.47, wide * 0.47] : i % 2 ? [joint + 0.01, wide * 0.47] : [-wide * 0.47, joint - 0.01];
      at.position.set(-long / 2 + (long * (row + 0.5)) / rows, 0.07 + off(i, 6) * 0.012, (from + to) / 2 + off(row, 7) * wide * 0.02);
      at.rotation.set(0, Math.PI / 2 + off(i, 8) * 0.035, 0);
      at.scale.set(to - from, 0.055, (long / rows) * 0.86);
    }
  };
  /** So many are there, and the next is on its way. */
  const lay = (many: number) => {
    const whole = Math.floor(many);
    boards.count = Math.min(BOARDS, Math.ceil(many));
    for (let i = Math.min(laid, whole); i < boards.count; i++) {
      lies(i);
      if (i >= whole) { const up = 1 - (many - whole); at.position.y += up * up * 0.9; at.rotation.y += up * 0.5; }
      at.updateMatrix();
      boards.setMatrixAt(i, at.matrix);
    }
    laid = whole;
    boards.instanceMatrix.needsUpdate = true;
    (shine.material as THREE.MeshBasicMaterial).opacity = 0.4 * (boards.count / BOARDS);
  };
  const show = (n: number) => { given = Math.max(0, Math.min(BOARDS, Math.round(n))); laid = 0; lay(given); };
  return {
    object: k.object,
    state(is) {
      const words = (is ?? '').split(' ');
      form = words.includes('wall') ? 'wall' : words.includes('roof') ? 'roof' : 'bridge';
      const number = words.find((x) => /^\d+$/.test(x));
      since = null;
      show(number ? Number(number) : BOARDS);
      // Without a word about how many, they come one by one as soon as the place moves.
      if (!number && !words.includes('laid')) given = null;
    },
    frame(second, moving) {
      if (given !== null) return;
      if (!moving) return show(BOARDS);
      if (since === null) laid = 0;
      since ??= second;
      // The time from one to the next, but for the last, which has to get there too.
      const many = ((second - since) / LAYS) * BOARDS;
      const each = LAYS / BOARDS;
      const next = Math.floor(many);
      lay(Math.min(BOARDS, next + Math.min(0.999, ((many - next) * each) / Math.min(each, FALLS))));
      if (many >= BOARDS) given = BOARDS;
    },
    dispose: k.dispose,
  };
};

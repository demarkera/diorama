/**
 * A band of a wall, cut with lines of a script that nobody can read and that no people ever wrote. A light runs along one
 * line, slowly, then along another. It hangs on a wall (`mount: 'wall'`), as many squares long as `w` says, and starts at the
 * floor: 1.8 high. States: `old` (worn, rust and moss), `fresh` (sharp edges, dust below; also without a word), `space`
 * (fresh, and under the last line a ruled one that is empty: the light goes only there). `color`: of the wall. `text`: any
 * word; another word gives other signs.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

/** Dots to a square, and the height of the band in dots. */
const [DOTS, TALL, HIGH] = [104, 192, 1.8];
/** Where the lines stand, and how tall their signs are: they lean into each other. */
const LINES = [[37, 27], [68, 27], [99, 27], [130, 27]] as const;
const SPACE = [LINES[3][0] - 1, 165] as const;

/**
 * One sign: a bent thorn, hooks that leave it to both sides, and a cut across it. Not one is upright and no two stand on the
 * same foot, so the eye finds no beginning. `at`: its middle; returns how wide it is.
 */
function sign(pen: CanvasRenderingContext2D, x: number, y: number, tall: number, seed: number): number {
  const c = (n: number) => chance(seed, n);
  const wide = tall * (0.42 + c(1) * 0.5);
  const lean = (0.3 + c(2) * 0.55) * tall;
  const [top, foot] = [y - tall * (0.34 + c(3) * 0.3), y + tall * (0.3 + c(4) * 0.32)];
  const mid = x + wide / 2;
  const barb = (fx: number, fy: number, tx: number, ty: number, bend: number, thick: number) => {
    // A thorn: wide where it leaves, a point where it ends.
    const [dx, dy] = [tx - fx, ty - fy];
    const long = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [(-dy / long) * thick, (dx / long) * thick];
    const [cx, cy] = [fx + dx / 2 + (-dy / long) * bend, fy + dy / 2 + (dx / long) * bend];
    pen.beginPath();
    pen.moveTo(fx + nx, fy + ny);
    pen.quadraticCurveTo(cx + nx * 0.7, cy + ny * 0.7, tx, ty);
    pen.quadraticCurveTo(cx - nx * 0.7, cy - ny * 0.7, fx - nx, fy - ny);
    pen.closePath();
    pen.fill();
  };
  barb(mid + lean / 2, top, mid - lean / 2, foot, (c(5) < 0.5 ? -1 : 1) * tall * (0.2 + c(15) * 0.25), tall * 0.075);
  barb(mid - lean / 2, foot, mid + lean * 0.3 + (c(6) - 0.5) * wide * 1.4, foot - tall * (0.2 + c(7) * 0.2), tall * 0.22 * (c(8) < 0.5 ? 1 : -1), tall * 0.06);
  const many = 2 + Math.floor(c(9) * 3);
  for (let i = 0; i < many; i++) {
    const t = (i + 0.4 + c(10 + i) * 0.4) / many;
    const from = [mid + lean / 2 - lean * t, top + (foot - top) * t] as const;
    const s = (i + Math.floor(c(20) * 2)) % 2 ? 1 : -1;
    barb(from[0], from[1], from[0] + s * wide * (0.35 + c(30 + i) * 0.35), from[1] + tall * (s > 0 ? -0.1 - c(40 + i) * 0.35 : 0.08 + c(40 + i) * 0.3), s * tall * (0.14 + c(50 + i) * 0.22), tall * 0.055);
  }
  if (c(11) < 0.3) barb(x - wide * 0.05, y - (0.15 + c(12) * 0.3) * tall, x + wide * 1.05, y + (0.1 + c(13) * 0.35) * tall, tall * 0.12, tall * 0.035);
  return wide * 0.86;
}

export const scriptWall: Builder = (p) => {
  const k = kit();
  const long = Math.max(1, p.w);
  const seed = [...(p.text ?? 'wall')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  const wide = Math.round(long * DOTS);
  const base = new THREE.Color(tintOf(p.color, '#2b2f38'));
  const mixed = (to: string, by: number) => `#${base.clone().lerp(new THREE.Color(to), by).getHexString()}`;

  /** The signs alone, in one color; `off`: how far aside, for the edges of the cut. */
  const written = (pen: CanvasRenderingContext2D, color: string, off: number, old: boolean) => {
    pen.fillStyle = color;
    LINES.forEach(([y, tall], row) => {
      let x = 9;
      for (let n = 0; x < wide - tall * 0.9 - 4; n++) {
        const own = seed + row * 131 + n * 7;
        // Of an old line some signs are worn away.
        const worn = old && chance(own, 77) < 0.16;
        const step = sign(worn ? NOWHERE : pen, x, y + off + (chance(own, 78) - 0.5) * 5, tall, own);
        x += step + (chance(own, 79) < 0.17 ? 9 : 1.5);
      }
    });
  };
  const c = Object.assign(document.createElement('canvas'), { width: wide, height: TALL * 2 });
  const pen = c.getContext('2d')!;
  /** Unseen paper, to measure a sign that is worn away. */
  const NOWHERE = document.createElement('canvas').getContext('2d')!;
  // The lower half of the sheet is the light: the signs as they glow, and round them nothing.
  const glows = Object.assign(document.createElement('canvas'), { width: wide, height: TALL * 2 });
  const shine = glows.getContext('2d')!;

  const paint = (is: string | undefined) => {
    const old = is === 'old';
    const space = is === 'space';
    pen.clearRect(0, 0, wide, TALL * 2);
    pen.fillStyle = mixed(old ? '#4a4038' : '#59626f', old ? 0.32 : 0.2);
    pen.fillRect(0, 0, wide, TALL);
    // The plates that the band is made of: grain, seams, and a frame above and below.
    for (let i = 0; i < long * 150; i++) {
      pen.fillStyle = chance(i, seed) < 0.6 ? 'rgba(8,9,14,0.2)' : 'rgba(210,220,235,0.07)';
      pen.fillRect(Math.floor(chance(i, 1) * wide), Math.floor(chance(i, 2) * TALL), 3 + Math.floor(chance(i, 3) * 26), 1 + Math.floor(chance(i, 4) * 2));
    }
    for (const [y, h] of [[0, 13], [TALL - 13, 13]] as const) {
      pen.fillStyle = mixed('#7e8997', old ? 0.18 : 0.34);
      pen.fillRect(0, y, wide, h);
      pen.fillStyle = 'rgba(6,7,11,0.85)';
      pen.fillRect(0, y ? y - 3 : h, wide, 3);
      for (let x = 13; x < wide; x += 26) { pen.fillStyle = '#0d0f14'; pen.beginPath(); pen.arc(x, y + 7.5, 3.6, 0, 7); pen.fill(); pen.fillStyle = mixed('#aab6c4', 0.6); pen.beginPath(); pen.arc(x - 0.6, y + 6, 2.4, 0, 7); pen.fill(); }
    }
    // The cut: black above, bright where the tool broke the lower edge.
    written(pen, old ? 'rgba(150,140,124,0.4)' : '#c9d5e0', 1.9, old);
    written(pen, old ? '#15120f' : '#07080c', 0, old);
    if (space) {
      pen.fillStyle = mixed('#7a8796', 0.3);
      pen.fillRect(8, SPACE[1] - 21, wide - 16, 25);
      for (const y of [SPACE[1] - 23, SPACE[1] + 4]) { pen.fillStyle = '#07080c'; pen.fillRect(8, y, wide - 16, 2.5); pen.fillStyle = '#c9d5e0'; pen.fillRect(8, y + 2.5, wide - 16, 1.2); }
    } else if (old) {
      // Rust that ran down, and moss from below.
      for (let i = 0; i < long * 7; i++) {
        const [x, y, h] = [chance(i, seed + 5) * wide, 14 + chance(i, 6) * 90, 30 + chance(i, 7) * 80];
        const run = pen.createLinearGradient(0, y, 0, y + h);
        run.addColorStop(0, 'rgba(122,74,42,0.3)');
        run.addColorStop(1, 'rgba(122,74,42,0)');
        pen.fillStyle = run;
        pen.fillRect(x, y, 2 + chance(i, 8) * 5, h);
      }
      for (let i = 0; i < long * 150; i++) {
        const [x, up] = [chance(i, seed + 9) * wide, chance(i, 10) ** 2.4];
        const hill = 26 + 50 * chance(Math.floor(x / 34), seed + 2);
        pen.fillStyle = ['#26362a', '#34452f', '#1f2f2a', '#46573a'][Math.floor(chance(i, 11) * 4)]!;
        pen.beginPath();
        pen.ellipse(x, TALL - up * hill, 1.5 + chance(i, 12) * 3.5, 1.2 + chance(i, 13) * 2, 0, 0, 7);
        pen.fill();
      }
    }
    if (!old) {
      // Chips that the tool threw.
      for (let i = 0; i < long * 26; i++) { pen.fillStyle = `rgba(214,224,234,${0.25 + chance(i, 14) * 0.5})`; pen.fillRect(chance(i, seed + 15) * wide, (space ? 24 : 40) + chance(i, 16) * 120, 1.5, 1.5); }
    }
    shine.fillStyle = '#000000';
    shine.fillRect(0, 0, wide, TALL * 2);
    // All of it glows a little, so that it is there in the dark too.
    shine.save();
    shine.shadowColor = old ? '#24343a' : '#2c4458';
    shine.shadowBlur = 6;
    written(shine, old ? '#27363a' : '#33495c', 0, old);
    shine.restore();
    pen.save();
    shine.save();
    for (const to of [pen, shine]) {
      to.translate(0, TALL);
      if (space) {
        const bed = to.createLinearGradient(0, SPACE[1] - 22, 0, SPACE[1] + 4);
        for (const [at, a] of [[0, 0.6], [0.2, 0.1], [0.75, 0.12], [1, 0.8]] as const) bed.addColorStop(at, `rgba(214,232,246,${a})`);
        to.fillStyle = bed;
        to.fillRect(8, SPACE[1] - 22, wide - 16, 27);
      } else {
        to.shadowColor = '#9fd0f4';
        to.shadowBlur = 9;
        written(to, old ? '#a9c4cf' : '#dcebf5', 0, old);
        to.shadowBlur = 0;
      }
    }
    pen.restore();
    shine.restore();
    map.needsUpdate = light.needsUpdate = true;
  };
  const texture = (of: HTMLCanvasElement) => { const t = k.keep(new THREE.CanvasTexture(of)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const [map, light] = [texture(c), texture(glows)];

  // ---- one mesh: the band, its rim, the dust on the floor, and before it the strip of light that goes along ----
  const [spots, uvs, tones, faces]: [number[], number[], number[], number[]] = [[], [], [], []];
  const quad = (at: [number, number, number][], uv: [number, number][], tone: number, alpha: number[] = [1, 1, 1, 1]) => {
    const n = spots.length / 3;
    at.forEach((v, i) => { spots.push(...v); uvs.push(...uv[i]!); tones.push(tone, tone, tone, alpha[i]!); });
    faces.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  const [x0, x1, out] = [-long / 2, long / 2, 0.07];
  const v = (y: number) => 1 - y / (TALL * 2);
  const plain: [number, number][] = [[0.5 / wide, v(6)], [1.5 / wide, v(6)], [1.5 / wide, v(5)], [0.5 / wide, v(5)]];
  quad([[x0, 0, out], [x1, 0, out], [x1, HIGH, out], [x0, HIGH, out]], [[0, v(TALL)], [1, v(TALL)], [1, 1], [0, 1]], 1);
  quad([[x0, HIGH, out], [x1, HIGH, out], [x1, HIGH, 0], [x0, HIGH, 0]], plain, 1.5);
  quad([[x0, 0, 0], [x0, 0, out], [x0, HIGH, out], [x0, HIGH, 0]], plain, 0.8);
  quad([[x1, 0, out], [x1, 0, 0], [x1, HIGH, 0], [x1, HIGH, out]], plain, 0.6);
  const dust = spots.length / 3;
  const HEAPS = Math.ceil(long * 5);
  const heap = (i: number) => { const by = i % HEAPS ? 1 : 0; const x = x0 + (i / HEAPS) * long; return { x, h: 0.02 + (0.02 + chance(i, seed + 33) ** 2 * 0.15) * by, r: 0.05 + (0.06 + chance(i, seed + 32) * 0.2) * by }; };
  for (let i = 0; i < HEAPS; i++) {
    const [a, b] = [heap(i), heap(i + 1)];
    quad([[a.x, 0.012, out + a.r], [b.x, 0.012, out + b.r], [b.x, b.h, out], [a.x, a.h, out]], plain, 1.7 + chance(i, 34) * 0.9);
  }
  const dustEnd = spots.length / 3;
  const strip = spots.length / 3;
  const CUTS = 6;
  for (let i = 0; i < CUTS; i++) quad([[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [[0, 0], [0, 0], [0, 0], [0, 0]], 1);
  const shape = k.keep(new THREE.BufferGeometry());
  const attribute = (list: number[], n: number) => new THREE.Float32BufferAttribute(list, n);
  const [place, uv, tone] = [attribute(spots, 3), attribute(uvs, 2), attribute(tones, 4)];
  shape.setAttribute('position', place);
  shape.setAttribute('uv', uv);
  shape.setAttribute('color', tone);
  shape.setAttribute('normal', attribute(spots.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  shape.setIndex(faces);
  const heapY = Float32Array.from(place.array);
  const material = k.keep(new THREE.MeshLambertMaterial({ map, emissiveMap: light, emissive: '#ffffff', emissiveIntensity: 0.66, vertexColors: true, transparent: true }));
  const mesh = k.mesh(shape, material);
  mesh.frustumCulled = false;

  let is: string | undefined | null = null;
  /** How long the light is, in squares, and how fast. */
  const [reach, pace] = [Math.min(2.4, long * 0.8), 0.42];
  const run = (second: number) => {
    const space = is === 'space';
    const way = long + reach;
    const turn = Math.floor((second * pace) / way);
    const head = space ? 0 : x0 + ((second * pace) % way);
    const row = LINES[Math.floor(chance(turn, seed + 91) * LINES.length)]!;
    const [low, high] = space ? [SPACE[1] + 6, SPACE[1] - 24] : [row[0] + row[1] * 0.63, row[0] - row[1] * 0.63];
    // On the empty line it does not go: it waits, and breathes.
    const [from, to] = space ? [x0, x1] : [head - reach, head];
    const power = (space ? 0.42 + Math.sin(second * 1.1) * 0.3 : is === 'old' ? 0.6 : 1);
    for (let i = 0; i < CUTS; i++) {
      const at = [i / CUTS, (i + 1) / CUTS].map((t) => ({ x: THREE.MathUtils.clamp(from + (to - from) * t, x0, x1), a: power * (space ? 1 : Math.sin(Math.PI * t ** 1.6)) }));
      [[at[0]!, low], [at[1]!, low], [at[1]!, high], [at[0]!, high]].forEach(([p, y], j) => {
        const n = strip + i * 4 + j;
        const { x, a } = p as { x: number; a: number };
        place.setXYZ(n, x, HIGH * (1 - (y as number) / TALL), out + 0.012);
        uv.setXY(n, (x - x0) / long, v(TALL + (y as number)));
        tone.setW(n, a);
      });
    }
    place.needsUpdate = uv.needsUpdate = tone.needsUpdate = true;
  };
  const state = (now: string | undefined) => {
    if (now === is) return;
    is = now;
    paint(now);
    for (let i = dust; i < dustEnd; i++) place.setY(i, now === 'old' ? -0.05 : heapY[i * 3 + 1]!);
    run(3.4);
  };
  state(undefined);
  return { object: k.object, state, frame(second, moving) { if (moving) run(second); }, dispose: k.dispose };
};

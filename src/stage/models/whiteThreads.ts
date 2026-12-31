/**
 * An endless white with threads as fine as a hair that rise from it and run to one knot overhead. It brings its own ground, over
 * whatever the map has there; the air has to be the same white (`WHITE`).
 *
 * As data: `w`, `h`: the squares that one walks on. `text`: the thick threads, each `id x,y form ...`, with `;` between them:
 * "a 8,12; b 4,20 thick; c 12,9 lying; d 14,10 bright; e 22,8 quiet". Forms: `thick` as a wrist · `bright` pulled tight, with
 * a light round it · `slack` · `lying` on the ground, nobody pulls it · `quiet` no thread at all, and no hair near it.
 * `state`, words that add up: `grown-0` to `grown-6` the shadow of the knot · `up` all that are not held go up, in two seconds · `<id>:<word>`.
 * Words of a thread: `near` shimmers · `heard` paler · `held` gold · `gone` goes up.
 * Who has the scene can say the threads directly (`threadsOf`): then only those are there, with the forms of the text.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { kit, type Builder } from './model.js';
import { strands, type Strand } from './strands.js';

/** Never pure white: that hurts, and nothing could stand before it. */
export const WHITE = '#e9ecee';
const STEP = '#5b6b7a';
export type ThreadIs = 'near' | 'heard' | 'held' | 'gone';
/** `at`: a square of the map. */
export interface ThreadAt { id: string; at: { x: number; y: number }; is?: ThreadIs | undefined }
export interface Threads {
  set(list: ThreadAt[]): void;
  /** 0 to 6: how large the shadow of the knot is. */
  grown(n: number): void;
  /** All that are not held go up. */
  up(yes: boolean): void;
  /** Where somebody walks, each frame: their steps stay for 20 seconds. */
  walk(at: { x: number; y: number } | null, second: number): void;
}
/** Of a model that `whiteThreads` made. */
export const threadsOf = (object: THREE.Object3D): Threads | undefined => object.userData.threads as Threads | undefined;

const HAIRS = 900;
/** Over the ground of the map and over the ring that a stage draws at somebody's feet: here is nothing but white. */
const GROUND = 0.036;
const KNOT = 17;
const STEPS = 40;
const STAY = 20;
const GO = 2;

interface Thick { id: string; x: number; z: number; forms: string[]; is: ThreadIs | undefined; since: number }

/** A knot of many loops with its ends going out on all sides, soft at the edge. */
function tangle(): HTMLCanvasElement {
  const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
  const c = canvas.getContext('2d')!;
  c.translate(256, 256);
  c.lineCap = 'round';
  c.strokeStyle = STEP;
  const soft = c.createRadialGradient(0, 0, 0, 0, 0, 170);
  soft.addColorStop(0, 'rgba(91,107,122,0.55)');
  soft.addColorStop(0.45, 'rgba(91,107,122,0.26)');
  soft.addColorStop(1, 'rgba(91,107,122,0)');
  c.fillStyle = soft;
  c.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < 150; i++) {
    const turn = chance(i, 91) * Math.PI * 2;
    const out = 120 + chance(i, 92) * 130;
    const ray = c.createLinearGradient(0, 0, Math.cos(turn) * out, Math.sin(turn) * out);
    ray.addColorStop(0, 'rgba(91,107,122,0.2)');
    ray.addColorStop(1, 'rgba(91,107,122,0)');
    c.strokeStyle = ray;
    c.lineWidth = 3 + chance(i, 93) * 4;
    c.beginPath();
    c.moveTo(0, 0);
    const bend = (chance(i, 94) - 0.5) * 0.5;
    c.quadraticCurveTo(Math.cos(turn + bend) * out * 0.5, Math.sin(turn + bend) * out * 0.5, Math.cos(turn) * out, Math.sin(turn) * out);
    c.stroke();
  }
  c.strokeStyle = 'rgba(74,88,102,0.2)';
  for (let i = 0; i < 46; i++) {
    c.lineWidth = 5 + chance(i, 95) * 6;
    c.beginPath();
    const [r, turn, flat] = [26 + chance(i, 96) * 52, chance(i, 97) * Math.PI, 0.25 + chance(i, 98) * 0.7];
    c.ellipse((chance(i, 99) - 0.5) * 34, (chance(i, 100) - 0.5) * 34, r, r * flat, turn, 0, Math.PI * (1.2 + chance(i, 101) * 0.8));
    c.stroke();
  }
  // Small, and large again in two steps: soft, as a shadow is that falls from high up.
  let last = canvas;
  for (const size of [128, 256, 512]) {
    const next = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const n = next.getContext('2d')!;
    n.imageSmoothingQuality = 'high';
    n.drawImage(last, 0, 0, size, size);
    last = next;
  }
  return last;
}
/** One foot in snow: the sole and the heel, and a soft edge. It looks up in the picture. */
function sole(): HTMLCanvasElement {
  const canvas = Object.assign(document.createElement('canvas'), { width: 32, height: 64 });
  const c = canvas.getContext('2d')!;
  for (const [grow, alpha] of [[4, 0.1], [2.5, 0.16], [1, 0.25], [0, 0.35]] as const) {
    c.fillStyle = `rgba(255,255,255,${alpha})`;
    c.beginPath();
    c.moveTo(16, 6 - grow);
    c.bezierCurveTo(27 + grow, 7 - grow, 25 + grow, 27, 21 + grow, 36);
    c.bezierCurveTo(21 + grow, 42, 24 + grow, 58 + grow, 16, 58 + grow);
    c.bezierCurveTo(8 - grow, 58 + grow, 11 - grow, 42, 11 - grow, 36);
    c.bezierCurveTo(7 - grow, 27, 5 - grow, 7 - grow, 16, 6 - grow);
    c.fill();
  }
  return canvas;
}

const wordsOf = (text: string | undefined) => (text ?? '').split(/\s+/).filter(Boolean);
/** "a 8,12 thick; ..." */
function listed(text: string | undefined): { id: string; at: { x: number; y: number } | null; forms: string[] }[] {
  return (text ?? '').split(';').map(wordsOf).filter((w) => w.length).map(([id, ...rest]) => {
    const at = rest.map((w) => /^(\d+),(\d+)$/.exec(w)).find(Boolean);
    return { id: id!, at: at ? { x: Number(at[1]), y: Number(at[2]) } : null, forms: rest.filter((w) => !w.includes(',')) };
  });
}

export const whiteThreads: Builder = (p) => {
  const k = kit();
  const named = listed(p.text);
  const flat = (color: string, more: THREE.MeshBasicMaterialParameters = {}) => k.keep(new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false, ...more }));
  const picture = (canvas: HTMLCanvasElement) => {
    const t = k.keep(new THREE.CanvasTexture(canvas));
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  };
  k.mesh(new THREE.CircleGeometry(78, 40).rotateX(-Math.PI / 2), flat(WHITE), 0, GROUND, 0);
  const knotPicture = picture(tangle());
  const shade = k.mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flat('#ffffff', { map: knotPicture, transparent: true, depthWrite: false }), 0, GROUND + 0.004, 0);
  const knot = new THREE.Sprite(k.keep(new THREE.SpriteMaterial({ map: knotPicture, transparent: true, depthWrite: false, fog: false, toneMapped: false })));
  knot.position.y = KNOT;
  knot.scale.setScalar(9);
  k.object.add(knot);

  // ---- the hairs: thick where one walks, thinner to where the white takes them ----
  const wide = Math.max(p.w, p.h) * 1.5;
  const hairs = strands(HAIRS, { haze: [8, 46], thin: 0.62, near: 2.6, foot: true });
  const lines = strands(16, { pieces: 20, haze: [30, 60], foot: true });
  k.object.add(hairs.object, lines.object);
  k.keep(hairs);
  k.keep(lines);
  const field = Array.from({ length: HAIRS }, (_, i) => {
    const out = 2.2 + (wide - 2.2) * ((i + 0.5) / HAIRS) ** 0.62;
    const turn = i * 2.39996 + (chance(i, 81) - 0.5) * 0.9;
    return { x: Math.cos(turn) * out, z: Math.sin(turn) * out, i };
  });
  let thick: Thick[] = [];
  let [now, moving, upSince, big, want]: [number, boolean, number | null, number, number] = [0, true, null, 0, 0];
  /** 0 to 1 over two seconds, slow at the start. */
  const gone = (since: number) => { const t = moving ? Math.min(1, Math.max(0, (now - since) / GO)) : 1; return t ** 3; };
  const drawHairs = () => {
    hairs.set(field.flatMap(({ x, z, i }): Strand[] => {
      if (thick.some((t) => Math.hypot(t.x - x, t.z - z) < (t.forms.includes('quiet') ? 3.6 : 0.7))) return [];
      const c = chance(i, 82);
      return [{
        from: [x, 0, z], to: [(chance(i, 83) - 0.5) * 1.4, KNOT + (chance(i, 84) - 0.5) * 1.4, (chance(i, 85) - 0.5) * 1.4], wide: 0.006 + chance(i, 86) * 0.006,
        color: c < 0.08 ? '#b08a4a' : c < 0.3 ? '#5f86ab' : '#64737f', alpha: 0.4 + chance(i, 87) * 0.4, sway: 0.05, runs: 0.9, phase: chance(i, 88) * 6.28,
      }];
    }));
  };
  const drawLines = () => lines.set(thick.flatMap((t): Strand[] => {
    const has = (form: string) => t.forms.includes(form);
    const up = t.is === 'gone' ? gone(t.since) : upSince !== null && t.is !== 'held' ? gone(upSince) : 0;
    if (has('quiet') || up >= 1) return [];
    const base = { phase: chance(t.x * 7 + t.z, 89) * 6.28, up };
    // On the white like a hair on a sleeve.
    if (has('lying')) return [{ ...base, from: [t.x - 1.1, GROUND + 0.02, t.z + 0.35], to: [t.x + 1.1, GROUND + 0.02, t.z - 0.3], wide: 0.016, color: STEP, alpha: t.is === 'heard' ? 0.55 : 0.85, sway: 0.2, still: true, ...(t.is === 'near' && { runs: 1.4, round: { color: '#8fb8dc', alpha: 0.4, spread: 0.12 } }) }];
    const strand: Strand = { ...base, from: [t.x, 0, t.z], to: [0, KNOT, 0], wide: has('thick') ? 0.085 : 0.021, color: '#465663', alpha: 0.92, sway: has('bright') || t.is === 'held' ? 0 : 0.05, sag: has('slack') ? 1.9 : 0, runs: 0.3 };
    if (has('thick')) strand.round = { color: '#7d8c99', alpha: 0.35, spread: 0.13 };
    if (has('bright')) Object.assign(strand, { color: '#2f7fc4', alpha: 1, runs: 1, round: { color: '#7fc0f5', alpha: 0.55, spread: 0.2 } });
    if (t.is === 'near') Object.assign(strand, { runs: 2.4, round: { color: has('bright') ? '#58aef2' : '#86b4dc', alpha: 0.75, spread: has('thick') ? 0.3 : 0.24 } });
    if (t.is === 'heard') Object.assign(strand, { alpha: has('bright') ? 0.85 : 0.6, runs: 0 });
    if (t.is === 'held') Object.assign(strand, { color: '#b87a14', alpha: 1, wide: Math.max(strand.wide, 0.03), runs: 1.2, round: { color: '#ffc94d', alpha: 0.85, spread: 0.3 } });
    return [strand];
  }));
  const said = new Map<string, ThreadIs>();
  /** From `set`; without it, those of the text that have a square. */
  let given: ThreadAt[] | null = null;
  let shown = '';
  const settle = () => {
    const list: ThreadAt[] = given ?? named.flatMap((n) => (n.at ? [{ id: n.id, at: n.at }] : []));
    const key = JSON.stringify([list, [...said], upSince, k.object.position]);
    if (key === shown) return;
    shown = key;
    const was = new Map(thick.map((t) => [t.id, t]));
    const { x: ox, z: oz } = k.object.position;
    thick = list.slice(0, 16).map((t) => {
      const is = said.get(t.id) ?? t.is;
      const old = was.get(t.id);
      return { id: t.id, x: t.at.x + 0.5 - ox, z: t.at.y + 0.5 - oz, forms: named.find((n) => n.id === t.id)?.forms ?? [], is, since: old && old.is === is ? old.since : now };
    });
    drawHairs();
    drawLines();
  };

  // ---- the steps of who walks there ----
  const marks = new THREE.InstancedMesh(k.keep(new THREE.PlaneGeometry(0.19, 0.38).rotateX(-Math.PI / 2)), flat('#ffffff', { map: picture(sole()), transparent: true, depthWrite: false }), STEPS);
  k.keep(marks);
  marks.frustumCulled = false;
  marks.count = 0;
  k.object.add(marks);
  // Their shadow, soft and under them.
  const under = document.createElement('canvas');
  under.width = under.height = 64;
  const u = under.getContext('2d')!;
  const dim = u.createRadialGradient(32, 32, 2, 32, 32, 32);
  dim.addColorStop(0, 'rgba(70,86,100,0.62)');
  dim.addColorStop(0.45, 'rgba(70,86,100,0.3)');
  dim.addColorStop(1, 'rgba(70,86,100,0)');
  u.fillStyle = dim;
  u.fillRect(0, 0, 64, 64);
  const below = k.mesh(new THREE.PlaneGeometry(1.25, 1).rotateX(-Math.PI / 2), flat('#ffffff', { map: picture(under), transparent: true, depthWrite: false }), 0, GROUND + 0.012, 0);
  below.visible = false;
  const steps: { x: number; z: number; turn: number; at: number }[] = [];
  let last: { x: number; z: number } | null = null;
  let foot = 1;
  const dummy = new THREE.Object3D();
  const [tint, pale] = [new THREE.Color(), new THREE.Color(WHITE)];
  const drawSteps = () => {
    while (steps.length && (now - steps[0]!.at > STAY || steps.length > STEPS)) steps.shift();
    steps.forEach((s, i) => {
      dummy.position.set(s.x, GROUND + 0.008, s.z);
      dummy.rotation.y = s.turn;
      dummy.updateMatrix();
      marks.setMatrixAt(i, dummy.matrix);
      // They fade; with "less motion" they are there and then not.
      marks.setColorAt(i, tint.set(STEP).lerp(pale, moving ? ((now - s.at) / STAY) ** 1.6 : 0.2));
    });
    marks.count = steps.length;
    marks.instanceMatrix.needsUpdate = true;
    if (marks.instanceColor) marks.instanceColor.needsUpdate = true;
  };

  const threads: Threads = {
    set(list) { given = list; settle(); },
    grown(n) { want = Math.min(6, Math.max(0, n)); },
    up(yes) { if (yes !== (upSince !== null)) { upSince = yes ? now : null; settle(); } },
    walk(at, second) {
      now = second;
      below.visible = !!at;
      if (!at) { last = null; return; }
      const [x, z] = [at.x - k.object.position.x, at.y - k.object.position.z];
      below.position.set(x, GROUND + 0.012, z);
      if (!last || Math.hypot(x - last.x, z - last.z) > 3) { last = { x, z }; return; }
      const [dx, dz] = [x - last.x, z - last.z];
      if (Math.hypot(dx, dz) < 0.5) return;
      const turn = Math.atan2(-dx, -dz);
      foot = -foot;
      steps.push({ x: x + Math.cos(turn) * 0.12 * foot, z: z - Math.sin(turn) * 0.12 * foot, turn, at: second });
      last = { x, z };
    },
  };
  k.object.userData.threads = threads;
  let first = true;
  let before = 0;
  return {
    object: k.object,
    state(is) {
      said.clear();
      for (const w of wordsOf(is)) {
        const [id, word] = w.split(':');
        if (word) said.set(id!, word as ThreadIs);
        if (w.startsWith('grown-')) threads.grown(Number(w.slice(6)));
      }
      threads.up(wordsOf(is).includes('up'));
      settle();
    },
    frame(second, moves) {
      const passed = Math.min(0.1, Math.max(0, second - before));
      now = before = second;
      moving = moves;
      if (first) { first = false; big = want; shown = ''; for (const t of thick) t.since = second - 9; if (upSince !== null) upSince = second - 9; settle(); }
      hairs.frame(second, moves);
      lines.frame(second, moves);
      // It grows slowly; with "less motion" in steps.
      big = moves ? big + (want - big) * (1 - Math.exp(-passed * 0.9)) : want;
      shade.scale.setScalar(5 + big * 1.7);
      (shade.material as THREE.MeshBasicMaterial).opacity = 0.5 + big * 0.08;
      if (moves) shade.rotation.y = second * 0.03;
      hairs.up(upSince === null ? 0 : gone(upSince));
      if ((upSince !== null && second - upSince < GO + 0.3) || thick.some((t) => t.is === 'gone' && second - t.since < GO + 0.3)) drawLines();
      if (steps.length || marks.count) drawSteps();
    },
    dispose: k.dispose,
  };
};

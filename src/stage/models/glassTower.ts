/**
 * A tower like frozen rain, milk white: stalks with drops in them, as rain that ran and froze, and the splash of it round the foot. 5 by 5 squares.
 * `text`: which of four forms, `1` to `4` (9, 11, 13.5 and 16 high). States: `still` (without a word), `awake` (light goes up in it and each edge
 * has all colors), `broken` (its upper half is gone and lies round it, without light). Up to 2.7 high it covers
 * the one square in its middle; its stalks and its splash take the 3 by 3 round it.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { at, Glass, milkGlass } from './milkGlass.js';
import { kit, tintOf, type Builder } from './model.js';

/** One stalk: where, how high (a share of the tower), how wide at its foot, how far its top leans, how many drops ran in it. */
type Stalk = [x: number, z: number, high: number, wide: number, lean: [number, number], drops: number];
const FORMS: { high: number; stalks: Stalk[] }[] = [
  // A sheaf.
  { high: 9, stalks: [[0, 0, 1, 0.88, [0.1, -0.1], 3], [0.85, 0.3, 0.76, 0.52, [0.42, 0.2], 1], [-0.85, 0.25, 0.86, 0.55, [-0.35, 0.2], 1], [0.2, -0.95, 0.66, 0.5, [0.1, -0.5], 1], [-0.3, 1, 0.5, 0.42, [-0.15, 0.4], 0], [1.15, -0.6, 0.44, 0.4, [0.45, -0.3], 0], [-1.05, -0.7, 0.58, 0.42, [-0.5, -0.35], 0], [0.6, 1.1, 0.33, 0.36, [0.3, 0.45], 0]] },
  // Two that grew together.
  { high: 11, stalks: [[-0.55, 0, 1, 0.82, [-0.3, 0], 3], [0.6, 0.1, 0.84, 0.74, [0.4, 0.1], 2], [0.05, 0.9, 0.55, 0.46, [0, 0.35], 1], [0.1, -0.9, 0.64, 0.48, [0.1, -0.35], 1], [-1.35, -0.55, 0.4, 0.4, [-0.45, -0.2], 0], [1.35, -0.45, 0.46, 0.4, [0.45, -0.25], 0], [-0.9, 1.05, 0.3, 0.36, [-0.3, 0.4], 0]] },
  // A stem in the middle of thin ones.
  { high: 13.5, stalks: [[0, 0, 1, 0.9, [0, 0], 4], [1.05, 0.1, 0.74, 0.42, [0.2, 0.1], 1], [-0.55, 0.9, 0.62, 0.42, [-0.15, 0.25], 1], [-0.6, -0.9, 0.82, 0.44, [-0.15, -0.25], 1], [0.5, 1.05, 0.4, 0.36, [0.2, 0.3], 0], [0.6, -1.05, 0.52, 0.38, [0.25, -0.3], 0], [-1.25, 0.05, 0.36, 0.36, [-0.4, 0], 0]] },
  // A needle.
  { high: 16, stalks: [[0, 0, 1, 0.98, [0.25, 0.1], 4], [-0.95, 0.4, 0.64, 0.5, [-0.15, 0.1], 2], [0.9, -0.5, 0.5, 0.48, [0.2, -0.2], 1], [0.55, 1, 0.34, 0.38, [0.25, 0.35], 0], [-0.5, -1.05, 0.4, 0.42, [-0.2, -0.3], 0], [1.25, 0.45, 0.25, 0.34, [0.45, 0.2], 0]] },
];
/** Where it breaks: a share of its height. */
const BREAK = 0.42;

/** The rings of a stalk: it grows thin toward its point, and each drop is a swelling with a thin neck over it. */
function ringsOf(tall: number, wide: number, drops: number): [number, number][] {
  const rings: [number, number][] = [[0, wide]];
  for (let i = 0; i < drops; i++) {
    const y = (0.17 + (i / drops) * 0.7) * tall;
    const now = wide * (1 - (y / tall) * 0.74);
    // Round below and drawn out above.
    rings.push([y - now * 0.35, now * 0.58], [y + now * 0.45, now]);
  }
  if (!drops) rings.push([tall * 0.45, wide * 0.62]);
  rings.push([tall, 0]);
  return rings;
}

function build(form: (typeof FORMS)[number], size: number, broken: boolean): Glass {
  const glass = new Glass(form.high * size, 0.35);
  form.stalks.forEach(([x, z, share, wide, lean, drops], i) => {
    const tall = share * form.high * size;
    let rings = ringsOf(tall, wide * size, drops);
    const cut = form.high * size * BREAK * (0.7 + chance(i, 21) * 0.5);
    if (broken && tall > cut) {
      const next = rings.findIndex(([y]) => y > cut);
      const [[y0, r0], [y1, r1]] = [rings[next - 1]!, rings[next]!];
      const r = r0 + ((r1 - r0) * (cut - y0)) / (y1 - y0);
      // What is left ends in a slanted splinter.
      rings = [...rings.slice(0, next), [cut, r], [cut + 0.3 + r * 1.1, 0]];
    }
    glass.stalk(at(x * size, 0, z * size), rings, { sides: drops > 1 ? 5 : 4, lean: broken ? [lean[0] * 0.4, lean[1] * 0.4] : [lean[0] * size, lean[1] * size], seed: i + form.high, lines: (drops > 1 ? 0.06 : 0.05) * size });
  });
  // Its heart, wide enough for a block of the map.
  glass.stalk(at(0, 0, 0), [[0, 1.08 * size], [2.7, 1.04 * size], [2.7 + size, 0]], { sides: 4, seed: form.high, lines: 0, rough: 0 });
  // The splash: points that lean outward, low where one comes to it from the south.
  for (let i = 0; i < 9; i++) {
    const a = ((i + chance(i, form.high) * 0.5) / 9) * Math.PI * 2;
    const [off, tall] = [(1.55 + chance(i, 31) * 0.3) * size, (1.1 + chance(i, 32) * 1.5) * size];
    glass.stalk(at(Math.cos(a) * off, 0, Math.sin(a) * off), [[0, 0.42 * size], [tall, 0]], { sides: 4, lean: [Math.cos(a) * 0.5 * size, Math.sin(a) * 0.5 * size], seed: i + 50, lines: 0.03 * size });
  }
  if (broken) {
    // Two long pieces of the top lean on it, splinters lie round it.
    const lying = (x: number, z: number, long: number, wide: number, turn: number, rise: number, seed: number) => {
      const piece = new THREE.Matrix4().makeTranslation(x * size, wide * 0.7, z * size).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2 - rise));
      const own = (v: THREE.Vector3) => v.applyMatrix4(piece);
      const ring = (y: number, r: number) => Array.from({ length: 4 }, (_, i) => own(at(Math.cos((i / 4) * 6.283 + seed) * r, y, -Math.sin((i / 4) * 6.283 + seed) * r)));
      const [foot, belly, tip] = [ring(0, wide), ring(long * 0.35, wide * 0.85), own(at(0, long, 0))];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        glass.face(foot[i]!, foot[j]!, belly[j]!, belly[i]!).face(belly[i]!, belly[j]!, tip);
      }
      if (long > 2) glass.face(foot[3]!, foot[2]!, foot[1]!, foot[0]!);
    };
    lying(1.9, 1.7, 3.2 * size, 0.34 * size, 2.7, 0.35, 1);
    lying(-2.1, 0.4, 2.7 * size, 0.28 * size, 1.1, 0.3, 2);
    for (let i = 0; i < 2; i++) lying((chance(i, 61) - 0.5) * 4.4, 1.5 + chance(i, 62) * 0.8, (0.5 + chance(i, 63) * 0.6) * size, 0.12 * size, i * 2.1, 0.1, i);
  } else for (let i = 0; i < 5; i++) {
    // Drops that froze in the air beside it.
    const a = i * 2.4 + form.high;
    const y = (0.5 + i * 0.1) * form.high * size;
    const r = (1.25 - i * 0.12) * size;
    const long = (0.34 + chance(i, 71) * 0.3) * size;
    glass.stalk(at(Math.cos(a) * r, y, Math.sin(a) * r), [[0, 0], [long * 0.35, 0.09 * size], [long, 0]], { sides: 4, seed: i + 80, lines: 0 });
  }
  return glass;
}

export const glassTower: Builder = (p) => {
  const k = kit();
  const form = FORMS[(Number(p.text) || 1) - 1] ?? FORMS[0]!;
  const size = p.w > 1 || p.h > 1 ? Math.min(p.w, p.h) / 5 : 1;
  const skin = k.keep(milkGlass(tintOf(p.color, '#f4f8fb'), { rises: 3 + form.high / 8, round: 5 + form.high / 4 }));
  const shapes: { whole?: THREE.BufferGeometry; broken?: THREE.BufferGeometry } = {};
  const shape = (is: 'whole' | 'broken') => (shapes[is] ??= k.keep(build(form, size, is === 'broken').geometry()));
  const body = skin.under(new THREE.Mesh(shape('whole'), skin.material));
  k.object.add(body);
  return {
    object: k.object,
    state(is) { body.geometry = shape(is === 'broken' ? 'broken' : 'whole'); skin.wake(is === 'awake'); },
    frame: skin.frame,
    dispose: k.dispose,
  };
};

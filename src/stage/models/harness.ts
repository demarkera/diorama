/**
 * The traces of a harness on the ground, along the longer side of its squares: a chain, straps, and two collars to a square.
 * For 2 by 1 squares to 12 by 1. States: whole (without a word), 'cut' (the chain is in pieces, the collars lie as they fell).
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type V } from './parts.js';
import { chance } from '../glow.js';
import { kit, type Builder } from './model.js';

const [HIDE, WORN, IRON, CUT] = ['#6b452a', '#815636', '#6a707c', '#d8b48a'];

export const harness: Builder = (p) => {
  const k = kit();
  const across = p.h > p.w;
  const [long, wide] = across ? [p.h, p.w] : [p.w, p.h];
  const pairs = Math.max(1, Math.round(long));
  const lay = (cut: boolean) => {
    const parts = new Parts();
    const strap = (row: V[], width: number, tone: string, cutEnd: boolean) => {
      for (let i = 1; i < row.length; i++) {
        const [a, b] = [new THREE.Vector3(...row[i - 1]!), new THREE.Vector3(...row[i]!)];
        const way = b.clone().sub(a);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        parts.put(new THREE.BoxGeometry(way.length() + 0.02, 0.018, width), tone, mid.toArray() as V, { grain: 'wood', line: 0.009, foot: 0, turn: [0, -Math.atan2(way.z, way.x), Math.asin(way.y / way.length())] });
      }
      const [end, from] = [new THREE.Vector3(...row.at(-1)!), new THREE.Vector3(...row.at(-2)!)];
      // The new face of a cut is pale.
      if (cutEnd) parts.box(CUT, [0.03, 0.026, width + 0.006], end.toArray() as V, { line: 0, turn: [0, -Math.atan2(end.z - from.z, end.x - from.x), 0] });
    };
    // The chain in the middle, link by link; one link lies, the next one stands.
    const links = Math.round(long / 0.13);
    for (let i = 0; i < links; i++) {
      const t = (i + 0.5) / links - 0.5;
      const piece = Math.floor((i / links) * pairs * 1.4);
      if (cut && chance(piece, 1) < 0.5 && i % Math.max(3, Math.round(links / (pairs * 1.4))) < 2) continue;
      const slack = cut ? Math.sin(i * 0.9 + piece) * 0.1 + (chance(piece, 2) - 0.5) * 0.34 : Math.sin(i * 1.7) * 0.008;
      parts.put(new THREE.TorusGeometry(0.058, 0.018, 3, 6).scale(1.35, 0.85, 1), IRON, [t * long, 0.035, slack], { line: 0, foot: 0, turn: [i % 2 ? Math.PI / 2 : 0.6, cut ? Math.cos(i * 0.9 + piece) * 0.6 : 0, 0] });
    }
    for (let i = 0; i < pairs; i++) for (const s of [-1, 1]) {
      const n = i * 2 + (s > 0 ? 1 : 0);
      const x = ((i + 0.62) / pairs - 0.5) * long;
      const z = s * Math.min(0.62, wide / 2 - 0.2);
      const fell: V = cut ? [x + (chance(n, 3) - 0.5) * 0.42, 0.05, z + (chance(n, 4) - 0.3) * 0.2 * s] : [x, 0.05, z];
      const turn = cut ? (chance(n, 5) - 0.5) * 2.6 : 0;
      // A collar for the neck and a band for the chest, with a buckle.
      parts.within(fell, [cut ? 0.12 : 0, turn, 0], () => {
        parts.put(new THREE.TorusGeometry(0.145, 0.034, 4, 10).rotateX(Math.PI / 2).scale(1.15, 1, 1), n % 3 ? HIDE : WORN, [0, 0, 0], { grain: 'wood', line: 0.011, foot: 0 });
        parts.box(IRON, [0.05, 0.05, 0.075], [0.165, -0.02, 0], { grain: 'iron', line: 0.008 });
        parts.ring(IRON, 0.04, 0.012, [-0.2, 0, 0], { line: 0.006, foot: 0, turn: [Math.PI / 2, 0, 0] }, 6, 3);
      });
      const back = (by: number): V => [fell[0] - Math.cos(turn) * by, 0.03, fell[2] + Math.sin(turn) * by];
      if (cut) {
        // Half of the strap is with the collar and curls; the other half is with the chain.
        const [a, b] = [back(0.22), back(0.36)];
        strap([a, b, [b[0] - 0.1, 0.07, b[2] - s * 0.07], [b[0] - 0.09, 0.11, b[2] - s * 0.15]], 0.055, WORN, true);
        const root = x - 0.42;
        strap([[root, 0.03, 0], [root + 0.08, 0.04, s * 0.12], [root + 0.02, 0.05, s * 0.22]], 0.055, HIDE, true);
      } else strap([back(0.22), [x - 0.34, 0.03, z * 0.62], [x - 0.42, 0.03, 0]], 0.055, WORN, false);
    }
    return k.keep(parts.geometry());
  };
  const skin = k.keep(paintedSkin());
  const shapes: { whole?: THREE.BufferGeometry; cut?: THREE.BufferGeometry } = { whole: lay(false) };
  const mesh = new THREE.Mesh(shapes.whole!, skin.material);
  if (across) mesh.rotation.y = Math.PI / 2;
  k.object.add(mesh);
  return { object: k.object, state(is) { mesh.geometry = is === 'cut' ? (shapes.cut ??= lay(true)) : shapes.whole!; }, dispose: k.dispose };
};

/**
 * Slabs of black glass with light edges on the squares that it covers, as many as you like (4 by 5 is a floor). They are
 * flat: who walks there walks on the floor. With `text: 'steps'` each square is three steps that rise a little to the north;
 * 'steps east', 'steps west' and 'steps south' turn them. `color`: of the edges. A red glow is seen in the gaps. No states.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const TONES = ['#16161a', '#25252c', '#1b1b20', '#383842', '#1f1f25'];
const TURN: Record<string, number> = { north: 0, east: -Math.PI / 2, south: Math.PI, west: Math.PI / 2 };

export const glassStair: Builder = (p) => {
  const k = kit();
  const parts = new Parts();
  const edge = tintOf(p.color, '#b9d8ff');
  const words = p.text?.split(' ') ?? [];
  const steps = words[0] === 'steps' ? 3 : 1;
  const turn = TURN[words[1] ?? 'north'] ?? 0;
  const lines = new Parts();
  lines.box('#7a2410', [p.w * 0.99, 0.004, p.h * 0.99], [0, 0.006, 0], { line: 0, foot: 0 });
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const n = y * p.w + x;
    const square = (build: () => void, of: Parts) => of.within([x - p.w / 2 + 0.5, 0, y - p.h / 2 + 0.5], [0, turn, 0], build);
    for (let s = 0; s < steps; s++) {
      const [z0, z1] = [0.5 - s / steps, 0.5 - (s + 1) / steps];
      const high = steps === 1 ? 0.035 + chance(n, 1) * 0.02 : 0.03 + s * 0.035;
      const out = (i: number) => 0.012 + chance(n * 4 + i + s * 97, 2) * 0.035;
      const [a, b, c, d] = [[-0.5 + out(0), z0 - out(1)], [0.5 - out(2), z0 - out(3)], [0.5 - out(1), z1 + out(2)], [-0.5 + out(3), z1 + out(0)]] as [[number, number], [number, number], [number, number], [number, number]];
      const mid: [number, number] = [(chance(n + s, 5) - 0.5) * 0.5, (z0 + z1) / 2 + ((chance(n + s, 6) - 0.5) * 0.5) / steps];
      const spots: number[] = [];
      const ring = [a, b, c, d];
      ring.forEach((from, i) => {
        const to = ring[(i + 1) % 4]!;
        spots.push(from[0], high, from[1], to[0], high, to[1], mid[0], high, mid[1]);
        spots.push(from[0], 0, from[1], to[0], 0, to[1], to[0], high, to[1], from[0], 0, from[1], to[0], high, to[1], from[0], high, from[1]);
      });
      const shape = new THREE.BufferGeometry();
      shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
      // The face of a break in it is a tone lighter or darker: that is all that one sees of black glass.
      square(() => parts.put(shape, TONES[0]!, [0, 0, 0], { line: 0, foot: 0, paint: (_, f) => (f % 3 ? '#0c0a10' : TONES[Math.floor(chance(n * 5 + s * 3 + f, 7) * 5)]!) }), parts);
      ring.forEach((from, i) => {
        const to = ring[(i + 1) % 4]!;
        // The front edge of a step is the brightest: one has to see where it is.
        const front = i === 0;
        if (steps > 1 && !front && s < steps - 1 && i === 2) return;
        square(() => lines.bar(front ? edge : `#${new THREE.Color(edge).multiplyScalar(0.42).getHexString()}`, [from[0], high, from[1]], [to[0], high, to[1]], front ? 0.011 : 0.007, front ? 0.011 : 0.007, 3, { line: 0, foot: 0 }), lines);
      });
    }
  }
  const skin = k.keep(paintedSkin({ emissive: '#17161c', emissiveIntensity: 0.4 }));
  k.mesh(parts.geometry(), skin.material);
  k.mesh(lines.geometry(), k.keep(new THREE.MeshBasicMaterial({ vertexColors: true })));
  return { object: k.object, dispose: k.dispose };
};

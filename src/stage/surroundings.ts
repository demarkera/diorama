/**
 * What lies round a map, so that a camera from behind never looks at its end: the same ground as at its corner as far as
 * one sees, tufts of reeds that thin out, and a dark line of trees far off. For `Stage.world`.
 */
import * as THREE from 'three';
import { filtered } from './figures/kit.js';
import type { Scenery } from '../core/scenery.js';
import { chance } from './glow.js';
import { HOURS, VOID, type Hour } from './hours.js';

export interface Around {
  cols: number;
  rows: number;
  /** Under a roof or under the earth there is only the dark. */
  kind: 'open' | 'room';
  /** The painted ground of the map, `cols` squares wide. */
  map: HTMLCanvasElement;
  /** A square of the map with nothing on it: the land round it goes on like this one. */
  plain: { x: number; y: number };
  hour: Hour;
}

/** A square at the edge with ground and nothing on it, for `plain`. */
export function plainSquare(cols: number, rows: number, scenery: Scenery | null): { x: number; y: number } {
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x;
    if ((x === 0 || y === 0 || x === cols - 1 || y === rows - 1) && scenery?.things[i] === '.' && scenery.ground[i] !== '.') return { x, y };
  }
  return { x: 0, y: 0 };
}

/** Drawn once on a canvas that goes round. */
function horizon(ink: string): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 128 });
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = ink;
  ctx.fillRect(0, 106, 1024, 22);
  for (let i = 0; i < 620; i++) {
    const tall = 6 + chance(i, 2) * 22;
    ctx.fillRect(chance(i, 1) * 1024, 108 - tall, 1.5 + chance(i, 3) * 2, tall);
  }
  // Willows and dead trees, here and there.
  for (let i = 0; i < 18; i++) {
    const x = chance(i, 4) * 1024;
    const tall = 28 + chance(i, 5) * 34;
    ctx.fillRect(x, 108 - tall, 2, tall);
    for (let k = 0; k < 22; k++) ctx.fillRect(x + (chance(i * 31 + k, 6) - 0.5) * 34, 104 - tall + chance(i * 31 + k, 7) * 22, 3 + chance(k, 8) * 4, 2 + chance(k, 9) * 7);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function surroundings({ cols, rows, kind, map, plain, hour }: Around): { object: THREE.Group; dispose(): void } {
  const night = hour === 'night' || hour === 'dark';
  const object = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(t: T) => (trash.push(t), t);

  const size = map.width / cols;
  const patch = Object.assign(document.createElement('canvas'), { width: Math.round(size), height: Math.round(size) });
  patch.getContext('2d')!.drawImage(map, plain.x * size, plain.y * size, size, size, 0, 0, patch.width, patch.height);
  const ground = keep(new THREE.CanvasTexture(patch));
  ground.colorSpace = THREE.SRGBColorSpace;
  ground.magFilter = THREE.NearestFilter;
  filtered(ground);
  ground.wrapS = ground.wrapT = THREE.RepeatWrapping;
  // Only round the map: under it there may be pits. A little under its edge, or the sky shows between. One picture of the ground for each square.
  const under = 0.12;
  const land = new THREE.Shape([[-45, -45], [cols + 45, -45], [cols + 45, rows + 45], [-45, rows + 45]].map(([x, y]) => new THREE.Vector2(x, y)));
  land.holes.push(new THREE.Path([[under, under], [under, rows - under], [cols - under, rows - under], [cols - under, under]].map(([x, y]) => new THREE.Vector2(x, y))));
  const floor = new THREE.Mesh(keep(new THREE.ShapeGeometry(land)), keep(kind === 'room' ? new THREE.MeshBasicMaterial({ color: VOID, fog: false }) : new THREE.MeshLambertMaterial({ map: ground, color: '#c4c4c4' })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.04, rows);
  object.add(floor);

  if (kind === 'room') return { object, dispose: () => trash.forEach((t) => t.dispose()) };

  const many = 2200;
  const shape = keep(new THREE.ConeGeometry(0.035, 1, 3));
  const growth = keep(new THREE.InstancedMesh(shape, keep(new THREE.MeshBasicMaterial()), many));
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const tints = night ? ['#1d2a20', '#243226', '#2e3328'] : ['#4c5232', '#6a6440', '#3c4a30'];
  let n = 0;
  for (let i = 0; n < many && i < many * 6; i++) {
    // Thick near the edge of the map, thinner farther out; in tufts.
    const out = 0.4 + chance(i, 11) ** 2 * 14;
    const side = i % 4;
    const along = chance(i, 12);
    const x = side < 2 ? along * (cols + 2 * out) - out : side === 2 ? -out : cols + out;
    const z = side > 1 ? along * (rows + 2 * out) - out : side === 0 ? -out : rows + out;
    for (let k = 0; k < 9 && n < many; k++, n++) {
      const tall = 0.35 + chance(n, 13) * 0.8;
      dummy.position.set(x + (chance(n, 14) - 0.5) * 0.7, tall / 2 - 0.08, z + (chance(n, 15) - 0.5) * 0.7);
      dummy.scale.set(1, tall, 1);
      dummy.rotation.set((chance(n, 16) - 0.5) * 0.3, chance(n, 17) * 6, (chance(n, 18) - 0.5) * 0.3);
      dummy.updateMatrix();
      growth.setMatrixAt(n, dummy.matrix);
      growth.setColorAt(n, color.set(tints[n % tints.length]!));
    }
  }
  growth.count = n;
  object.add(growth);

  const far = Math.hypot(cols, rows) / 2 + 15;
  const ink = new THREE.Color(HOURS[hour].sky).multiplyScalar(0.45).getStyle();
  const tall = 7;
  const line = horizon(ink);
  keep(line);
  line.wrapS = THREE.RepeatWrapping;
  line.repeat.x = 3;
  const ring = new THREE.Mesh(keep(new THREE.CylinderGeometry(far, far, tall, 48, 1, true)), keep(new THREE.MeshBasicMaterial({ map: line, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })));
  ring.position.set(cols / 2, tall / 2 - 1.2, rows / 2);
  object.add(ring);
  return { object, dispose: () => trash.forEach((t) => t.dispose()) };
}

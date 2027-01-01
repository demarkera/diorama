/** What the tests ask of the land round a map and of the halos of crystals; `third-person.spec.ts` loads it beside `page.ts`. */
import * as THREE from 'three';
import { AIRS } from '../src/stage/air.js';
import { crystalLight } from '../src/stage/glow.js';
import { surroundings, type Around, type Far } from '../src/stage/surroundings.js';

const [COLS, ROWS] = [20, 14];
const dots = (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
const printOf = (d: ArrayLike<number>) => { let n = 0; for (let i = 0; i < d.length; i++) n = (n * 31 + d[i]!) | 0; return n; };

/** What stands on the horizon and grows on the way there, and whether any of it lies over the map. */
export function land(more: Partial<Around> & { far?: Far } = {}) {
  const map = Object.assign(document.createElement('canvas'), { width: COLS * 8, height: ROWS * 8 });
  const { object, dispose } = surroundings({ cols: COLS, rows: ROWS, kind: 'open', map, plain: { x: 0, y: 0 }, hour: 'day', ...more });
  object.updateMatrixWorld(true);
  const meshes = object.children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  const ring = meshes.find((m) => m.geometry instanceof THREE.CylinderGeometry && !(m instanceof THREE.InstancedMesh))!;
  const line = dots(ring.material.map!.image as HTMLCanvasElement);
  // How many of its 128 lines are free of ink, from the top.
  let free = 0;
  while (free < 128 && !line.subarray(free * 4096, (free + 1) * 4096).some(Boolean)) free++;
  const down = new THREE.Raycaster();
  let over = 0;
  for (let x = 1; x < COLS; x++) for (let y = 1; y < ROWS; y++) {
    down.set(new THREE.Vector3(x, 50, y), new THREE.Vector3(0, -1, 0));
    over += down.intersectObjects(meshes.filter((m) => m !== ring)).length;
  }
  const growth = meshes.filter((m): m is typeof m & THREE.InstancedMesh => m instanceof THREE.InstancedMesh).map((m) => `${m.geometry.type} ${m.count}`);
  const spots = printOf(meshes.flatMap((m) => (m instanceof THREE.InstancedMesh ? [...m.instanceMatrix.array].map((v) => Math.round(v * 1000)) : [])));
  const seen = { horizon: printOf(line), high: (ring.geometry as THREE.CylinderGeometry).parameters.height * ((108 - free) / 128), growth, spots, over };
  dispose();
  return seen;
}
/** The far views that are no horizon of ink: how many parts, how many corners they have, how much of it lies over the map, and how deep the lowest is. */
export function wide(far: Far, hour: Around['hour'] = 'night') {
  const map = Object.assign(document.createElement('canvas'), { width: COLS * 8, height: ROWS * 8 });
  const { object, lamps, dispose } = surroundings({ cols: COLS, rows: ROWS, kind: 'open', map, plain: { x: 0, y: 0 }, hour, far });
  object.updateMatrixWorld(true);
  const down = new THREE.Raycaster();
  let [over, deep] = [0, 0];
  for (let x = 1; x < COLS; x += 2) for (let y = 1; y < ROWS; y += 2) {
    down.set(new THREE.Vector3(x, 50, y), new THREE.Vector3(0, -1, 0));
    for (const { point } of down.intersectObjects(object.children)) { if (point.y > -1) over++; deep = Math.min(deep, point.y); }
  }
  lamps(false);
  lamps(true);
  const corners = object.children.reduce((n, o) => n + (o instanceof THREE.Mesh ? (o.geometry as THREE.BufferGeometry).getAttribute('position').count * (o instanceof THREE.InstancedMesh ? o.count : 1) : 0), 0);
  const seen = { parts: object.children.length, corners, over, deep };
  dispose();
  return seen;
}
/** The horizon in this air. */
export const inAir = () => land({ air: AIRS.redHaze }).horizon;

/** The middle of each halo and the color of each lamp. */
export function halos(colors: (string | undefined)[]) {
  const { object, dispose } = crystalLight(colors.map((color, x) => ({ x, y: 0, z: 0, ...(color && { color }) })));
  const seen = object.children.map((o) => (o instanceof THREE.PointLight ? `#${o.color.getHexString()}` : [...dots((o as THREE.Sprite).material.map!.image as HTMLCanvasElement).subarray((32 * 64 + 45) * 4, (32 * 64 + 45) * 4 + 3)]));
  dispose();
  return { halos: seen.slice(0, colors.length) as number[][], lamps: seen.slice(colors.length) as string[] };
}

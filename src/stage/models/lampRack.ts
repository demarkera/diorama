/**
 * A rack of 24 brass lamps with tags, for 2 to 4 by 1 squares; something low may stand under it. States: lit (without a
 * word); a number: so many still burn ('14'); 'out': none; 'lean': all burn, and the flames turn to the door. They go out one
 * by one, as if somebody walked along them. `text`: the side where the door is and to which they go out (east without a word,
 * west, north, south). With `mount: 'wall'` it is a wall full of far lamps, a dab for each, 2.3 high.
 */
import * as THREE from 'three';
import { lightSkin, paintedSkin, Parts, realLight, type V } from './parts.js';
import { chance } from '../glow.js';
import { kit, type Builder, type Made, type ModelIn } from './model.js';

const [BRASS, BRIGHT, OAK, DEEP] = ['#c2933c', '#e8c468', '#5a4029', '#3c2a1c'];
const SIDES: Record<string, [number, number]> = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
const [ROWS, IN_ROW] = [3, 8];

/** All flames as one mesh. Each is a small drop round `spots[i]`; only its own corners move. */
function flames(spots: V[], size: number, door: [number, number]) {
  const drop = [[0, 1.5, 0], [0.42, 0.3, 0], [0, 0.3, 0.42], [-0.42, 0.3, 0], [0, 0.3, -0.42], [0, 0, 0]] as V[];
  const faces = [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 5, 1, 2, 5, 2, 3, 5, 3, 4, 5, 4, 1];
  const shape = new THREE.BufferGeometry();
  const places = new Float32Array(spots.length * drop.length * 3);
  const at = new THREE.BufferAttribute(places, 3).setUsage(THREE.DynamicDrawUsage);
  shape.setAttribute('position', at);
  shape.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(places.length).fill(0.577), 3));
  shape.setIndex(spots.flatMap((_, i) => faces.map((f) => f + i * drop.length)));
  // The first to go is the farthest from the door; neighbours come close after each other.
  const along = spots.map(([x, , z], i) => ({ i, by: x * door[0] + z * door[1] + chance(i, 91) * 0.22 })).sort((a, b) => a.by - b.by);
  const order: number[] = [];
  along.forEach(({ i }, n) => { order[i] = n; });
  let [out, wanted, lean, leans] = [0, 0, 0, 0];
  let last: number | null = null;
  const lay = (second: number) => {
    spots.forEach(([x, y, z], i) => {
      const alive = THREE.MathUtils.clamp(order[i]! + 1 - out, 0, 1);
      const breath = 1 + Math.sin(second * 6 + i * 2.3) * 0.07;
      drop.forEach(([dx, dy, dz], c) => {
        const j = (i * drop.length + c) * 3;
        const up = dy * size * alive * breath;
        const side = up * lean * (0.95 + chance(i, 92) * 0.3);
        places[j] = x + dx * size * alive + door[0] * side + (dy > 1 ? Math.sin(second * 4 + i) * size * 0.08 : 0);
        places[j + 1] = y + up * (1 - lean * 0.3);
        places[j + 2] = z + dz * size * alive + door[1] * side;
      });
    });
    at.needsUpdate = true;
  };
  lay(0);
  shape.computeBoundingSphere();
  // With room for flames that lean, or one would be left out at the edge of a picture.
  shape.boundingSphere!.radius += size * 2;
  return {
    shape,
    /** Which part of them burns, 0 to 1. */
    share: () => 1 - out / spots.length,
    /** How much of that one, 0 to 1. */
    of: (i: number) => THREE.MathUtils.clamp(order[i]! + 1 - out, 0, 1),
    state(is: string | undefined) {
      const left = is === 'out' ? 0 : is !== undefined && /^\d+$/.test(is) ? Math.min(1, Number(is) / 24) : 1;
      wanted = (1 - left) * spots.length;
      leans = is === 'lean' ? 1 : 0;
      // So from the start, or lit again: nobody sees that happen.
      if (last === null || wanted < out) out = wanted;
      if (last === null) lean = leans;
      lay(last ?? 0);
    },
    frame(second: number, moving: boolean) {
      const by = Math.min(0.1, Math.max(0, second - (last ?? second)));
      last = second;
      const still = out === wanted && lean === leans;
      if (!moving && still) return;
      // All of a rack in five seconds.
      out = moving ? Math.min(wanted, out + (by * spots.length) / 5) : wanted;
      lean = moving ? THREE.MathUtils.clamp(lean + Math.sign(leans - lean) * Math.min(by * 1.6, Math.abs(leans - lean)), 0, 1) : leans;
      if (out < spots.length || !still) lay(second);
    },
  };
}

const wall = (p: ModelIn): Made => {
  const k = kit();
  const parts = new Parts();
  const [rows, many] = [7, Math.min(28, Math.round(p.w * 9))];
  const [wide, high] = [p.w * 0.98, 2.3];
  parts.box(DEEP, [wide, high, 0.05], [0, 0, 0.03], { grain: 'wood' });
  const spots: V[] = [];
  for (let r = 0; r < rows; r++) {
    const y = 0.1 + (r * (high - 0.15)) / rows;
    parts.box(OAK, [wide, 0.03, 0.12], [0, y - 0.03, 0.1], { grain: 'wood', line: 0.006 });
    for (let i = 0; i < many; i++) {
      const x = ((i + 0.5) / many - 0.5) * wide * 0.97;
      parts.box(i % 3 ? BRASS : BRIGHT, [0.05, 0.075, 0.05], [x, y, 0.11], { line: 0 });
      spots.push([x, y + 0.085, 0.13]);
    }
  }
  for (let i = 0; i <= Math.round(p.w); i++) parts.box(OAK, [0.05, high + 0.05, 0.14], [(i / Math.round(p.w) - 0.5) * wide, 0, 0.09], { grain: 'wood', line: 0.008 });
  const skin = k.keep(paintedSkin());
  k.mesh(parts.geometry(), skin.material);
  const fire = flames(spots, 0.05, SIDES[p.text ?? ''] ?? SIDES.east!);
  k.mesh(fire.shape, k.keep(lightSkin('#ffca6a')));
  return { object: k.object, state: fire.state, frame: fire.frame, dispose: k.dispose };
};

export const lampRack: Builder = (p) => {
  if (p.mount === 'wall') return wall(p);
  const k = kit();
  const parts = new Parts();
  const wood = { grain: 'wood', line: 0.012 } as const;
  const wide = p.w * 1.02;
  // Below: a chest with drawers for the tags; it covers its squares.
  parts.box(OAK, [wide, 0.44, p.h * 1.02], [0, 0, 0], wood);
  const drawers = Math.max(1, Math.round(p.w * 1.5));
  for (const s of [-1, 1]) for (let i = 0; i < drawers; i++) {
    const x = ((i + 0.5) / drawers - 0.5) * wide * 0.96;
    parts.box('#6e5033', [(wide / drawers) * 0.86, 0.28, 0.03], [x, 0.09, s * (p.h * 0.51 + 0.005)], wood);
    parts.box(BRIGHT, [0.1, 0.05, 0.03], [x, 0.21, s * (p.h * 0.51 + 0.03)], { line: 0.008 });
  }
  const [step, deep] = [0.6, 0.36];
  const shelf = (r: number) => 0.44 + r * step;
  for (let r = 1; r <= ROWS; r++) parts.box(r === ROWS ? '#6e5033' : OAK, [wide - (r === ROWS ? 0 : 0.06), 0.05, deep + (r === ROWS ? 0.08 : 0)], [0, shelf(r) - 0.05, 0], wood);
  for (const s of [-1, 1]) for (const z of [-1, 1]) parts.box(DEEP, [0.07, ROWS * step, 0.07], [s * (wide / 2 - 0.05), 0.44, (z * deep) / 2], wood);
  const pitch = (wide - 0.2) / IN_ROW;
  const size = Math.min(1, pitch / 0.21);
  const glass = new Parts();
  const spots: V[] = [];
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < IN_ROW; i++) {
    const n = r * IN_ROW + i;
    const at: V = [((i + 0.5) / IN_ROW - 0.5) * (wide - 0.2), shelf(r), (chance(n, 1) - 0.5) * 0.05];
    const turn: V = [0, chance(n, 2) * 2, 0];
    parts.within(at, turn, () => {
      parts.put(new THREE.CylinderGeometry(0.045, 0.075, 0.05, 6, 1, true), BRASS, [0, 0.025, 0], { line: 0 });
      parts.put(new THREE.CylinderGeometry(0.075, 0.05, 0.085, 6, 1, true), n % 5 ? BRASS : '#a87b34', [0, 0.09, 0], { line: 0.009, grain: 'iron' });
      parts.put(new THREE.CylinderGeometry(0.012, 0.074, 0.065, 6, 1, true), BRIGHT, [0, 0.33, 0], { line: 0.008 });
    }, size);
    glass.within(at, turn, () => glass.put(new THREE.CylinderGeometry(0.06, 0.068, 0.17, 6, 1, true), '#ffffff', [0, 0.215, 0], { line: 0, foot: 0 }), size);
    // A brass tag on a thread, before each.
    parts.box(BRIGHT, [0.07 * size, 0.085, 0.012], [at[0], at[1] - 0.115, deep / 2 + 0.02], { line: 0, turn: [0, 0, (chance(n, 3) - 0.5) * 0.35] });
    spots.push([at[0], at[1] + 0.13 * size, at[2]]);
  }
  const skin = k.keep(paintedSkin({ emissive: '#6a3a10', emissiveIntensity: 0.3 }));
  k.mesh(parts.geometry(), skin.material);
  const door = SIDES[p.text ?? ''] ?? SIDES.east!;
  const fire = flames(spots, 0.092 * size, door);
  k.mesh(fire.shape, k.keep(lightSkin('#ffcf74')));
  // Each glass is full of light, or empty and dark: that is what one sees from afar.
  const pane = k.mesh(glass.geometry(), k.keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })));
  pane.renderOrder = 1;
  const panes = pane.geometry.getAttribute('color') as THREE.BufferAttribute;
  const [full, empty, tone] = [new THREE.Color('#ffc65c'), new THREE.Color('#2b2620'), new THREE.Color()];
  let known = -1;
  const lamp = realLight('#ffc070', 7);
  if (lamp) {
    lamp.light.position.set(0, 1.5, p.h / 2 + 0.6);
    k.object.add(lamp.light);
  }
  const shine = () => {
    const by = fire.share();
    if (by !== known) {
      known = by;
      const each = panes.count / spots.length;
      for (let i = 0; i < panes.count; i++) {
        tone.lerpColors(empty, full, fire.of(Math.floor(i / each)));
        panes.setXYZ(i, tone.r, tone.g, tone.b);
      }
      panes.needsUpdate = true;
    }
    skin.material.emissiveIntensity = 0.3 * by;
    if (lamp) lamp.light.intensity = 6 * by;
  };
  shine();
  return {
    object: k.object,
    state(is) { fire.state(is); shine(); },
    frame(second, moving) { fire.frame(second, moving); shine(); },
    dispose() { lamp?.dispose(); k.dispose(); },
  };
};

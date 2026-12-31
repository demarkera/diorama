/**
 * An anchor of a ward: a claw of iron that holds a white stone up, and three rings that turn round it. States: `up`,
 * `struck` (half a second of more light, and the rings race; then it is as `up`), `down` (the post leans, the stone is grey
 * and split, the rings lie dark on the floor; they need a second to fall). One square, 2.2 high.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type V } from './parts.js';
import { softLights, type Soft } from './coreCage.js';
import { kit, type Builder } from './model.js';

const [IRON, RIDGE, PALE] = ['#3d434f', '#626b7a', '#c3ced9'];
/** Where the stone is. */
const HEART: V = [0, 1.62, 0];
const RINGS = [
  { size: 0.56, tilt: [1.35, 0.2] as const, speed: 0.7, lies: { at: [0.16, 0.05, 0.36] as V, turn: [Math.PI / 2 - 0.06, 0.04] as const } },
  { size: 0.48, tilt: [0.5, 0.9] as const, speed: -1.05, lies: { at: [-0.4, 0.09, 0.1] as V, turn: [Math.PI / 2 + 0.16, -0.12] as const } },
  { size: 0.41, tilt: [-0.35, 0.3] as const, speed: 1.5, lies: { at: [0.02, 0.29, 0.2] as V, turn: [0.62, 0.35] as const } },
];

export const wardPost: Builder = (p) => {
  const k = kit();
  const size = Math.min(p.w, p.h);
  const all = new THREE.Group();
  all.scale.setScalar(size);
  k.object.add(all);

  const metal = { grain: 'iron', line: 0.014, foot: 0.15 } as const;
  const parts = new Parts();
  parts.put(new THREE.CylinderGeometry(0.34, 0.42, 0.12, 6), IRON, [0, 0.06, 0], metal);
  for (let i = 0; i < 3; i++) parts.within([0, 0, 0], [0, (i / 3) * Math.PI * 2 + Math.PI / 6, 0], () => {
    // A foot, and above it a finger that holds the stone.
    parts.bar(RIDGE, [0.12, 0.5, 0], [0.46, 0, 0], 0.05, 0.075, 4, { ...metal, line: 0.012 });
    parts.bar(RIDGE, [0.05, 1.02, 0], [0.24, 1.26, 0], 0.045, 0.05, 4, { ...metal, line: 0.01 });
    parts.bar(RIDGE, [0.24, 1.26, 0], [0.17, 1.6, 0], 0.05, 0.006, 4, { ...metal, line: 0.01 });
  });
  parts.put(new THREE.CylinderGeometry(0.075, 0.14, 0.98, 6), IRON, [0, 0.58, 0], metal);
  parts.put(new THREE.CylinderGeometry(0.15, 0.09, 0.1, 6), RIDGE, [0, 1.03, 0], metal);
  const from = parts.triangles * 3;
  // The stone, in two halves that lie close until it is split.
  const half = (s: number) => {
    const [top, low, back, mid]: [V, V, V, V] = [[0, 0.56, 0], [0, -0.46, 0], [0, 0.04, -0.27], [0, 0.04, 0.27]];
    const [a, b]: [V, V] = [[s * 0.26, 0.1, 0.12], [s * 0.26, 0.1, -0.12]];
    const faces: V[][] = [[mid, a, top], [a, b, top], [b, back, top], [a, mid, low], [b, a, low], [back, b, low], [top, back, low], [top, low, mid]];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap((f) => (s > 0 ? f : [f[0]!, f[2]!, f[1]!])).flat(2), 3));
    return g;
  };
  const tones = ['#c4cacf', '#aab8c5', '#bcc5cc', '#94a6b8', '#b2bdc7', '#879bb0', '#7a8fa5', '#7a8fa5'];
  for (const s of [1, -1]) parts.put(half(s), '#c4cacf', HEART, { line: 0.012, foot: 0, paint: (_, n) => tones[(n + (s > 0 ? 0 : 1)) % 6]! });
  const each = (parts.triangles * 3 - from) / 2;
  const body = parts.geometry();
  const [spots, colors] = [body.getAttribute('position') as THREE.BufferAttribute, body.getAttribute('color') as THREE.BufferAttribute];
  const [wasAt, was] = [Float32Array.from(spots.array), Float32Array.from(colors.array)];
  const iron = k.mesh(body, k.keep(paintedSkin()).material, 0, 0, 0, all);

  const hoop = new Parts();
  hoop.ring(PALE, 1, 0.075, [0, 0, 0], { grain: 'iron', line: 0.03, foot: 0, paint: (_, n) => (n % 8 < 4 ? PALE : '#8496a8') }, 15, 4);
  const skin = k.keep(paintedSkin({ emissive: '#9fb4c8' }));
  const rings = k.keep(new THREE.InstancedMesh(k.keep(hoop.geometry()), skin.material, RINGS.length));
  rings.frustumCulled = false;
  all.add(rings);
  const soft = k.keep(softLights(8));
  all.add(soft.object);

  /** `fallen`: 0 to 1. `hit`: seconds of the blow that are left. */
  let [fallen, wanted, hit, turns, last, started] = [0, 0, 0, 0, 0, false];
  let is: string | undefined;
  const [spot, up, lies, turn] = [new THREE.Object3D(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Euler()];
  const show = () => {
    // They drop, faster and faster, and jump once.
    const down = fallen < 0.7 ? (fallen / 0.7) ** 2 : 1 - Math.sin(((fallen - 0.7) / 0.3) * Math.PI) * 0.07;
    RINGS.forEach((r, i) => {
      up.setFromEuler(turn.set(r.tilt[0] + turns * r.speed, turns * r.speed * 0.6 + i, r.tilt[1]));
      lies.setFromEuler(turn.set(r.lies.turn[0], r.lies.turn[1], 0));
      spot.position.set(...HEART).lerp(new THREE.Vector3(...r.lies.at), down);
      spot.quaternion.copy(up).slerp(lies, Math.min(1, fallen * 1.3));
      spot.scale.setScalar(r.size);
      spot.updateMatrix();
      rings.setMatrixAt(i, spot.matrix);
    });
    rings.instanceMatrix.needsUpdate = true;
    const blow = Math.sin((1 - hit / 0.5) * Math.PI) * (hit > 0 ? 1 : 0);
    const on = 1 - fallen;
    skin.material.color.setScalar(0.42 + on * 0.58);
    skin.material.emissiveIntensity = on * (0.24 + blow * 0.2);
    iron.rotation.set(-fallen * 0.1, 0, fallen * 0.24);
    const breath = Math.sin(turns * 1.6) * 0.04;
    const list: Soft[] = [
      { at: [0, 0.03, 0], wide: 2.7 + blow, flat: true, color: '#cfe0ee', power: (0.42 + breath + blow * 0.4) * on },
      { at: HEART, wide: 2.5 + blow * 1.1, color: '#c3dcf2', power: (0.5 + breath + blow * 0.4) * on },
      { at: HEART, wide: 0.6, high: 1.3, color: '#d3d7da', power: (0.12 + breath + blow * 0.85) * on },
      { at: [0, 0.04, 0], wide: 1.4 + (1 - hit / 0.5) * 2.6, flat: true, cell: 'ring', color: '#d3d7da', power: blow * 0.8 * on },
    ];
    soft.object.visible = on > 0.01;
    soft.draw(list);
  };
  /** The stone: white and whole, or grey and in two. */
  const split = () => {
    const at = spots.array as Float32Array;
    const c = colors.array as Float32Array;
    for (let i = from; i < from + each * 2; i++) {
      const s = i < from + each ? 1 : -1;
      const y = wasAt[i * 3 + 1]! - 1.2;
      at[i * 3] = wasAt[i * 3]! + s * fallen * y * 0.16;
      at[i * 3 + 1] = wasAt[i * 3 + 1]! - (s > 0 ? fallen * 0.09 : 0);
      for (let j = 0; j < 3; j++) c[i * 4 + j] = was[i * 4 + j]! * (1 - fallen * 0.86);
    }
    spots.needsUpdate = colors.needsUpdate = true;
  };
  return {
    object: k.object,
    state(now) {
      if (now === 'struck' && is !== 'struck') hit = 0.5;
      is = now;
      wanted = now === 'down' ? 1 : 0;
      if (started) return;
      fallen = wanted;
      split();
      show();
    },
    frame(second, moving) {
      const by = THREE.MathUtils.clamp(second - last, 0, 0.1);
      last = second;
      const changed = fallen !== wanted || hit > 0;
      if (fallen !== wanted) {
        fallen = moving && started ? THREE.MathUtils.clamp(fallen + Math.sign(wanted - fallen) * by * 1.1, 0, 1) : wanted;
        split();
      }
      started = true;
      if (moving) turns += by * (1 - fallen) * (1 + hit * 9);
      hit = Math.max(0, hit - by);
      if (moving || changed) show();
    },
    dispose: k.dispose,
  };
};

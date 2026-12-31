/**
 * The front of a great church: steps, three doors, a rose window, two towers, and behind them a dome of gold with a small
 * tower of glass on top. The words of the state add up: `day` (without a word), `night` (the glass is dim), `true` (the glass
 * and all the dome are yellow, in two seconds), `figures` (twelve small ones with wings on the balustrade under the dome;
 * with `true` they are black and bent). Made for 16 by 5; its front looks south, its back is a plain wall with one door.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type How, type V } from './parts.js';
import { fade } from './fade.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const [GOLD, PALE_GOLD, WOOD, IRON] = ['#e8bb4c', '#f6dc92', '#6a4128', '#3a3a44'];
/** Of the wall between the towers: its front, how high the balustrade stands, and the middle of the dome. */
const [FRONT, HIGH, BACK] = [1.45, 3.9, -0.7];
/** What each part is made of, by the grain that it is put with (`build.ts`): here a band of the two pictures below. */
const [GLASS, STONE, METAL] = ['wood', 'stone', 'iron'] as const;

/** Courses of cut stone; the other bands are plain. */
function masonry(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 512 });
  const pen = c.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, 256, 512);
  const rows = 9;
  for (let r = 0; r < rows; r++) for (let i = -1; i < 5; i++) {
    const [x, y, high] = [i * 64 + (r % 2) * 32, 128 + (r * 128) / rows, 128 / rows];
    pen.fillStyle = `rgba(60,44,40,${0.05 + chance(((i + 4) % 4) + r * 9, 3) * 0.16})`;
    pen.fillRect(x, y, 64, high);
    pen.fillStyle = 'rgba(40,28,30,0.4)';
    pen.fillRect(x, y, 64, 1.5);
    pen.fillRect(x, y, 1.5, high);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

/** A pointed arch, its foot at 0. */
const arch = (w: number, h: number): [number, number][] => {
  const [s, y] = [w / 2, h - w * 0.72];
  return [[-s, 0], [s, 0], [s, y], [s * 0.8, y + w * 0.36], [s * 0.42, y + w * 0.6], [0, h], [-s * 0.42, y + w * 0.6], [-s * 0.8, y + w * 0.36], [-s, y]];
};

/** A thin bar of three sides without its ends: half the triangles. */
function rod(parts: Parts, color: string, a: V, b: V, r: number, r2: number, how: How) {
  const [from, way] = [new THREE.Vector3(...a), new THREE.Vector3(...b).sub(new THREE.Vector3(...a))];
  const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
  parts.put(new THREE.CylinderGeometry(r2, r, way.length(), 3, 1, true), color, from.addScaledVector(way, 0.5).toArray(), { ...how, turn: [turn.x, turn.y, turn.z] });
}

/** Without the triangles that look away from the square, where nobody ever stands behind them: a third of all. */
function fromAfar(g: THREE.BufferGeometry, behind: number): THREE.BufferGeometry {
  const at = g.getAttribute('position');
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const keep: number[] = [];
  for (let i = 0; i < at.count; i += 3) {
    [a, b, c].forEach((v, j) => v.fromBufferAttribute(at, i + j));
    const z = (a.z + b.z + c.z) / 3;
    const n = b.sub(a).cross(c.sub(a)).normalize();
    if ((n.z < -0.9 && z > behind) || n.y < -0.98) continue;
    keep.push(i, i + 1, i + 2);
  }
  const less = new THREE.BufferGeometry();
  for (const [name, old] of Object.entries(g.attributes) as [string, THREE.BufferAttribute][]) {
    less.setAttribute(name, new THREE.Float32BufferAttribute(keep.flatMap((i) => Array.from({ length: old.itemSize }, (_, j) => old.array[i * old.itemSize + j]!)), old.itemSize));
  }
  g.dispose();
  return less;
}

function church(stone: string): THREE.BufferGeometry {
  const parts = new Parts();
  const tone = (by: number) => `#${new THREE.Color(stone).multiplyScalar(by).getHexString()}`;
  const [light, shade, deep] = [tone(1.12), tone(0.74), tone(0.42)];
  const wall = { grain: STONE, line: 0.02, foot: 0.12 } as const;
  const trim = { line: 0.014, foot: 0.05 } as const;
  const bare = { line: 0, foot: 0 } as const;
  const gold = { grain: METAL, line: 0.016, foot: 0.1 } as const;
  const pane = (outline: [number, number][], at: V, color = '#5d7fa6') => parts.slab(color, outline, 0.02, at, { ...bare, grain: GLASS });

  // Steps over the whole width between the towers, and the wall.
  for (let i = 0; i < 4; i++) parts.box(i % 2 ? light : stone, [8.3 - i * 0.3, 0.09, 1.1 - i * 0.24], [0, i * 0.09, 2.5 - (1.1 - i * 0.24) / 2 - i * 0.24], trim);
  parts.box(stone, [8.4, HIGH, FRONT + 2.4], [0, 0, (FRONT - 2.4) / 2], wall);
  parts.box(light, [8.5, 0.12, 0.3], [0, 2.32, FRONT], trim).box(light, [8.7, 0.16, 0.46], [0, HIGH - 0.13, FRONT], trim);
  for (const x of [-3.95, -1.28, 1.28, 3.95]) parts.box(light, [0.34, 2.9, 0.34], [x, 0.3, FRONT + 0.1], { ...trim, foot: 0.2 }).put(new THREE.ConeGeometry(0.24, 0.6, 4), stone, [x, 3.5, FRONT + 0.1], { ...trim, turn: [0, Math.PI / 4, 0] });

  // Three doors, each in an arch in an arch, with bands of iron.
  for (const [x, w, h] of [[0, 1.3, 1.82], [-2.6, 0.95, 1.6], [2.6, 0.95, 1.6]] as const) {
    for (const [more, out, color] of [[0.56, 0.13, light], [0.36, 0.17, shade], [0.18, 0.2, deep]] as const) parts.slab(color, arch(w + more, h + more * 0.7), 0.06, [x, 0.34, FRONT + out], { line: more > 0.5 ? 0.016 : 0, foot: 0 });
    parts.slab(WOOD, arch(w, h), 0.04, [x, 0.34, FRONT + 0.25], { line: 0, foot: 0.35 });
    parts.box('#22140c', [0.03, h * 0.98, 0.02], [x, 0.34, FRONT + 0.275], bare);
    for (const y of [0.62, 1.2]) for (const s of [-1, 1]) parts.box(IRON, [w * 0.4, 0.07, 0.02], [x + s * w * 0.27, y + 0.04, FRONT + 0.28], bare);
    for (const s of [-1, 1]) parts.box(GOLD, [0.05, 0.1, 0.03], [x + s * 0.09, 0.98, FRONT + 0.29], bare);
  }

  // The rose: a wheel of colored glass.
  const rose: V = [0, 3.13, FRONT + 0.06];
  parts.put(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16), light, rose, { turn: [Math.PI / 2, 0, 0], line: 0.016, foot: 0 });
  const colors = ['#8a4a66', '#4f74a8', '#c09a50', '#4a8a86'];
  parts.put(new THREE.CircleGeometry(0.6, 16), '#5d7fa6', [0, rose[1], FRONT + 0.13], { ...bare, grain: GLASS, paint: (_, n) => colors[(n >> 1) % 4]! });
  parts.put(new THREE.CircleGeometry(0.22, 10), PALE_GOLD, [0, rose[1], FRONT + 0.145], { ...bare, grain: GLASS });
  for (let i = 0; i < 5; i++) parts.box(shade, [1.2, 0.035, 0.03], [0, rose[1] - 0.0175, FRONT + 0.14], { ...bare, turn: [0, 0, (i / 5) * Math.PI] });
  parts.ring(shade, 0.25, 0.035, [0, rose[1], FRONT + 0.15], bare, 10, 3).ring(shade, 0.44, 0.022, [0, rose[1], FRONT + 0.15], bare, 12, 3);
  for (const s of [-1, 1]) for (const x of [2.26, 2.94]) {
    parts.slab(light, arch(0.44, 1.02), 0.06, [s * x, 2.6, FRONT + 0.02], trim);
    pane(arch(0.3, 0.9), [s * x, 2.64, FRONT + 0.07], s * x > 0 === x > 2.5 ? '#4f74a8' : '#8a4a66');
  }

  // The towers: two floors, the bells behind tall arches, a cap of gold.
  for (const s of [-1, 1]) {
    const x = s * 5.75;
    parts.box(stone, [2.9, 2.7, 3.1], [x, 0, 0.2], wall).box(stone, [2.7, 2.5, 2.9], [x, 2.84, 0.2], wall);
    for (const [y, w] of [[2.68, 3.08], [5.3, 2.96]] as const) parts.box(light, [w, 0.17, w + 0.2], [x, y, 0.2], trim);
    parts.box(shade, [3.06, 0.3, 3.26], [x, 0, 0.2], trim);
    for (const c of [-1, 1]) parts.box(light, [0.36, 2.5, 0.3], [x + c * 1.25, 2.84, 1.6], trim).box(light, [0.4, 2.4, 0.34], [x + c * 1.32, 0.3, 1.7], { ...trim, foot: 0.2 });
    parts.slab(light, arch(0.66, 1.5), 0.06, [x, 0.86, 1.77], trim);
    pane(arch(0.46, 1.34), [x, 0.92, 1.82]);
    for (const c of [-0.5, 0.5]) {
      parts.slab(light, arch(0.8, 1.95), 0.06, [x + c, 3.12, 1.67], trim).slab('#1c1a24', arch(0.58, 1.76), 0.02, [x + c, 3.18, 1.71], bare);
      parts.put(new THREE.CylinderGeometry(0.08, 0.2, 0.36, 7), GOLD, [x + c, 4.1, 1.71], { ...bare, grain: METAL });
      for (const y of [3.3, 3.5, 3.7]) parts.box(shade, [0.56, 0.05, 0.04], [x + c, y, 1.73], bare);
    }
    parts.put(new THREE.CylinderGeometry(1.1, 1.36, 0.3, 8), stone, [x, 5.6, 0.2], trim);
    parts.put(new THREE.LatheGeometry([[1.16, 0], [1.1, 0.42], [0.72, 0.86], [0.2, 1.16], [0.1, 1.5], [0, 1.75]].map(([a, b]) => new THREE.Vector2(a, b)), 8), GOLD, [x, 5.72, 0.2], gold);
  }

  // The balustrade.
  parts.box(light, [8.1, 0.1, 0.22], [0, HIGH + 0.3, FRONT], trim);
  for (let i = 0; i < 26; i++) parts.put(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 4, 1, true), light, [(i / 25 - 0.5) * 7.8, HIGH + 0.17, FRONT], bare);

  // The drum with its windows, the dome with its ribs, the little tower of glass and the spike on top of it.
  // It is less deep than wide, so that the twelve have room before it: from the front nobody sees that.
  const [r, y] = [2.9, HIGH + 0.95];
  parts.within([0, 0, BACK], [0, 0, 0], () => {
    parts.put(new THREE.CylinderGeometry(r - 0.12, r - 0.12, 1, 20, 1, true), shade, [0, HIGH + 0.45, 0], { line: 0, foot: 0 });
    parts.put(new THREE.CylinderGeometry(r + 0.12, r + 0.04, 0.16, 20), light, [0, y, 0], trim);
    for (let i = 0; i < 9; i++) {
      const a = ((i - 4) / 10) * Math.PI;
      parts.within([Math.sin(a) * (r - 0.1), HIGH + 0.18, Math.cos(a) * (r - 0.1)], [0, a, 0], () => pane(arch(0.36, 0.66), [0, 0, 0]));
    }
    const curve = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * (Math.PI / 2) * 1.02; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * 2.75); });
    parts.put(new THREE.LatheGeometry([...curve, new THREE.Vector2(0.4, 2.76)], 20), GOLD, [0, y + 0.06, 0], { ...gold, paint: (_, n) => (Math.floor(n / 14) % 2 ? GOLD : '#d9a83c') });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
      for (let j = 1; j < curve.length; j++) {
        const at = (v: THREE.Vector2): V => [Math.sin(a) * (v.x + 0.02), y + 0.08 + v.y, Math.cos(a) * (v.x + 0.02)];
        if (Math.cos(a) > -0.4) rod(parts, PALE_GOLD, at(curve[j - 1]!), at(curve[j]!), 0.05, 0.05, { ...bare, grain: METAL });
      }
    }
  }, [1, 1, 0.68]);
  const top = y + 2.8;
  parts.put(new THREE.CylinderGeometry(0.5, 0.56, 0.14, 8), PALE_GOLD, [0, top + 0.05, BACK], gold);
  parts.put(new THREE.CylinderGeometry(0.34, 0.34, 0.6, 8), '#8fb0c8', [0, top + 0.42, BACK], { ...bare, grain: GLASS });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; rod(parts, GOLD, [Math.sin(a) * 0.37, top + 0.1, BACK + Math.cos(a) * 0.37], [Math.sin(a) * 0.37, top + 0.74, BACK + Math.cos(a) * 0.37], 0.035, 0.035, { ...bare, grain: METAL }); }
  parts.put(new THREE.ConeGeometry(0.5, 0.42, 8), GOLD, [0, top + 0.94, BACK], gold);
  parts.put(new THREE.ConeGeometry(0.05, 0.5, 4), PALE_GOLD, [0, top + 1.3, BACK], { ...bare, grain: METAL });

  // The back, as it is seen from inside.
  parts.slab(deep, arch(1.5, 2.2), 0.06, [0, 0, -2.42], bare).slab(WOOD, arch(1.3, 2.05), 0.06, [0, 0, -2.45], bare);
  return fromAfar(parts.geometry(), 1.2);
}

/** Twelve on the rail. `bent`: what they are. */
function figures(bent: boolean): THREE.BufferGeometry {
  const parts = new Parts();
  for (let i = 0; i < 12; i++) {
    const [x, by, luck] = [((i + 0.5) / 12 - 0.5) * 7.8, 1.16 + chance(i, 3) * 0.14, chance(i, 9)];
    parts.within([x, HIGH + 0.4, FRONT], [0, bent ? (luck - 0.5) * 0.9 : -x * 0.03, 0], () => {
      if (!bent) {
        const white = { line: 0.016, foot: 0.16 } as const;
        // A gown that is wide below, shoulders, hands folded before it; a disc of light behind the head.
        parts.put(new THREE.CylinderGeometry(0.075, 0.17, 0.42, 5, 1, true), '#fdf8ec', [0, 0.21, 0], white).put(new THREE.CylinderGeometry(0.05, 0.1, 0.2, 5, 1, true), '#fdf8ec', [0, 0.52, 0], { line: 0.016, foot: 0 });
        parts.put(new THREE.ConeGeometry(0.06, 0.18, 4, 1, true), '#fdf8ec', [0, 0.46, 0.1], { line: 0.01, foot: 0, turn: [0.15, 0, 0] });
        parts.ball('#f8dfc6', 0.085, [0, 0.71, 0.03], 0, { line: 0.012, foot: 0 }).put(new THREE.ConeGeometry(0.11, 0.26, 6), PALE_GOLD, [0, 0.7, -0.025], { line: 0, foot: 0 });
        parts.put(new THREE.CircleGeometry(0.17, 10), '#ffe9a0', [0, 0.75, -0.06], { line: 0, foot: 0 });
        for (const s of [-1, 1]) {
          // Wings that are raised, their tips high over the head; the feathers end one under the other.
          const wing: [number, number][] = [[0.03, 0.5], [0.13, 0.86], [0.2, 1.2], [0.27, 1.04], [0.255, 0.76], [0.2, 0.48], [0.04, 0.3]];
          parts.slab('#fffaf0', wing.map(([a, b]): [number, number] => [a * s, b]), 0.03, [0, 0, -0.09], { line: 0.016, foot: 0, paint: (v) => (v.y > HIGH + 0.4 + 0.7 * by ? '#fffaf0' : '#ecc873') });
        }
        return;
      }
      const wire = { line: 0, foot: 0 } as const;
      const [black, burnt] = ['#0d0a0c', '#241a18'];
      const side = luck < 0.5 ? -1 : 1;
      // It sits on the rail like a bird that is ill: the back is the highest, the head hangs from it, the arms are too long.
      const [back, neck]: [V, V] = [[side * 0.06, 0.5 + luck * 0.1, -0.02], [side * 0.1, 0.44, 0.2]];
      parts.bar(black, [0, 0, -0.04], back, 0.13, 0.12, 5, wire).bar(black, back, neck, 0.12, 0.05, 5, wire);
      parts.ball(black, 0.085, [side * 0.13, 0.33, 0.27], 0, wire);
      for (const s of [-1, 1]) {
        rod(parts, black, [s * 0.1, 0.46, 0.08], [s * 0.24, 0.16, 0.2], 0.03, 0.022, wire);
        rod(parts, black, [s * 0.24, 0.16, 0.2], [s * 0.13, -0.3, 0.17], 0.022, 0.012, wire);
        // A wing of wire with one joint too many, and three rags on it.
        const [up, down] = [0.8 + chance(i, 20 + s) * 0.34, 0.2 + chance(i, 22 + s) * 0.3];
        const joints: V[] = [[s * 0.05, 0.5, -0.08], [s * 0.2, up, -0.12], [s * 0.36, up - 0.34, -0.1], [s * 0.46, up - 0.1, -0.12], [s * (0.4 + down * 0.3), down - 0.1, -0.08]];
        for (let j = 1; j < joints.length; j++) rod(parts, burnt, joints[j - 1]!, joints[j]!, 0.024, 0.016, wire);
        for (const [j, long] of [[1, 0.4], [2, 0.34], [3, 0.3]] as const) { const [a, b, c] = joints[j]!; rod(parts, burnt, [a, b, c], [a - s * 0.05, b - long, c + 0.02], 0.02, 0.006, wire); }
      }
    }, by);
  }
  return fromAfar(parts.geometry(), 0);
}

export const churchFront: Builder = (p) => {
  const k = kit();
  // Of each band: its light by day, by night, and in the true light. From above: glass, stone, metal, the rest.
  const LIGHT = [['#10161e', '#54708e', '#ffcf52'], ['#000000', '#000000', '#1c1204'], ['#000000', '#000000', '#b98a1c'], ['#000000', '#000000', '#000000']] as const;
  const bands = LIGHT.map((row) => row.map((c) => new THREE.Color(c)));
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 4 });
  const pen = c.getContext('2d')!;
  const lit = k.keep(new THREE.CanvasTexture(c));
  Object.assign(lit, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false, wrapS: THREE.RepeatWrapping });
  const stone = k.keep(new THREE.MeshLambertMaterial({ map: k.keep(masonry()), vertexColors: true, emissive: '#ffffff', emissiveMap: lit }));
  k.mesh(church(tintOf(p.color, '#dcd2c0')), stone);

  const skin = k.keep(paintedSkin({ emissive: '#9a917c', emissiveIntensity: 0.5 }));
  const shapes: { fair?: THREE.BufferGeometry; bent?: THREE.BufferGeometry } = {};
  const twelve = new THREE.Mesh(k.keep(new THREE.BufferGeometry()), skin.material);
  const halo = glow('#ffc94a');
  halo.position.set(0, 7.9, BACK + 0.4);
  halo.scale.setScalar(6.5);
  k.object.add(twelve, halo);
  k.object.scale.set((p.w > 1 ? p.w : 16) / 16, 1, (p.h > 1 ? p.h : 5) / 5);

  let [night, truth] = [0, 0];
  const mix = new THREE.Color();
  const shine = () => {
    bands.forEach(([day, dark, yellow], i) => {
      pen.fillStyle = `#${mix.copy(day!).lerp(dark!, night).lerp(yellow!, truth).getHexString()}`;
      pen.fillRect(0, i, 1, 1);
    });
    lit.needsUpdate = true;
    halo.visible = truth > 0;
    halo.material.opacity = truth * 0.55;
    if (!twelve.visible) return;
    const bent = truth >= 0.5;
    twelve.geometry = bent ? (shapes.bent ??= k.keep(figures(true))) : (shapes.fair ??= k.keep(figures(false)));
    skin.material.emissiveIntensity = bent ? 0 : 0.5;
  };
  const evening = fade(2, (now) => { night = now; shine(); });
  const light = fade(2, (now) => { truth = now; shine(); });
  return {
    object: k.object,
    state(is) {
      const words = (is ?? '').split(' ');
      twelve.visible = words.includes('figures');
      evening.to(words.includes('night') ? 1 : 0);
      light.to(words.includes('true') ? 1 : 0);
      shine();
    },
    frame(second, moving) { evening.frame(second, moving); light.frame(second, moving); },
    dispose() { dropGlow(halo); k.dispose(); },
  };
};

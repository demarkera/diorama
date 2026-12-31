/**
 * A lamp as large as a cart: two great lenses, each of rings of glass round an eye, on a brass wheel, and a bowl between
 * them. States: `dark` (without a word), `lit` (a flame of brass yellow in the bowl, the glass yellow, and a slow beam to
 * both sides; two seconds to grow, no flash). Made for 2 by 2; the first lens looks south.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { fade } from './fade.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, type Builder } from './model.js';

const [BRASS, PALE, DARK, STONE] = ['#c9963c', '#ecc566', '#7a5622', '#8c8a90'];
/** The middle of the lenses, how large they are, and how far each stands from the flame. */
const [Y, R, OUT] = [1.62, 0.84, 0.5];
const metal = { grain: 'iron', line: 0.014, foot: 0.15 } as const;
const bare = { grain: 'iron', line: 0, foot: 0 } as const;

/** What stands still: a round foot and the rail that the wheel runs on. */
function foot(): THREE.BufferGeometry {
  const parts = new Parts();
  parts.put(new THREE.CylinderGeometry(0.94, 0.98, 0.14, 16), STONE, [0, 0.07, 0], { grain: 'stone', line: 0.016 });
  parts.put(new THREE.CylinderGeometry(0.34, 0.52, 0.34, 10), DARK, [0, 0.31, 0], metal);
  parts.ring(BRASS, 0.74, 0.05, [0, 0.17, 0], { ...bare, turn: [Math.PI / 2, 0, 0] }, 14, 3);
  return parts.geometry();
}
/** What turns: the wheel with its teeth, the frames of the lenses, the bowl. */
function wheel(): THREE.BufferGeometry {
  const parts = new Parts();
  parts.put(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 16), BRASS, [0, 0.54, 0], metal);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; parts.box(i % 3 ? DARK : PALE, [0.1, 0.1, 0.14], [Math.cos(a) * 0.9, 0.49, Math.sin(a) * 0.9], { ...bare, turn: [0, -a, 0] }); }
  for (const s of [-1, 1]) {
    // Each lens in a hoop, on two arms; between its rings of glass thin rings of brass.
    parts.ring(BRASS, R + 0.03, 0.055, [0, Y, s * OUT], metal, 18, 4);
    for (const by of [0.3, 0.58, 0.8]) parts.put(new THREE.RingGeometry(R * by - 0.016, R * by + 0.016, 20), PALE, [0, Y, s * (OUT + 0.17 * (1 - by) + 0.02)], { ...bare, turn: [0, s > 0 ? 0 : Math.PI, 0] });
    for (const x of [-1, 1]) parts.bar(BRASS, [x * 0.52, 0.58, s * OUT], [x * 0.66, Y - 0.56, s * OUT], 0.055, 0.055, 5, bare);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + Math.PI / 8; const [x, y] = [Math.cos(a) * R, Math.sin(a) * R]; for (const t of [-1, 1]) parts.box(BRASS, [R * 0.72, 0.026, 0.014], [x * t * 0.65, Y + y * t * 0.65 - 0.013, s * (OUT + 0.08)], { ...bare, turn: [0, 0, a] }); }
  }
  // Four bars hold the hoops together; over them a cap, that the smoke goes out by.
  for (const a of [0.25, 0.75, 1.25, 1.75]) { const [x, y] = [Math.cos(a * Math.PI) * (R + 0.03), Y + Math.sin(a * Math.PI) * (R + 0.03)]; parts.bar(BRASS, [x, y, -OUT], [x, y, OUT], 0.034, 0.034, 4, bare); }
  parts.box(BRASS, [0.3, 0.05, OUT * 2], [0, Y + R + 0.02, 0], metal).put(new THREE.ConeGeometry(0.14, 0.13, 6), PALE, [0, Y + R + 0.13, 0], metal);
  // The bowl.
  parts.put(new THREE.CylinderGeometry(0.05, 0.12, 0.66, 6), BRASS, [0, 0.9, 0], bare);
  parts.put(new THREE.LatheGeometry([[0.05, 0], [0.2, 0.05], [0.29, 0.2], [0.25, 0.2], [0.16, 0.1], [0, 0.08]].map(([a, b]) => new THREE.Vector2(a, b)), 8), PALE, [0, 1.2, 0], metal);
  return parts.geometry();
}

// ---- what gives light: one mesh, added to what is behind it, so that black is nothing. A band of a picture for each part. ----
const [GLASS, FLAME, BEAM] = [0, 1, 2];
function shining(): THREE.BufferGeometry {
  const [at, spots, tones, ways]: [number[], number[], number[], number[]] = [[], [], [], []];
  /** `round`: which way each corner of the beam looks; where one sees it from the side it is lost. */
  const put = (band: number, corners: [number, number, number, number][], round?: [number, number][]) => {
    for (const i of corners.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { const [x, y, z, by] = corners[i]!; at.push(x, y, z); spots.push(0.5, 1 - (band + 0.5) / 3); tones.push(by, by, by); ways.push(...(round?.[i] ?? [0, 0]), 0); }
  };
  const turn = (i: number, of: number, r: number): [number, number] => [Math.cos((i / of) * Math.PI * 2) * r, Math.sin((i / of) * Math.PI * 2) * r];
  for (const s of [-1, 1]) {
    // The eye, and round it rings that are cut like steps: each bright at its outer edge.
    const [many, rings] = [16, [0, 0.3, 0.58, 0.8, 1]];
    for (let n = 1; n < rings.length; n++) for (let i = 0; i < many; i++) {
      const [a, b] = [rings[n - 1]! * R, rings[n]! * R];
      const z = (r: number, up: number) => s * (OUT + 0.17 * (1 - r / R) + up);
      const [p, q, u, v] = [turn(i, many, a), turn(i + 1, many, a), turn(i + 1, many, b), turn(i, many, b)];
      const glint = 0.75 + 0.5 * chance(i % 5, n + 60);
      put(GLASS, [[p[0], Y + p[1], z(a, 0.06), 0.45 * glint], [q[0], Y + q[1], z(a, 0.06), 0.45 * glint], [u[0], Y + u[1], z(b, 0), 1.1 * glint], [v[0], Y + v[1], z(b, 0), 1.1 * glint]]);
    }
    // The beam goes up a little, over heads and roofs, and is gone after twelve squares.
    for (let i = 0; i < 14; i++) for (const [n0, n1] of [[0, 0.3], [0.3, 1]] as const) {
      const corner = (j: number, n: number): [number, number, number, number] => { const [x, y] = turn(j, 14, 0.62 + n * 1.3); return [x, Y + y + n * 2.2, s * (OUT + 0.1 + n * 12), (1 - n) ** 1.6]; };
      const ways = [turn(i, 14, 1), turn(i + 1, 14, 1)] as const;
      put(BEAM, [corner(i, n0), corner(i + 1, n0), corner(i + 1, n1), corner(i, n1)], [ways[0], ways[1], ways[1], ways[0]]);
    }
  }
  const drop: [number, number][] = [[0, 0], [0.13, 0.1], [0.15, 0.22], [0.09, 0.42], [0, 0.66]];
  for (let n = 1; n < drop.length; n++) for (let i = 0; i < 6; i++) {
    const [[a, y], [b, h]] = [drop[n - 1]!, drop[n]!];
    const [p, q, u, v] = [turn(i, 6, a), turn(i + 1, 6, a), turn(i + 1, 6, b), turn(i, 6, b)];
    put(FLAME, [[p[0], 1.29 + y, p[1], 0.9], [q[0], 1.29 + y, q[1], 0.9], [u[0], 1.29 + h, u[1], 0.7], [v[0], 1.29 + h, v[1], 0.7]]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(ways, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(spots, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
  return g;
}

export const greatLamp: Builder = (p) => {
  const k = kit();
  const skin = k.keep(paintedSkin());
  k.mesh(foot(), skin.material);
  const turning = new THREE.Group();
  k.object.add(turning);
  k.mesh(wheel(), skin.material, 0, 0, 0, turning);

  const bands = [['#3d5a60', '#b87c1a'], ['#000000', '#ffc648'], ['#000000', '#46330f']].map((row) => row.map((c) => new THREE.Color(c)) as [THREE.Color, THREE.Color]);
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 3 });
  const pen = c.getContext('2d')!;
  const map = k.keep(new THREE.CanvasTexture(c));
  Object.assign(map, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false });
  const light = k.keep(new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  // Only the beam has normals: it is brightest where one looks through all of it, and has no edge.
  light.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec3 vWay; varying vec3 vSeen;\n${shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWay = normalMatrix * normal; vSeen = mvPosition.xyz;')}`;
    shader.fragmentShader = `varying vec3 vWay; varying vec3 vSeen;\n${shader.fragmentShader.replace('#include <opaque_fragment>', 'if (dot(vWay, vWay) > 0.01) outgoingLight *= pow(abs(dot(normalize(vWay), normalize(vSeen))), 2.0);\n#include <opaque_fragment>')}`;
  };
  light.customProgramCacheKey = () => 'great-lamp';
  const shine = k.mesh(shining(), light, 0, 0, 0, turning);
  shine.renderOrder = 3;
  const halo = glow('#ffc24a');
  halo.position.y = Y;
  k.object.add(halo);
  k.object.scale.setScalar((p.w > 1 ? Math.min(p.w, p.h) : 2) / 2);

  const mix = new THREE.Color();
  let power = 0;
  const burn = fade(2, (now) => {
    power = now;
    bands.forEach(([dark, lit], i) => {
      // First the flame, then the glass, the beam last.
      pen.fillStyle = `#${mix.copy(dark).lerp(lit, THREE.MathUtils.smoothstep(now, [0.2, 0, 0.45][i]!, [0.8, 0.45, 1][i]!)).getHexString()}`;
      pen.fillRect(0, i, 1, 1);
    });
    map.needsUpdate = true;
    halo.visible = now > 0;
    halo.material.opacity = now * 0.5;
    halo.scale.setScalar(2.2 + now * 1.6);
  });
  let last: number | null = null;
  return {
    object: k.object,
    state(is) { burn.to(is === 'lit' ? 1 : 0); },
    frame(second, moving) {
      burn.frame(second, moving);
      // Once round in forty seconds, as slowly as it was lit.
      if (moving && last !== null) turning.rotation.y += Math.min(0.1, Math.max(0, second - last)) * power * 0.157;
      last = second;
    },
    dispose() { dropGlow(halo); k.dispose(); },
  };
};

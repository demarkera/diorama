/**
 * A slit in a wall that is an arm thick, and behind it, small and far below, a battle at dusk: three layers of a drawing
 * that move against each other when one walks by. It hangs on a wall (`mount: 'wall'`), one square wide, 2.3 high; with `w: 2`
 * all of it is a quarter larger. What one sees is `text`, or the `state`, which goes first: `walls` (banners on a
 * wall that burns), `ships` (sails at the quay), `sea` (the same quay, empty), `wings` (burning ones fall from the sky),
 * `wood` (trees that stand in a street), `steps` (people in grey who sit on the steps of a church). `color`: of its stones.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const VIEWS = ['walls', 'ships', 'sea', 'wings', 'wood', 'steps'] as const;
type ViewName = (typeof VIEWS)[number];
/** One drawing, in dots. Through the slit one sees a third of its width, so that each picture says the same thing again and again across it. */
const [W, H, LAYERS] = [192, 256, 3];
/** How the light falls through it to the floor. */
const LIGHT: Record<ViewName, string> = { walls: '#e8955c', ships: '#dca880', sea: '#8fa4b8', wings: '#f0924a', wood: '#a8b088', steps: '#c0b4ac' };

type Pen = CanvasRenderingContext2D;
const dot = (pen: Pen, color: string, x: number, y: number, r: number, r2 = r) => { pen.fillStyle = color; pen.beginPath(); pen.ellipse(x, y, r, r2, 0, 0, 7); pen.fill(); };
const area = (pen: Pen, color: string, ...at: [number, number][]) => { pen.fillStyle = color; pen.beginPath(); at.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y))); pen.closePath(); pen.fill(); };
const line = (pen: Pen, color: string, wide: number, ...at: [number, number][]) => { pen.strokeStyle = color; pen.lineWidth = wide; pen.lineCap = 'round'; pen.beginPath(); at.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y))); pen.stroke(); };
const down = (pen: Pen, y: number, h: number, ...stops: [number, string][]) => { const g = pen.createLinearGradient(0, y, 0, y + h); for (const [at, c] of stops) g.addColorStop(at, c); pen.fillStyle = g; pen.fillRect(0, y, W, h); };
const flame = (pen: Pen, x: number, y: number, s: number) => {
  for (const [color, k] of [['#b8361a', 1], ['#f08a2a', 0.7], ['#ffd878', 0.38]] as const) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(x - 5 * s * k, y);
    pen.quadraticCurveTo(x - 6 * s * k, y - 8 * s * k, x + 1 * s, y - 17 * s * k);
    pen.quadraticCurveTo(x + 7 * s * k, y - 7 * s * k, x + 5 * s * k, y);
    pen.fill();
  }
};
const smoke = (pen: Pen, x: number, y: number, s: number, seed: number) => { for (let i = 0; i < 11; i++) dot(pen, `rgba(44,34,42,${0.5 - i * 0.036})`, x + i * i * 0.35 * s + (chance(i, seed) - 0.5) * 7, y - i * 11 * s, (5 + i * 1.7) * s); };
const roofs = (pen: Pen, y: number, tall: number, wall: string, roof: string, seed: number, lit = '#ffcf7a') => {
  for (let i = 0, x = -8; x < W; i++) {
    const w = 20 + chance(i, seed) * 14;
    const h = tall * (0.6 + chance(i, seed + 1) * 0.6);
    pen.fillStyle = wall;
    pen.fillRect(x, y - h, w, h + 90);
    area(pen, roof, [x - 2, y - h], [x + w / 2, y - h - 15 - chance(i, seed + 2) * 9], [x + w + 2, y - h]);
    if (chance(i, seed + 3) < 0.6) { pen.fillStyle = lit; pen.fillRect(x + w / 2 - 2, y - h + 7, 4, 6); }
    x += w;
  }
};
const dusk = (pen: Pen, at: number, top = '#40384c', low = '#e89258') => down(pen, 0, H, [0, top], [at * 0.62, '#8a5a5c'], [at, low], [at + 0.004, '#3a3038'], [1, '#1a1a22']);
/** Black water with the light of the sky on it. */
const water = (pen: Pen, y: number, light: string) => {
  down(pen, y, H - y, [0, '#6a5254'], [0.14, '#33323e'], [1, '#12151c']);
  for (let i = 0; i < 90; i++) { const t = chance(i, 4) ** 1.6; pen.fillStyle = light; pen.globalAlpha = 0.55 * (1 - t * 0.7); pen.fillRect(chance(i, 5) * W, y + 2 + t * (H - y), 5 + t * 16, 1 + t * 1.6); }
  pen.globalAlpha = 1;
};
const soldier = (pen: Pen, x: number, y: number, s: number, color: string, arm = 0) => {
  area(pen, color, [x - 3 * s, y], [x - 2.3 * s, y - 8 * s], [x + 2.3 * s, y - 8 * s], [x + 3 * s, y]);
  dot(pen, color, x, y - 10 * s, 2.2 * s);
  if (arm) line(pen, color, 1.2 * s, [x + 2 * s, y - 7 * s], [x + arm * 6 * s, y - 13 * s]);
};

/** Each view: far, middle, near. The far one is without holes. */
const DRAW: Record<ViewName, [(pen: Pen) => void, (pen: Pen) => void, (pen: Pen) => void]> = {
  walls: [
    (pen) => { dusk(pen, 0.5); for (const [x, s] of [[30, 1], [92, 1.2], [156, 0.9]] as const) smoke(pen, x, 124, s, x); roofs(pen, 138, 17, '#2c2630', '#3b2f38', 40); },
    (pen) => {
      // The wall, its towers, fire on it, and the banners of those who took it.
      pen.fillStyle = '#5a5058';
      pen.fillRect(0, 146, W, 60);
      for (let x = 0; x < W; x += 12) pen.fillRect(x, 139, 7, 8);
      pen.fillStyle = '#453c46';
      for (let i = 0; i < 40; i++) pen.fillRect(Math.floor(chance(i, 6) * 16) * 12, 152 + Math.floor(chance(i, 7) * 8) * 6, 9, 3);
      for (const x of [22, 70, 118, 166]) {
        flame(pen, x + 22, 142, 1.15);
        line(pen, '#1c161c', 2, [x, 140], [x, 98]);
        area(pen, '#2f6fae', [x, 99], [x + 21, 104], [x + 14, 110], [x + 20, 117], [x, 116]);
        dot(pen, '#e8e2d2', x + 8, 108, 2.6);
        soldier(pen, x - 8, 141, 1.05, '#1c161c', -1);
        soldier(pen, x + 9, 141, 1.05, '#1c161c', 1);
      }
      down(pen, 206, 50, [0, '#33282e'], [1, '#17151b']);
    },
    (pen) => {
      // Ladders, and those who still go up.
      for (const x of [2, 52, 100, 148]) {
        for (const o of [0, 9]) line(pen, '#120f14', 2.4, [x + o, 256], [x + o + 13, 150]);
        for (let i = 0; i < 9; i++) line(pen, '#120f14', 1.6, [x + 1 + i * 1.45, 248 - i * 11.5], [x + 10 + i * 1.45, 248 - i * 11.5]);
        soldier(pen, x + 10, 206, 1.7, '#0f0d12', 1);
      }
    },
  ],
  ships: [
    (pen) => { dusk(pen, 0.42, '#4a4a64', '#f0a870'); water(pen, 108, '#f2b27c'); },
    (pen) => {
      for (const [x, s] of [[20, 1], [84, 1.15], [148, 1]] as const) {
        const y = 172;
        dot(pen, 'rgba(12,12,18,0.5)', x, y + 4, 30 * s, 5);
        line(pen, '#2a2024', 2.4 * s, [x, y - 8], [x, y - 82 * s]);
        // Sails full of the last light.
        area(pen, '#e8d8bc', [x - 21 * s, y - 76 * s], [x + 19 * s, y - 76 * s], [x + 24 * s, y - 47 * s], [x - 17 * s, y - 45 * s]);
        area(pen, '#cbb190', [x - 24 * s, y - 43 * s], [x + 23 * s, y - 44 * s], [x + 28 * s, y - 14 * s], [x - 19 * s, y - 12 * s]);
        area(pen, '#a88a70', [x + 6 * s, y - 76 * s], [x + 19 * s, y - 76 * s], [x + 24 * s, y - 47 * s], [x + 10 * s, y - 46 * s]);
        area(pen, '#c8543a', [x, y - 90 * s], [x + 15 * s, y - 87 * s], [x, y - 83 * s]);
        area(pen, '#3a2622', [x - 27 * s, y - 13 * s], [x + 30 * s, y - 13 * s], [x + 20 * s, y + 4 * s], [x - 19 * s, y + 4 * s]);
        line(pen, '#7a4c34', 2 * s, [x - 26 * s, y - 10 * s], [x + 28 * s, y - 10 * s]);
      }
    },
    (pen) => {
      // The quay, and people who go aboard.
      down(pen, 208, 48, [0, '#4a4044'], [0.12, '#2a262c'], [1, '#121116']);
      for (let i = 0; i < 13; i++) soldier(pen, 6 + i * 15 + chance(i, 8) * 5, 212 + chance(i, 9) * 8, 1.35 + chance(i, 10) * 0.4, i % 3 ? '#17141a' : '#262028');
      for (const x of [34, 110, 180]) { pen.fillStyle = '#0d0c10'; pen.fillRect(x, 196, 8, 22); pen.fillRect(x - 2, 194, 12, 5); }
    },
  ],
  sea: [
    (pen) => { dusk(pen, 0.42, '#3a4256', '#b8a090'); water(pen, 108, '#b4b8c0'); },
    (pen) => { for (let i = 0; i < 7; i++) { const x = 12 + i * 28; line(pen, 'rgba(18,18,26,0.85)', 3.4, [x, 190], [x + 2, 158 + (i % 3) * 9]); dot(pen, 'rgba(190,196,206,0.35)', x, 190, 7, 1.6); } },
    (pen) => {
      down(pen, 208, 48, [0, '#4a4a52'], [0.12, '#282a32'], [1, '#111216']);
      // Only the ropes that nobody ties.
      for (const x of [34, 86, 138, 186]) { pen.fillStyle = '#0d0e12'; pen.fillRect(x, 196, 8, 22); pen.fillRect(x - 2, 194, 12, 5); line(pen, '#6a5c4c', 2.2, [x + 4, 202], [x - 6, 214], [x - 4, 230], [x - 14, 238]); }
    },
  ],
  wings: [
    (pen) => { down(pen, 0, H, [0, '#2a2438'], [0.45, '#6a3c44'], [0.72, '#d8703a'], [0.8, '#40282c'], [1, '#17141a']); for (const x of [40, 104, 168]) smoke(pen, x, 190, 1.4, x); roofs(pen, 214, 20, '#1c181e', '#2a2026', 50, '#ff9a40'); },
    (pen) => {
      // They come down head first, with their fire behind them. This layer goes round and round, so nothing crosses its edge.
      for (const [x, y, s, turn] of [[26, 74, 1, 0.3], [76, 188, 1.25, -0.25], [122, 60, 1.1, 0.15], [164, 150, 1, -0.4], [40, 214, 0.75, 0.2], [100, 132, 0.8, 0.45]] as const) {
        pen.save();
        pen.translate(x, y);
        pen.rotate(turn);
        pen.scale(s, s);
        const tail = pen.createLinearGradient(0, -52, 0, 0);
        tail.addColorStop(0, 'rgba(240,110,40,0)');
        tail.addColorStop(1, 'rgba(255,170,70,0.95)');
        area(pen, '#000', [0, 0]);
        pen.fillStyle = tail;
        pen.beginPath(); pen.moveTo(-9, 0); pen.quadraticCurveTo(-7, -26, 2, -52); pen.quadraticCurveTo(9, -24, 9, 0); pen.fill();
        for (const side of [-1, 1]) {
          area(pen, '#f4e6d0', [side * 2, -2], [side * 13, -17], [side * 25, -24], [side * 21, -14], [side * 23, -10], [side * 16, -6], [side * 16, -1], [side * 9, 1], [side * 3, 5]);
          flame(pen, side * 20, -14, 0.75);
        }
        area(pen, '#2a1a1c', [-3.4, -9], [3.4, -9], [2.6, 8], [-2.6, 8]);
        dot(pen, '#2a1a1c', 0, 11, 3.2);
        line(pen, '#2a1a1c', 1.8, [-2, 6], [-8, 14]);
        line(pen, '#2a1a1c', 1.8, [2, 6], [7, 15]);
        pen.restore();
      }
    },
    (pen) => { for (let i = 0; i < 46; i++) dot(pen, i % 3 ? '#ff9c3c' : '#ffdf90', chance(i, 11) * W, 4 + chance(i, 12) * (H - 8), 0.8 + chance(i, 13) * 1.5); },
  ],
  wood: [
    (pen) => { dusk(pen, 0.42, '#46505a', '#c8a878'); roofs(pen, 134, 26, '#3a343a', '#4a3a3c', 60); },
    (pen) => {
      roofs(pen, 190, 26, '#5a4c48', '#7a4a3a', 70);
      // Trees as high as the houses stand in the street, and break the roofs.
      for (const [x, s] of [[14, 1], [62, 1.2], [112, 1.05], [160, 1.25]] as const) {
        const y = 226;
        area(pen, '#2a1e18', [x - 7 * s, y], [x - 3 * s, y - 70 * s], [x + 4 * s, y - 70 * s], [x + 8 * s, y]);
        line(pen, '#2a1e18', 3.4 * s, [x, y - 46 * s], [x + 19 * s, y - 74 * s]);
        line(pen, '#2a1e18', 3 * s, [x, y - 52 * s], [x - 18 * s, y - 76 * s]);
        for (let i = 0; i < 26; i++) {
          const a = chance(i, x) * 6.3;
          const r = chance(i, x + 1) ** 0.6 * 24 * s;
          dot(pen, ['#1e3a26', '#2c5230', '#3e6a38', '#5a8444'][i < 9 ? 0 : i < 17 ? 1 : i < 23 ? 2 : 3]!, x + Math.cos(a) * r - i * 0.12, y - 88 * s + Math.sin(a) * r * 0.85 - i * 0.6, (11 - i * 0.26) * s);
        }
      }
    },
    (pen) => {
      down(pen, 226, 30, [0, 'rgba(38,32,34,0.9)'], [1, '#141216']);
      // Roots over the stones, and eyes in the dark between them.
      for (let i = 0; i < 8; i++) { const x = i * 26 - 4; pen.strokeStyle = '#1a120f'; pen.lineWidth = 5; pen.beginPath(); pen.moveTo(x, 256); pen.quadraticCurveTo(x + 8, 224, x + 27, 246); pen.stroke(); }
      for (const x of [26, 74, 128, 172]) for (const o of [0, 6]) dot(pen, '#ffd46a', x + o, 238, 1.5);
    },
  ],
  steps: [
    (pen) => {
      down(pen, 0, H, [0, '#5a5264'], [0.5, '#b08a7a'], [1, '#6a5c60']);
      // The front of the church: pillars, and doors that stand open.
      pen.fillStyle = '#8a7e7c';
      pen.fillRect(0, 34, W, 110);
      for (let x = -4; x < W; x += 32) { pen.fillStyle = '#2a2228'; pen.beginPath(); pen.arc(x + 20, 78, 9, Math.PI, 0); pen.lineTo(x + 29, 144); pen.lineTo(x + 11, 144); pen.fill(); pen.fillStyle = '#e0b060'; pen.fillRect(x + 16, 104, 8, 40); pen.fillStyle = '#b8aaa2'; pen.fillRect(x, 44, 8, 100); pen.fillStyle = '#6e6264'; pen.fillRect(x + 6, 44, 2, 100); }
      pen.fillStyle = '#c2b4aa';
      pen.fillRect(0, 34, W, 9);
    },
    (pen) => {
      // Row over row, close together, hands on their knees. Not one has a weapon.
      for (let row = 0; row < 5; row++) {
        const y = 148 + row * 18;
        const s = 1 + row * 0.13;
        pen.fillStyle = ['#a89c98', '#9e928f', '#948886', '#8a7e7e', '#807476'][row]!;
        pen.fillRect(0, y, W, 40);
        pen.fillStyle = '#5a5056';
        pen.fillRect(0, y, W, 1.6);
        for (let i = 0, x = -6 + (row % 2) * 7; x < W + 8; i++, x += 13.5 * s) {
          const grey = ['#5f646c', '#4f545d', '#6d727a'][Math.floor(chance(i, row + 20) * 3)]!;
          area(pen, '#2c2e35', [x - 6 * s, y + 9 * s], [x - 5 * s, y - 6 * s], [x + 5 * s, y - 6 * s], [x + 6 * s, y + 9 * s]);
          area(pen, grey, [x - 4.8 * s, y + 8 * s], [x - 4.2 * s, y - 5.6 * s], [x + 4.2 * s, y - 5.6 * s], [x + 4.8 * s, y + 8 * s]);
          dot(pen, '#2c2e35', x, y - 9.4 * s, 4 * s);
          dot(pen, ['#d8b094', '#b88868', '#e4c4a8'][Math.floor(chance(i, row + 30) * 3)]!, x, y - 9 * s, 3 * s);
          dot(pen, ['#4a3428', '#2a2224', '#8a8078'][Math.floor(chance(i, row + 40) * 3)]!, x, y - 11.2 * s, 3.1 * s, 1.9 * s);
        }
      }
    },
    (pen) => { for (let i = 0; i < 6; i++) { const x = 10 + i * 36; area(pen, '#24262c', [x - 14, 256], [x - 11, 234], [x + 11, 234], [x + 14, 256]); area(pen, '#6a6f78', [x - 12, 256], [x - 9.5, 236], [x + 9.5, 236], [x + 12, 256]); dot(pen, '#24262c', x, 226, 8.4); dot(pen, i % 2 ? '#5a4030' : '#8c8278', x, 226, 7); } },
  ],
};

// One sheet for all slits of a page, for as long as one of them is there.
let sheet: THREE.CanvasTexture | null = null;
let users = 0;
function drawn(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: W * VIEWS.length, height: H * LAYERS });
  const pen = c.getContext('2d')!;
  VIEWS.forEach((name, x) => DRAW[name].forEach((paint, y) => {
    pen.save();
    pen.beginPath();
    pen.rect(x * W, y * H, W, H);
    pen.clip();
    pen.translate(x * W, y * H);
    paint(pen);
    pen.restore();
  }));
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  map.flipY = false;
  return map;
}

export const slitView: Builder = (p) => {
  const k = kit();
  const size = p.w > 1 ? 1.25 : 1;
  const all = new THREE.Group();
  all.scale.setScalar(size);
  k.object.add(all);
  const stone = tintOf(p.color, '#4a505c');

  // ---- the stones round it ----
  const parts = new Parts();
  const how = { grain: 'stone', line: 0.016, foot: 0.1 } as const;
  const tone = (n: number) => `#${new THREE.Color(stone).multiplyScalar(0.8 + chance(n, 3) * 0.5).getHexString()}`;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) parts.box(tone(i + s * 5), [0.13 + (i % 2) * 0.06, 0.56, 0.12], [s * (0.485 + (i % 2) * 0.025), 0.42 + i * 0.575, 0.05], how);
  parts.box(tone(20), [1.12, 0.12, 0.22], [0, 0.3, 0.09], how);
  parts.box(tone(21), [1.22, 0.15, 0.15], [0, 2.14, 0.06], how);
  k.mesh(parts.geometry(), k.keep(paintedSkin()).material, 0, 0, 0, all);

  // ---- the hole: its depth is reckoned for each dot from where the eye is, so that a flat wall has a deep slit ----
  users++;
  const map = (sheet ??= drawn());
  const shape = k.keep(new THREE.BufferGeometry());
  const [a, y0, y1] = [0.44, 0.41, 2.15];
  shape.setAttribute('position', new THREE.Float32BufferAttribute([-a, y0, 0.03, a, y0, 0.03, a, y1, 0.03, -a, y1, 0.03, -0.34, 0.015, 0.12, -0.62, 0.015, 1.75, 0.62, 0.015, 1.75, 0.34, 0.015, 0.12], 3));
  // The second one is the light on the floor.
  shape.setAttribute('aFloor', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0], 2));
  shape.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const uniforms = { map: { value: map }, uCell: { value: 0 }, uTime: { value: 0 }, uMove: { value: new THREE.Vector4() }, uGlow: { value: new THREE.Color() }, uStone: { value: new THREE.Color(stone) } };
  const material = k.keep(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `attribute vec2 aFloor; varying vec2 vFloor; varying vec3 vAt; varying vec3 vWay; varying float vIsFloor;
      void main() {
        vFloor = aFloor; vAt = position; vIsFloor = position.y < 0.1 ? 1.0 : 0.0;
        vWay = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform sampler2D map; uniform float uCell; uniform float uTime; uniform vec4 uMove; uniform vec3 uGlow; uniform vec3 uStone;
      varying vec2 vFloor; varying vec3 vAt; varying vec3 vWay; varying float vIsFloor;
      const float DEEP = 0.5;
      vec4 layer(float n, vec2 at) {
        vec2 uv = clamp(at, vec2(0.004), vec2(0.996));
        return texture2D(map, vec2((uCell + uv.x) / ${VIEWS.length}.0, (n + uv.y) / ${LAYERS}.0));
      }
      void main() {
        vec3 c;
        float alpha = 1.0;
        if (vIsFloor > 0.5) {
          float side = smoothstep(0.0, 0.22, vFloor.x) * smoothstep(1.0, 0.78, vFloor.x);
          c = uGlow; alpha = side * smoothstep(1.0, 0.25, vFloor.y) * 0.3;
        } else {
          vec2 go = vWay.xy / max(0.05, -vWay.z);
          vec2 step = go * DEEP;
          // The sides, the roof and the sill come together toward the slit.
          float right = (0.44 - vAt.x) / max(0.0001, step.x + 0.14), left = (0.44 + vAt.x) / max(0.0001, 0.14 - step.x);
          float top = (2.15 - vAt.y) / max(0.0001, step.y + 0.07), low = (vAt.y - 0.41) / max(0.0001, 0.17 - step.y);
          if (step.x + 0.14 <= 0.0) right = 9.0; if (0.14 - step.x <= 0.0) left = 9.0; if (step.y + 0.07 <= 0.0) top = 9.0; if (0.17 - step.y <= 0.0) low = 9.0;
          float s = min(min(right, left), min(top, low));
          vec2 at = vAt.xy + step;
          float point = 2.08 - max(0.0, abs(at.x) - 0.02) * 0.9;
          if (s >= 1.0 && at.y < point) {
            // Outside. What is farther moves more against the slit.
            vec2 aim = clamp(go, vec2(-1.1), vec2(1.1));
            vec2 uv = vec2(0.5 + at.x / 1.5, 1.0 - (at.y - 0.36) / 1.86);
            vec2 far = vec2(aim.x, -aim.y * 0.35) / 1.5;
            vec3 sky = layer(0.0, uv + far * 0.4 - vec2(0.0, 0.03)).rgb;
            vec2 m = uv + far * 0.24 + vec2(sin(uTime * 0.7) * uMove.x, 0.0);
            m.y = uMove.y > 0.0 ? fract(m.y - uTime * uMove.y) : m.y + sin(uTime * 0.9 + m.x * 9.0) * uMove.x;
            vec4 mid = layer(1.0, m);
            vec2 n = uv + far * 0.08;
            if (uMove.z > 0.0) n.y = fract(n.y - uTime * uMove.z + sin(n.x * 20.0) * 0.01);
            vec4 near = layer(2.0, n);
            c = mix(sky, mid.rgb, mid.a);
            c = mix(c, near.rgb, near.a);
            // Fire is never still.
            float hot = smoothstep(0.25, 0.7, c.r - c.b) * smoothstep(0.4, 0.9, c.r);
            c *= 1.0 + hot * uMove.w * (sin(uTime * 7.0 + at.x * 9.0) * 0.5 + sin(uTime * 11.3 + at.y * 7.0) * 0.5) * 0.22;
          } else {
            float deep = clamp(s, 0.0, 1.0);
            vec3 on = vAt + vec3(step * deep, 0.0);
            // The cut stone of the reveal: courses, and the light from outside on what is near the slit.
            float course = smoothstep(0.02, 0.0, abs(fract(on.y * 2.33 + 0.1) - 0.5) - 0.475) ;
            float face = s >= 1.0 ? 0.5 : s == low ? 1.5 : s == top ? 0.35 : s == left ? 0.95 : 0.75;
            c = uStone * face * mix(0.5, 0.42, 1.0 - course) + uGlow * pow(deep, 3.0) * (s >= 1.0 ? 0.12 : 0.7) * face * 0.75;
            c *= 0.12 + 0.88 * smoothstep(0.0, 0.5, deep);
          }
        }
        // Strong in color, and never quite white: dark places have an air that takes the one and adds to the other.
        c = clamp(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.45), 0.0, 0.56);
        gl_FragColor = vec4(c, alpha);
        #include <colorspace_fragment>
      }`,
  }));
  const view = k.mesh(shape, material, 0, 0, 0, all);
  view.renderOrder = 1;
  const start = [...(p.text ?? 'walls')].reduce((n, c) => n + c.charCodeAt(0), 0) % 17;
  const named = (word: string | undefined) => VIEWS.find((v) => v === word);
  const show = (is: string | undefined) => {
    const now = named(is) ?? named(p.text) ?? 'walls';
    uniforms.uCell.value = VIEWS.indexOf(now);
    uniforms.uGlow.value.set(LIGHT[now]);
    // How much the middle sways, how fast it and what is near falls, and whether there is fire.
    uniforms.uMove.value.set(now === 'ships' ? 0.006 : now === 'wood' ? 0.0025 : 0, now === 'wings' ? 0.1 : 0, now === 'wings' ? 0.17 : 0, now === 'walls' || now === 'wings' ? 1 : 0);
  };
  show(undefined);
  uniforms.uTime.value = start;
  return {
    object: k.object, state: show,
    frame(second, moving) { if (moving) uniforms.uTime.value = start + second; },
    dispose() { k.dispose(); if (--users === 0) { sheet?.dispose(); sheet = null; } },
  };
};

/**
 * Two grey points in the face of each who sleeps and looks at somebody. One draw for all; at most 8 of them. Where the eyes of a figure are
 * is said here once, for the crowds too.
 */
import * as THREE from 'three';
import { sideSeen } from '../core/facing.js';

const MOST = 8;
/** The eyes of people, in hundredths of their height: how far before the middle, how high, how far to each side. Small and stout ones have a larger and lower head. */
const EYES = { tall: [14.3, 76.7, 4.2], short: [17, 72.2, 5.2] } as const;
/** From how far above a photo is taken (`STANDING` of core/spriteSheet.ts). */
const DOWN = 0.2;
export interface Eye { /** To the right on the picture, and up from the soles, in heights of the figure. */ across: number; up: number }
/** Where one sees the eyes from this of the eight sides: from the front and from half in front. */
export function eyesFrom(side: number, short: boolean): Eye[] {
  const [x, y, z] = EYES[short ? 'short' : 'tall'];
  const turn = (((side % 8) + 8) % 8) * (Math.PI / 4);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  if (cos < 0.1) return [];
  return [1, -1].map((s) => ({ across: (x * sin - s * z * cos) / 100, up: (y * Math.cos(DOWN) - (x * cos + s * z * sin) * Math.sin(DOWN)) / 100 }));
}
export const isShort = (build: string | undefined) => build === 'small' || build === 'stout';

/** One who looks: where the soles are, the way to which the body looks, and how high the figure is. */
export interface Face { x: number; y: number; z: number; looks: { x: number; y: number }; tall: number; short: boolean }

/** A point with a dark rim, so that it is seen in a pale face too. Never smaller than so many dots of the picture. */
export const POINT = { wide: 0.042, dots: 2.4, light: '#d3d9df', dark: '#23262c' } as const;

export function greyEyes() {
  const shape = new THREE.BufferGeometry();
  const at = new THREE.BufferAttribute(new Float32Array(MOST * 6), 3);
  shape.setAttribute('position', at);
  const uniforms = { uShare: { value: 0 }, uHigh: { value: 1 }, uLight: { value: new THREE.Color(POINT.light) }, uDark: { value: new THREE.Color(POINT.dark) } };
  const skin = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `uniform float uHigh; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = max(${(POINT.dots * 2).toFixed(1)}, ${(POINT.wide * 1.5).toFixed(3)} * projectionMatrix[1][1] * uHigh * 0.5 / -p.z); }`,
    fragmentShader: 'uniform float uShare; uniform vec3 uLight, uDark; void main() { float d = length(gl_PointCoord * 2.0 - 1.0); if (d > 1.0) discard; gl_FragColor = vec4(mix(uLight, uDark, smoothstep(0.55, 0.85, d)), uShare * (1.0 - smoothstep(0.6, 1.0, d)));\n#include <colorspace_fragment>\n}',
  });
  const object = new THREE.Points(shape, skin);
  object.frustumCulled = false;
  object.visible = false;
  object.renderOrder = 1;
  let who: readonly Face[] = [];
  let share = 0;
  const size = new THREE.Vector2();
  object.onBeforeRender = (renderer, _s, camera) => {
    uniforms.uHigh.value = renderer.getDrawingBufferSize(size).y;
    let n = 0;
    for (const w of who.slice(0, MOST)) {
      // The figures are pictures that face the camera: the points lie on that picture, a little before it.
      const [dx, dy] = [camera.position.x - w.x, camera.position.z - w.y];
      const long = Math.hypot(dx, dy) || 1;
      for (const eye of eyesFrom(sideSeen(w.looks, { x: dx, y: dy }), w.short)) {
        const right = eye.across * w.tall;
        at.setXYZ(n++, w.x + (dx * 0.04 + dy * right) / long, w.z + eye.up * w.tall, w.y + (dy * 0.04 - dx * right) / long);
      }
    }
    at.needsUpdate = true;
    shape.setDrawRange(0, n);
  };
  const show = () => { object.visible = who.length > 0 && share > 0; uniforms.uShare.value = share; };
  return {
    object,
    /** Whose faces these are now. */
    set(list: readonly Face[]) { who = list; show(); },
    /** `turned`: how far they have turned, 0 to 1; the points come at the end of it. */
    turned(turned: number) { share = Math.max(0, turned * 2 - 1); show(); },
    dispose() { shape.dispose(); skin.dispose(); },
  };
}

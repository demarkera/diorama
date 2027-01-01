/**
 * A thin dome of gold light over a town; may stand outside the map, and all may walk through it. `text`: from its middle to its foot, 3 to 18
 * squares; it is as high. It is woven of two kinds of threads that wind up to its crown; between them are panes, some mended, some gone. Its foot
 * is a line of gold on the stones, as high as a knee. States: `strong` (without a word), `noon` (all panes whole, waves go up), `thin` (many panes
 * gone, those that are left flicker slowly). It is awake: it keeps its color in a quiet place, and a figure in it keeps his own. One draw.
 */
import * as THREE from 'three';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';
import { VEIL } from '../stillVeil.js';

/** What a corner belongs to. */
const [SHELL, LINE, FLOOR, SPARK] = [0, 1, 2, 3];
const [AROUND, UP, SPARKS] = [48, 11, 44];
/** How strong, how many of its panes are gone, how much of the noon. */
const STATES: Record<string, [number, number, number]> = { thin: [0.62, 0.5, 0], strong: [0.8, 0.1, 0], noon: [1.12, -0.3, 1] };

const VERTEX = `
attribute float aKind; attribute vec3 aMore;
uniform float uTime; uniform float uWide;
varying float vKind; varying vec3 vMore; varying vec3 vWay; varying vec3 vEye; varying float vFar;
void main() {
  vKind = aKind; vMore = aMore;
  vec3 p = position;
  float born = 0.0;
  if (aKind > 2.5) {
    // A spark: it goes up along the shell and turns a little with the threads.
    born = fract(uTime * (0.045 + aMore.y * 0.04) + aMore.z);
    float up = born * (0.3 + aMore.y * 0.5);
    float turn = aMore.x * 6.2832 + up * 0.9;
    p = vec3(cos(turn) * cos(up), sin(up), sin(turn) * cos(up)) * uWide * 0.995;
    vMore = vec3(position.xy, sin(born * 3.1416));
  }
  vWay = normalize(mat3(modelMatrix) * p);
  vec4 at = modelMatrix * vec4(p, 1.0);
  vEye = cameraPosition - at.xyz;
  vec4 seen = viewMatrix * at;
  vFar = length(seen.xyz);
  if (aKind > 2.5) seen.xy += position.xy * max(0.07, vFar * 0.0042) * (0.6 + aMore.y);
  gl_Position = projectionMatrix * seen;
}`;
const FRAGMENT = `
uniform float uTime; uniform float uThreads; uniform float uPower; uniform float uGone; uniform float uNoon; uniform float uWide; uniform vec3 uGold;
varying float vKind; varying vec3 vMore; varying vec3 vWay; varying vec3 vEye; varying float vFar;
float chance(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/** A thread where n is whole: its core, and the light round it. */
vec2 thread(float n, float wide) {
  float off = abs(fract(n + 0.5) - 0.5);
  float px = max(fwidth(n), 0.00001);
  return vec2(1.0 - smoothstep(max(wide, px * 0.5), max(wide, px * 0.5) + px, off), exp(-off * 11.0)) * (1.0 - smoothstep(0.16, 0.42, px));
}
void main() {
  vec3 pale = mix(uGold, vec3(1.0, 0.985, 0.88), 0.72);
  vec3 deep = uGold * vec3(0.9, 0.74, 0.5);
  vec3 ink = uGold;
  float a = 0.0;
  if (vKind < 0.5) {
    float up = clamp(vMore.y, 0.0, 0.9995);
    // Stretched so that a pane keeps its form up to the crown.
    float high = 0.5 * log((1.0 + up) / (1.0 - up)) * uThreads / 6.2832;
    float around = vMore.x * uThreads;
    // Spun by hand: no thread is quite straight, and they breathe.
    float turn = vMore.x * 6.2832;
    vec2 at = vec2(around + high + 0.13 * sin(turn * 5.0 + high * 1.7 + uTime * 0.16) + 0.05 * sin(turn * 11.0 - high * 2.6),
      around - high + 0.13 * sin(turn * 4.0 - high * 1.9 - uTime * 0.13) + 0.05 * sin(turn * 13.0 + high * 2.3));
    vec2 pane = floor(at);
    vec2 id = vec2(pane.x - pane.y, mod(pane.x, uThreads));
    vec2 in_ = fract(at) - 0.5;
    float own = chance(id);
    float other = chance(id + 41.0);
    float slow = 0.5 + 0.5 * sin(uTime * (0.35 + other * 0.8) + own * 40.0);
    // A pane goes from its middle outward; those that will go next are the ones that flicker.
    float whole = smoothstep(0.0, 0.12, own - uGone + 0.1 * (slow - 0.5) - (0.5 - max(abs(in_.x), abs(in_.y))) * 0.12 * step(own, uGone + 0.2));
    float near = exp(-vMore.y * uWide * 0.3);
    float rim = pow(1.0 - abs(dot(normalize(vEye), vWay)), 2.5);
    // Light gathers at the edges of a pane, as in old glass.
    float edge = pow(max(abs(in_.x), abs(in_.y)) * 2.0, 2.5);
    float fill = (0.05 + own * 0.09 + edge * 0.13 + slow * 0.03 + near * 0.17) * whole + rim * 0.36;
    // Mended: sewn with finer threads, one way.
    float mended = step(0.74, other) * whole;
    float seam = mended * thread((other > 0.87 ? at.x : at.y) * 6.0, 0.07).x * 0.24;
    // Every thread has its own strength.
    vec2 one = thread(at.x, 0.011) * (0.45 + 0.55 * chance(vec2(mod(floor(at.x + 0.5), uThreads), 5.0)));
    vec2 two = thread(at.y, 0.011) * (0.45 + 0.55 * chance(vec2(mod(floor(at.y + 0.5), uThreads), 9.0)));
    // Light runs up along the threads.
    float run = pow(0.5 + 0.5 * sin(high * 2.2 - uTime * 0.5 + around * 0.7), 6.0);
    float lines = max(one.x, two.x) * (0.42 + near * 0.35 + run * 0.4);
    float halo = max(one.y, two.y) * (0.1 + run * 0.14);
    float knot = one.y * two.y;
    float wave = uNoon * exp(-pow((vMore.y - fract(uTime * 0.11) * 1.25) * 7.0, 2.0));
    a = (fill + (halo + seam) * (0.35 + 0.65 * whole) + knot * 0.3) * (1.0 + wave * 1.1);
    ink = mix(deep, uGold, clamp(0.45 + own * 0.4 + near * 0.3 + wave, 0.0, 1.0));
    float bright = clamp(lines + knot * 0.55, 0.0, 1.0);
    ink = mix(ink, pale, clamp(bright * (0.55 + run * 0.4) + wave * 0.35, 0.0, 1.0));
    a = max(a, bright * (0.7 + 0.3 * wave)) * uPower;
    a *= smoothstep(2.0, 8.0, vFar);
  } else if (vKind < 1.5) {
    // The line: a low wall of light that is brightest on the stones; its upper edge is never quite still.
    float turn = vMore.x * 6.2832;
    float top = 0.4 + 0.07 * sin(turn * 9.0 + uTime * 0.8) + 0.06 * sin(turn * 23.0 - uTime * 1.1) + 0.1 * uNoon;
    float over = max(0.0, vMore.y) / top;
    float body = pow(max(0.0, 1.0 - over), 1.3);
    float stands = 0.75 + 0.25 * sin(turn * uWide * 5.0 + sin(turn * 31.0 + uTime * 0.5) * 2.0);
    a = clamp(body * stands * 1.15, 0.0, 1.0) * min(1.0, 0.35 + uPower * 0.75);
    ink = mix(uGold, pale, smoothstep(0.35, 0.95, body));
    a *= smoothstep(0.8, 3.0, vFar);
  } else if (vKind < 2.5) {
    // On the ground: the line itself, and its light on the stones, more of it inside.
    float off = vMore.y;
    float core = 1.0 - smoothstep(0.05, 0.05 + max(0.05, fwidth(off)), abs(off));
    float light = pow(max(0.0, 1.0 - (off < 0.0 ? -off / 2.6 : off / 1.3)), 2.0);
    a = max(core * 0.95, light * 0.5) * min(1.0, 0.3 + uPower * 0.8);
    ink = mix(uGold, pale, core);
  } else {
    a = pow(max(0.0, 1.0 - length(vMore.xy)), 1.6) * vMore.z * min(1.0, uPower * 1.3);
    ink = mix(uGold, pale, 0.7);
    a *= smoothstep(2.0, 5.0, vFar);
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(ink, min(a, 0.96));
}`;

function woven(wide: number): THREE.BufferGeometry {
  const [places, kinds, more]: [number[], number[], number[]] = [[], [], []];
  const corner = (kind: number, at: [number, number, number], m: [number, number, number]) => { places.push(...at); kinds.push(kind); more.push(...m); };
  /** A band round the middle; `row`: what its lower and its upper edge are. */
  const band = (kind: number, row: (r: 0 | 1) => { r: number; y: number; tell: number }) => {
    const [low, top] = [row(0), row(1)];
    for (let i = 0; i < AROUND; i++) {
      const put = (n: number, e: typeof low) => { const a = (n / AROUND) * Math.PI * 2; corner(kind, [Math.cos(a) * e.r, e.y, Math.sin(a) * e.r], [n / AROUND, e.tell, 0]); };
      put(i, low); put(i, top); put(i + 1, low);
      if (top.r > 0.001) { put(i + 1, low); put(i, top); put(i + 1, top); }
    }
  };
  for (let n = 0; n < UP; n++) band(SHELL, (r) => { const a = ((n + r) / UP) * (Math.PI / 2); return { r: n + r === UP ? 0 : Math.cos(a) * wide, y: Math.sin(a) * wide, tell: Math.sin(a) }; });
  // It goes a little into the ground, for water that lies lower than the stones.
  band(LINE, (r) => ({ r: wide, y: r ? 0.7 : -0.5, tell: r ? 0.7 : -0.5 }));
  band(FLOOR, (r) => ({ r: wide - (r ? 0 : 2.6), y: 0.035, tell: r ? 0 : -2.6 }));
  band(FLOOR, (r) => ({ r: wide + (r ? 1.3 : 0), y: 0.035, tell: r ? 1.3 : 0 }));
  for (let i = 0; i < SPARKS; i++) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) corner(SPARK, [x, y, 0], [chance(i, 1), chance(i, 2), chance(i, 3)]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kinds, 1));
  g.setAttribute('aMore', new THREE.Float32BufferAttribute(more, 3));
  return g;
}

export const goldDome: Builder = (p) => {
  const k = kit();
  const wide = Math.min(18, Math.max(3, Number(p.text) || p.w));
  const uniforms = {
    uTime: { value: 0 }, uWide: { value: wide }, uThreads: { value: Math.round(Math.min(28, 10 + wide)) },
    uPower: { value: 0 }, uGone: { value: 0 }, uNoon: { value: 0 }, uGold: { value: new THREE.Color(tintOf(p.color, '#f7bd3e')).convertLinearToSRGB() },
  };
  const skin = k.keep(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const dome = k.mesh(woven(wide), skin);
  dome.frustumCulled = false;
  // After the veil and before the figures: he who stands behind it is seen through it, he who stands in it is not gilded.
  dome.renderOrder = VEIL + 0.5;
  const all = [fade(1.5, (now) => { uniforms.uPower.value = now; }), fade(2, (now) => { uniforms.uGone.value = now; }), fade(1.2, (now) => { uniforms.uNoon.value = now; })];
  return {
    object: k.object,
    state(is) { const to = STATES[is ?? 'strong'] ?? STATES.strong!; all.forEach((f, i) => f.to(to[i]!)); },
    frame(second, moving) {
      for (const f of all) f.frame(second, moving);
      if (moving) uniforms.uTime.value = second;
    },
    dispose: k.dispose,
  };
};

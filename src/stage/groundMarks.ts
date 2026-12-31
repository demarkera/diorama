/**
 * What the ground of a fight is, square by square: `light` a pale wash with small dots · `asleep` grey with small crosses · `dark` blue-black with
 * slanted lines · `next` only the edge, dashed, with arrows inward. Each has a pattern, so that no color has to be told apart. All in one draw,
 * two triangles to a square; it lies on the ground, so whoever stands there stays as bright as they are.
 */
import * as THREE from 'three';

export type GroundKind = 'light' | 'asleep' | 'dark' | 'next';
export interface GroundCell { x: number; y: number }
export type GroundCells = Partial<Record<GroundKind, GroundCell[]>>;
const KINDS: GroundKind[] = ['light', 'asleep', 'dark', 'next'];
/** A light that goes out, and a dark that comes, take half a second. */
const FADE = 0.5;

const VERTEX = `
attribute vec4 aSquare; attribute vec2 aLife;
varying vec2 vAt; varying float vKind; varying float vSides; varying vec2 vLife;
void main() { vAt = aSquare.xy; vKind = aSquare.z; vSides = aSquare.w; vLife = aLife; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAGMENT = `
uniform float uTime; uniform float uFade;
varying vec2 vAt; varying float vKind; varying float vSides; varying vec2 vLife;
float dot_; // a dot of the screen, in squares
float line(float d, float wide) { return 1.0 - smoothstep(wide - dot_ * 0.5, wide + dot_ * 0.5, d); }
vec4 over(vec4 a, vec4 b) { float all = a.a + b.a * (1.0 - a.a); return vec4((a.rgb * a.a + b.rgb * b.a * (1.0 - a.a)) / max(all, 0.0001), all); }
float bit(float n) { return mod(floor((vSides + 0.5) / n), 2.0); }
void main() {
  vec2 f = fwidth(vAt);
  dot_ = max(max(f.x, f.y), 0.0001);
  // Far off a pattern would only flicker: the wash and the edge are left.
  float fine = 1.0 - smoothstep(0.05, 0.13, dot_);
  vec4 sides = vec4(vAt.y, 1.0 - vAt.y, vAt.x, 1.0 - vAt.x) + (1.0 - vec4(bit(1.0), bit(2.0), bit(4.0), bit(8.0))) * 9.0;
  float edge = min(min(sides.x, sides.y), min(sides.z, sides.w));
  vec4 c;
  if (vKind < 0.5) {
    c = vec4(0.93, 0.97, 1.0, 0.25);
    vec2 g = fract(vAt * 3.0) - 0.5;
    c = over(vec4(1.0, 1.0, 1.0, 0.85 * fine * line(length(g) / 3.0, 0.028)), c);
    c = over(vec4(0.13, 0.19, 0.25, 0.55 * line(edge, 0.075)), c);
    c = over(vec4(0.97, 0.99, 1.0, 0.95 * line(edge, 0.045)), c);
  } else if (vKind < 1.5) {
    c = vec4(0.62, 0.64, 0.67, 0.3);
    vec2 g = abs(fract(vAt * 2.0) - 0.5) / 2.0;
    float cross_ = max(line(g.x, 0.016) * line(g.y, 0.075), line(g.y, 0.016) * line(g.x, 0.075));
    c = over(vec4(0.92, 0.93, 0.95, 0.8 * fine * cross_), c);
    c = over(vec4(0.1, 0.1, 0.12, 0.6 * line(edge, 0.085)), c);
    c = over(vec4(0.74, 0.76, 0.79, 0.95 * line(edge, 0.05)), c);
  } else if (vKind < 2.5) {
    c = vec4(0.035, 0.05, 0.14, 0.5);
    float s = abs(fract((vAt.x + vAt.y) * 3.0) - 0.5) / 3.0 * 0.7071;
    c = over(vec4(0.46, 0.53, 0.86, 0.42 * fine * line(s, 0.014)), c);
    c = over(vec4(0.5, 0.57, 0.92, 0.75 * line(edge, 0.035)), c);
  } else {
    // The dashes run along the side that is the edge; an arrow stands in the middle of each, its point inward.
    float along = min(sides.x, sides.y) < min(sides.z, sides.w) ? vAt.x : vAt.y;
    float dash = line(abs(fract(along * 2.0) - 0.5) / 2.0, 0.155);
    float in_ = edge;
    float arrow = in_ > 0.14 && in_ < 0.4 ? line(abs(along - 0.5), (0.4 - in_) * 0.62) : 0.0;
    float rim = in_ > 0.1 && in_ < 0.46 ? line(abs(along - 0.5), (0.46 - in_) * 0.66 + 0.02) : 0.0;
    c = vec4(0.04, 0.05, 0.14, 0.8 * max(line(edge, 0.115) * line(abs(fract(along * 2.0) - 0.5) / 2.0, 0.19), rim));
    c = over(vec4(0.66, 0.72, 1.0, max(dash * line(edge, 0.085), arrow)), c);
  }
  float there = clamp((uTime - vLife.x) / uFade, 0.0, 1.0) * (1.0 - clamp((uTime - vLife.y) / uFade, 0.0, 1.0));
  c.a *= there;
  if (c.a < 0.004) discard;
  gl_FragColor = c;
}`;

/** `z`: how high the ground of a square is. */
export function groundMarks(z: (c: GroundCell) => number) {
  const shape = new THREE.BufferGeometry();
  const uniforms = { uTime: { value: 0 }, uFade: { value: FADE } };
  const skin = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const object = new THREE.Mesh(shape, skin);
  object.frustumCulled = false;
  object.visible = false;
  object.renderOrder = 1;
  interface Square { x: number; y: number; kind: number; sides: number; from: number; to: number }
  let squares = new Map<string, Square>();
  let now = 0;
  let started = false;
  /** Some of them go out. */
  let fading = false;
  const NEVER = 1e6;
  const build = () => {
    const all = [...squares.values()];
    const [at, square, life]: [number[], number[], number[]] = [[], [], []];
    for (const s of all) {
      const up = z(s) + 0.003 + s.kind * 0.0015;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
        at.push(s.x + u, up, s.y + v);
        square.push(u, v, s.kind, s.sides);
        life.push(s.from, s.to);
      }
    }
    shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    shape.setAttribute('aSquare', new THREE.Float32BufferAttribute(square, 4));
    shape.setAttribute('aLife', new THREE.Float32BufferAttribute(life, 2));
    object.visible = all.length > 0;
  };
  return {
    object,
    set(cells: GroundCells) {
      const next = new Map<string, Square>();
      KINDS.forEach((name, kind) => {
        const list = cells[name] ?? [];
        const has = new Set(list.map((c) => `${c.x},${c.y}`));
        for (const { x, y } of list) {
          const free = (dx: number, dy: number) => (has.has(`${x + dx},${y + dy}`) ? 0 : 1);
          const was = squares.get(`${kind} ${x},${y}`);
          // What is there from the start is simply there.
          next.set(`${kind} ${x},${y}`, { x, y, kind, sides: free(0, -1) + free(0, 1) * 2 + free(-1, 0) * 4 + free(1, 0) * 8, from: was && was.to === NEVER ? was.from : started ? now : -9, to: NEVER });
        }
      });
      for (const [key, s] of squares) if (!next.has(key) && (s.to === NEVER || now - s.to < FADE)) next.set(key, { ...s, to: Math.min(s.to, now) });
      squares = next;
      fading = [...next.values()].some((s) => s.to !== NEVER);
      build();
    },
    frame(second: number, moving: boolean) {
      now = second;
      started = true;
      uniforms.uTime.value = second;
      uniforms.uFade.value = moving ? FADE : 0.001;
      if (!fading) return;
      const had = squares.size;
      for (const [key, s] of squares) if (second - s.to > FADE) squares.delete(key);
      if (squares.size === had) return;
      fading = [...squares.values()].some((s) => s.to !== NEVER);
      build();
    },
    dispose() { shape.dispose(); skin.dispose(); },
  };
}

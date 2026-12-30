/**
 * The photo of a figure. Its body is a small solid one; it is taken with a soft light, its own shadow, materials (cloth,
 * leather, metal, mail, skin, hair) and thin lines in the color of the part. All of that happens once for each photo: the
 * table still shows one flat picture.
 */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';

export const STUFF = {
  cloth: 0, leather: 1, metal: 2, mail: 3, skin: 4, hair: 5, eye: 6, glow: 7, /** Skin too, with a softer line between the fingers. */ hand: 4.3,
  /** Of creatures and things: said with `kit.as`, never guessed from a color. */
  fur: 8, hide: 9, scale: 10, feather: 11, wood: 12, stone: 13, leaf: 14, slime: 15,
  /** Painted metal, plastic, enamel: smooth, with a small soft highlight. */
  paint: 16,
} as const;
export type Stuff = keyof typeof STUFF;
/** The greys that steel, iron and tin are painted with, and the gold, brass and copper of coins and fittings: a shade of one of these is metal for sure. */
const METALS: Rgb[] = [[170, 178, 190], [214, 222, 232], [240, 245, 250], [150, 158, 170], [195, 204, 212], [188, 190, 198], [176, 184, 192], [184, 190, 198], [168, 176, 188], [166, 176, 190], [92, 97, 108], [92, 98, 110], [56, 60, 70], [58, 62, 72]];
const GOLDS: Rgb[] = [[212, 166, 74], [226, 180, 66], [232, 184, 62], [206, 160, 62], [214, 168, 66], [196, 150, 76], [232, 194, 90], [178, 104, 62], [226, 178, 70], [240, 200, 96]];
/**
 * What a color is, for who has said nothing. `skin` and `hair` are the figure's own. `loose`: a person, in whose clothes a
 * bluish grey is armor; on a creature or a thing it is as likely a wolf or a stone, and only a metal's own color is metal.
 */
export function stuffOf(c: Rgb, known: { skin?: Rgb; hair?: Rgb; mail?: Rgb; loose?: boolean; light?: Rgb | true }): number {
  const top = Math.max(...c, 1);
  // Asked many times for each part: without a list for each question.
  const like = (o: Rgb | undefined, by: number) => { if (!o) return false; const t = Math.max(o[0], o[1], o[2], 1); return Math.abs(c[0] / top - o[0] / t) < by && Math.abs(c[1] / top - o[1] / t) < by && Math.abs(c[2] / top - o[2] / t) < by; };
  if (like(known.mail, 0.03)) return STUFF.mail;
  if (like(known.skin, 0.012)) return STUFF.skin;
  if (like(known.hair, 0.012)) return STUFF.hair;
  const low = Math.min(...c);
  if (known.loose) {
    if (top > 95 && c[2] >= c[0] && (top - low) / top < 0.2) return STUFF.metal;
    if (like([212, 166, 74], 0.1) && top > 120) return STUFF.metal;
  } else if ((top > 60 && METALS.some((m) => like(m, 0.005))) || (top > 120 && GOLDS.some((m) => like(m, 0.008)))) return STUFF.metal;
  // On a thing that gives light: what has the color of its light, of a flame, or is as loud as a neon tube.
  if (known.light && ((known.light !== true && top > 150 && like(known.light, 0.12)) || (top > 215 && (top - low) / top > 0.45 && (c[1] > 90 || c[2] > 150)))) return STUFF.glow;
  if (like([92, 64, 42], 0.09) && top < 170) return STUFF.leather;
  return STUFF.cloth;
}

const NOISE = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(.1,.2,.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return noise(p)*0.55 + noise(p*2.1)*0.3 + noise(p*4.3)*0.15; }
uniform highp sampler3D grains;
// The same kind of noise from a small block of it, for the materials of creatures and things: written out as sums, their
// noise made the programs take three seconds longer. One look gives three of them.
vec3 three(vec3 x){ vec3 i = floor(x), f = fract(x); return textureLod(grains, (i + f*f*(3.0-2.0*f) + 0.5) / 32.0, 0.0).rgb; }
float tn(vec3 x){ return three(x).r; }`;
/** 32 by 32 by 32 dots of chance, three to each, the same in every page. */
function grains(): THREE.Data3DTexture {
  const data = new Uint8Array(32 ** 3 * 4);
  for (let i = 0, n = 7; i < data.length; i++) data[i] = (n = (Math.imul(n, 1103515245) + 12345) >>> 0) >>> 24;
  const t = new THREE.Data3DTexture(data, 32, 32, 32);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
const body = new THREE.ShaderMaterial({
  uniforms: { grains: { value: grains() } },
  glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
  vertexShader: /* glsl */ `
    in vec3 color; in vec3 own; in vec3 kind; out vec3 vTint, vOwn, vN; out float vZ; flat out vec3 vKind;
    void main(){ vTint = color; vOwn = own; vKind = kind; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position,1.0); vZ = p.z; gl_Position = projectionMatrix * p; }`,
  fragmentShader: /* glsl */ `
    in vec3 vTint, vOwn, vN; in float vZ; flat in vec3 vKind;
    layout(location=0) out vec4 oColor; layout(location=1) out vec4 oNormal; layout(location=2) out vec4 oDepth;
    ${NOISE}
    void main(){
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      vec3 c = vTint; float k = vKind.y; vec3 p = vOwn;
      vec3 bump = vec3(0.0);
      if (k < 0.5) { // cloth: soft folds, and a little of the thread
        float e = 0.35; vec3 q = p * vec3(0.24,0.085,0.24) + 7.0;
        float f = fbm(q); bump = vec3(fbm(q+vec3(e,0,0))-f, (fbm(q+vec3(0,e,0))-f)*0.5, fbm(q+vec3(0,0,e))-f) * 0.6;
        c *= 0.94 + 0.12 * noise(p * 1.3); c *= 0.97 + 0.06 * noise(p * 0.3);
      } else if (k < 1.5) { // leather and wood
        c *= 0.8 + 0.4 * fbm(p * vec3(0.9,0.3,0.9)); bump = (vec3(noise(p*0.9),noise(p*0.9+9.0),noise(p*0.9+21.0))-0.5)*0.3;
      } else if (k < 2.5) { // metal: brushed, with a few marks
        c *= 0.92 + 0.12 * noise(p * vec3(1.6,0.35,1.6)); bump = (vec3(noise(p*0.35),noise(p*0.35+9.0),noise(p*0.35+21.0))-0.5)*0.22;
      } else if (k < 3.5) { // mail: rows of small rings
        float a = atan(p.z, p.x - vKind.z) / 6.2832 * 26.0; vec2 g = vec2(a, p.y / 1.75); float row = floor(g.y); g.x += mod(row, 2.0) * 0.5; vec2 r = fract(g) - 0.5;
        float ring = smoothstep(0.17, 0.05, abs(length(r * vec2(1.0, 0.92)) - 0.36)); c *= 0.52 + 0.7 * ring; bump = vec3(r.x, r.y, 0.0) * ring * 0.7;
      } else if (k < 4.5) { c *= 0.97 + 0.06 * noise(p * 0.9);
      } else if (k < 5.5) { // hair: strands
        float s = noise(p * vec3(2.6,0.28,2.6)); c *= 0.7 + 0.55 * s; bump = vec3(s-0.5, 0.0, noise(p*vec3(2.6,0.28,2.6)+5.0)-0.5) * 0.7;
      } else if (k < 7.5) { // eyes and what gives light: as they are
      } else if (k < 8.5) { // fur: short strands in tufts
        vec3 q = p * vec3(1.5,0.5,1.5); float s = tn(q), tuft = tn(p * vec3(0.42,0.26,0.42) + 3.0); c *= 0.66 + 0.4 * s + 0.3 * tuft;
        bump = vec3(s - 0.5, (tuft - 0.5) * 0.6, tn(q + 5.0) - 0.5) * 0.85;
      } else if (k < 9.5) { // hide: thick and creased
        vec3 b = three(p * 0.55); bump = (b - 0.5) * 0.5;
        c *= 0.88 + 0.16 * b.x + 0.08 * tn(p * 1.4) - 0.16 * smoothstep(0.08, 0.0, abs(tn(p * vec3(0.35,0.8,0.35)) - 0.5));
      } else if (k < 11.5) { // scales, and feathers: rows of them, each over the next
        bool fine = k < 10.5; float a = atan(p.z, p.x - vKind.z) / 6.2832 * (fine ? 22.0 : 14.0);
        vec2 g = vec2(a, p.y / (fine ? 2.3 : 4.6)); float row = floor(g.y); g.x += mod(row, 2.0) * 0.5; vec2 r = fract(g) - vec2(0.5, 0.0);
        float d = length(r * vec2(1.7, 0.85)), rim = smoothstep(0.6, 0.95, d);
        c *= 0.9 + 0.2 * hash(vec3(floor(g.x), row, 1.0));
        if (fine) { c *= 1.1 - 0.42 * rim; bump = vec3(r.x, r.y - 0.4, 0.0) * 0.55; }
        else { c *= 1.08 - 0.3 * rim - 0.2 * smoothstep(0.09, 0.02, abs(r.x)) * r.y + 0.1 * tn(p * vec3(2.8,0.9,2.8)) - 0.05; bump = vec3(r.x, (r.y - 0.5) * 0.5, 0.0) * 0.4; }
      } else if (k < 12.5) { // wood: grain along its longest side
        float w = tn(p * vec3(0.55,0.05,0.55)); float ring = abs(fract(w * 9.0) - 0.5) * 2.0; float s = tn(p * vec3(2.2,0.12,2.2));
        c *= 0.78 + 0.2 * smoothstep(0.1, 0.8, ring) + 0.22 * s; bump = vec3(s - 0.5, 0.0, tn(p * vec3(2.2,0.12,2.2) + 7.0) - 0.5) * 0.35;
      } else if (k < 13.5) { // stone: blotched, pitted
        vec3 b = three(p * 0.36); bump = (b - 0.5) * 0.7; float grain = tn(p * 1.5);
        c *= 0.76 + 0.34 * tn(p * 0.16 + 4.0) + 0.14 * grain; c *= 1.0 - 0.18 * smoothstep(0.68, 0.82, tn(p * 0.9 + 11.0));
      } else if (k < 14.5) { // leaves: a mass of small ones
        vec3 b = three(p * 0.7); float s = tn(p * 0.42); c *= 0.6 + 0.55 * s + 0.3 * b.x;
        bump = (b - 0.5) * 1.3;
      } else if (k < 15.5) { // slime: smooth, thicker here and there; what comes after it is paint, smooth all over
        vec3 b = three(p * 0.18); c *= 0.88 + 0.24 * b.x; bump = (b - 0.5) * 0.35;
      }
      oColor = vec4(c, 1.0); oNormal = vec4(normalize(n + bump), k); oDepth = vec4(vZ, vKind.x, 0.0, 1.0);
    }`,
});

const developed = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
  uniforms: { tC: { value: null }, tN: { value: null }, tD: { value: null }, size: { value: new THREE.Vector2() }, unit: { value: 1 }, up: { value: new THREE.Vector3() }, base: { value: 0 }, /** Of a thing: its white stays white. */ pale: { value: 0 } },
  vertexShader: 'out vec2 uvv; void main(){ uvv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    precision highp float; in vec2 uvv; out vec4 o; uniform sampler2D tC, tN, tD; uniform vec2 size; uniform float unit; /* dots for one unit of the figure */ uniform vec3 up; uniform float base; uniform float pale;
    float cover(ivec2 q){ if (q.x < 0 || q.y < 0 || q.x >= int(size.x) || q.y >= int(size.y)) return 0.0; return texelFetch(tC, q, 0).a; }
    vec2 dp(ivec2 q){ return texelFetch(tD, clamp(q, ivec2(0), ivec2(size) - 1), 0).xy; }
    void main(){
      ivec2 at = ivec2(gl_FragCoord.xy);
      float wide = max(1.0, unit * 0.36);
      if (cover(at) < 0.5) { // the line round all of it
        float near = 0.0; vec3 by = vec3(0.0);
        for (int i = 0; i < 16; i++) { float t = float(i) * 0.3927; ivec2 q = at + ivec2(round(vec2(cos(t), sin(t)) * wide * 1.5)); if (cover(q) > 0.5) { near += 1.0; by += texelFetch(tC, q, 0).rgb; } }
        if (near > 0.0) o = vec4(mix(vec3(0.055,0.04,0.055), by / near * 0.22, 0.45), 1.0); else o = vec4(0.0);
        return;
      }
      vec4 C = texelFetch(tC, at, 0), N = texelFetch(tN, at, 0); vec2 D = dp(at); vec3 n = normalize(N.xyz), c = C.rgb; float k = N.w;
      // Dark where parts are close to each other.
      float ao = 0.0, all = 0.0;
      for (int i = 0; i < 32; i++) {
        float f = (float(i) + 0.5) / 32.0, t = float(i) * 2.39996; float r = mix(0.6, 9.0, f * f); ivec2 q = at + ivec2(vec2(cos(t), sin(t)) * r * unit);
        all += 1.0; if (cover(q) < 0.5) continue; float over = dp(q).x - D.x; vec3 way = vec3(vec2(q - at) / unit, over); float l = length(way);
        ao += max(0.0, dot(way / l, n) - 0.12) * smoothstep(16.0, 2.0, l);
      }
      ao = 1.0 - clamp(ao / all * 2.5, 0.0, 0.72);
      // Its own shadow: a look from here towards the light.
      vec3 L = normalize(vec3(0.62, 0.86, 0.78)); float shadow = 0.0;
      for (int i = 1; i <= 26; i++) { float s = 0.8 + float(i) * 1.05; vec3 p = L * s; ivec2 q = at + ivec2(p.xy * unit); if (cover(q) < 0.5) continue; float over = dp(q).x - (D.x + p.z); if (over > 0.5 && over < 15.0) shadow = max(shadow, 1.0 - float(i) / 34.0); }
      bool skin = k > 3.5 && k < 4.5; if (skin) { shadow *= 0.16; ao = mix(1.0, ao, 0.38); }
      // Light goes a little into fur, feathers, leaves and slime: they are never as dark as cloth.
      bool soft = (k > 7.5 && k < 8.5) || (k > 10.5 && k < 11.5) || k > 13.5; if (soft) { shadow *= 0.6; ao = mix(1.0, ao, 0.75); }
      float raw = dot(n, L); float lit = smoothstep(-0.32, 0.86, raw); lit = skin ? smoothstep(-0.9, 0.8, raw) : mix(lit, smoothstep(0.18, 0.72, lit), 0.45); lit *= 1.0 - shadow * 0.62;
      float sky = n.y * 0.5 + 0.5; vec3 V = vec3(0,0,1); vec3 H = normalize(L + V); float spec = max(dot(n, H), 0.0); float edge = pow(1.0 - max(n.z, 0.0), 3.0);
      vec3 warm = vec3(1.12, 1.03, 0.9), cool = vec3(0.40, 0.42, 0.56);
      // The warm light makes beige of a white or light grey thing, which is white in the plain photo: those get a light without a color.
      float top = max(c.r, max(c.g, c.b)), white = pale * smoothstep(0.45, 0.65, top) * smoothstep(0.3, 0.14, (top - min(c.r, min(c.g, c.b))) / max(top, 0.001));
      warm = mix(warm, vec3(1.1), white); cool = mix(cool, vec3(0.45, 0.45, 0.47), white);
      vec3 light = mix(cool * (0.78 + 0.34 * sky), warm, lit);
      vec3 col = c * light;
      if (k > 1.5 && k < 3.5) { // what shines
        vec3 r = reflect(-V, n); float band = smoothstep(-0.1, 0.22, r.y) * 0.7 + smoothstep(0.45, 0.9, r.y) * 0.45 + smoothstep(-0.35, -0.9, r.y) * 0.25;
        float strong = k < 2.5 ? 1.0 : 0.45; col = mix(col, c * (0.34 + band * 0.92) * mix(vec3(0.82,0.88,1.05), mix(vec3(1.08,1.02,0.92), vec3(1.06), white), lit) * (1.0 - shadow * 0.35), 0.72 * strong); col += (pow(spec, 34.0) * 0.75 * strong) * (1.0 - shadow);
      } else if (k > 0.5 && k < 1.5) col += c * pow(spec, 16.0) * 0.45 * (1.0 - shadow);
      else if (skin) { col = c * mix(vec3(0.74, 0.66, 0.63), vec3(1.07, 1.03, 0.98), lit); col += vec3(0.10,0.07,0.05) * pow(spec, 12.0); }
      else if (k > 4.5 && k < 5.5) col += (c * 0.9 + 0.08) * pow(max(0.0, 1.0 - abs(n.y - 0.52) * 2.6), 3.0) * 0.5 * (1.0 - shadow * 0.7);
      else if (k > 5.5 && k < 6.5) col = c * mix(0.78, 1.04, lit) + pow(spec, 60.0) * 0.6;
      else if (k > 6.5 && k < 7.5) col = c * 1.12;
      else if (k > 7.5 && k < 8.5) col += (c * 0.55 + 0.05) * pow(max(0.0, 1.0 - n.z), 2.0) * 0.45 * (1.0 - shadow);
      else if (k > 9.5 && k < 10.5) col += (c * 0.5 + 0.12) * pow(spec, 22.0) * 0.55 * (1.0 - shadow);
      else if (k > 8.5 && k < 9.5) col += c * pow(spec, 10.0) * 0.14 * (1.0 - shadow);
      // Paint: never far from its own color, and a small soft highlight.
      else if (k > 15.5) col = c * mix(cool * (0.78 + 0.34 * sky), warm, 0.3 + 0.7 * lit) + pow(spec, 30.0) * 0.28 * (1.0 - shadow);
      else if (k > 14.5) col = col * 0.92 + c * 0.18 * (1.0 - lit) + (pow(spec, 70.0) * 0.85 + pow(spec, 12.0) * 0.16) * (1.0 - shadow) + (c + 0.2) * edge * 0.35;
      if (k < 5.5 || k > 7.5) { col *= mix(1.0, ao, 0.92); col += (c * 0.6 + 0.10) * vec3(0.72, 0.85, 1.15) * edge * smoothstep(-0.2, 0.7, n.y * 0.6 - n.x * 0.75) * 0.75; }
      // Lines in a dark tone of the part itself, on the one that is behind.
      float line = 0.0; int w = int(ceil(wide));
      for (int i = 0; i < 12; i++) { float t = float(i) * 0.5236; ivec2 q = at + ivec2(round(vec2(cos(t), sin(t)) * wide)); if (cover(q) < 0.5) { line = max(line, 0.55); continue; }
        vec2 d = dp(q); float jump = d.x - D.x; if (abs(d.y - D.y) > 0.002 && jump > -0.15) line = max(line, 0.82); else if (jump > 2.6) line = max(line, 0.55);
        // Between two fingers, where the light turns at once.
        else if (k > 4.2 && k < 4.4) { float turn = dot(n, normalize(texelFetch(tN, clamp(q, ivec2(0), ivec2(size) - 1), 0).xyz)); if (jump > 0.8) line = max(line, 0.7); else if (jump > -0.3) line = max(line, 0.85 * smoothstep(0.5, 0.0, turn)); } }
      if (k > 5.5 && k < 7.5) line *= 0.35; if (k > 4.2 && k < 4.4) line *= 0.72;
      col = mix(col, col * vec3(0.30, 0.24, 0.30), line);
      col = mix(vec3(dot(col, vec3(0.3,0.59,0.11))), col, 1.08);
      o = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
});

/** So many dots of a photo to one of the frame. */
export const SHARP = 2;
/** Taken so much larger still, and made small: no ragged edges. */
const AGAIN = 2;
/** `dispose` alone keeps the drawing context, and a browser has only so many: the oldest would go, which may be the table's. */
const close = (renderer: THREE.WebGLRenderer) => { renderer.forceContextLoss(); renderer.dispose(); };
/** Null where the browser can't keep what the light needs: then the plain studio takes them (kit.ts). */
/** `lost`: called when the browser takes its drawing context away. */
export function photoStudio(lost: () => void = () => {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true });
  const gl = renderer.getContext();
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { close(renderer); return null; }
  renderer.domElement.addEventListener('webglcontextlost', lost);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
  const target = new THREE.WebGLRenderTarget(8, 8, { count: 3, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const camera = new THREE.OrthographicCamera(-1, 1, 1, 0, -400, 400);
  const scene = new THREE.Scene(); const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(undefined, body); mesh.frustumCulled = false; scene.add(mesh);
  const flat = new THREE.Scene(); const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), developed); quad.frustumCulled = false; flat.add(quad);
  return {
    lost: () => gl.isContextLost(), close: () => close(renderer),
    /** Makes the programs without the page waiting for them: the first photo of a page would stop it for half a second. */
    async warm(): Promise<void> {
      const dummy = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color', 'own', 'kind']) dummy.setAttribute(name, new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
      mesh.geometry = dummy;
      await Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(flat, camera)]);
      // Some cards finish a program only when something is drawn with it, and three asks for its log at its first use, which
      // waits for all that: one small photo that nobody sees, without that question, and the answer comes when the card is done.
      renderer.debug.checkShaderErrors = false;
      renderer.setSize(8, 8, false); target.setSize(8, 8);
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      const u = developed.uniforms; [u.tC!.value, u.tN!.value, u.tD!.value] = target.textures; u.size!.value.set(8, 8);
      renderer.setRenderTarget(null); renderer.render(flat, camera);
      renderer.debug.checkShaderErrors = true;
      dummy.dispose();
      const two = gl as WebGL2RenderingContext;
      const fence = two.fenceSync(two.SYNC_GPU_COMMANDS_COMPLETE, 0)!;
      two.flush();
      while (!gl.isContextLost() && two.getSyncParameter(fence, two.SYNC_STATUS) !== two.SIGNALED) await new Promise((done) => setTimeout(done, 16));
      two.deleteSync(fence);
      // Asked by hand, since three did not: a shader that does not compile still says so.
      for (const { program } of renderer.info.programs ?? []) if (!gl.isContextLost() && !gl.getProgramParameter(program as WebGLProgram, gl.LINK_STATUS)) console.error(`Shader program not made: ${gl.getProgramInfoLog(program as WebGLProgram)}`);
    },
    /** Beside each other, one from each of these sides. */
    shoot(kit: { shapes(): { figure: THREE.BufferGeometry; parts: THREE.BufferGeometry } }, sides: readonly number[], { w, h, under, dot: k, pitch }: { w: number; h: number; under: number; dot: number; pitch: number }, thing = false): HTMLCanvasElement | null {
      const [W, H] = [w * SHARP * AGAIN, h * SHARP * AGAIN];
      // To set the size of the canvas anew costs time, even the same one.
      if (renderer.domElement.width !== W || renderer.domElement.height !== H) renderer.setSize(W, H, false);
      target.setSize(W, H);
      [camera.left, camera.right, camera.top, camera.bottom] = [(-w / 2) * k, (w / 2) * k, (h - under) * k, -under * k]; camera.updateProjectionMatrix();
      const { figure, parts } = kit.shapes();
      parts.dispose();
      mesh.geometry = figure;
      const u = developed.uniforms;
      u.pale!.value = thing ? 1 : 0;
      const photo = Object.assign(document.createElement('canvas'), { width: w * SHARP * sides.length, height: h * SHARP });
      const pen = photo.getContext('2d')!;
      pen.imageSmoothingQuality = 'high';
      sides.forEach((side, i) => {
        const turn = (side / 8) * Math.PI * 2;
        camera.position.set(Math.cos(turn) * Math.cos(pitch), Math.sin(pitch), Math.sin(turn) * Math.cos(pitch)).multiplyScalar(100); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
        renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera);
        [u.tC!.value, u.tN!.value, u.tD!.value] = target.textures; u.size!.value.set(W, H); u.unit!.value = (SHARP * AGAIN) / k;
        renderer.setRenderTarget(null); renderer.clear(); renderer.render(flat, camera);
        pen.drawImage(renderer.domElement, i * w * SHARP, 0, w * SHARP, h * SHARP);
      });
      figure.dispose();
      // A browser may take the drawing context away at any time: then this is no photo.
      return gl.isContextLost() ? null : photo;
    },
  };
}

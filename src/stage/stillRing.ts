/**
 * A ring that goes over a place once and leaves it still: soft at both edges, two squares wide, over the ground of any map. Before it all is as
 * it was; behind it the colors are at 35%. `passes`: over the whole place. `stops`: it comes to the edge of the map and no farther.
 * The colors are taken out of the picture that is drawn already, so it works with whatever stands there; two draws, only while it is there.
 */
import * as THREE from 'three';

export type RingIs = 'passes' | 'stops';
/** Seconds before it starts, and for its way. */
export const RING = { waits: 1, takes: 3, wide: 2, left: 0.35 } as const;
/** So far off is the middle of the ring: its edge is nearly straight here. */
const FAR = 150;

const BAND = `
varying vec2 vAt; uniform vec2 uMid; uniform float uFront; uniform float uShown;
void main() {
  float s = (uFront - distance(vAt, uMid)) / ${RING.wide.toFixed(1)};
  float inside = smoothstep(0.0, 0.42, s) * (1.0 - smoothstep(0.5, 1.0, s));
  float haze = exp(-pow((s - 0.45) * 1.1, 2.0)) * 0.3;
  float a = max(inside * 0.92, haze) * uShown;
  if (a < 0.004) discard;
  gl_FragColor = vec4(0.914, 0.925, 0.933, a);
}`;
const STILL = `
uniform sampler2D tPicture; uniform vec2 uSize; uniform mat4 uBack; uniform vec3 uEye; uniform vec2 uMid; uniform float uFront; uniform float uAll; uniform float uShown;
void main() {
  vec2 at = gl_FragCoord.xy / uSize;
  vec4 far = uBack * vec4(at * 2.0 - 1.0, 1.0, 1.0);
  vec3 way = normalize(far.xyz / far.w - uEye);
  // Where the look meets the ground; the sky goes with the ground under it.
  float reach = way.y < -0.02 ? min(-uEye.y / way.y, 45.0) : 45.0;
  vec2 ground = uEye.xz + way.xz * reach;
  float behind = smoothstep(0.0, ${RING.wide.toFixed(1)}, uFront - distance(ground, uMid)) * uShown;
  float still = max(behind, uAll);
  vec4 c = texture2D(tPicture, at);
  float grey = dot(c.rgb, vec3(0.3, 0.59, 0.11));
  gl_FragColor = vec4(mix(c.rgb, mix(vec3(grey), c.rgb, ${RING.left.toFixed(2)}), still), 1.0);
}`;

export function stillRing(cols: number, rows: number) {
  const object = new THREE.Group();
  object.visible = false;
  const uniforms = {
    uMid: { value: new THREE.Vector2() }, uFront: { value: -99 }, uShown: { value: 0 }, uAll: { value: 0 },
    tPicture: { value: null as THREE.Texture | null }, uSize: { value: new THREE.Vector2(1, 1) }, uBack: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() },
  };
  const more = 60;
  const ground = new THREE.PlaneGeometry(cols + more, rows + more).rotateX(-Math.PI / 2);
  const bandSkin = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false, fragmentShader: BAND,
    vertexShader: 'varying vec2 vAt; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vAt = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }',
  });
  const band = new THREE.Mesh(ground, bandSkin);
  band.position.set(cols / 2, 0.06, rows / 2);
  band.renderOrder = 3;
  band.frustumCulled = false;
  // One triangle over the whole picture, after all else.
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const stillSkin = new THREE.ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: STILL, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }' });
  const still = new THREE.Mesh(sheet, stillSkin);
  still.frustumCulled = false;
  still.renderOrder = 1000;
  let picture: THREE.FramebufferTexture | null = null;
  still.onBeforeRender = (renderer, _, camera) => {
    const size = renderer.getDrawingBufferSize(uniforms.uSize.value);
    if (!picture || picture.image.width !== size.x || picture.image.height !== size.y) {
      picture?.dispose();
      picture = new THREE.FramebufferTexture(size.x, size.y);
      uniforms.tPicture.value = picture;
    }
    renderer.copyFramebufferToTexture(picture);
    uniforms.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    uniforms.uBack.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
  };
  object.add(band, still);

  let is: RingIs | null = null;
  let way = { x: 0, y: 1 };
  let begun: number | null = null;
  let [now, moves] = [0, true];
  /** How far it is from the middle of the map, against its way: at the start, and where it ends. */
  const ends = () => {
    const half = Math.abs(way.x) * cols / 2 + Math.abs(way.y) * rows / 2;
    return is === 'stops' ? [-half - 16, -half - 0.4] as const : [-half - 6, half + 6] as const;
  };
  const gone = () => (begun === null ? -1 : (now - begun - RING.waits) / RING.takes);
  const front = () => {
    const [from, to] = ends();
    const t = Math.min(1, Math.max(0, gone()));
    // One that stops gets slower; the other goes as evenly as a wave.
    return from + (to - from) * (is === 'stops' ? 1 - (1 - t) ** 2 : t);
  };
  return {
    object,
    /** `from`: the side it comes from, in degrees from north to the east. The same once more changes nothing. `null`: all is as before. */
    set(ring: RingIs | null, from = 0) {
      if (ring === is) return;
      [is, begun] = [ring, null];
      way = { x: -Math.sin((from * Math.PI) / 180), y: Math.cos((from * Math.PI) / 180) };
      uniforms.uMid.value.set(cols / 2 - way.x * FAR, rows / 2 - way.y * FAR);
      if (!ring) object.visible = false;
    },
    /** Did it go over this place already? Then whoever is there does not move any more. */
    behind(x: number, y: number): boolean {
      if (!is || is === 'stops' || begun === null) return false;
      if (!moves) return gone() * RING.takes > 0;
      return FAR + front() - Math.hypot(x - uniforms.uMid.value.x, y - uniforms.uMid.value.y) > RING.wide / 2;
    },
    /** The second for all that moves by itself here: it stands once the ring is over the middle. */
    clock(second: number): number {
      if (!is || is === 'stops' || begun === null) return second;
      return Math.min(second, begun + RING.waits + (moves ? RING.takes / 2 : 0));
    },
    frame(second: number, moving: boolean) {
      now = second;
      moves = moving;
      if (!is) return;
      begun ??= second;
      const t = gone();
      // With "less motion" no ring: the colors go, slowly, in one second.
      object.visible = moving ? t > 0 : is === 'passes' && t > 0;
      band.visible = moving && (is === 'stops' || t < 1.1);
      still.visible = moving || is === 'passes';
      uniforms.uFront.value = FAR + front();
      uniforms.uShown.value = moving ? Math.min(1, Math.max(0, t * RING.takes / 0.6)) * (is === 'stops' && t > 1 ? 0.86 + 0.14 * Math.cos((t - 1) * 2.4) : 1) : 0;
      uniforms.uAll.value = is === 'stops' ? 0 : moving ? Math.min(1, Math.max(0, (t - 1) * RING.takes)) : Math.min(1, Math.max(0, t * RING.takes));
    },
    dispose() { ground.dispose(); bandSkin.dispose(); sheet.dispose(); stillSkin.dispose(); picture?.dispose(); },
  };
}

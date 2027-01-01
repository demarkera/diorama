/**
 * A pale veil over a place that is asleep: one triangle over the whole picture, drawn after ground, houses and crowds and before the figures,
 * so that who is awake keeps the colors. It opens from one spot of the ground outward, with a soft edge.
 * While it opens, a point of a high wall counts where that wall stands, not where the ground behind it is: the look goes through a small map of the walls.
 * What has to lie under it and is transparent gets the order `UNDER`; so does a figure that sleeps.
 *
 *     const veil = stillVeil(cols, rows);
 *     stage.world.add(veil.object);
 *     veil.set(0.45, { x: 0, y: 0 }, true);          // all is asleep
 *     veil.set(0, { x: 7, y: 9 }, false, () => walls); // it opens from there
 *     veil.frame(second, moving);                    // with each picture
 */
import * as THREE from 'three';

/** The orders of drawing: figures have 0. */
export const [VEIL, UNDER] = [-1, -2];
/** Seconds until it is open, and until it lies there; how wide its edge is, in squares. */
export const OPENS = { takes: 3, comes: 2.4, still: 1, wide: 5 } as const;
/** The sky goes with the ground so far off. */
const FAR = 45;
/** How high a wall is, and how many steps a look takes through them. */
const [HIGH, STEPS] = [2.6, 40];

/** Its color by day. */
const DAY = [0.914, 0.925, 0.933] as const;

const SHADE = `
uniform mat4 uBack; uniform vec3 uEye; uniform vec2 uMid; uniform float uFront; uniform float uStrong; uniform vec3 uColor; uniform sampler2D uWalls; uniform vec2 uMap; varying vec2 vAt;
void main() {
  vec4 far = uBack * vec4(vAt, 1.0, 1.0);
  vec3 way = normalize(far.xyz / far.w - uEye);
  // Where the look meets the ground.
  float reach = way.y < -0.02 ? min(-uEye.y / way.y, ${FAR.toFixed(1)}) : ${FAR.toFixed(1)};
  // Only while it opens, and only in the part of the way that is as low as a wall.
  if (uFront > 0.0 && uMap.x > 0.0 && (uEye.y < ${HIGH.toFixed(1)} || way.y < 0.0)) {
    float from = uEye.y < ${HIGH.toFixed(1)} ? 0.0 : (${HIGH.toFixed(1)} - uEye.y) / way.y;
    for (int i = 1; i <= ${STEPS}; i++) {
      float t = from + (reach - from) * pow(float(i) / ${STEPS}.0, 1.4);
      vec3 at = uEye + way * t;
      if (at.y > ${HIGH.toFixed(1)}) continue;
      vec2 spot = at.xz / uMap;
      if (spot.x < 0.0 || spot.y < 0.0 || spot.x > 1.0 || spot.y > 1.0) continue;
      if (texture2D(uWalls, spot).r > 0.5) { reach = t; break; }
    }
  }
  float off = distance(uEye.xz + way.xz * reach, uMid);
  gl_FragColor = vec4(uColor, uStrong * smoothstep(uFront - ${OPENS.wide.toFixed(1)}, uFront, off));
}`;

export function stillVeil(cols: number, rows: number) {
  const uniforms = { uBack: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector2() }, uFront: { value: 0 }, uStrong: { value: 0 }, uColor: { value: new THREE.Vector3(...DAY) }, uWalls: { value: null as THREE.DataTexture | null }, uMap: { value: new THREE.Vector2() } };
  const know = (walls: readonly { x: number; y: number }[]) => {
    const is = new Uint8Array(cols * rows);
    for (const w of walls) is[w.y * cols + w.x] = 255;
    uniforms.uWalls.value?.dispose();
    const map = (uniforms.uWalls.value = new THREE.DataTexture(is, cols, rows, THREE.RedFormat));
    map.unpackAlignment = 1;
    map.needsUpdate = true;
    uniforms.uMap.value.set(walls.length ? cols : 0, rows);
  };
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const skin = new THREE.ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: SHADE, vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }' });
  const object = new THREE.Mesh(sheet, skin);
  object.frustumCulled = false;
  object.renderOrder = VEIL;
  object.visible = false;
  object.onBeforeRender = (_r, _s, camera) => {
    uniforms.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    uniforms.uBack.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
  };
  /** How strong it is where it lies; what it does now, since when, and how strong it was then. */
  let strong = 0;
  let does: { is: 'comes' | 'opens'; since: number | null; from: number } | null = null;
  /** From where it opens to the farthest place that anybody sees. */
  let far = 1;
  const show = (front: number, much: number) => { uniforms.uFront.value = front; uniforms.uStrong.value = much; object.visible = much > 0; };
  return {
    object,
    /** So strong from now on; 0: it opens, from this spot of the map. `walled`: the squares that are high walls, asked when it opens. */
    set(much: number, from: { x: number; y: number }, atOnce: boolean, walled?: () => readonly { x: number; y: number }[], color: readonly [number, number, number] = DAY) {
      // One that opens keeps the color that it had.
      if (much) uniforms.uColor.value.set(...color);
      if (much === strong) return;
      if (!much) {
        uniforms.uMid.value.set(from.x, from.y);
        far = Math.hypot(Math.max(from.x, cols - from.x), Math.max(from.y, rows - from.y)) + FAR + OPENS.wide;
        if (!atOnce && walled) know(walled());
      }
      does = atOnce ? null : { is: much ? 'comes' : 'opens', since: null, from: uniforms.uStrong.value };
      strong = much;
      if (atOnce) show(0, much);
    },
    /** 0 to 1: how far this spot is asleep now. */
    over(x: number, y: number): number {
      if (!object.visible) return 0;
      const left = uniforms.uStrong.value / (strong || does?.from || 1);
      return left * THREE.MathUtils.smoothstep(Math.hypot(x - uniforms.uMid.value.x, y - uniforms.uMid.value.y), uniforms.uFront.value - OPENS.wide, uniforms.uFront.value);
    },
    frame(second: number, moving: boolean) {
      if (!does) return;
      does.since ??= second;
      const opens = does.is === 'opens';
      const t = Math.min(1, Math.max(0, (second - does.since) / (!moving ? OPENS.still : opens ? OPENS.takes : OPENS.comes)));
      if (!opens) show(0, does.from + (strong - does.from) * t);
      // Slow at the spot itself, and then faster than anybody runs; with "less motion" it only grows thin.
      else if (moving) show(t ** 2.2 * far, does.from * Math.min(1, (1 - t) * 6));
      else show(0, does.from * (1 - t));
      if (t >= 1) does = null;
    },
    dispose() { sheet.dispose(); skin.dispose(); uniforms.uWalls.value?.dispose(); },
  };
}

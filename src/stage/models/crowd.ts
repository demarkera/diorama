/**
 * A crowd at an edge: up to 200 in rows, about two to a square each way, photos of the same few figures that turn to the
 * eye. For 3 by 2 squares to 9 by 6. Nobody can click them. The words of the state add up: they stand (without a word;
 * `strikers` sit), 'cheer' (a small hop), 'sit', 'stand' (who sits gets up), 'stop' (from now on nobody moves, whatever they did).
 * `text`: who they are, `soldiers` (without a word), `miners`, `thralls`, `pilgrims`, `dockers`, `strikers`, `clans`, `villagers`,
 * `guards` (snow lies on them while they sleep), `children` or `herd` (deer: each looks its own way and grazes), and
 * perhaps the side to which they look: 'soldiers west'; without one it is south. `color`: the cloth of all of them.
 * `crowdOf` makes a crowd of somebody of your own, or of a few.
 *
 * The last four have a photo of every side, and can do more; with `turn` in `text` each of the others can too:
 * - `work` in the state: all stoop and stand up again at the same moment.
 * - `Models.look`: all turn, each by themselves, to one spot, and two grey points are in their eyes; `eyes` in the state: these points alone.
 * - `Models.sleep`: who sleeps does not breathe; who wakes does, and the snow goes.
 * With `away` in the state they fade, and cost nothing until the word is gone.
 */
import * as THREE from 'three';
import { HIGH, PHOTO_H as H, PHOTO_W as W, under } from '../figures/kit.js';
import { chance } from '../glow.js';
import { eyesFrom, isShort, POINT } from '../greyEyes.js';
import { spriteOf, type Sprite } from '../sprites.js';
import { UNDER } from '../stillVeil.js';
import { kit, somebody, tintOf, type Builder, type ModelIn } from './model.js';

const GOWN = { build: 'small', outfit: 'robe', cloth: '#e2e2dc' } as const;
const GREY = { outfit: 'coat', cloth: '#8a877f', skin: '#d8b89c' } as const;
/** With a cloth of another color, or their own. Of those with more than one look, each has one of them. */
const WHO: Record<string, (dyed: { cloth?: string }) => Promise<Sprite> | Promise<Sprite>[]> = {
  soldiers: (dyed) => somebody({ wears: 'helmet', outfit: 'mail', cloth: '#5f6a7a', ...dyed }, '#8b929c', { weapon: 'spear' }),
  miners: (dyed) => somebody({ build: 'stout', beard: 'long', hairColor: '#6a4a30', cloth: '#5a4a3a', ...dyed }, '#8a7a5a', { weapon: 'pickaxe', extras: ['goggles'] }),
  thralls: (dyed) => somebody({ build: 'slim', hairColor: '#9a968e', skin: '#c9c4bc', outfit: 'robe', cloth: '#9a968c', ...dyed }, '#77736b'),
  pilgrims: (dyed) => [
    somebody({ build: 'stout', wears: 'hood', beard: 'short', hairColor: '#8c8c88', outfit: 'robe', cloth: '#8a7356', ...dyed }, '#c9b48a', { weapon: 'staff' }),
    somebody({ build: 'stout', hair: 'long', hairColor: '#e6e4dc', outfit: 'robe', cloth: '#6a5f50', ...dyed }, '#a8926a', { extras: ['shawl'] }),
    somebody({ build: 'slim', hair: 'long', hairColor: '#5a3a24', outfit: 'robe', cloth: '#5f7078', ...dyed }, '#c9b48a', { extras: ['headscarf'] }),
  ],
  dockers: (dyed) => [
    somebody({ build: 'strong', beard: 'short', hairColor: '#4a2f20', outfit: 'vest', cloth: '#4f5a64', ...dyed }, '#7a4238', { weapon: 'club', extras: ['knitCap'] }),
    somebody({ build: 'stout', hair: 'bald', beard: 'long', hairColor: '#8c3f22', skin: '#c98f68', outfit: 'vest', cloth: '#6a4a3a', ...dyed }, '#5f7a86', { weapon: 'boatHook' }),
    somebody({ build: 'strong', hair: 'long', hairColor: '#22201f', skin: '#7a5038', outfit: 'vest', cloth: '#7a6a4a', ...dyed }, '#8a7a4a', { weapon: 'club', extras: ['headscarf'] }),
  ],
  strikers: (dyed) => [
    somebody({ ...GREY, hairColor: '#6a5a48', ...dyed }, '#6f6e6c'),
    somebody({ ...GREY, build: 'slim', hair: 'long', hairColor: '#b8b4ac', ...dyed }, '#6f6e6c'),
    somebody({ ...GREY, build: 'stout', hair: 'bald', beard: 'short', hairColor: '#8c8c88', skin: '#a87a58', ...dyed }, '#6f6e6c'),
  ],
  clans: (dyed) => [
    somebody({ build: 'strong', wears: 'helmet', beard: 'long', hairColor: '#8c5f32', outfit: 'mail', cloth: '#8a7a5a', ...dyed }, '#c9b48a', { weapon: 'spear' }),
    somebody({ build: 'strong', hair: 'long', hairColor: '#d8c9a0', outfit: 'fur', cloth: '#6a5a4a', ...dyed }, '#a8926a', { weapon: 'axe', shield: true }),
    somebody({ wears: 'helmet', cloth: '#7a5a3a', ...dyed }, '#8b929c', { weapon: 'sword', shield: true }),
  ],
  villagers: (dyed) => [
    somebody({ build: 'stout', hair: 'long', hairColor: '#8a6a48', outfit: 'robe', cloth: '#6f5a50', ...dyed }, '#b8a88a', { extras: ['headscarf'] }),
    somebody({ beard: 'short', hairColor: '#4a3626', outfit: 'vest', cloth: '#5a6470', ...dyed }, '#7a6a52', { extras: ['knitCap'] }),
    somebody({ build: 'slim', hair: 'long', hairColor: '#3a2a22', skin: '#a8744e', outfit: 'robe', cloth: '#56687a', ...dyed }, '#c2b59a'),
    somebody({ build: 'slim', hair: 'bald', beard: 'long', hairColor: '#cfccc4', outfit: 'coat', cloth: '#7a7060', ...dyed }, '#5c5648'),
  ],
  guards: (dyed) => [
    somebody({ wears: 'helmet', outfit: 'mail', cloth: '#5f6a7a', ...dyed }, '#8b929c', { weapon: 'spear', shield: true }),
    somebody({ build: 'strong', wears: 'helmet', beard: 'short', hairColor: '#5a4636', outfit: 'mail', cloth: '#59636f', ...dyed }, '#9aa1aa', { weapon: 'spear', shield: true }),
  ],
  children: (dyed) => [
    somebody({ ...GOWN, hairColor: '#6a4a30', ...dyed }, '#c3cdd6'),
    somebody({ ...GOWN, hair: 'long', hairColor: '#c8a86a', ...dyed }, '#d0c4c4'),
    somebody({ ...GOWN, hair: 'long', hairColor: '#2e2320', skin: '#9a6a48', cloth: '#d8dde0', ...dyed }, '#c3cdd6'),
    somebody({ ...GOWN, hairColor: '#a8552e', cloth: '#dcd8cc', ...dyed }, '#c3cdd6'),
  ],
  herd: () => spriteOf({ id: 'model', name: 'Deer', size: 'medium', color: '#a8906a', imageUrl: '', art: 'deer-head', hero: false, by: null, start: null, health: 4, down: false, dead: false }, []),
};
/** The poses of `work`: they stand, reach out, stoop. A beast looks up and puts its head down. */
type Does = readonly ['idle', 'cast', 'strike' | 'hurt'];
const DOES: Does = ['idle', 'cast', 'strike'];
/** A crowd with every side and the stoop of `work`. */
export interface Lively {
  /** How many stand on a square each way, at most; 1.9 without it. */
  by?: number;
  /** Snow lies on them while they sleep. */
  snow?: true;
  /** Each looks its own way, stands where it likes, and stoops when it likes. */
  free?: true;
  /** In place of stand, reach out and stoop. */
  does?: Does;
  /** Two crowds with the same one share their photos: who they are, and their color. */
  key?: string;
}
const LIVELY: Record<string, Lively> = { villagers: { by: 1.35 }, guards: { by: 1.5, snow: true }, children: { by: 1.5 }, herd: { by: 0.8, free: true, does: ['idle', 'cast', 'hurt'] } };
const wordsOf = (p: ModelIn) => (p.text ?? '').split(' ');
const nameIn = (p: ModelIn) => wordsOf(p).find((w) => w in WHO) ?? 'soldiers';
const named = (p: ModelIn) => Promise.all([WHO[nameIn(p)]!(p.color ? { cloth: tintOf(p.color, '#5b6068') } : {})].flat());
const SIDES: Record<string, number> = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
/** What of a photo is under the soles. */
const FOOT = under(false);
/** What is used of its width: the rest is room for a raised blade. */
const CUT = 0.62;
/** The sides that are photographed: from half in front and half behind, as all crowds have them, and then the others. Those of the left hand are these, mirrored. */
const SEEN = [1, 3, 0, 2, 4] as const;
/** Seconds of one round of `work`, and of the change when they wake. */
const [ROUND, WAKES] = [4.2, 1.6];

/** The photos of one lively crowd in one picture: a row for each look in each pose, a column for each of `SEEN`. Two crowds of the same people share it. */
interface Sheet { map: THREE.CanvasTexture; /** Each pose from half in front and behind; and all sides. */ works: boolean; turns: boolean; dot: number; /** Nobody uses it any more. */ stop: boolean }
/** Of crowds without a key. */
let crowds = 0;
interface Shared { made: Promise<void>; sheet: Sheet | null; users: number }
const sheets = new Map<string, Shared>();
const [CELL_W, CELL_H] = [Math.round(W * CUT), H];
function sheetOf(cast: readonly Sprite[], poses: Does): Sheet | null {
  const c = Object.assign(document.createElement('canvas'), { width: CELL_W * SEEN.length, height: CELL_H * cast.length * DOES.length });
  const pen = c.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  const take = (kind: number, does: number, column: number): boolean => {
    const photo = cast[kind]?.figure?.photo(poses[does]!, SEEN[column]!);
    if (photo) pen.drawImage(photo, (photo.width * (1 - CUT)) / 2, 0, photo.width * CUT, photo.height, column * CELL_W, (kind * DOES.length + does) * CELL_H, CELL_W, CELL_H);
    return !!photo;
  };
  if (!cast.map((_, kind) => take(kind, 0, 0) && take(kind, 0, 1)).every(Boolean)) return null;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const sheet: Sheet = { map, works: false, turns: false, dot: cast[0]!.tall / HIGH, stop: false };
  // The others come one by one, so that no picture waits for them.
  const rest = [
    ...cast.flatMap((_, kind) => [1, 2].flatMap((does) => [0, 1].map((column) => () => take(kind, does, column)))), () => { map.needsUpdate = sheet.works = true; },
    ...cast.flatMap((_, kind) => [2, 3, 4].map((column) => () => take(kind, 0, column))), () => { map.needsUpdate = sheet.turns = true; },
  ];
  const next = () => {
    if (sheet.stop) return;
    rest.shift()?.();
    if (rest.length) setTimeout(next, 30);
  };
  setTimeout(next, 60);
  return sheet;
}

/** Give it to `modelsOn` for `crowd`. `who`: any sprite with a figure (one that is only a picture has no back), or a few of them as large as each other: then each in the crowd is one of these, and they breathe and lean a little. `sits`: they do without a word. `lively`: they can turn, work and sleep. */
export const crowdOf = (who: (p: ModelIn) => Promise<Sprite | readonly Sprite[]>, sits = false, lively: Lively | null = null): Builder => (p) => {
  const k = kit();
  const looks = SIDES[wordsOf(p).find((w) => w in SIDES) ?? 'south']!;
  // About two to a square each way; never more than 200.
  const by = Math.min(lively?.by ?? 1.9, Math.sqrt(200 / (p.w * p.h)));
  const [cols, rows] = [Math.max(1, Math.floor(p.w * by)), Math.max(1, Math.floor(p.h * by))];
  const many = cols * rows;

  const uniforms = {
    uTime: { value: 0 }, uHop: { value: 0 }, uLife: { value: 0 }, uKinds: { value: 1 }, uSide: { value: new THREE.Vector2(0, 1) }, uHere: { value: 1 },
    // Of a lively crowd.
    uLooks: { value: looks }, uToward: { value: new THREE.Vector2() }, uTurn: { value: 0 }, uAll: { value: 0 }, uWork: { value: 0 }, uFree: { value: lively?.free ? 1 : 0 },
    uEyes: { value: 0 }, uSpots: { value: [false, true].flatMap((short) => [0, 1, 2, 3, 4].map((side) => { const [a, b] = eyesFrom(side, short); return new THREE.Vector4(a?.across ?? -9, a?.up ?? -9, b?.across ?? -9, b?.up ?? -9); })) },
    uSnow: { value: lively?.snow ? 1 : 0 },
  };
  // As the stage shows its figures: their light is in the photo.
  const skin = k.keep(new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    // Each stands upright and turns only round itself. The picture has the front and the back of each look, side by side; that of a lively crowd a row for each pose.
    const cell = !lively ? `
        vMapUv.x = (mix(vMapUv.x, 1.0 - vMapUv.x, step(uSide.y, 0.0)) + uSide.x + kind * 2.0) / (2.0 * uKinds);` : `
        vec2 here = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz;
        float own = uLooks + way;
        vec2 to = uToward - here;
        float off = atan(to.y, to.x) - own;
        // Round, not through the middle, and all with one speed.
        float faces = own + atan(sin(off), cos(off)) * uTurn;
        vec2 eye = cameraPosition.xz - here;
        float seen = atan(eye.y, eye.x) - faces;
        seen = atan(sin(seen), cos(seen));
        float side = uAll > 0.5 ? floor(abs(seen) / 0.7854 + 0.5) : abs(seen) > 1.5708 ? 3.0 : 1.0;
        float column = side < 0.5 ? 2.0 : side < 1.5 ? 0.0 : side < 2.5 ? 3.0 : side < 3.5 ? 1.0 : 4.0;
        float mirror = seen < 0.0 ? -1.0 : 1.0;
        // They stand a while, reach out, stoop, and stand up again.
        float now = fract((uTime + uFree * beat * 37.0) / ${ROUND.toFixed(1)});
        float does = uWork * (step(0.5, now) * step(now, 0.9) + step(0.58, now) * step(now, 0.82));
        float across = mix(vMapUv.x, 1.0 - vMapUv.x, step(mirror, 0.0));
        vCard = vec2((across - 0.5) * ${((W * CUT) / HIGH).toFixed(4)}, (vMapUv.y * ${H.toFixed(1)} - ${FOOT.toFixed(1)}) / ${HIGH.toFixed(1)});
        vSpots = uSpots[int(side) + (low > 0.5 ? 5 : 0)];
        vCell = vec2(column, kind * ${DOES.length}.0 + does);
        vMapUv = vec2((across + column) / ${SEEN.length}.0, 1.0 - (vCell.y + 1.0 - vMapUv.y) / (uKinds * ${DOES.length}.0));`;
    shader.vertexShader = `uniform float uTime; uniform float uHop; uniform float uLife; uniform float uKinds; uniform vec2 uSide; attribute float beat; attribute float kind;
      ${lively ? 'uniform float uLooks; uniform vec2 uToward; uniform float uTurn; uniform float uAll; uniform float uWork; uniform float uFree; uniform vec4 uSpots[10]; attribute float way; attribute float low; varying vec2 vCard; varying vec4 vSpots; varying vec2 vCell;' : ''}\n${shader.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>${cell}`)
      .replace('#include <project_vertex>', `
        vec4 foot = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec2 toEye = normalize(cameraPosition.xz - foot.xz);
        float tall = length(instanceMatrix[1].xyz);
        float lean = uLife * sin(uTime * (0.5 + beat * 0.35) + beat * 40.0) * 0.03 * position.y;
        foot.xz += vec2(toEye.y, -toEye.x) * (position.x + lean) * tall;
        foot.y += position.y * tall + uHop * max(0.0, sin(uTime * (6.0 + beat) + beat * 40.0)) * 0.16;
        vec4 mvPosition = viewMatrix * foot;
        gl_Position = projectionMatrix * mvPosition;`)}`;
    const gone = 'if (uHere < 1.0 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) >= uHere) discard;';
    if (!lively) { shader.fragmentShader = `uniform float uHere;\n${shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${gone}`)}`; return; }
    shader.fragmentShader = `uniform float uEyes; uniform float uSnow; uniform float uHere; uniform float uKinds; varying vec2 vCard; varying vec4 vSpots; varying vec2 vCell;
      ${shader.fragmentShader
      .replace('void main() {', `// How solid the photo is so far above, never out of its own cell.
        float over(float up) { float top = 1.0 - vCell.y / (uKinds * ${DOES.length}.0); return texture2D(map, vec2(vMapUv.x, min(top - 0.001, vMapUv.y + up / (uKinds * ${DOES.length}.0)))).a; }
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${gone}
        // Snow lies on all that has nothing over it: helmets, shoulders, the rims of shields.
        if (uSnow > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 0.97), step(0.5, diffuseColor.a) * (1.0 - min(over(0.012 * uSnow), min(over(0.026 * uSnow), over(0.045 * uSnow)))));`)
      .replace('#include <opaque_fragment>', `
        if (uEyes > 0.0) {
          float wide = max(${(POINT.wide * 0.62).toFixed(3)}, fwidth(vCard.y) * ${(POINT.dots * 0.5).toFixed(2)});
          float d = min(distance(vCard, vSpots.xy), distance(vCard, vSpots.zw)) / wide;
          outgoingLight = mix(outgoingLight, mix(vec3(0.02), vec3(0.72, 0.78, 0.84), smoothstep(0.75, 0.45, d)), uEyes * smoothstep(1.0, 0.7, d));
        }
        #include <opaque_fragment>`)}`;
  };
  skin.customProgramCacheKey = () => (lively ? 'lively crowd' : 'crowd');
  const card = k.keep(new THREE.PlaneGeometry(1, 1));
  const people = k.keep(new THREE.InstancedMesh(card, skin, many));
  const shade = k.keep(new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false }));
  const dark = k.keep(new THREE.InstancedMesh(k.keep(new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2)), shade, many));
  // Black on the ground: under the veil of a quiet place.
  dark.renderOrder = UNDER;
  const each = (name: string, of: (i: number) => number) => { const a = new THREE.InstancedBufferAttribute(Float32Array.from({ length: many }, (_, i) => of(i)), 1); card.setAttribute(name, a); return a; };
  each('beat', (i) => chance(i, 5) * 2);
  const kind = each('kind', () => 0);
  /** Who is small or stout has the eyes lower. */
  const low = lively && each('low', () => 0);
  if (lively) each('way', (i) => (lively.free ? (chance(i, 7) - 0.5) * 3.6 : 0));
  const at = new THREE.Object3D();
  const tone = new THREE.Color();
  const stray = lively?.free ? 0.9 : 0.16;
  for (let i = 0; i < many; i++) {
    const row = Math.floor(i / cols);
    at.position.set((((i % cols) + 0.5 + (row % 2 ? 0.25 : -0.25) * (cols > 1 ? 1 : 0)) / cols - 0.5) * p.w + (chance(i, 1) - 0.5) * stray, 0.012, ((row + 0.5) / rows - 0.5) * p.h + (chance(i, 2) - 0.5) * stray);
    at.scale.setScalar(1);
    at.updateMatrix();
    dark.setMatrixAt(i, at.matrix);
    at.scale.setScalar(0.93 + chance(i, 3) * 0.14);
    at.updateMatrix();
    people.setMatrixAt(i, at.matrix);
    people.setColorAt(i, tone.setScalar(0.72 + chance(i, 4) * 0.28));
  }
  people.visible = dark.visible = false;
  // They stand taller than their squares, and the card is one square large.
  people.frustumCulled = false;
  k.object.add(dark, people);
  const mid = new THREE.Vector3();
  people.onBeforeRender = (_r, _s, camera) => {
    people.getWorldPosition(mid);
    let turn = Math.atan2(camera.position.z - mid.z, camera.position.x - mid.x) - looks;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    uniforms.uSide.value.set(Math.abs(turn) > Math.PI / 2 ? 1 : 0, turn >= 0 ? 1 : -1);
  };

  let over = false;
  let [away, there] = [false, false];
  const ready = who(p).then((one) => {
    const cast = [one].flat() as Sprite[];
    uniforms.uKinds.value = cast.length;
    // Few looks in a large crowd: they all move a little, or one sees that they are the same.
    uniforms.uLife.value = !lively && cast.length > 1 ? 1 : 0;
    for (let i = 0; i < many; i++) { const one = Math.floor(chance(i, 6) * cast.length); kind.setX(i, one); low?.setX(i, isShort(cast[one]!.look?.build) ? 1 : 0); }
    kind.needsUpdate = true;
    if (low) low.needsUpdate = true;
    return cast;
  });
  const stand = (dot: number) => {
    if (there) return;
    there = true;
    card.scale(W * CUT * dot, H * dot, 1).translate(0, (H / 2 - FOOT) * dot, 0);
    people.visible = dark.visible = uniforms.uHere.value > 0;
  };
  // ---- a lively one: one sheet for all poses ----
  let sheet: Sheet | null = null;
  const key = lively && (lively.key ?? String(++crowds));
  if (lively && key) {
    const was = sheets.get(key);
    const one: Shared = was ?? { made: ready.then((cast) => { if (one.users) one.sheet = sheetOf(cast, lively.does ?? DOES); }), sheet: null, users: 0 };
    if (!was) sheets.set(key, one);
    one.users++;
    void one.made.then(() => {
      if (over || !one.sheet) return;
      sheet = one.sheet;
      skin.map = sheet.map;
      skin.needsUpdate = true;
      stand(sheet.dot);
    });
  }
  // ---- the others: a picture for each pose, the front and the back of each look ----
  const maps = new Map<string, THREE.Texture>();
  let pose: 'idle' | 'kneel' = sits ? 'kneel' : 'idle';
  const show = () => void ready.then((cast) => {
    if (over || lively) return;
    let map = maps.get(pose);
    if (!map) {
      const photos = cast.flatMap((sprite) => [1, 3].map((side) => sprite.figure?.photo(pose, side)));
      if (!photos[0]) return;
      const [w, h] = [photos[0].width * CUT, photos[0].height];
      // Half as sharp as a hero: they stand far off.
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(w) * cast.length, height: Math.round(h / 2) });
      const pen = c.getContext('2d')!;
      pen.imageSmoothingQuality = 'high';
      const wide = c.width / photos.length;
      photos.forEach((photo, i) => { if (photo) pen.drawImage(photo, (photo.width * (1 - CUT)) / 2, 0, w, h, i * wide, 0, wide, c.height); });
      map = k.keep(new THREE.CanvasTexture(c));
      map.colorSpace = THREE.SRGBColorSpace;
      maps.set(pose, map);
    }
    skin.map = map;
    skin.needsUpdate = true;
    stand(cast[0]!.tall / HIGH);
  });
  show();
  let [cheers, stopped, works, eyes, asleep, turned] = [false, false, false, false, false, 0];
  let last: number | null = null;
  return {
    object: k.object,
    state(is) {
      const said = (is ?? '').split(' ');
      away = said.includes('away');
      stopped = said.includes('stop');
      // Whoever is stopped stays as they were.
      if (stopped && said.filter((w) => w !== 'away').length === 1) return;
      cheers = said.includes('cheer');
      works = said.includes('work');
      eyes = said.includes('eyes');
      if (!cheers) uniforms.uHop.value = 0;
      const next = said.includes('sit') || (sits && !cheers && !said.includes('stand')) ? 'kneel' : 'idle';
      if (next !== pose) { pose = next; show(); }
    },
    frame(second, moving) {
      const gone = Math.max(0, second - (last ?? second));
      const softly = (now: number, to: number, takes: number) => (moving && last !== null ? now + Math.sign(to - now) * Math.min(Math.abs(to - now), gone / takes) : to);
      const here = (uniforms.uHere.value = softly(uniforms.uHere.value, away ? 0 : 1, 0.5));
      if (there) people.visible = dark.visible = here > 0;
      shade.opacity = 0.3 * here;
      if (lively) {
        const { uLife, uSnow, uWork, uAll, uEyes } = uniforms;
        uLife.value = softly(uLife.value, asleep || !moving || lively.free ? 0 : 1, WAKES);
        if (lively.snow) uSnow.value = softly(uSnow.value, asleep ? 1 : 0, WAKES);
        // Whoever turns stands upright first; so does everybody with "less motion".
        uWork.value = sheet?.works && moving && !turned && (works || (lively.free && !asleep)) ? 1 : 0;
        uniforms.uFree.value = lively.free && !works ? 1 : 0;
        uAll.value = sheet?.turns && !uWork.value && (turned || lively.free) ? 1 : 0;
        uEyes.value = Math.max(eyes ? 1 : 0, turned * 2 - 1);
      }
      last = second;
      if (stopped) return;
      if (moving || !uniforms.uLife.value) uniforms.uTime.value = second;
      // They do not all start at once.
      uniforms.uHop.value = cheers && moving ? Math.min(1, uniforms.uHop.value + 0.02) : 0;
    },
    sleeps(is) { asleep = is; },
    look(to, share) {
      turned = uniforms.uTurn.value = to ? share : 0;
      if (to) uniforms.uToward.value.set(to.x, to.y);
    },
    dispose() {
      over = true;
      const one = key ? sheets.get(key) : undefined;
      if (one && !--one.users) {
        sheets.delete(key!);
        if (one.sheet) { one.sheet.stop = true; one.sheet.map.dispose(); }
      }
      k.dispose();
    },
  };
};

export const crowd: Builder = (p) => {
  const name = nameIn(p);
  const lively = LIVELY[name] ?? (wordsOf(p).includes('turn') ? {} : null);
  return crowdOf(named, name === 'strikers', lively && { ...lively, key: `${name} ${p.color ?? ''}` })(p);
};

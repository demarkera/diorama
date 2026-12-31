/**
 * A crowd at an edge: up to 200 in rows, about two to a square each way, photos of the same few figures that turn to the
 * eye. For 3 by 2 squares to 9 by 6. Nobody can click them. The words of the state add up: they stand (without a word;
 * `strikers` sit), 'cheer' (a small hop), 'sit', 'stand' (who sits gets up), 'stop' (from now on nobody moves, whatever they did).
 * `text`: who they are, `soldiers` (without a word), `miners`, `thralls`, `pilgrims`, `dockers`, `strikers` or `clans`, and
 * perhaps the side to which they look: 'soldiers west'; without one it is south. `color`: the cloth of all of them.
 * `crowdOf` makes a crowd of somebody of your own, or of a few.
 */
import * as THREE from 'three';
import { HIGH, PHOTO_H as H, PHOTO_W as W, under } from '../figures/kit.js';
import { chance } from '../glow.js';
import type { Sprite } from '../sprites.js';
import { kit, somebody, tintOf, type Builder, type ModelIn } from './model.js';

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
};
const wordsOf = (p: ModelIn) => (p.text ?? '').split(' ');
const nameIn = (p: ModelIn) => wordsOf(p).find((w) => w in WHO) ?? 'soldiers';
const named = (p: ModelIn) => Promise.all([WHO[nameIn(p)]!(p.color ? { cloth: tintOf(p.color, '#5b6068') } : {})].flat());
const SIDES: Record<string, number> = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
/** What of a photo is under the soles. */
const FOOT = under(false);
/** What is used of its width: the rest is room for a raised blade. */
const CUT = 0.62;

/** Give it to `modelsOn` for `crowd`. `who`: any sprite with a figure (one that is only a picture has no back), or a few of them as large as each other: then each in the crowd is one of these, and they breathe and lean a little. `sits`: they do without a word. */
export const crowdOf = (who: (p: ModelIn) => Promise<Sprite | readonly Sprite[]>, sits = false): Builder => (p) => {
  const k = kit();
  const looks = SIDES[wordsOf(p).find((w) => w in SIDES) ?? 'south']!;
  // About two to a square each way; never more than 200.
  const by = Math.min(1.9, Math.sqrt(200 / (p.w * p.h)));
  const [cols, rows] = [Math.max(1, Math.floor(p.w * by)), Math.max(1, Math.floor(p.h * by))];
  const many = cols * rows;

  const uniforms = { uTime: { value: 0 }, uHop: { value: 0 }, uLife: { value: 0 }, uKinds: { value: 1 }, uSide: { value: new THREE.Vector2(0, 1) } };
  // As the stage shows its figures: their light is in the photo.
  const skin = k.keep(new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    // Each stands upright and turns only round itself. The picture has the front and the back of each look, side by side.
    shader.vertexShader = `uniform float uTime; uniform float uHop; uniform float uLife; uniform float uKinds; uniform vec2 uSide; attribute float beat; attribute float kind;\n${shader.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = (mix(vMapUv.x, 1.0 - vMapUv.x, step(uSide.y, 0.0)) + uSide.x + kind * 2.0) / (2.0 * uKinds);')
      .replace('#include <project_vertex>', `
        vec4 foot = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec2 toEye = normalize(cameraPosition.xz - foot.xz);
        float tall = length(instanceMatrix[1].xyz);
        float lean = uLife * sin(uTime * (0.5 + beat * 0.35) + beat * 40.0) * 0.03 * position.y;
        foot.xz += vec2(toEye.y, -toEye.x) * (position.x + lean) * tall;
        foot.y += position.y * tall + uHop * max(0.0, sin(uTime * (6.0 + beat) + beat * 40.0)) * 0.16;
        vec4 mvPosition = viewMatrix * foot;
        gl_Position = projectionMatrix * mvPosition;`)}`;
  };
  skin.customProgramCacheKey = () => 'crowd';
  const card = k.keep(new THREE.PlaneGeometry(1, 1));
  const people = k.keep(new THREE.InstancedMesh(card, skin, many));
  const dark = k.keep(new THREE.InstancedMesh(k.keep(new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2)), k.keep(new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false })), many));
  card.setAttribute('beat', new THREE.InstancedBufferAttribute(Float32Array.from({ length: many }, (_, i) => chance(i, 5) * 2), 1));
  const kind = new THREE.InstancedBufferAttribute(new Float32Array(many), 1);
  card.setAttribute('kind', kind);
  const at = new THREE.Object3D();
  const tone = new THREE.Color();
  for (let i = 0; i < many; i++) {
    const row = Math.floor(i / cols);
    at.position.set((((i % cols) + 0.5 + (row % 2 ? 0.25 : -0.25) * (cols > 1 ? 1 : 0)) / cols - 0.5) * p.w + (chance(i, 1) - 0.5) * 0.16, 0.012, ((row + 0.5) / rows - 0.5) * p.h + (chance(i, 2) - 0.5) * 0.16);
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
  const ready = who(p).then((one) => {
    const cast = [one].flat() as Sprite[];
    uniforms.uKinds.value = cast.length;
    // Few looks in a large crowd: they all move a little, or one sees that they are the same.
    uniforms.uLife.value = cast.length > 1 ? 1 : 0;
    for (let i = 0; i < many; i++) kind.setX(i, Math.floor(chance(i, 6) * cast.length));
    kind.needsUpdate = true;
    return cast;
  });
  const maps = new Map<string, THREE.Texture>();
  let pose: 'idle' | 'kneel' = sits ? 'kneel' : 'idle';
  const show = () => void ready.then((cast) => {
    if (over) return;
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
    if (people.visible) return;
    const dot = cast[0]!.tall / HIGH;
    card.scale(W * CUT * dot, H * dot, 1).translate(0, (H / 2 - FOOT) * dot, 0);
    people.visible = dark.visible = true;
  });
  show();
  let [cheers, stopped] = [false, false];
  return {
    object: k.object,
    state(is) {
      const said = (is ?? '').split(' ');
      stopped = said.includes('stop');
      // Whoever is stopped stays as they were.
      if (stopped && said.length === 1) return;
      cheers = said.includes('cheer');
      if (!cheers) uniforms.uHop.value = 0;
      const next = said.includes('sit') || (sits && !cheers && !said.includes('stand')) ? 'kneel' : 'idle';
      if (next !== pose) { pose = next; show(); }
    },
    frame(second, moving) {
      if (stopped) return;
      if (moving || !uniforms.uLife.value) uniforms.uTime.value = second;
      // They do not all start at once.
      uniforms.uHop.value = cheers && moving ? Math.min(1, uniforms.uHop.value + 0.02) : 0;
    },
    dispose() { over = true; k.dispose(); },
  };
};

export const crowd: Builder = (p) => crowdOf(named, nameIn(p) === 'strikers')(p);

/**
 * An army at an edge: up to 200 in rows, about two to a square each way, each a photo of the same figure that turns to the
 * eye. For 3 by 2 squares to 9 by 6. Nobody can click them. States: they stand (without a word), 'cheer' (a small hop).
 * `text`: who they are, `soldiers` (without a word), `miners` or `thralls`, and perhaps the side to which they look: 'soldiers
 * west'; without one it is south. `color`: their cloth. `crowdOf` makes a crowd of somebody of your own.
 */
import * as THREE from 'three';
import { HIGH, PHOTO_H as H, PHOTO_W as W, under } from '../figures/kit.js';
import { chance } from '../glow.js';
import type { Sprite } from '../sprites.js';
import { kit, somebody, tintOf, type Builder, type ModelIn } from './model.js';

/** With a cloth of another color, or their own. */
const WHO: Record<string, (dyed: { cloth?: string }) => Promise<Sprite>> = {
  soldiers: (dyed) => somebody({ wears: 'helmet', outfit: 'mail', cloth: '#5f6a7a', ...dyed }, '#8b929c', { weapon: 'spear' }),
  miners: (dyed) => somebody({ build: 'stout', beard: 'long', hairColor: '#6a4a30', cloth: '#5a4a3a', ...dyed }, '#8a7a5a', { weapon: 'pickaxe', extras: ['goggles'] }),
  thralls: (dyed) => somebody({ build: 'slim', hairColor: '#9a968e', skin: '#c9c4bc', outfit: 'robe', cloth: '#9a968c', ...dyed }, '#77736b'),
};
const wordsOf = (p: ModelIn) => (p.text ?? '').split(' ');
const named = (p: ModelIn) => WHO[wordsOf(p).find((w) => w in WHO) ?? 'soldiers']!(p.color ? { cloth: tintOf(p.color, '#5b6068') } : {});
const SIDES: Record<string, number> = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
/** What of a photo is under the soles. */
const FOOT = under(false);
/** What is used of its width: the rest is room for a raised blade. */
const CUT = 0.62;

/** Give it to `modelsOn` for `crowd`. `who`: any sprite with a figure (one that is only a picture has no back). */
export const crowdOf = (who: (p: ModelIn) => Promise<Sprite>): Builder => (p) => {
  const k = kit();
  const looks = SIDES[wordsOf(p).find((w) => w in SIDES) ?? 'south']!;
  // About two to a square each way; never more than 200.
  const by = Math.min(1.9, Math.sqrt(200 / (p.w * p.h)));
  const [cols, rows] = [Math.max(1, Math.floor(p.w * by)), Math.max(1, Math.floor(p.h * by))];
  const many = cols * rows;

  const uniforms = { uTime: { value: 0 }, uHop: { value: 0 }, uSide: { value: new THREE.Vector2(0, 1) } };
  // As the stage shows its figures: their light is in the photo.
  const skin = k.keep(new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    // Each stands upright and turns only round itself. Half of the picture is their front, half their back.
    shader.vertexShader = `uniform float uTime; uniform float uHop; uniform vec2 uSide; attribute float beat;\n${shader.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = (mix(vMapUv.x, 1.0 - vMapUv.x, step(uSide.y, 0.0)) + uSide.x) * 0.5;')
      .replace('#include <project_vertex>', `
        vec4 foot = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec2 toEye = normalize(cameraPosition.xz - foot.xz);
        float tall = length(instanceMatrix[1].xyz);
        foot.xz += vec2(toEye.y, -toEye.x) * position.x * tall;
        foot.y += position.y * tall + uHop * max(0.0, sin(uTime * (6.0 + beat) + beat * 40.0)) * 0.16;
        vec4 mvPosition = viewMatrix * foot;
        gl_Position = projectionMatrix * mvPosition;`)}`;
  };
  skin.customProgramCacheKey = () => 'crowd';
  const card = k.keep(new THREE.PlaneGeometry(1, 1));
  const people = k.keep(new THREE.InstancedMesh(card, skin, many));
  const dark = k.keep(new THREE.InstancedMesh(k.keep(new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2)), k.keep(new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false })), many));
  card.setAttribute('beat', new THREE.InstancedBufferAttribute(Float32Array.from({ length: many }, (_, i) => chance(i, 5) * 2), 1));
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
  void who(p).then((sprite) => {
    const photos = [1, 3].map((side) => sprite.figure?.photo('idle', side));
    if (over || !photos[0]) return;
    const [w, h] = [photos[0].width * CUT, photos[0].height];
    // Half as sharp as a hero: they stand far off.
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h / 2) });
    const pen = c.getContext('2d')!;
    pen.imageSmoothingQuality = 'high';
    photos.forEach((photo, i) => { if (photo) pen.drawImage(photo, (photo.width * (1 - CUT)) / 2, 0, w, h, (i * c.width) / 2, 0, c.width / 2, c.height); });
    const map = k.keep(new THREE.CanvasTexture(c));
    map.colorSpace = THREE.SRGBColorSpace;
    skin.map = map;
    skin.needsUpdate = true;
    const dot = sprite.tall / HIGH;
    card.scale(W * CUT * dot, H * dot, 1).translate(0, (H / 2 - FOOT) * dot, 0);
    people.visible = dark.visible = true;
  });
  let cheers = false;
  return {
    object: k.object,
    state(is) { cheers = is === 'cheer'; if (!cheers) uniforms.uHop.value = 0; },
    frame(second, moving) {
      uniforms.uTime.value = second;
      // They do not all start at once.
      uniforms.uHop.value = cheers && moving ? Math.min(1, uniforms.uHop.value + 0.02) : 0;
    },
    dispose() { over = true; k.dispose(); },
  };
};

export const crowd = crowdOf(named);

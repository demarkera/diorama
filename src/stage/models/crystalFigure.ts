/**
 * A figure of light in a crystal, one hand flat against the inside. `text`: who, `child`, `girl` or `woman` (without a word).
 * State 'gone': nobody. On one square it stands there alone; with the squares of a crystal (`w`, `h`) it is seen in its face
 * from every side: it is drawn as if it were so much nearer. `color`: of the light. `crystalFigureOf` puts somebody of your
 * own there.
 */
import * as THREE from 'three';
import { HIGH, PHOTO_H as H, PHOTO_W as W, under } from '../figures/kit.js';
import { dropGlow, glow } from '../glow.js';
import { ofLight } from '../ofLight.js';
import { rgbOf } from '../people.js';
import type { Sprite } from '../sprites.js';
import { kit, somebody, tintOf, type Builder, type ModelIn } from './model.js';

const PALE = { hair: 'long', hairColor: '#f4f2ee', skin: '#fbf3ee', cloth: '#9a9ca2' } as const;
/** `high`: how tall, against others of that build. */
const WHO: Record<string, { made(): Promise<Sprite>; high: number }> = {
  child: { made: () => somebody({ ...PALE, build: 'small', outfit: 'robe' }, '#93c8ea'), high: 1.15 },
  girl: { made: () => somebody({ ...PALE, build: 'slim', outfit: 'vest' }, '#93c8ea', { extras: ['ponytail'] }), high: 0.8 },
  woman: { made: () => somebody({ ...PALE, build: 'slim', outfit: 'gown' }, '#93c8ea'), high: 0.97 },
};
const LIGHT = '#dfe9ff';
const named = ({ text, color }: ModelIn) => {
  const { made, high } = WHO[text ?? ''] ?? WHO.woman!;
  return made().then((s) => ofLight({ ...s, tall: s.tall * high }, rgbOf(tintOf(color, LIGHT))));
};
/** What of a photo is under the soles. */
const FOOT = under(false);

/** Give it to `modelsOn` for `crystal-figure`. `ofLight` makes any sprite one of light. */
export const crystalFigureOf = (who: (p: ModelIn) => Promise<Sprite>): Builder => (p) => {
  const k = kit();
  const light = tintOf(p.color, LIGHT);
  const near = Math.max(p.w, p.h) > 1 ? Math.hypot(p.w, p.h) / 2 + 0.7 : 1.1;
  /** Its depth is that of a point nearer to the eye; its place in the picture stays. */
  const inFront = (m: THREE.Material) => {
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', `gl_Position = projectionMatrix * mvPosition;
        vec4 nearer = projectionMatrix * vec4(mvPosition.xy, min(mvPosition.z + ${near.toFixed(2)}, -0.12), 1.0);
        gl_Position.z = nearer.z / nearer.w * gl_Position.w;`);
    };
    m.customProgramCacheKey = () => `in a crystal ${near.toFixed(2)}`;
  };
  const halo = glow(light);
  halo.material.opacity = 0.36;
  inFront(halo.material);
  halo.renderOrder = 4;
  k.object.add(halo);
  const skin = k.keep(new THREE.SpriteMaterial({ transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.03, toneMapped: false }));
  inFront(skin);
  const figure = new THREE.Sprite(skin);
  figure.renderOrder = 5;
  figure.visible = false;
  k.object.add(figure);
  let over = false;
  let tall = 1;
  const stand = (up: number) => {
    figure.position.y = (H / 2 - FOOT) * (tall / HIGH) + up;
    halo.position.y = tall * 0.5 + up;
  };
  void who(p).then((sprite) => {
    // A hand is raised: flat against the inside.
    const photo = sprite.figure?.photo('cast', 0) ?? sprite.frames.idle;
    if (over || !photo) return;
    // The face of a great crystal shows them larger.
    tall = sprite.tall * (Math.max(p.w, p.h) > 1 ? 1.6 : 1);
    const map = k.keep(new THREE.CanvasTexture(photo));
    map.colorSpace = THREE.SRGBColorSpace;
    skin.map = map;
    skin.needsUpdate = true;
    figure.scale.set((W * tall) / HIGH, (H * tall) / HIGH, 1);
    halo.scale.set(tall * 1.9, tall * 2.1, 1);
    figure.visible = true;
    stand(0.05);
  });
  return {
    object: k.object,
    state(is) { k.object.visible = is !== 'gone'; },
    frame(second, moving) {
      if (!moving) return;
      skin.opacity = 0.86 + Math.sin(second * 1.6) * 0.1;
      halo.material.opacity = 0.36 + Math.sin(second * 1.1) * 0.12;
      stand(0.07 + Math.sin(second * 0.9) * 0.03);
    },
    dispose() { over = true; dropGlow(halo); k.dispose(); },
  };
};

export const crystalFigure = crystalFigureOf(named);

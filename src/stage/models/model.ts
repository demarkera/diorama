/**
 * What every model is built with. A model is built round the middle of its squares, on the floor: x to the right, y up, z
 * to the south; its front looks south (+z). One square is 1. What hangs on a wall has its back at z = 0 and looks along +z.
 * For a phone: at most three meshes for a thing (many of the same are instances), and few real lights (`realLight` of
 * parts.ts). `index.ts` puts them on a stage.
 */
import * as THREE from 'three';
import { COLORS, type Color } from '../../core/colors.js';
import type { Look } from '../looks.js';
import { spriteOf, type Arms, type Sprite } from '../sprites.js';

/** What a builder is told: a `Modeled` of core/models.ts without its place. */
export interface ModelIn {
  /** Squares that it covers. */
  w: number; h: number;
  /** A name of colors.ts, or '#rrggbb'. */
  color?: string | undefined;
  /** What the model makes of it: who the crowd is, which way the steps go. */
  text?: string | undefined;
  mount: 'floor' | 'wall';
}
export interface Made {
  object: THREE.Object3D;
  /** Another state, at the start too; `undefined`: as it is without a word. */
  state?(is: string | undefined): void;
  /** `moving` false: "less motion", all that would take time is done at once. */
  frame?(second: number, moving: boolean): void;
  /** Who stands in it turns to this spot of the map: `share` of the way, 0 to 1. Null: back again. */
  look?(to: { x: number; y: number } | null, share: number): void;
  /** Who stands in it sleeps on their feet from now on, or wakes. */
  sleeps?(is: boolean): void;
  dispose(): void;
}
export type Builder = (p: ModelIn) => Made;

export const tintOf = (color: string | undefined, or: string): string => (!color ? or : color.startsWith('#') ? color : COLORS[color as Color]?.hex ?? or);

/** Collects what has to be thrown away. */
export function kit() {
  const object = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(t: T) => (trash.push(t), t);
  const skin = (color: string, more: THREE.MeshLambertMaterialParameters = {}) => keep(new THREE.MeshLambertMaterial({ color, ...more }));
  const mesh = (shape: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = object) => {
    const made = new THREE.Mesh(keep(shape), material);
    made.position.set(x, y, z);
    to.add(made);
    return made;
  };
  /** A block that stands with its foot at `y`. */
  const box = (w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z);
  return { object, keep, skin, mesh, box, dispose: () => trash.forEach((t) => t.dispose()) };
}

const PLAIN: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6a6f78' };
/** Somebody for a model with people in it. `color`: their trim. */
export const somebody = (look: Partial<Look>, color: string, arms: Partial<Arms> = {}): Promise<Sprite> =>
  spriteOf({ id: 'model', name: '', size: 'medium', color, imageUrl: '', art: null, hero: true, by: null, start: null, health: 4, down: false, dead: false }, [], null, { ...PLAIN, ...look }, null, undefined, { weapon: 'none', shield: false, emblem: 'boss', ...arms });

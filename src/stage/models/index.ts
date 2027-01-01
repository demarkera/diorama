/**
 * The models of core/models.ts on a stage (`Stage.world`):
 *
 *     const models = modelsOn(standOn(stage, relief));
 *     models.set(place.models ?? []);  // again with each change: what is the same stays
 *     models.frame(second, true);      // with each picture
 *     models.dispose();                // before stage.dispose()
 *
 * After `stage.raise` with another relief, make them anew: they stand on the floor they were given.
 */
import * as THREE from 'three';
import { FINE, floorAt, type Relief } from '../../core/mapRelief.js';
import type { Modeled, ModelId } from '../../core/models.js';
import type { Stage } from '../scene.js';
import { beaconFront } from './beaconFront.js';
import { bigCrystal } from './bigCrystal.js';
import { brokenFloor } from './brokenFloor.js';
import { cagedStone } from './cagedStone.js';
import { churchFront } from './churchFront.js';
import { coreCage } from './coreCage.js';
import { crowd } from './crowd.js';
import { crystalFigure } from './crystalFigure.js';
import { farCity } from './farCity.js';
import { farWings } from './farWings.js';
import { ghostHouse } from './ghostHouse.js';
import { glassStair } from './glassStair.js';
import { glassTower } from './glassTower.js';
import { glassWall } from './glassWall.js';
import { goldDome } from './goldDome.js';
import { greatLamp } from './greatLamp.js';
import { harness } from './harness.js';
import { ironCrack } from './ironCrack.js';
import { talkingDoor } from './ironDoor.js';
import { lampRack } from './lampRack.js';
import { lightPlanks } from './lightPlanks.js';
import { lightWheel } from './lightWheel.js';
import type { Builder, Made } from './model.js';
import { openVault } from './openVault.js';
import { scratches } from './scratches.js';
import { scriptWall } from './scriptWall.js';
import { seaChain } from './seaChain.js';
import { shellLamp } from './shellLamp.js';
import { skyHole } from './skyHole.js';
import { slitView } from './slitView.js';
import { anvil, forge } from './smithy.js';
import { spikeTower } from './spikeTower.js';
import { splinterRing } from './splinterRing.js';
import { stoneHeap } from './stoneHeap.js';
import { strapChair } from './strapChair.js';
import { swingingBells } from './swingingBells.js';
import { towerFoot } from './towerFoot.js';
import { wardPost } from './wardPost.js';
import { whiteLamp } from './whiteLamp.js';
import { whiteThreads } from './whiteThreads.js';
import { youngCrystals } from './youngCrystals.js';

export const MODELS: Record<ModelId, Builder> = {
  anvil, forge, 'big-crystal': bigCrystal, 'crystal-figure': crystalFigure, 'lamp-rack': lampRack, crowd, 'beacon-front': beaconFront, 'caged-stone': cagedStone,
  'glass-stair': glassStair, 'light-wheel': lightWheel, 'light-planks': lightPlanks, harness, 'strap-chair': strapChair, scratches,
  'spike-tower': spikeTower, 'far-city': farCity, 'tower-foot': towerFoot, 'church-front': churchFront, 'core-cage': coreCage, 'ward-post': wardPost, 'script-wall': scriptWall, 'slit-view': slitView,
  'white-lamp': whiteLamp, 'ghost-house': ghostHouse, 'great-lamp': greatLamp, 'talking-door': talkingDoor, 'white-threads': whiteThreads, 'swinging-bells': swingingBells, 'sea-chain': seaChain,
  'stone-heap': stoneHeap, 'iron-crack': ironCrack, 'far-wings': farWings, 'sky-hole': skyHole,
  'gold-dome': goldDome, 'glass-tower': glassTower, 'glass-wall': glassWall, 'broken-floor': brokenFloor, 'open-vault': openVault, 'young-crystals': youngCrystals, 'splinter-ring': splinterRing, 'shell-lamp': shellLamp,
};

export interface Models {
  /** What is there now. Only what is new is built, and what is gone is taken away; a new state is only told. */
  set(list: readonly Modeled[]): void;
  /** `moving` false: "less motion". */
  frame(second: number, moving: boolean): void;
  /** All crowds of the map turn to this spot, each person by themselves: `share` of the way, 0 to 1. Null: they look where they looked. */
  look(to: { x: number; y: number } | null, share?: number): void;
  /** All crowds sleep on their feet from now on, those that come later too, or they wake. */
  sleep(is: boolean): void;
  dispose(): void;
}
export type Spot = Required<Pick<Modeled, 'x' | 'y' | 'w' | 'h' | 'mount'>>;
/** Puts a model at its squares, and returns how to take it away again. */
export type Stand = (object: THREE.Object3D, at: Spot) => () => void;

/** `own`: builders of an app's own in the place of these, as `{ crowd: crowdOf(…) }`. */
export function modelsOn(stand: Stand, own: Partial<Record<ModelId, Builder>> = {}): Models {
  const shown = new Map<string, { made: Made; state: string | undefined; away(): void }>();
  /** What the crowds were told, for those that come later. */
  let [asleep, looked]: [boolean, [to: { x: number; y: number } | null, share: number]] = [false, [null, 0]];
  const drop = (key: string) => {
    const { made, away } = shown.get(key)!;
    shown.delete(key);
    away();
    made.dispose();
  };
  return {
    set(list) {
      // The same at the same squares, twice, is one.
      const wanted = new Map(list.map((m) => [JSON.stringify([m.model, m.x, m.y, m.w ?? 1, m.h ?? 1, m.mount ?? 'floor', m.color, m.text]), m]));
      // First what goes: its real light is free for what comes.
      for (const key of [...shown.keys()]) if (!wanted.has(key)) drop(key);
      for (const [key, { model, x, y, w = 1, h = 1, color, text, state, mount = 'floor' }] of wanted) {
        const was = shown.get(key);
        if (was) {
          if (was.state !== state) was.made.state?.((was.state = state));
          continue;
        }
        // A map may come from a later Diorama.
        const build: Builder | undefined = own[model] ?? MODELS[model];
        if (!build) continue;
        const made = build({ w, h, color, text, mount });
        // As the figures are shown. The tones of a stage with shadows take the grey out of what is dark: iron is blue there, and oak orange.
        made.object.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).toneMapped = false; });
        made.state?.(state);
        if (asleep) made.sleeps?.(true);
        if (looked[0]) made.look?.(...looked);
        shown.set(key, { made, state, away: stand(made.object, { x, y, w, h, mount }) });
      }
    },
    frame(second, moving) { for (const { made } of shown.values()) made.frame?.(second, moving); },
    look(to, share = 1) { looked = [to, share]; for (const { made } of shown.values()) made.look?.(to, share); },
    sleep(is) { asleep = is; for (const { made } of shown.values()) made.sleeps?.(is); },
    dispose() { for (const key of [...shown.keys()]) drop(key); },
  };
}

/** On the floor of a stage, or on the nearest wall. Between the eye and who has to be seen they are cut away like the walls (`Stage.cutAway`). */
export function standOn(stage: Pick<Stage, 'world' | 'cutsWith'>, relief: Relief): Stand {
  return (object, at) => {
    const { x, y, turn } = at.mount === 'wall' ? wallBy(relief, at) : { x: at.x + at.w / 2, y: at.y + at.h / 2, turn: 0 };
    object.position.set(x, floorAt(relief, at.x + at.w / 2, at.y + at.h / 2), y);
    // A model may lie along its longer side already.
    object.rotation.y += turn;
    object.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      stage.cutsWith(o.material as THREE.Material);
      // What is of light throws no shadow, and what hangs on a wall is flat.
      o.castShadow = at.mount === 'floor' && !(o instanceof THREE.InstancedMesh) && o.material instanceof THREE.MeshLambertMaterial;
    });
    stage.world.add(object);
    shadowsAnew(stage.world);
    return () => {
      stage.world.remove(object);
      shadowsAnew(stage.world);
    };
  };
}

/** The stage draws its shadows only when a figure moved: with the next picture they are drawn once for this too. */
const asked = new WeakSet<THREE.Scene>();
function shadowsAnew(world: THREE.Scene) {
  if (asked.has(world)) return;
  asked.add(world);
  const before = world.onBeforeRender;
  world.onBeforeRender = function (renderer, ...more) {
    asked.delete(world);
    world.onBeforeRender = before;
    renderer.shadowMap.needsUpdate = true;
    before.call(world, renderer, ...more);
  };
}

/** As high as a wall, in squares. */
const TALL = 1.9;
const WAYS = [[0, -1], [-1, 0], [1, 0], [0, 1]] as const;
/**
 * The face of the wall nearest to the middle of these squares, and how to turn to look away from it. Squares in a line lie
 * along their wall. Where they are in the wall itself: its nearest face, and of two as near the one to the middle of the map.
 * Where no wall is near: the north edge of the squares.
 */
function wallBy({ heights, width, height }: Relief, { x, y, w, h }: Omit<Spot, 'mount'>): { x: number; y: number; turn: number } {
  const [mx, my] = [x + w / 2, y + h / 2];
  const [fx, fy] = [Math.floor(mx * FINE), Math.floor(my * FINE)];
  const wall = (i: number, j: number) => (i < 0 || j < 0 || i >= width || j >= height ? null : heights[j * width + i]! >= TALL);
  const within = wall(fx, fy) === true;
  let best: { far: number; way: readonly [number, number] } | null = null;
  const inward = ([dx, dy]: (typeof WAYS)[number]) => dx * (width / 2 - fx) + dy * (height / 2 - fy);
  for (const way of within ? [...WAYS].sort((a, b) => inward(b) - inward(a)) : WAYS) {
    if (w !== h && (w > h) !== (way[0] === 0)) continue;
    for (let far = 1; far <= 2 * FINE && far < (best?.far ?? Infinity) - 1; far++) {
      const there = wall(fx + way[0] * far, fy + way[1] * far);
      if (there === null) break;
      if (there !== within) { best = { far, way }; break; }
    }
  }
  if (!best) return { x: mx, y, turn: 0 };
  const { far, way: [dx, dy] } = best;
  const out = within ? 1 : -1;
  // The edge between two samples, and a little before it.
  const edge = (f: number, d: number) => (f + d * far + (d < 0 ? 1 : 0)) / FINE + d * out * 0.02;
  return { x: dx ? edge(fx, dx) : mx, y: dy ? edge(fy, dy) : my, turn: Math.atan2(dx * out, dy * out) };
}

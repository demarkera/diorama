/** What the game master builds, in photos: one picture of a thing, with it from each of eight sides, taken once for the page. */
import type { Thing } from '../../core/scenery.js';
import { CRITTER_BUILDS } from './critters.js';
import type { BufferGeometry } from 'three';
import { photographRound, shadowOf, type Frame } from './kit.js';
import { NATURE_BUILDS } from './nature.js';
import { THING_BUILDS, type Build } from './things.js';
import { FOLK_BUILDS } from './folk.js';

export const BUILDS: Partial<Record<Thing, Build>> = { ...THING_BUILDS, ...CRITTER_BUILDS, ...NATURE_BUILDS, ...FOLK_BUILDS };
/** The same from everywhere: one photo is enough. */
const ROUND: readonly Thing[] = ['barrel', 'urn', 'brazier', 'cauldron', 'stool', 'roundTable', 'candles', 'fountain', 'torch', 'campfire', 'lampPost', 'crystalBall', 'sacks', 'baskets', 'stump'];
/** Drawn in three kinds from above, and the same animal or heap from every side. */
const ONE_KIND: readonly Thing[] = ['pig', 'sheep', 'crow', 'frog', 'spider', 'hay', 'stump', 'log'];
const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
/** Of a square of the map, which is 100 wide for who builds them. */
const DOTS = 48;
/** From this high they are photographed, as the figures are. */
const PITCH = 0.35;

export interface Photos {
  picture: HTMLCanvasElement;
  frame: Frame;
  /** How many are beside each other in the picture. */
  sides: number;
}
/** As wide and high as one photo is on the map, and how much of it is below the middle of the square. */
export const sizeOf = ({ frame: { w, h, under } }: Photos) => ({ wide: w / DOTS, high: h / DOTS, under: under / DOTS });

const taken = new Map<string, Photos>();
const nameOf = (thing: Thing, shape: number) => `${thing} ${ONE_KIND.includes(thing) ? 0 : shape}`;
export const photosTaken = (thing: Thing, shape: number) => taken.get(nameOf(thing, shape));
const shadows = new Map<string, BufferGeometry>();
/** Its shape for the shadow it throws, a square of the map 100 wide and looking along x; null for what is only drawn. */
export function shadowOfThing(thing: Thing, shape: number): BufferGeometry | null {
  const [build, name] = [BUILDS[thing], nameOf(thing, shape)];
  if (!build) return null;
  const made = shadows.get(name) ?? shadowOf((kit) => build(kit, shape));
  shadows.set(name, made);
  return made;
}
/** Null where the browser can't take them now. */
export function takePhotos(thing: Thing, shape: number): Photos | null {
  const [build, done] = [BUILDS[thing], photosTaken(thing, shape)];
  if (done || !build) return done ?? null;
  const sides = ROUND.includes(thing) ? [1] : ALL;
  const made = photographRound((kit) => build(kit, shape), 100 / DOTS, PITCH, sides);
  if (!made) return null;
  const photos = { ...made, sides: sides.length };
  taken.set(nameOf(thing, shape), photos);
  return photos;
}

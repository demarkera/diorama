/** What the game master builds, in photos: one picture of a thing, with it from each of eight sides, taken once for the page. */
import type { Colors } from '../../core/colors.js';
import type { Thing } from '../../core/scenery.js';
import { dyeOf } from '../dye.js';
import { CRITTER_BUILDS } from './critters.js';
import type { BufferGeometry } from 'three';
import { photographRound, shadowOf, type Frame } from './kit.js';
import { NATURE_BUILDS } from './nature.js';
import { MORE_BUILDS } from './moreThings.js';
import { THING_BUILDS, type Build } from './things.js';
import { FOLK_BUILDS } from './folk.js';
import { CITY_BUILDS } from './cityThings.js';
import { WEST_BUILDS } from './westThings.js';
import { SEA_BUILDS } from './seaThings.js';
import { SPACE_BUILDS } from './spaceThings.js';
import { TALE_BUILDS } from './taleThings.js';
import { NIGHT_BUILDS } from './nightThings.js';

export const BUILDS: Partial<Record<Thing, Build>> = { ...THING_BUILDS, ...MORE_BUILDS, ...CRITTER_BUILDS, ...NATURE_BUILDS, ...FOLK_BUILDS, ...CITY_BUILDS, ...WEST_BUILDS, ...SEA_BUILDS, ...SPACE_BUILDS, ...TALE_BUILDS, ...NIGHT_BUILDS };
/** The same from everywhere: one photo is enough. */
const ROUND: readonly Thing[] = ['barrel', 'urn', 'brazier', 'cauldron', 'stool', 'roundTable', 'candles', 'fountain', 'torch', 'campfire', 'lampPost', 'crystalBall', 'sacks', 'baskets', 'stump', 'font', 'incense', 'bollard', 'ropes', 'capstan', 'lantern', 'powderKeg', 'garbage', 'fireBarrel', 'lightTube', 'hologram', 'growthTank', 'roofVent', 'spittoon', 'tumbleweed', 'bambooTorch', 'cannonballs', 'orbLamp', 'beacon', 'festivalFire', 'paperBalloon', 'cornPot', 'greasedPole', 'mortarPestle', 'milkCans', 'sugarCane', 'cornStalks', 'coffeeBush', 'termiteMound', 'umbrellaPine', 'clawFlower', 'whirlwind', 'fireflies', 'pillowPile', 'fogBank', 'policeLamp', 'candleHeap', 'balloons', 'sparkCoil'];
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
const photoOf = (thing: Thing, shape: number, colors: Colors | null) => `${nameOf(thing, shape)} ${dyeOf(thing, colors)?.key ?? ''}`;
export const photosTaken = (thing: Thing, shape: number, colors: Colors | null = null) => taken.get(photoOf(thing, shape, colors));
const shadows = new Map<string, BufferGeometry>();
/** Its shape for the shadow it throws, the same in all colors, a square of the map 100 wide and looking along x; null for what is only drawn. */
export function shadowOfThing(thing: Thing, shape: number): BufferGeometry | null {
  const [build, name] = [BUILDS[thing], nameOf(thing, shape)];
  if (!build) return null;
  const made = shadows.get(name) ?? shadowOf((kit) => build(kit, shape));
  shadows.set(name, made);
  return made;
}
/** Null where the browser can't take them now. */
export function takePhotos(thing: Thing, shape: number, colors: Colors | null = null): Photos | null {
  const [build, done] = [BUILDS[thing], photosTaken(thing, shape, colors)];
  if (done || !build) return done ?? null;
  const sides = ROUND.includes(thing) ? [1] : ALL;
  const made = photographRound((kit) => build(kit, shape), 100 / DOTS, PITCH, sides, dyeOf(thing, colors));
  if (!made) return null;
  const photos = { ...made, sides: sides.length };
  taken.set(photoOf(thing, shape, colors), photos);
  return photos;
}

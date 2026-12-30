/** What the game master builds, in photos: one picture of a thing, with it from each of eight sides, taken once for the page. */
import type { Colors } from '../../core/colors.js';
import { THINGS, type Thing } from '../../core/scenery.js';
import { rgbOf } from '../people.js';
import { dyeOf } from '../dye.js';
import { CRITTER_BUILDS } from './critters.js';
import type { BufferGeometry } from 'three';
import { onPhotosLost, photographRound, shadowOf, type Frame } from './kit.js';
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
  /** Dots of the picture to one of the frame: 2 from the sharp studio, 1 from the plain one. */
  dots: number;
}
/** As wide and high as one photo is on the map, and how much of it is below the middle of the square. */
export const sizeOf = ({ frame: { w, h, under, dot } }: Photos) => ({ wide: (w * dot) / 100, high: (h * dot) / 100, under: (under * dot) / 100 });

const taken = new Map<string, Photos>();
const nameOf = (thing: Thing, shape: number) => `${thing} ${ONE_KIND.includes(thing) ? 0 : shape}`;
const photoOf = (thing: Thing, shape: number, colors: Colors | null) => `${nameOf(thing, shape)} ${dyeOf(thing, colors)?.key ?? ''}`;
export function photosTaken(thing: Thing, shape: number, colors: Colors | null = null): Photos | undefined {
  const name = photoOf(thing, shape, colors);
  const photos = taken.get(name);
  // The last one is the one that was looked at last.
  if (photos) { taken.delete(name); taken.set(name, photos); }
  return photos;
}
/** So many bytes of photos are kept; those on a map that is open are never among the ones that go. A test makes it small. */
export const kept = { bytes: 96 * 2 ** 20 };
const bytesOf = ({ picture }: Photos) => picture.width * picture.height * 4;
const held = new Map<Photos, number>();
/** How many bytes of photos are kept now. */
export const photoBytes = () => [...taken.values()].reduce((sum, p) => sum + bytesOf(p), 0);
/** While they stand on a map they are kept. Gives back what lets them go. */
export function holdPhotos(photos: Photos): () => void {
  held.set(photos, (held.get(photos) ?? 0) + 1);
  return () => {
    const left = held.get(photos)! - 1;
    if (left) held.set(photos, left);
    else held.delete(photos);
  };
}
function keep(name: string, photos: Photos) {
  taken.set(name, photos);
  let all = photoBytes();
  for (const [old, p] of taken) {
    if (all <= kept.bytes) break;
    if (old === name || held.has(p)) continue;
    taken.delete(old);
    all -= bytesOf(p);
  }
}
onPhotosLost(() => taken.clear());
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
  const { fire } = THINGS[thing];
  const made = photographRound((kit) => {
    // Its flame or its tube is not in the shade of the light it gives.
    if (fire) kit.known = { light: fire.glow ? rgbOf(fire.glow) : true };
    build(kit, shape);
  }, 100 / DOTS, PITCH, sides, dyeOf(thing, colors), nameOf(thing, shape));
  if (!made) return null;
  const photos = { ...made, sides: sides.length };
  keep(photoOf(thing, shape, colors), photos);
  return photos;
}

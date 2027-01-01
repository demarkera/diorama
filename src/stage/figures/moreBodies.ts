/** Bodies of no game and no book, beside those round the gold (treasure.ts): a beast of fire that loses its heads, a rider on a horse, a bird with too many wings, a wheel and a walk of boards that got up, a burnt seraph, a knight in linen, a door of iron, and a man with gloves and without; a white hind, a serpent that weeps, seven necks with lamps, a storm that is a bird, a book that flies, a dragon that is a hole in the picture, and others of a wood, a library and a dark water. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { ironDoorBody } from '../models/ironDoor.js';
import { planksBody, wheelBody } from '../models/lightShapes.js';
import { shade, type Weapon } from '../people.js';
import { BEAST_SHAPES, brush, buildBeast, grazer, type BeastShape } from './beast.js';
import { barkElder } from './barkElder.js';
import { bareHands, gloved } from './burntHands.js';
import { burntSeraph } from './burntSeraph.js';
import { DREADS } from './dread.js';
import { fireChimera } from './fireBeast.js';
import { flyingBook } from './flyingBook.js';
import { BOTH } from './head.js';
import { lampDemon } from './lampDemon.js';
import { lampHydra } from './lampHydra.js';
import { linenKnight } from './linenKnight.js';
import { add, bend, type Kit, type V } from './kit.js';
import { nightDragon } from './nightDragon.js';
import { nineFaces } from './nineFaces.js';
import { featherWings } from './oldBeasts.js';
import { pageReader } from './pageReader.js';
import { paleHind } from './paleHind.js';
import { buildPerson, type Stance } from './person.js';
import { stoneBearer } from './stoneBearer.js';
import { stormBird } from './stormBird.js';
import { weepingSerpent } from './weepingSerpent.js';

type Build = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, held?: Pick<Look, 'blade' | 'grip'>) => void;

const moved = (p: V, turn: V = [0, 0, 0], size: number | V = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), typeof size === 'number' ? new THREE.Vector3(size, size, size) : new THREE.Vector3(...size));

const RIDER: Look = { build: 'slim', head: 'person', wears: 'wideHat', hair: 'short', beard: 'none', glasses: false, outfit: 'overcoat', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#1e1c22' };
const [WHITE, MANE, STRAP]: [Rgb, Rgb, Rgb] = [[230, 228, 224], [196, 194, 192], [64, 40, 30]];
/** In a long black coat and a wide hat, on a white horse. The legs over the saddle are built here: those of a person only stand, so they are inside the horse. */
const rider: Build = (kit, stance, accent, weapon = 'none', held) => {
  // The reins, in both hands: with a weapon there is no hand for them.
  const rides = weapon === 'none' && (stance === 'idle' || stance === 'step1' || stance === 'step2' || stance === 'down');
  const shape: BeastShape = {
    ...(BEAST_SHAPES.horse as BeastShape), fur: WHITE, head: grazer({ mane: MANE, muzzle: [186, 172, 168] }, (k) => {
      for (const s of BOTH) k.next().rod(STRAP, [[-3, 8, s * 5], [5, -3, s * 8], [13, -5, s * 6.4]], 0.9);
      k.next().rod(STRAP, [[13, -2, -5.6], [15, -1, 0], [13, -2, 5.6]], 0.9);
    }), tail: brush(5, 34, MANE),
    coat(k, _f, top) {
      const seat = top(0.46);
      // A cloth in the color of the token, with a hem, and a saddle.
      k.next().sheet(accent, [-1.25, -0.8, -0.3, 0, 0.3, 0.8, 1.25].map((t) => [-13, 0, 13].map((x): V => add(seat, [x, -17 + Math.cos(t) * 18.4, Math.sin(t) * 16.4]))));
      k.next().ball(STRAP, add(seat, [0, 1, 0]), [12, 3.6, 8]); k.next().ball(shade(STRAP, 0.8), add(seat, [-10, 5, 0]), [3, 5, 7]);
      const seated = moved(add(seat, [0, -24, 0]), [0, 0, 0], 0.84);
      const bit = new THREE.Vector3(...add(top(1), [40, 4, 0])).applyMatrix4(seated.clone().invert());
      k.within(seated, () => buildPerson(k, { look: { ...RIDER, ...held }, accent, weapon, shield: false, cape: false }, stance === 'down' ? 'hurt' : rides ? 'idle' : stance, rides ? {
        plain: true, hold: { right: [15, 11, 5], left: [15, 11, -5], d: [1, 0, 0] },
        carry(own, { right, left }) { if (stance !== 'down') for (const [hand, z] of [[right, 6], [left, -6]] as const) own.next().rod(STRAP, bend(5, hand, add(hand, [10, -7, 0]), [bit.x - 14, bit.y - 9, z], [bit.x, bit.y, z]), 0.7); },
      } : {}));
      for (const s of BOTH) {
        const [knee, foot]: [V, V] = [add(seat, [15, -12, s * 17]), add(seat, [6, -36, s * 19])];
        k.next().bone([44, 40, 46], add(seat, [0, 1, s * 7]), knee, 5.6, 4.6);
        k.next().bone([28, 24, 26], knee, foot, 4.6, 3.6); k.next().ball([28, 24, 26], add(foot, [4, -2, 0]), [7, 3, 3.4]);
        // The skirts of the coat hang over the thighs.
        k.next().sheet([34, 31, 38], [[add(seat, [-13, 5, s * 7]), add(seat, [3, 5, s * 8.6])], [add(seat, [-15, -7, s * 17]), add(seat, [7, -7, s * 19])], [add(seat, [-19, -25, s * 20]), add(seat, [1, -23, s * 22])]]);
      }
    },
  };
  // Together they are higher than a photo.
  kit.within(moved([0, 0, 0], [0, 0, 0], 0.84), () => buildBeast(kit, shape, stance));
};

const INK: Rgb = [48, 48, 62];
/** A raven, as somebody would make it who had only been told what a bird is: six pairs of wings, and one that has no other. */
const manyWinged: Build = (kit, stance, accent) => {
  DREADS['black-bird'](kit, stance, accent);
  const down = stance === 'down';
  const others: Stance[] = down ? ['down'] : ['step1', 'hurt', 'windup', 'idle'];
  const beat = (n: number) => others[(n + (stance === 'step1' ? 1 : stance === 'step2' ? 2 : 0)) % others.length]!;
  kit.within(moved([0, down ? 19 : 46, 0], [0, 0, down ? 1.5 : 0]), () => {
    const wings = (n: number, p: V, turn: V, size: number | V, span: number) => kit.within(moved(p, turn, size), () => featherWings(kit, beat(n), n % 2 ? INK : [104, 106, 136], [0, 0, 5], span, n % 2 ? [82, 84, 116] : [150, 152, 176]));
    wings(0, [-9, 9, 0], [0, 0.35, 0.5], 1, 44);
    wings(1, [6, -2, 0], [0, -0.4, 0], [1, -0.9, 1], 38);
    wings(2, [-22, 2, 0], [0, 0.7, 0.2], 0.72, 40);
    wings(3, [17, 21, 0], [0, 0, -0.2], 0.42, 44);
    wings(1, [-12, -4, 0], [0, 0.5, -0.3], [0.8, -0.8, 0.8], 36);
    // The one that has no other stands up out of its back.
    for (let k = 0; k < 7; k++) kit.next().spike(k % 2 ? INK : [82, 84, 116], [-2 - k, 10 + k * 4.4, 0], [-20 - k * 2.4, 14 + k * 6, k % 2 ? 3 : -3], 4.4, 0.4);
    kit.next().pipe(shade(INK, 1.05), [[0, 8, 0], [-3, 24, 2], [-9, 42, 0]], 3, 1);
  });
};

const MAILED: Look = { build: 'strong', head: 'person', wears: 'helmet', hair: 'short', beard: 'none', glasses: false, outfit: 'mail', skin: '#c4b89c', hairColor: '#6a6258', cloth: '#7c7a74' };

/** What has no knees leans back from a blow, and further when it falls. */
const risen = (body: Build): Build => (kit, stance, accent) => body(kit, stance === 'dodge' ? 'windup' : stance === 'kneel' ? 'hurt' : stance, accent);

export const MORE_BODIES = {
  // The same beast before and after a head falls.
  'fire-chimera': fireChimera(3), 'two-headed-fire-chimera': fireChimera(2), 'one-headed-fire-chimera': fireChimera(1),
  'horse-rider': rider, 'many-winged-bird': manyWinged, 'living-wheel': risen(wheelBody), 'living-planks': risen(planksBody),
  'burnt-seraph': (kit, stance, accent) => burntSeraph(accent)(kit, stance), 'crowned-burnt-seraph': (kit, stance, accent) => burntSeraph(accent, true)(kit, stance),
  'linen-knight': (kit, stance, accent, weapon = 'sword', held) => linenKnight({ look: { ...MAILED, ...held }, accent, weapon, shield: false, emblem: 'boss' })(kit, stance),
  'iron-door': ironDoorBody, 'white-gloves': (kit, stance, accent) => gloved(accent)(kit, stance), 'burnt-hands': (kit, stance, accent) => bareHands(accent)(kit, stance),
  'pale-hind': paleHind(), 'bark-elder': (kit, stance, accent) => barkElder(accent)(kit, stance), 'flying-book': flyingBook(), 'stone-bearer': (kit, stance, accent) => stoneBearer(accent)(kit, stance),
  // With a second look each: the eyes are open, the lamps are red, there is lightning in every bone.
  'weeping-serpent': weepingSerpent(), 'waking-serpent': weepingSerpent([150, 255, 236]), 'lamp-hydra': lampHydra(), 'angry-lamp-hydra': lampHydra([255, 74, 48]), 'storm-bird': stormBird(), 'lightning-bird': stormBird(true),
  'many-faces': nineFaces(), 'crown-of-faces': nineFaces(true), 'night-dragon': nightDragon(), 'hiding-night-dragon': nightDragon('covers'), 'torn-night-dragon': nightDragon('open'),
  'page-reader': (kit, stance, accent) => pageReader(accent)(kit, stance), 'whirling-page-reader': (kit, stance, accent) => pageReader(accent, true)(kit, stance), 'lamp-demon': lampDemon(), 'broken-lamp-demon': lampDemon(true),
} satisfies Record<string, Build>;
export type MoreBodyName = keyof typeof MORE_BODIES;

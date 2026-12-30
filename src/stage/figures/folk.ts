/** The people of a town (folk.ts), as small figures: a square is 100 wide, as in things.ts. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { dressed, FOLK, FOLK_NAMES, type Folk, type FolkName, type Hat, type Tool } from '../folk.js';
import { GOLD, rgbOf, shade, STEEL } from '../people.js';
import { wideHat } from './head.js';
import { tricornHat } from './seaWear.js';
import { NIGHT_EXTRAS } from './nightWear.js';
import { glassBowl } from './spaceWear.js';
import { add, type Kit, type V } from './kit.js';
import { buildPerson, type Hold, type Trade } from './person.js';
import type { Build } from './things.js';

const WOOD: Rgb = [122, 82, 48];
const PAPER: Rgb = [240, 230, 204];
const UP: V = [0, 1, 0];
const [DOWN_LEFT, DOWN_RIGHT]: [V, V] = [[2, 1, -15], [4, 2, 15]];
/** The right hand before the chest, with something small in it. */
const SHOWS: Hold = { right: [18, 14, 11], left: DOWN_LEFT, d: UP };
/** A pole on the ground beside the right foot. */
const LEANS: Hold = { right: [12, 14, 14], left: DOWN_LEFT, d: UP };
const HOLDS: Record<Tool, Hold | undefined> = {
  spear: undefined, none: { right: DOWN_RIGHT, left: DOWN_LEFT, d: UP }, scales: SHOWS, mug: SHOWS, hammer: SHOWS, sun: LEANS, pitchfork: LEANS,
  ledger: { right: [16, 13, 6], left: [15, 11, -7], d: UP }, basket: { right: [10, 9, 14], left: DOWN_LEFT, d: UP }, ball: { right: [15, 12, 9], left: DOWN_LEFT, d: UP },
  lute: { right: [13, 6, 9], left: [15, 17, -16], d: UP }, lasso: { right: [12, 6, 14], left: DOWN_LEFT, d: UP }, star: { right: DOWN_RIGHT, left: DOWN_LEFT, d: UP }, pick: LEANS, spyglass: SHOWS, ladle: SHOWS, rod: LEANS, lantern: SHOWS, lampPole: LEANS, papers: SHOWS, brush: LEANS, candle: SHOWS,
  accordion: { right: [17, 12, 14], left: [17, 12, -14], d: UP },
};

function carry(kit: Kit, { tool, accent, apron, wide, painted }: Folk, { right, left, on }: Parameters<NonNullable<Trade['carry']>>[1]) {
  const trim = rgbOf(accent);
  const wood = (build: () => void) => kit.as('wood', build);
  const metal = (build: () => void) => kit.as('metal', build);
  const pole = (c: Rgb, top: number) => { wood(() => kit.next().limb(c, [right[0], 1, right[2]], [right[0], top, right[2]], 1.9, 1.9)); return [right[0], top, right[2]] as V; };
  if (apron) {
    const c = rgbOf(apron);
    const [r, half] = [wide ? 15 : 12.6, wide ? 9 : 7.6];
    kit.next().sheet(c, ([[22, r * 0.86, 0.62], [12, r * 0.92, 0.9], [3, r * 0.94, 1.1], [-8, r * 0.98, 1.14], [-17, r, 1.1]] as const).map(([y, x, k]) => [-1, -0.5, 0, 0.5, 1].map((z): V => on([x - z * z * 3.4, y, z * half * k]))));
    kit.next().rod(shade(c, 0.72), [-1, -0.5, 0, 0.5, 1].map((z) => on([r * 0.96 - z * z * 3, 4, z * half * 1.2])), 1.2);
  }
  switch (tool) {
    case 'scales': {
      const top = add(right, [2, 3, 0]);
      metal(() => {
      kit.next().limb(GOLD, right, add(top, [0, 5, 0]), 1.2, 1.2);
      kit.limb(GOLD, add(top, [0, 4, -13]), add(top, [0, 4, 13]), 1.2, 1.2);
      for (const s of [-13, 13]) {
        const pan = add(top, [0, -9, s]);
        kit.next().rod([150, 120, 60], [add(pan, [0, 0, -5]), add(top, [0, 4, s]), add(pan, [0, 0, 5])], 0.6);
        kit.next().limb(GOLD, pan, add(pan, [0, 2.4, 0]), 4, 6.4);
      }
      });
      // A full purse on the belt.
      kit.next().as('leather', () => kit.ball([126, 84, 48], on([10, -2, -9]), [4.4, 5.6, 4.4]));
      metal(() => kit.next().limb(GOLD, on([10, 3, -9]), on([10, 4.6, -9]), 2.6, 2.6));
      break;
    }
    case 'ledger': {
      const at: V = [(right[0] + left[0]) / 2 + 3, right[1] + 4, (right[2] + left[2]) / 2];
      kit.next().as('leather', () => kit.box(painted ? rgbOf(painted) : [126, 46, 42], at, [17, 2, 28], [0, 0, 0.5]));
      for (const s of [-1, 1]) kit.next().box(s > 0 ? PAPER : shade(PAPER, 0.92), add(at, [-0.8, 1.8, s * 6.6]), [15, 2, 12.4], [s * 0.1, 0, 0.5]);
      kit.next().as('feather', () => kit.spike([246, 242, 234], add(right, [0, 4, 0]), add(right, [-5, 21, 4]), 2.4, 0.6));
      break;
    }
    case 'sun': {
      const top = pole([168, 128, 58], 92);
      metal(() => {
      kit.next().limb(trim, add(top, [-1.6, 5, 0]), add(top, [1.6, 5, 0]), 8, 8);
      kit.next().limb([255, 226, 140], add(top, [-2.2, 5, 0]), add(top, [2.2, 5, 0]), 5, 5);
      kit.next();
      for (let k = 0; k < 8; k++) { const [a, b] = [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)]; kit.spike(GOLD, add(top, [0, 5 + a * 7, b * 7]), add(top, [0, 5 + a * 14, b * 14]), 2.4); }
      });
      break;
    }
    case 'pitchfork': {
      const top = pole(WOOD, 78);
      metal(() => {
        kit.next().limb([110, 116, 126], add(top, [0, 0, -7]), add(top, [0, 0, 7]), 1.6, 1.6);
        for (const z of [-7, 0, 7]) kit.spike(STEEL, add(top, [0, 0, z]), add(top, [2, 20, z]), 1.6, 1);
      });
      break;
    }
    case 'hammer':
      // Its head is below the chin: the face is seen over it.
      wood(() => kit.next().limb(WOOD, add(right, [0, -13, 0]), add(right, [0, 7, 0]), 2, 2));
      metal(() => {
        kit.next().box([112, 118, 130], add(right, [0, 9, 0]), [17, 9, 9]);
        kit.next().box(STEEL, add(right, [8.6, 9, 0]), [2.6, 10, 10]);
      });
      break;
    case 'mug': {
      const foot = add(right, [5, -3, 0]);
      wood(() => kit.next().limb([168, 122, 72], foot, add(foot, [0, 11, 0]), 5, 5));
      metal(() => kit.next().limb([96, 102, 112], add(foot, [0, 4, 0]), add(foot, [0, 6, 0]), 5.5, 5.5));
      kit.next().ball([252, 247, 232], add(foot, [0, 12, 0]), [5.8, 3.4, 5.8]);
      break;
    }
    case 'basket': {
      const foot = add(right, [2, -13, 5]);
      wood(() => {
        kit.next().limb([176, 128, 70], foot, add(foot, [0, 10, 0]), 8, 11);
        for (const y of [3, 7]) kit.next().limb([140, 98, 52], add(foot, [0, y, 0]), add(foot, [0, y + 1.4, 0]), 8.3 + y * 0.3, 8.7 + y * 0.3);
        kit.next().rod([140, 98, 52], Array.from({ length: 9 }, (_, k): V => { const t = (k / 8) * Math.PI; return add(foot, [Math.cos(t) * 10, 10 + Math.sin(t) * 12, 0]); }), 1.3);
      });
      for (const [x, z, c] of [[-4, -4, [196, 58, 48]], [4, -3, [226, 178, 74]], [-1, 5, [126, 158, 72]], [5, 5, [196, 58, 48]]] as const) kit.next().ball([...c], add(foot, [x, 11, z]), 4);
      break;
    }
    case 'ball':
      kit.next().ball(trim, add(right, [4, 5, -3]), 7.6);
      kit.next().limb([246, 240, 226], add(right, [4, 4, -3]), add(right, [4, 6, -3]), 7.9, 7.9);
      break;
    case 'lute': {
      const body = on([15, 6, 5]);
      const end = add(left, [1, 3, -4]);
      kit.as('wood', () => {
      kit.next().ball([124, 74, 36], body, [5.4, 9.4, 12]);
      kit.next().ball([212, 160, 92], add(body, [2, 0, 0]), [4.6, 8, 10.4]);
      kit.next().ball([44, 30, 24], add(body, [6, 0.6, -1]), [1.2, 2.6, 2.6]);
      kit.next().limb([92, 58, 34], add(body, [3, 3, -8]), end, 2, 1.7);
      kit.next().limb([92, 58, 34], end, add(end, [-6, 3, -3]), 2, 1.6);
      });
      break;
    }
    case 'lasso':
      for (const [r, tilt] of [[8.4, 0], [7.2, 1.2], [7.8, -1.2]] as const) kit.next().as('fur', () => kit.rod([206, 172, 112], Array.from({ length: 13 }, (_, k): V => { const t = (k / 12) * Math.PI * 2; return add(right, [Math.sin(t) * r * 0.5 + tilt, -7 + Math.cos(t) * r, tilt * 1.4]); }), 1.2));
      break;
    case 'star': {
      const badge = on([12.4, 13, -5]);
      metal(() => {
        kit.next();
        for (let k = 0; k < 5; k++) { const t = (k / 5) * Math.PI * 2; kit.spike(GOLD, badge, add(badge, [0.8, Math.cos(t) * 5, Math.sin(t) * 5]), 1.8); }
        kit.ball([255, 233, 168], add(badge, [1, 0, 0]), 1.5);
      });
      break;
    }
    case 'spyglass':
      for (const [from, to, r] of [[-7, 2, 2.6], [2, 10, 3.2], [10, 17, 3.9]] as const) kit.next().as('metal', () => kit.limb(r > 3 ? GOLD : shade(GOLD, 0.8), add(right, [from, 2 + from * 0.3, 0]), add(right, [to, 2 + to * 0.3, 0]), r, r));
      kit.next().limb([150, 200, 220], add(right, [17, 7.1, 0]), add(right, [17.6, 7.3, 0]), 3, 3);
      break;
    case 'accordion': {
      const at = (z: number): V => [(right[0] + left[0]) / 2 + 1, (right[1] + left[1]) / 2 + 2, z];
      for (let k = -2; k <= 2; k++) kit.next().box(k % 2 ? shade(trim, 0.76) : trim, at(k * 3.6), [10 - Math.abs(k % 2) * 2, 19, 3.6]);
      for (const s of [-1, 1]) { kit.next().box([40, 34, 36], at(s * 11.4), [11, 21, 4]); kit.next().box(PAPER, add(at(s * 11.4), [6, 0, 0]), [1, 17, 2.4]); }
      break;
    }
    case 'rod': {
      const top = pole(WOOD, 96);
      wood(() => kit.next().limb(WOOD, top, add(top, [16, 20, 0]), 1.4, 0.8)); kit.next().rod(PAPER, [add(top, [16, 20, 0]), add(top, [19, -14, 0]), add(top, [18, -34, 0])], 0.6);
      kit.next().as('scale', () => kit.ball(STEEL, add(top, [18, -41, 0]), [2.6, 7, 3.6])); kit.next().as('scale', () => kit.spike(STEEL, add(top, [18, -46, 0]), add(top, [18, -54, 0]), 3.4, 0.4));
      break;
    }
    case 'lantern': {
      const top = add(right, [3, -2, 0]);
      metal(() => {
        kit.next().rod([70, 74, 84], [right, add(top, [0, 0, -3]), add(top, [0, 0, 3]), right], 0.8);
        kit.next().limb([56, 60, 70], add(top, [0, -2, 0]), add(top, [0, 0, 0]), 6, 3); kit.next().limb([56, 60, 70], add(top, [0, -14, 0]), add(top, [0, -12, 0]), 6, 6);
      });
      kit.next().as('glow', () => kit.limb([255, 220, 130], add(top, [0, -12, 0]), add(top, [0, -2, 0]), 4.8, 4.8));
      break;
    }
    case 'lampPole': {
      const top = pole(WOOD, 104);
      metal(() => kit.next().limb([84, 90, 102], top, add(top, [0, 7, 0]), 2.4, 2.4));
      kit.as('glow', () => { kit.next().spike([246, 158, 52], add(top, [0, 7, 0]), add(top, [0, 19, 0]), 3.6, 0.4); kit.next().ball([255, 232, 150], add(top, [0, 9, 0]), 2.2); });
      break;
    }
    case 'papers':
      // One is held up, the others are under the arm.
      kit.next().box(PAPER, add(right, [5, 9, 0]), [2, 21, 17]); kit.next().box([44, 38, 36], add(right, [6.4, 16, 0]), [0.8, 3.4, 14]); for (const y of [10, 6, 2]) kit.next().box([150, 140, 122], add(right, [6.4, y, 0]), [0.8, 1.4, 14]);
      kit.next().box(shade(PAPER, 0.9), on([3, 3, -14]), [15, 11, 6]);
      break;
    case 'brush': {
      const top = pole(WOOD, 88);
      metal(() => kit.next().ball([78, 82, 92], top, 2.8)); for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; kit.next().limb([38, 34, 36], top, add(top, [Math.cos(t) * 5 * (k % 2 ? 1 : -1), Math.sin(t) * 13, Math.cos(t) * 13]), 1.6, 1.2); }
      break;
    }
    case 'candle':
      metal(() => kit.next().limb(GOLD, add(right, [3, 2, 0]), add(right, [3, 4, 0]), 6.4, 7)); kit.next().limb(PAPER, add(right, [3, 4, 0]), add(right, [3, 16, 0]), 2.2, 2); kit.next().as('glow', () => kit.spike([248, 170, 60], add(right, [3, 16, 0]), add(right, [3, 24, 0]), 2, 0.3));
      break;
    case 'ladle':
      metal(() => {
        kit.next().limb([112, 118, 130], add(right, [0, -6, 0]), add(right, [0, 17, 0]), 1.6, 1.6);
        kit.next().ball(STEEL, add(right, [4, 18, 0]), [6, 4.4, 5.6]);
      });
      break;
    case 'pick': {
      const top = pole(WOOD, 66);
      metal(() => {
        kit.next().rod([112, 118, 130], [add(top, [0, -5, -15]), add(top, [0, -1, -8]), add(top, [0, 0, 0]), add(top, [0, -1, 8]), add(top, [0, -5, 15])], 2.2);
        kit.next().ball(STEEL, top, 3);
      });
      break;
    }
    case 'spear':
    case 'none':
      break;
  }
}

function hat(kit: Kit, kind: Hat, c: Rgb, straw?: Rgb) {
  switch (kind) {
    case 'cap':
      kit.next().ball(c, [-1.4, 6, 0], [12, 7.6, 11.8]);
      kit.next().limb(shade(c, 0.76), [2, 4, 0], [2, 5.8, 0], 12.6, 12);
      break;
    case 'coif':
      kit.next().ball(c, [-3, 3.4, 0], [12, 11.8, 12.2]);
      kit.next().limb(shade(c, 0.86), [-3.4, -7, 0], [-3, 4, 0], 10.4, 12.4, 0.8);
      break;
    case 'straw':
      kit.as('fur', () => {
      kit.next().limb(straw ? shade(straw, 0.92) : [206, 168, 84], [0, 5.4, 0], [0, 7.2, 0], 21, 19.6);
      kit.next().limb(straw ?? [222, 188, 104], [0, 6.6, 0], [-0.6, 16, 0], 11.4, 8.6);
      });
      kit.next().limb([138, 68, 54], [0, 7.2, 0], [0, 9.8, 0], 11.8, 11.3);
      break;
    case 'beret':
      kit.next().limb(shade(c, 0.74), [0, 4.8, 0], [0, 7.4, 0], 11.8, 11.8);
      kit.next().ball(c, [-2, 10, 2.4], [14, 5, 14.4]);
      // A plume that sweeps back and curls over.
      kit.next().as('feather', () => kit.pipe([244, 238, 222], [[3, 12, 11], [-3, 17, 13], [-9, 20, 14.4], [-15, 21, 15], [-20, 19, 15.2], [-23, 15, 15.2]], 2.2, 3.4));
      break;
    case 'wide': wideHat(kit, [122, 86, 54], c); break;
    case 'tricorn': tricornHat(kit, [58, 50, 62], c); break;
    case 'bowl': glassBowl(kit, [150, 158, 172], 16); break;
    case 'feelers': for (const s of [-1, 1]) { kit.next().rod(shade(c, 0.7), [[0, 8, s * 4], [-1, 17, s * 7], [3, 23, s * 10]], 1.3); kit.next().ball(c, [3, 24, s * 10], 3); } break;
    case 'kerchief':
      kit.next().ball(c, [-1, 5, 0], [12, 9.4, 12]); kit.next().limb(shade(c, 0.74), [-0.6, 3, 0], [-0.6, 6, 0], 12.4, 12.2);
      for (const s of [-1, 1]) kit.next().spike(c, [-11, 4, s], [-21, -5, s * 5], 3, 0.6);
      break;
    case 'helmet': NIGHT_EXTRAS.watchHelmet.head(kit); break;
    case 'nightcap':
      kit.next().ball(c, [-1, 5, 0], [12, 9.4, 12]); kit.next().limb([240, 238, 232], [-0.6, 2.6, 0], [-0.6, 6, 0], 12.6, 12.4);
      kit.next().rod(c, [[-4, 11, 0], [-11, 18, 3], [-19, 12, 6], [-21, 2, 7]], 4); kit.next().ball([246, 244, 238], [-21, -1, 7], 4);
      break;
    case 'toque':
      kit.next().limb([232, 228, 216], [0, 4, 0], [0, 13, 0], 11.4, 11);
      kit.next(); for (let k = 0; k < 6; k++) kit.ball([246, 243, 234], [Math.cos(k * 1.05) * 7, 17, Math.sin(k * 1.05) * 7], 7);
      break;
    case 'kettle':
    case 'none':
      break;
  }
}

const folk = (name: FolkName): Build => (kit, kind) => {
  const f = dressed(FOLK[name][kind % 3]! as Folk, kit.dye?.worn ?? {});
  const child = name === 'child';
  const k = child ? 0.86 : 1.34;
  const [guard, accent] = [f.tool === 'spear', rgbOf(f.accent)];
  const hold = HOLDS[f.tool];
  // Skin and hair take the light as a hero's do; armor is guessed only on who wears some.
  // A part is known by the tone of its color: a white nightshirt would pass for white hair, so then nothing is said.
  const tone = (hex: string) => { const c = rgbOf(hex); return c.map((v) => v / Math.max(...c, 1)); };
  const own = (hex: string) => [f.cloth, f.accent, f.apron, f.painted].some((worn) => worn && tone(worn).every((v, i) => Math.abs(v - tone(hex)[i]!) < 0.012)) ? undefined : rgbOf(hex);
  kit.known = { skin: own(f.skin), hair: own(f.hairColor), loose: guard };
  kit.within(new THREE.Matrix4().makeScale(k, k, k), () => buildPerson(kit, {
    look: {
      build: child ? 'small' : f.wide ? 'strong' : 'average', head: 'person', wears: 'nothing', hair: f.hair, beard: f.beard, glasses: !!f.glasses,
      outfit: f.outfit ?? (guard ? 'mail' : f.robe ? 'robe' : 'leather'), skin: f.skin, hairColor: f.hairColor, cloth: f.cloth,
    },
    accent, weapon: guard ? 'spear' : 'none', shield: guard, cape: name === 'noble', ...(guard && { gear: 'kettle' as const }),
  }, 'idle', { plain: true, ...(hold && { hold }), carry: (_, hands) => carry(kit, f, hands), ...(f.hat !== 'none' && { hat: () => hat(kit, f.hat, accent, f.painted ? rgbOf(f.painted) : undefined) }) }));
};
export const FOLK_BUILDS = Object.fromEntries(FOLK_NAMES.map((name) => [name, folk(name)])) as Record<FolkName, Build>;

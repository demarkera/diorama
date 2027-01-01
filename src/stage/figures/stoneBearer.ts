/** A boy who has been given a coat, a scarf and a pole with a white stone on it, and holds it like a flag. */
import type { Look } from '../looks.js';
import type { Kit } from './kit.js';
import { buildPerson, type Somebody, type Stance } from './person.js';
import { rgbOf } from '../people.js';

type Built = (kit: Kit, stance: Stance) => void;

const LOOK: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'coat', skin: '#d9a47a', hairColor: '#6b3f22', cloth: '#8a8474' };
/** The stone on a staff, by its color, and what holds it. */
const [GEM, SHINE] = ['110,190,255', '225,245,255'];
export const stoneBearer = (accent: Somebody['accent']): Built => (kit, stance) => {
  kit.known = { skin: rgbOf(LOOK.skin), hair: rgbOf(LOOK.hairColor), loose: true };
  kit.recolored((c) => (c.join() === GEM ? [238, 236, 226] : c.join() === SHINE ? [255, 255, 255] : c), () => buildPerson(kit, { look: LOOK, accent, weapon: 'staff', shield: false, extras: ['neckScarf'] }, stance));
};

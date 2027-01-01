/**
 * Somebody of light who has nine faces: the body stays, and with each thing that they do the head is another one's. `all`: the
 * nine at once, each in a light of its own, one on the shoulders and eight in a crown over it. The light itself is in painted.ts.
 */
import * as THREE from 'three';
import type { Look } from '../looks.js';
import { buildHead } from './head.js';
import type { ExtraName } from './extras.js';
import type { Kit } from './kit.js';
import { buildPerson, type Stance } from './person.js';
import { rgbOf } from '../people.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BODY: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'long', beard: 'none', glasses: false, outfit: 'robe', skin: '#d8d2c8', hairColor: '#6a6460', cloth: '#a8aeb4' };
/** Nine that one tells apart by their outline, from far. */
const FACES: { look: Partial<Look>; extras?: ExtraName[]; light: string }[] = [
  { look: { hair: 'long', hairColor: '#5a5450' }, light: '#bfe0ff' },
  { look: { hair: 'long', beard: 'long', hairColor: '#e8e6e0' }, light: '#ffd890' },
  { look: { wears: 'hood' }, light: '#c8a8ff' },
  { look: { hair: 'short', beard: 'short', hairColor: '#3a3634' }, light: '#ff9c8c' },
  { look: { head: 'elf', hair: 'long', hairColor: '#e0dcd0' }, light: '#a0f0c0' },
  { look: { hair: 'bald', glasses: true }, light: '#f0f0a0' },
  { look: { hair: 'long', hairColor: '#d8d4cc' }, extras: ['headscarf'], light: '#ffb8e0' },
  { look: { wears: 'wideHat', hair: 'short', hairColor: '#4a4644' }, light: '#90dcf0' },
  { look: { wears: 'helmet', beard: 'long', hairColor: '#8a8680' }, light: '#e8e8f0' },
];
/** As `ofLight` does it, but for a part: its darks glow in the color, its lights are nearly white. */
const inLight = (light: Rgb) => (c: Rgb): Rgb => { const by = Math.sqrt((c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255); return light.map((of) => Math.round(by < 0.6 ? of * (0.45 + by * 0.8) : of + (255 - of) * ((by - 0.6) / 0.4) * 0.8)) as Rgb; };
const EDGE = new THREE.Vector3();

const LIGHT: Rgb = [156, 192, 238];
const OF_POSE: Partial<Record<Stance, number>> = { windup: 1, strike: 3, cast: 4, hurt: 6, down: 1, dodge: 7, use: 5, kneel: 8 };
export const nineFaces = (all = false, light = LIGHT): Built => (kit, stance) => {
  const face = all ? 0 : OF_POSE[stance] ?? 0;
  const now = FACES[face]!;
  const look = { ...BODY, ...now.look };
  kit.recolored(inLight(all ? rgbOf(now.light) : light), () => buildPerson(kit, { look, accent: [230, 226, 214], weapon: 'none', shield: false, ...(now.extras && { extras: now.extras }) }, stance));
  if (!all) return;
  // The others stand round the one that has the word, and each looks out: from every side some of them are seen.
  const down = stance === 'down';
  const middle = EDGE.set(...(down ? [-30, 20, 0] : stance === 'strike' ? [16, 74, 0] : stance === 'hurt' ? [-12, 78, 0] : [0, 80, 0]) as [number, number, number]);
  FACES.filter((_, i) => i !== face).forEach((one, i) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const m = new THREE.Matrix4().makeTranslation(middle.x + Math.cos(a) * 32, middle.y + (down ? 0 : i % 2 ? 32 : 13), middle.z + Math.sin(a) * 32).multiply(new THREE.Matrix4().makeRotationY(-a)).multiply(new THREE.Matrix4().makeScale(0.54, 0.54, 0.54));
    kit.within(m, () => kit.recolored(inLight(rgbOf(one.light)), () => { kit.next(); buildHead(kit, { ...BODY, ...one.look }, false); }));
  });
};

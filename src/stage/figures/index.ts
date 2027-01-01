/** Somebody in photos, a person or a creature: each pose from each of eight sides, taken when it is first seen. */
import type { BufferGeometry } from 'three';
import type { Rgb } from '../looks.js';
import { H, W } from '../people.js';
import { stanceOfAct, type Act } from './motions.js';
import { figureFrame, HIGH, Kit, onPhotosLost, photograph, PHOTO_H, PHOTO_W, shadowOf, under } from './kit.js';
import { rgbOf, type Weapon } from '../people.js';
import { BEAST_SHAPES, buildBeast, type BeastName } from './beast.js';
import { buildMonster, MONSTERS, type MonsterName } from './monster.js';
import { bodyDye, partsOfBody, piecesOf, type BodyPart } from './body.js';
import { buildPerson, type Somebody, type Stance } from './person.js';
import { CITY, type CityName } from './city.js';
import { DREADS, type DreadName } from './dread.js';
import { FAR, type FarName } from './farWorlds.js';
import { LEGENDS, type LegendName } from './legends.js';
import { MORE_BODIES, type MoreBodyName } from './moreBodies.js';
import { OLD_BEASTS, type OldBeastName } from './oldBeasts.js';
import { OLD_FOLK, type OldFolkName } from './oldFolk.js';
import { PAINTED } from './painted.js';
import { SEA, type SeaName } from './sea.js';
import { SPACE, type SpaceName } from './space.js';
import { SRD_HANDLESS, SRD_MORE, type SrdBuild, type SrdMoreName } from './srdMore.js';
import { TREASURE, type TreasureName } from './treasure.js';
import { WEST, type WestName } from './west.js';
import { WILD, type DragonHide, type WildName } from './wild.js';

export { HIGH, PHOTO_H, PHOTO_W, under };
export { STANCES, type Somebody, type Stance } from './person.js';
export { actAt, doesOf, LEAVES, stanceOfAct, STEPS, type Act } from './motions.js';

export { animalOf } from './beast.js';
export type { DragonHide } from './wild.js';
export type { ExtraName } from './extras.js';
export type CreatureName = MonsterName | BeastName | WildName | CityName | WestName | SeaName | SpaceName | LegendName | DreadName | FarName | TreasureName | MoreBodyName | OldBeastName | OldFolkName | SrdMoreName;
export interface Creature3d {
  creature: CreatureName;
  /** The token's colour, for what they wear. */
  accent: Rgb;
  /** What the fight says they hold, whatever they have by themselves. */
  weapon?: Weapon;
  /** The colors that were chosen for it. */
  blade?: string;
  grip?: string;
  hide?: DragonHide;
  /** What its body was painted with: its main color and its second (body.ts). "#rrggbb" */
  primary?: string;
  secondary?: string;
}
export const CREATURES = [...Object.keys(MONSTERS), ...Object.keys(BEAST_SHAPES), ...Object.keys(WILD), ...Object.keys(CITY), ...Object.keys(WEST), ...Object.keys(SEA), ...Object.keys(SPACE), ...Object.keys(LEGENDS), ...Object.keys(DREADS), ...Object.keys(FAR), ...Object.keys(TREASURE), ...Object.keys(MORE_BODIES), ...Object.keys(OLD_BEASTS), ...Object.keys(OLD_FOLK), ...Object.keys(SRD_MORE)] as CreatureName[];

/** Has arms, a name and a trade: a kobold can be a priest, a hydra can't. */
export const isFolk = (creature: CreatureName): boolean => creature in OLD_FOLK;

const bodies = new Map<string, BodyPart[]>();
/** A token's color like no hide: with their own, two goblins would have different parts. */
const NOTED: Rgb = [196, 64, 204];
/** What of a creature has a color to choose. A part is found as it stands: in another pose something may be hidden. */
export function bodyPartsOf({ creature, hide }: Pick<Creature3d, 'creature' | 'hide'>): BodyPart[] {
  const key = `${creature} ${hide}`;
  const parts = bodies.get(key) ?? partsOfBody((kit) => buildCreature(kit, { creature, accent: NOTED, ...(hide && { hide }) }, 'idle'));
  bodies.set(key, parts);
  return parts;
}
export function buildAnyone(kit: Kit, who: Somebody | Creature3d, stance: Stance) {
  if (!('creature' in who)) { kit.known = { skin: rgbOf(who.look.skin), hair: rgbOf(who.look.hairColor), loose: true }; return buildPerson(kit, who, stance); }
  // Those who are built as people are, under another head: their armor is guessed as a person's is.
  if (who.creature in OLD_FOLK || who.creature === 'angel') kit.known = { loose: true };
  if (who.primary || who.secondary) kit.body = bodyDye(bodyPartsOf(who), piecesOf((notes) => buildCreature(notes, { ...who, accent: NOTED }, stance)), who);
  buildCreature(kit, who, stance);
}
/** Without hands there is nothing to drink from: they do as with a spell. Coins can't kneel. */
const NO_HANDS = new Set<CreatureName>(['toad', 'frog', 'four-rotors', 'cubes', 'horn-drop', 'lamp-engine', 'eight-arms', 'grey-cloud', 'wave-singer', 'many-arms', 'lost-and-found', 'jelly-crown', 'old-sleeper', 'wall-woman', 'striped-fish', 'deep-jaws', 'mud-coils', 'xorn', 'fire-elemental', 'water-elemental', 'roper', 'darkmantle', 'shrieker', 'violet-fungus', 'fire-chimera', 'two-headed-fire-chimera', 'one-headed-fire-chimera', 'many-winged-bird', 'living-wheel', 'living-planks', 'iron-door', 'pale-hind', 'flying-book', 'weeping-serpent', 'waking-serpent', 'lamp-hydra', 'angry-lamp-hydra', 'storm-bird', 'lightning-bird']);
function buildCreature(kit: Kit, who: Creature3d, asked: Stance) {
  const stance = asked === 'use' && (NO_HANDS.has(who.creature) || SRD_HANDLESS.has(who.creature)) ? 'cast' : asked === 'kneel' && who.creature === 'coins' ? 'hurt' : asked;
  const { creature, accent, weapon, hide, blade, grip } = who;
  const held = { ...(blade && { blade }), ...(grip && { grip }) };
  if (creature in MONSTERS) return buildMonster(kit, MONSTERS[creature as MonsterName], stance, accent, weapon, held);
  if (creature in CITY) return CITY[creature as CityName](kit, stance, accent, weapon, held);
  if (creature in WEST) return WEST[creature as WestName](kit, stance, accent, weapon, held);
  if (creature in SEA) return SEA[creature as SeaName](kit, stance, accent, weapon, held);
  if (creature in SPACE) return SPACE[creature as SpaceName](kit, stance, accent, weapon, held);
  if (creature in LEGENDS) return LEGENDS[creature as LegendName](kit, stance, accent, weapon, held);
  if (creature in DREADS) return DREADS[creature as DreadName](kit, stance, accent, weapon, held);
  if (creature in FAR) return FAR[creature as FarName](kit, stance, accent, weapon, held);
  if (creature in TREASURE) return TREASURE[creature as TreasureName](kit, stance, accent, weapon, held);
  if (creature in MORE_BODIES) return (MORE_BODIES as Record<string, SrdBuild>)[creature]!(kit, stance, accent, weapon, held);
  if (creature in OLD_BEASTS) return OLD_BEASTS[creature as OldBeastName](kit, stance, accent, weapon, held);
  if (creature in OLD_FOLK) return OLD_FOLK[creature as OldFolkName](kit, stance, accent, weapon, held);
  if (creature in SRD_MORE) return (SRD_MORE as Record<string, SrdBuild>)[creature]!(kit, stance, accent, weapon, held);
  if (creature in WILD) return WILD[creature as WildName](kit, stance, accent, hide);
  buildBeast(kit, BEAST_SHAPES[creature as BeastName], stance);
}
/** Of those without a weapon, these wear the token's color. */
const WEAR = new Set<CreatureName>(['angel', 'horse-rider', 'burnt-seraph', 'crowned-burnt-seraph', 'linen-knight', 'white-gloves', 'burnt-hands', 'bark-elder', 'stone-bearer', 'page-reader', 'whirling-page-reader', 'gynosphinx', 'flying-sword', 'rug']);
/** Only what is seen of them: three wolves with three colours of token share their photos. */
const seenOf = (who: Somebody | Creature3d): Somebody | Creature3d => {
  if (!('creature' in who) || who.creature in MONSTERS || who.creature in CITY || who.creature in WEST || who.creature in SEA || who.creature in SPACE || who.creature in LEGENDS || who.creature in DREADS || who.creature in FAR || who.creature in OLD_FOLK || who.creature in SRD_MORE || WEAR.has(who.creature)) return who;
  const { creature, accent, hide, primary, secondary } = who;
  return { creature, accent: creature === 'imp' ? accent : [0, 0, 0], ...(hide && { hide }), ...(primary && { primary }), ...(secondary && { secondary }) };
};

export interface Figure {
  /** `side` as sideSeen has it; null where the browser can't take one now. An attack moves for who has arms; an animal has its two poses. */
  // As properties, not as methods: an app that puts its own on a figure of the engine is told by the type check that it is asked for the moments of an attack too.
  photo: (does: Stance | Act, side: number) => HTMLCanvasElement | null;
  /** Its shape for the shadow it throws, as it was built: a person is about 94 high and looks along x. */
  shadow: (does: Stance | Act) => BufferGeometry;
  /** Whether that photo is there already: to take one costs as much as a picture of the scene. With this it knows the moments of an attack too; a figure of an app's own that has none gets the poses only. */
  has?(does: Stance | Act, side: number): boolean;
  /** From half in front, as wide and high as a drawing: for lists. */
  portrait(): HTMLCanvasElement | null;
  /** Where a name goes over them, in dots over the ground: a wolf is lower than a person, who is `HIGH`. */
  high(): number;
  /** Head and shoulders, for the bar with the heroes. */
  face(): HTMLCanvasElement | null;
}

/**
 * How high somebody is in a pose from each side, for how high they stand; for who lies, how wide. For the cutter of an
 * uploaded sheet (`shares` of cutSprite), whose template is this figure. It needs no browser.
 */
export function sharesOf(who: Somebody | Creature3d, stance: Stance): number[] {
  // The body is built once for all its sides.
  const built = (of: Stance) => {
    const kit = new Kit();
    buildAnyone(kit, who, of);
    return kit.shapes().figure.getAttribute('position').array;
  };
  const seen = (of: Stance, at: ArrayLike<number>, side: number) => {
    const { pitch } = figureFrame(of === 'down');
    const [cos, sin] = [Math.cos((side / 8) * Math.PI * 2), Math.sin((side / 8) * Math.PI * 2)];
    let [left, right, low, high] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < at.length; i += 3) {
      const across = at[i]! * sin - at[i + 2]! * cos;
      const up = at[i + 1]! * Math.cos(pitch) - (at[i]! * cos + at[i + 2]! * sin) * Math.sin(pitch);
      [left, right, low, high] = [Math.min(left, across), Math.max(right, across), Math.min(low, up), Math.max(high, up)];
    }
    return { wide: right - left, high: high - low };
  };
  const [does, stands] = [built(stance), built('idle')];
  return Array.from({ length: 8 }, (_, side) => (stance === 'down' ? seen('down', does, side % 4 ? side : side + 1).wide : seen(stance, does, side).high) / seen('idle', stands, side).high);
}

/** A part of a standing figure's photo, so wide and high, from `top` dots over the ground down; as sharp as the photo is. */
export function cutOf(photo: HTMLCanvasElement, wide: number, high: number, top: number): HTMLCanvasElement {
  const k = photo.width / PHOTO_W;
  const c = Object.assign(document.createElement('canvas'), { width: wide * k, height: high * k });
  c.getContext('2d', { willReadFrequently: true })!.drawImage(photo, ((wide - PHOTO_W) / 2) * k, (top + under(false) - PHOTO_H) * k);
  return c;
}
/** Who is higher than the others, or has the face elsewhere: how high for the name and the portrait, and how large a part is the face, from how high down, seen from which side. */
const CUTS: Partial<Record<CreatureName, { high?: number; face: [size: number, top: number, side: number] }>> = {
  'fire-chimera': { face: [96, 122, 0] }, 'two-headed-fire-chimera': { face: [96, 124, 0] }, 'one-headed-fire-chimera': { high: 126, face: [84, 126, 0] },
  'horse-rider': { high: 142, face: [56, 142, 1] }, 'living-wheel': { face: [112, 108, 1] }, 'living-planks': { face: [70, 112, 1] },
  'burnt-seraph': { high: 112, face: [60, 112, 0] }, 'crowned-burnt-seraph': { high: 122, face: [68, 122, 0] }, 'iron-door': { high: 122, face: [72, 118, 0] },
  'pale-hind': { high: 128, face: [70, 128, 0] }, 'weeping-serpent': { high: 118, face: [60, 113, 0] }, 'waking-serpent': { high: 118, face: [60, 113, 0] }, 'lamp-hydra': { high: 126, face: [104, 124, 0] }, 'angry-lamp-hydra': { high: 126, face: [104, 124, 0] },
  'storm-bird': { high: 112, face: [72, 118, 0] }, 'lightning-bird': { high: 112, face: [72, 118, 0] }, 'flying-book': { high: 110, face: [84, 96, 0] },
  'bark-elder': { high: 122, face: [60, 98, 0] }, 'crown-of-faces': { high: 131, face: [88, 131, 0] }, 'whirling-page-reader': { high: 128, face: [60, 98, 1] },
  'night-dragon': { face: [64, 104, 0] }, 'hiding-night-dragon': { face: [64, 104, 0] }, 'torn-night-dragon': { face: [64, 104, 0] },
};
/** So many photos stay, of all figures together, about half a megabyte each. The first is the one nobody has looked at for the longest. */
export const KEPT = 240;
const taken = new Map<string, HTMLCanvasElement>();
onPhotosLost(() => taken.clear());
let figures = 0;
/** Two who look the same share their photos, for as long as one of them is there. */
const known = new Map<string, WeakRef<Figure>>();

export function figureOf(anyone: Somebody | Creature3d): Figure {
  const who = seenOf(anyone);
  const key = JSON.stringify(who);
  const same = known.get(key)?.deref();
  if (same) return same;
  for (const [k, f] of known) if (!f.deref()) known.delete(k);
  const id = ++figures;
  /** Whether an attack of theirs has moments: known once one was built. */
  let moves: boolean | undefined;
  const built = (does: Stance | Act) => (kit: Kit) => {
    if (typeof does === 'string') return buildAnyone(kit, who, does);
    kit.act = does;
    buildAnyone(kit, who, stanceOfAct(does));
    moves = kit.moved;
  };
  /** What tells this photo from the others of the same side. */
  const poseOf = (does: Stance | Act) => (typeof does === 'string' ? does : moves === false ? stanceOfAct(does) : `${does.does} ${does.step}`);
  const nameOf = (does: Stance | Act, seen: number) => `${id} ${poseOf(does)} ${sideOf(does, seen)}`;
  /** Who lies with the head or the feet to the camera is a small heap: a little from the side there is a body. */
  const sideOf = (does: Stance | Act, seen: number) => (does === 'down' && seen % 4 === 0 ? seen + 1 : seen);
  const paint = 'creature' in who ? PAINTED[who.creature] : undefined;
  const photo: Figure['photo'] = (does, seen) => {
    let made = taken.get(nameOf(does, seen)) ?? null;
    if (!made) {
      made = photograph(built(does), sideOf(does, seen), does === 'down', `${id} ${typeof does === 'string' ? does : `${does.does} ${does.step}`}`);
      if (made && paint) made = paint(made);
    }
    if (!made) return null;
    // Asked again: only now it is known whether they move.
    const name = nameOf(does, seen);
    taken.delete(name);
    taken.set(name, made);
    if (taken.size > KEPT) taken.delete(taken.keys().next().value!);
    return made;
  };
  const cuts = 'creature' in who ? CUTS[who.creature] : undefined;
  /** This much of it from half in front, from so many dots over the ground down. */
  const cut = (wide: number, high: number, top: number, side = 1) => { const front = photo('idle', side); return front && cutOf(front, wide, high, top); };
  let top = 0;
  const high = () => {
    const front = top ? null : photo('idle', 1);
    if (front) {
      const { data } = front.getContext('2d')!.getImageData(0, 0, front.width, front.height);
      const row = (Math.floor(data.findIndex((v, i) => i % 4 === 3 && v > 0) / 4 / front.width) * PHOTO_W) / front.width;
      // Antlers and feathers count, a raised staff of a person doesn't.
      top = Math.min('creature' in who ? cuts?.high ?? HIGH + 14 : HIGH, PHOTO_H - under(false) - row + 10);
    }
    return top || HIGH;
  };
  const shadows = new Map<string, BufferGeometry>();
  const shadow: Figure['shadow'] = (does) => {
    const made = shadows.get(poseOf(does)) ?? shadowOf(built(does));
    shadows.set(poseOf(does), made);
    return made;
  };
  const figure: Figure = {
    photo,
    has: (does, side) => taken.has(nameOf(does, side)),
    shadow,
    high,
    portrait() { const k = (cuts?.high ?? H + 6) / (H + 6); return cut(W * k, H * k, (H + 6) * k); },
    face() { const [size, top, side] = cuts?.face ?? [56, HIGH, 1]; return cut(size, size, top, side); },
  };
  known.set(key, new WeakRef(figure));
  return figure;
}

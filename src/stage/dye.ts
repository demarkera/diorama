/**
 * How what is built gets the colors it was painted with (core/colors.ts): each color of a drawing is changed where it is
 * drawn, before anything is mixed, if it is one of the stuff its part is made of. Its light and shade stay, against one
 * tone for each stuff: the end of a table is as red as its middle.
 */
import { COLORS, colorsLetter, colorsOf, PARTS, type Colors, type Stuff } from '../core/colors.js';
import type { Large } from '../core/large.js';
import { isWay, THINGS, type Thing } from '../core/scenery.js';
import { hexOf, type Rgb } from './looks.js';
import { css, rgbOf, shade, type Weapon } from './people.js';

export interface Dye {
  key: string;
  /** Of a color as it is written for a canvas; what is half seen through stays. */
  css(color: string): string;
  rgb(color: Rgb): Rgb;
  /** For whoever has their colors as data: clothes and coats. */
  worn: { primary?: string; secondary?: string };
}

export const lightOf = ([r, g, b]: Rgb) => r * 0.3 + g * 0.59 + b * 0.11;
/** What a color is made of: hue in degrees, how strong, how bright. */
type Seen = { h: number; s: number; v: number };
const seenAs = ([r, g, b]: Rgb): Seen => {
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = most - least;
  const h = !d ? 0 : most === r ? ((g - b) / d + 6) % 6 : most === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: most ? d / most : 0, v: most / 255 };
};
const wooden = ({ h, s, v }: Seen) => v > 0.12 && h >= 10 && h < 40 && s >= 0.28 && s < 0.72 && !(h >= 34 && s < 0.5);
const golden = ({ h, s }: Seen) => h < 54 && ((h >= 35 && s >= 0.6) || (h >= 37.5 && s >= 0.42));
/** Each stuff: which colors are it, and how light its middle tone is. */
const STUFF: Record<Exclude<Stuff, 'worn' | 'named' | 'freshGreen' | 'paleWood' | 'darkWood'>, { is(c: Seen): boolean; tone: number }> = {
  wood: { is: wooden, tone: 104 },
  metal: { is: ({ h, s, v }) => v > 0.1 && ((h >= 185 && h <= 260 && s < 0.32) || s < 0.05), tone: 112 },
  gold: { is: golden, tone: 150 },
  stone: { is: ({ h, s, v }) => v > 0.2 && v < 0.88 && ((h >= 15 && h <= 75 && s < 0.21) || s < 0.03), tone: 140 },
  red: { is: ({ h, s, v }) => ((h >= 340 || h <= 13) && s >= 0.45) || (h >= 320 && s >= 0.15 && v > 0.85), tone: 76 },
  green: { is: ({ h, s }) => h >= 55 && h <= 170 && s >= 0.2, tone: 98 },
  blue: { is: ({ h, s }) => h >= 185 && h <= 235 && s >= 0.18, tone: 115 },
  purple: { is: ({ h, s, v }) => h > 235 && h <= 300 && s >= 0.1 && (v > 0.5 || s >= 0.2), tone: 95 },
  pale: { is: ({ h, s, v }) => v >= 0.7 && ((h >= 25 && h <= 65 && s < 0.36) || s < 0.05), tone: 222 },
  clay: { is: ({ h, s }) => h >= 10 && h < 29 && s >= 0.38, tone: 122 },
  cloth: { is: ({ h, s }) => h >= 28 && h <= 46 && s >= 0.15 && s < 0.5, tone: 145 },
  bright: { is: (c) => c.s >= 0.28 && (golden(c) || !(wooden(c) && c.h > 13)), tone: 105 },
  all: { is: ({ v }) => v > 0.2, tone: 110 },
};
/** The middle tone of what is all of one stuff. */
const TONES: Partial<Record<Thing | Large, number>> = { deadTree: 95, bones: 212, blood: 38, magicCircle: 135, stalagmites: 138, crystals: 130, hay: 155 };
/** What is known by its very colors: the joints between the stones of a wall, the plaster between its beams, a load on wood. */
const NAMED: Partial<Record<Thing | Large, { colors: readonly string[]; tone: number }>> = {
  wall: { colors: ['#37322c', '#6d675f', '#8b8478'], tone: 105 }, castleWall: { colors: ['#3a3732', '#87827a', '#77736b'], tone: 112 }, battlement: { colors: ['#3a3732', '#6d685f'], tone: 90 },
  concreteWall: { colors: ['#5b5b58', '#3b3b39'], tone: 80 }, plankWall: { colors: ['#2a1b10', '#3b2716'], tone: 45 },
  caveWall: { colors: ['#25221e', '#36332f', '#46433e', '#3d3a35', '#4a4742', '#4c4943'], tone: 68 }, timberWall: { colors: ['#cbb890', '#bfa97f', '#d8c8a4', '#2a1b10', '#3b2716'], tone: 178 },
  sootWall: { colors: ['#2f2a2c', '#463c3b', '#544743', '#63534d'], tone: 72 }, terraceFront: { colors: ['#2f2a2c', '#4c413f', '#544743', '#40373a', '#63534d'], tone: 70 },
  wheelbarrow: { colors: ['#5b4026', '#77552f', '#705036', '#846042'], tone: 82 }, sled: { colors: ['#8d6a49', '#a98560', '#6b4d32', '#8c623e', '#963c36'], tone: 105 },
};
/** From this bright on, leaves are the light ones. */
const FRESH: Partial<Record<Thing | Large, number>> = { tree: 0.59, bush: 0.56, pine: 0.47, grass: 0.61 };
/** Wood lighter than this, or darker, is a part of its own; .65 and .45 without. */
const PALE: Partial<Record<Thing | Large, number>> = { hearth: 0.43, crate: 0.6, rowboat: 0.6, bench: 0.6, stage: 0.6, pew: 0.6, porchPost: 0.6 };
const DARK: Partial<Record<Thing | Large, number>> = { table: 0.6, counter: 0.6 };
/** Flames, sparks and embers. */
const burns = ({ h, s, v }: Seen) => h >= 8 && h <= 56 && ((v >= 0.93 && s >= 0.55) || (h < 20 && s > 0.75));

const WHITE: Rgb = [255, 255, 255];
/** `to`, as much lighter or darker as the color was against the middle tone of its stuff. */
export const toned = (to: Rgb, c: Rgb, tone: number): Rgb => {
  const k = lightOf(c) / tone;
  return k <= 1 ? (to.map((v) => v * k ** 0.85) as Rgb) : (to.map((v, i) => v + (WHITE[i]! - v) * Math.min(0.7, (k - 1) * 0.5)) as Rgb);
};
const written = (color: string): Rgb | null => {
  const is = /^rgb\((\d+), ?(\d+), ?(\d+)\)$/.exec(color);
  return is ? [Number(is[1]), Number(is[2]), Number(is[3])] : color.startsWith('#') ? rgbOf(color) : null;
};

const made = new Map<string, Dye>();
/** Null where nothing is painted: then it is drawn as it always was. */
export function dyeOf(what: Thing | Large, colors: Colors | null | undefined): Dye | null {
  // A door is the same open and shut.
  const as: Thing | Large = what in THINGS && isWay(what as Thing) ? (/portcullis/i.test(what) ? 'portcullis' : 'door') : what;
  const letter = colorsLetter(colors ?? {}, as);
  const painted = colorsOf(letter);
  if (!painted) return null;
  const key = `${as} ${letter}`;
  const known = made.get(key);
  if (known) return known;
  const [first, second] = PARTS[as];
  const fire = as in THINGS ? THINGS[as as Thing].fire : undefined;
  const flames = (!!fire && !fire.glow) || as === 'cauldron';
  const parts = ([[second, painted.secondary], [first, painted.primary]] as const).flatMap(([part, color]) => (part ? [{ of: part.of, to: color ? rgbOf(COLORS[color].hex) : null }] : []));
  const toneIn = (of: readonly Stuff[], c: Rgb, seen: Seen, hex: string): number | null => {
    for (const s of of) {
      if (s === 'worn') continue;
      if (s === 'named') { const j = NAMED[as]; if (j?.colors.includes(hex || hexOf(c))) return j.tone; continue; }
      if (s === 'freshGreen') { if (STUFF.green.is(seen) && seen.v >= (FRESH[as] ?? 1)) return 140; continue; }
      if (s === 'paleWood') { if (wooden(seen) && seen.v >= (PALE[as] ?? 0.65)) return 150; continue; }
      if (s === 'darkWood') { if (wooden(seen) && seen.v < (DARK[as] ?? 0.45)) return 78; continue; }
      if (STUFF[s].is(seen)) return TONES[as] ?? STUFF[s].tone;
    }
    return null;
  };
  const rgb = (c: Rgb, hex = ''): Rgb => {
    const seen = seenAs(c);
    if (flames && burns(seen)) return c;
    // The second part first: what is of both is the smaller one's.
    for (const { of, to } of parts) {
      const tone = toneIn(of, c, seen, hex);
      if (tone !== null) return to ? toned(to, c, tone) : c;
    }
    return c;
  };
  const texts = new Map<string, string>();
  const dye: Dye = {
    key,
    rgb: (c) => rgb(c),
    css(color) {
      let out = texts.get(color);
      if (out === undefined) {
        const c = written(color);
        const to = c && rgb(c, color);
        texts.set(color, (out = !to || to === c ? color : css(to)));
      }
      return out;
    },
    worn: { ...(painted.primary && { primary: COLORS[painted.primary].hex }), ...(painted.secondary && { secondary: COLORS[painted.secondary].hex }) },
  };
  made.set(key, dye);
  return dye;
}
/** What is chosen first on a weapon that is not mostly of metal, and second where it has more. */
const OF_WOOD: Partial<Record<Weapon, readonly [string, string?]>> = {
  bow: ['Wood'], longbow: ['Wood'], bolas: ['Leather'], sling: ['Leather', 'Stone'], club: ['Wood', 'Studs'], staff: ['Wood', 'Fittings'], crook: ['Wood', 'Feathers'], skullStaff: ['Wood', 'Eyes'],
  crossbow: ['Wood', 'Fittings'], handCrossbow: ['Wood', 'Fittings'], heavyCrossbow: ['Wood', 'Fittings'],
  greatclub: ['Wood', 'Fittings'], quarterstaff: ['Wood', 'Fittings'], blowgun: ['Wood', 'Fittings'], whip: ['Leather'], net: ['Rope', 'Weights'],
  cane: ['Wood', 'Handle'], slingshot: ['Wood', 'Fittings'], lasso: ['Rope'], treeTrunk: ['Wood', 'Fittings'],
  belayingPin: ['Wood', 'Fittings'], oar: ['Wood', 'Fittings'], giantSlingshot: ['Wood', 'Fittings'], palmTree: ['Wood', 'Leaves'],
  rollingPin: ['Wood', 'Fittings'], fishingSpear: ['Wood', 'Fittings'], walkingStick: ['Wood', 'Fittings'], giantPestle: ['Wood', 'Fittings'], canoePaddle: ['Wood', 'Fittings'], greasyPole: ['Wood', 'Fittings'], coconutRope: ['Wood', 'Fittings'], spinningTops: ['Wood', 'Tips'], firecracker: ['Stick', 'Bands'], spareBone: ['Grip', 'Wire'], bottleRocket: ['Wood', 'Fittings'], rocketTube: ['Wood', 'Fittings'], curtainPole: ['Wood', 'Fittings'], curtainRope: ['Rope'],
};
/** Of steel, with lights on it in place of a grip. */
const LIT: ReadonlySet<Weapon> = new Set<Weapon>(['switchblade', 'baton', 'shockSpear', 'powerFist', 'plasmaBlade', 'arcGlaive', 'monowire', 'shockHammer', 'throwingStars', 'silencedPistol', 'smg', 'snareGun', 'assaultRifle', 'railCarbine', 'sniperRifle', 'railgun',
  'laserKnife', 'hullCutter', 'clawGlove', 'laserSword', 'laserAxe', 'energySpear', 'gravityStaff', 'magnetMace', 'giantLaserSword', 'dockingHook', 'needleBlade', 'cometFlail', 'throwingDiscs', 'pocketLaser', 'laserRifle', 'rayGun', 'plasmaRifle', 'scatterGun', 'longLaser', 'plasmaCannon', 'tangleOrbs']);
/** The names of the parts of a weapon that have a color to choose: `blade` and `grip` in a look. */
export const weaponParts = (weapon: Weapon): readonly [string, string?] | null => (weapon === 'none' ? null : weapon === 'umbrella' ? ['Cloth', 'Handle'] : OF_WOOD[weapon] ?? ['Metal', LIT.has(weapon) ? 'Lights' : 'Grip']);
/** A weapon in the colors that were chosen; its string, its gem and its skull stay. */
export function weaponDye(weapon: Weapon, { blade, grip }: { blade?: string | undefined; grip?: string | undefined }): ((c: Rgb) => Rgb) | null {
  const parts = weaponParts(weapon);
  const second = parts?.[1] ? grip : undefined;
  if (!parts || !(blade || second)) return null;
  const [wood, metal] = OF_WOOD[weapon] ? [blade, second] : [second, blade];
  const to = (color: string | undefined, c: Rgb, tone: number) => (color ? toned(rgbOf(color), c, tone) : c);
  return (c) => {
    const seen = seenAs(c);
    if (weapon === 'crook' && (STUFF.red.is(seen) || STUFF.green.is(seen) || seen.v > 0.88)) return to(second, c, 130);
    if (weapon === 'skullStaff' && STUFF.green.is(seen) && seen.s > 0.4) return to(second, c, 180);
    if (weapon === 'palmTree' && STUFF.green.is(seen)) return to(second, c, 125);
    if (LIT.has(weapon) && seen.s > 0.5 && seen.h > 180 && seen.h < 195) return to(second, c, 175);
    if (weapon === 'umbrella' && seen.s > 0.5 && seen.v > 0.4) return to(blade, c, 130);
    // A string.
    if (seen.s < 0.02) return c;
    if (golden(seen)) return to(second, c, 160);
    // The wood of the skull staff is nearly black.
    if (wooden(seen) || (seen.h > 320 && seen.s < 0.25)) return to(wood, c, 86);
    return STUFF.metal.is(seen) || (weapon === 'sling' && STUFF.stone.is(seen)) ? to(metal, c, 190) : c;
  };
}

/** One color of a coat or of clothes, lighter or darker. */
export const tint = (hex: string, by: number) => css(shade(rgbOf(hex), by));

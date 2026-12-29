/** How someone is drawn in the 3D fights, as far as race and class say it. Pure: the portrait's colours are the browser's to add. */
import type { Muscle } from './physique.js';

export const HEADS = ['person', 'elf', 'dragon', 'orc', 'horned', 'beast', 'skull'] as const;
export const WEARS = ['nothing', 'hood', 'hat', 'helmet', 'mask', 'visor', 'wideHat'] as const;
export const HAIRS = ['short', 'long', 'bald', 'mohawk'] as const;
export const BEARDS = ['none', 'short', 'long'] as const;
export const BUILDS = ['small', 'stout', 'slim', 'average', 'strong', 'huge'] as const;
/** The clothes of a city of tomorrow. */
export const CITY_OUTFITS = ['jacket', 'vest', 'coat', 'suit'] as const;
/** Those of the Wild West. */
export const WEST_OUTFITS = ['duster', 'waistcoat', 'poncho'] as const;
/** Those of the sea: a striped shirt with a sash, and a coat with gold buttons. */
export const SEA_OUTFITS = ['sailor', 'frock'] as const;
/** Those between the stars: a suit with air in it, a pilot's jacket, and a tunic with a star on it. */
export const SPACE_OUTFITS = ['spacesuit', 'flightsuit', 'uniform'] as const;
/** Those of a small town full of legends: a leather jacket to ride through thorns, and a shirt of squares for the big dance. */
export const TALE_OUTFITS = ['cowhide', 'checkered'] as const;
/** Those of an old city at night: a long coat with two rows of buttons, and a dress to the floor. */
export const NIGHT_OUTFITS = ['overcoat', 'gown'] as const;
export const OUTFITS = ['plate', 'mail', 'leather', 'robe', 'fur', ...CITY_OUTFITS, ...WEST_OUTFITS, ...SEA_OUTFITS, ...SPACE_OUTFITS, ...TALE_OUTFITS, ...NIGHT_OUTFITS] as const;
export const isCityWear = (outfit: string): boolean => (CITY_OUTFITS as readonly string[]).includes(outfit);
export const isWestWear = (outfit: string): boolean => (WEST_OUTFITS as readonly string[]).includes(outfit);
export const isSeaWear = (outfit: string): boolean => (SEA_OUTFITS as readonly string[]).includes(outfit);
export const isSpaceWear = (outfit: string): boolean => (SPACE_OUTFITS as readonly string[]).includes(outfit);
export const isTaleWear = (outfit: string): boolean => (TALE_OUTFITS as readonly string[]).includes(outfit);
export const isNightWear = (outfit: string): boolean => (NIGHT_OUTFITS as readonly string[]).includes(outfit);
/** With these nobody wears a cape, unless they are told to. */
export const goesCapeless = (outfit: string): boolean => isCityWear(outfit) || isWestWear(outfit) || isSeaWear(outfit) || isSpaceWear(outfit) || isTaleWear(outfit) || isNightWear(outfit);

/** What the table says of someone. */
/** The settings of Crit and Run that have a cast here. */
export type Setting = 'medieval' | 'cyberpunk' | 'wild-west' | 'buccaneering' | 'outer-space' | 'folclore' | 'nightmare';
export interface Known {
  race: string;
  /** "Cleric 5", "Warrior · Mystic"; for a monster its built-in art. */
  kind: string;
  /** The setting of the game: a captain at sea is not dressed as one between the stars. */
  setting?: Setting | undefined;
}

/** What race and class say; the colours are null where they don't. */
export interface Guess {
  build: (typeof BUILDS)[number];
  head: (typeof HEADS)[number];
  wears: (typeof WEARS)[number];
  beard: (typeof BEARDS)[number];
  outfit: (typeof OUTFITS)[number];
  skin: string | null;
  hairColor: string | null;
  /** How strong they look (physique.ts), where the server knows their scores. */
  muscle?: Muscle;
}

const first = <T>(text: string, rules: [RegExp, T][], other: T): T => rules.find(([words]) => words.test(text))?.[1] ?? other;

const SKINS: [RegExp, string][] = [
  [/dragonborn.*(red|gold|copper|brass|bronze)|\bred dragon/i, '#b8301f'],
  [/dragonborn.*(blue|silver|white)/i, '#4a78b8'],
  [/dragonborn.*(green|black)/i, '#4b8a43'],
  [/dragonborn|lizard|kobold/i, '#a8562c'],
  [/tiefling|devil|demon/i, '#c2473c'],
  [/orc|goblin|troll/i, '#7d9b52'],
  [/drow/i, '#6a6580'],
];

/** A calling of a city of tomorrow, of the Wild West, of the sea, between the stars, of a town full of legends or of an old city at night, as a class line has it ("Hacker · Handler"): a siege engineer or a dog handler by name is none. */
const calling = (names: string) => new RegExp(`(^|· )(${names})( ·|$)`, 'i');

export function guessOf({ race, kind, setting }: Known): Guess {
  const wizard = /wizard/i.test(kind);
  return {
    head: first<Guess['head']>(race || kind, [
      [/dragonborn|lizard|kobold|dragon/i, 'dragon'], [/orc|goblin|troll|ogre/i, 'orc'], [/tiefling|devil/i, 'horned'],
      [/elf|gnome|drow|eladrin|firbolg|shifter/i, 'elf'], [/tabaxi|leonin|gnoll|minotaur|were/i, 'beast'], [/skeleton|skull|lich/i, 'skull'],
    ], 'person'),
    build: first<Guess['build']>(race || kind, [
      [/gnome|halfling|goblin(?!oid)|kobold|fairy/i, 'small'], [/dwarf|duergar/i, 'stout'], [/dragonborn|goliath|firbolg|minotaur|loxodon|bugbear|ogre|troll/i, 'huge'],
      [/orc|leonin|gnoll|shifter|warforged/i, 'strong'], [/elf|elves|drow|eladrin/i, 'slim'],
    ], 'average'),
    outfit: first<Guess['outfit']>(kind, [
      [calling('enforcer|engineer'), 'vest'], [calling('infiltrator'), 'jacket'], [calling('hacker'), 'coat'], [calling('handler|conjurer'), 'suit'],
      [calling('gunslinger'), 'duster'], [calling('brawler|sheriff|inventor'), 'waistcoat'],
      [calling('star knight|mechanic'), 'spacesuit'], [calling('smuggler'), 'flightsuit'], [calling('psychic'), 'robe'],
      [calling('cowhand'), 'cowhide'], [calling('trickster|dance caller|tinkerer'), 'checkered'], [calling('storyteller'), 'robe'],
      [calling('detective|occultist|cat burglar'), 'overcoat'], [calling('survivor|professor'), 'suit'],
      [calling('buccaneer|shipwright|scoundrel'), 'sailor'], [calling('stormcaller'), 'robe'], [calling('captain'), setting === 'outer-space' ? 'uniform' : 'frock'],
      [/paladin|fighter|barbarian|warrior|knight|helm|guard|soldier|captain/i, 'plate'], [/cleric|priest|holy/i, 'mail'],
      [/wizard|sorcerer|warlock|mystic|mage|cult|lich/i, 'robe'], [/druid|ranger|shaman|leaf/i, 'fur'],
    ], 'leather'),
    wears: first<Guess['wears']>(kind, [[calling('hacker'), 'visor'], [calling('gunslinger|sheriff'), 'wideHat'], [calling('captain|star knight|occultist'), 'nothing'], [/assassin/i, 'mask'], [/wizard/i, 'hat'], [/father|priest/i, 'nothing'], [/captain/i, 'helmet'], [/cleric|priest|warlock|cowl|cult|hood/i, 'hood'], [/helm|guard|soldier|knight/i, 'helmet']], 'nothing'),
    beard: /dwarf/i.test(race) || (/gnome/i.test(race) && wizard) ? 'long' : 'none',
    skin: first<string | null>(race || kind, SKINS, null),
    hairColor: /dwarf|gnome/i.test(race) && wizard ? '#dcd8cf' : null,
  };
}

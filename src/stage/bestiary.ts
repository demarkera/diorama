/**
 * Crit and Run's creatures as sprites, drawn in code like everyone in the film. By the picture their token has
 * (/token-art/enemies): that is what the players saw. The bestiary itself is the game master's and stays on the server.
 */
import { SRD_ALOFT, SRD_KINDS, type SrdMoreName } from './figures/srdMore.js';
import type { Look, Rgb } from './looks.js';
import { DARK, drawPerson, GOLD, NO_SHIELD, shade, STEEL, tools, type Ctx, type Person, type Weapon } from './people.js';
import { drawFigure, FIGURES, type Figure } from './monsterFigures.js';
import { BEASTS } from './monsterBeasts.js';
import type { Shown } from './sprites.js';
import { animalOf, isFolk, type Creature3d, type CreatureName, type DragonHide, type Somebody } from './figures/index.js';
import { FOUR_LEGS } from '../core/monsterSprite.js';

export interface Creature {
  /** Against a man, frame against frame. */
  tall: number;
  /** Off the ground, in squares. */
  flies?: number;
  /** Has a pose of its own for `down`; the others are turned over as they fall. */
  lies?: true;
  /** `shoots`: what the fight says they shot with, whatever the book gives them. A machine is not drawn by hand: without 3D its token's picture stands there. */
  draw?(frame: Shown, accent: Rgb, shoots?: Weapon, held?: Pick<Look, 'blade' | 'grip'> & { cloth?: string }): HTMLCanvasElement;
  /** The small 3D figure they are where the browser can make one (figures/); `draw` is for where it can't. */
  who(accent: Rgb, shoots?: Weapon): Somebody | Creature3d;
}

const MAN: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };
/** Somebody with their weapon in these colors. */
export const inHand = <T extends { look: Look }>(who: T, held: Pick<Look, 'blade' | 'grip'> & { cloth?: string } = {}): T => ({ ...who, look: { ...who.look, ...held } });
/** `gear`: what only they wear, as it is drawn and as the figure has it. */
const person = (look: Partial<Look>, { gear, ...rest }: Partial<Omit<Person, 'look' | 'accent' | 'gear'>> & { gear?: [NonNullable<Person['gear']>, NonNullable<Somebody['gear']>] } & Pick<Somebody, 'extras'>, tall = 1): Creature => {
  const who = (accent: Rgb, shoots?: Weapon) => ({ look: { ...MAN, ...look }, accent, weapon: 'none' as const, shield: false, ...rest, ...(shoots && { weapon: shoots, shield: !!rest.shield && !NO_SHIELD.has(shoots) }) });
  return {
    tall,
    draw: (frame, accent, shoots, held) => drawPerson({ ...inHand(who(accent, shoots), held), ...(gear && { gear: gear[0] }) }, frame === 'down' ? 'hurt' : frame),
    who: (accent, shoots) => ({ ...who(accent, shoots), ...(gear && { gear: gear[1] }) }),
  };
};

/** An open helm with a brim. */
function kettle(ctx: Ctx) {
  const { blob, box } = tools(ctx);
  blob(STEEL, 0, -27, 13, 11, 0, Math.PI, 7);
  blob(shade(STEEL, 0.6), 1, -26, 19, 4.5); blob(STEEL, 1, -27, 18, 3.5);
  box(-1, -38, 3, 10, shade(STEEL, 1.25)); box(-10, -20, 3, 16, [92, 62, 40]);
}
/** A knight's: all steel, a slit to see through. */
function greatHelm(ctx: Ctx, _hurt: boolean) {
  const { blob, box, shape } = tools(ctx);
  shape(STEEL, -14, -28, -8, -36, 6, -37, 14, -29, 15, -14, 10, -2, -2, 1, -12, -4);
  shape(shade(STEEL, 0.66), -14, -28, -8, -36, -5, -36, -7, -1, -12, -4);
  shape(shade(STEEL, 1.28), 6, -37, 14, -29, 15, -14, 11, -15, 8, -28);
  box(-2, -21, 17, 4, DARK); box(6, -28, 2, 26, GOLD); box(-13, -25, 28, 2, GOLD);
  for (const [x, y] of [[1, -12], [1, -8], [10, -12], [10, -8]] as const) box(x, y, 3, 1, DARK);
  blob([40, 44, 60], -13, -33, 11, 5, -0.75); blob([70, 78, 104], -15, -34, 8, 3, -0.75);
}
/** The face lost in the dark of a hood, but for the eyes. */
const shadowed = (eyes: Rgb) => (ctx: Ctx, hurt: boolean) => {
  const { box, shape } = tools(ctx);
  shape([22, 14, 20], -4, -15, 0, -24, 6, -27, 13, -24, 13, -10, 8, -1, 0, 0, -3, -5);
  if (hurt) { box(2, -16, 4, 1, eyes); box(9, -16, 3, 1, eyes); } else { box(2, -18, 4, 3, eyes); box(9, -18, 3, 3, eyes); }
};
function crown(ctx: Ctx) {
  const { box, shape } = tools(ctx);
  shape(GOLD, -13, -26, -15, -39, -8, -32, -4, -42, 1, -33, 7, -42, 9, -32, 15, -37, 13, -25);
  box(-13, -28, 26, 4, shade(GOLD, 0.8)); box(-7, -28, 3, 3, [190, 40, 44]); box(1, -28, 3, 3, [60, 110, 200]); box(8, -28, 3, 3, [190, 40, 44]);
}
function featherCap(ctx: Ctx) {
  const { shape } = tools(ctx);
  shape([56, 92, 50], -15, -23, -13, -34, -2, -40, 9, -37, 13, -29, 24, -25, 12, -24); shape([84, 128, 70], -2, -39, 8, -36, 12, -29, 2, -31);
  shape([214, 66, 54], -8, -33, -26, -45, -15, -29); shape([244, 150, 120], -9, -33, -22, -42, -17, -34);
}
function bandana(ctx: Ctx) {
  const { box, shape } = tools(ctx);
  shape([158, 48, 42], -14, -22, -13, -33, -4, -38, 6, -37, 13, -31, 14, -23); shape([204, 80, 66], 0, -37, 8, -36, 13, -29, 4, -30);
  shape([128, 34, 32], -13, -24, -25, -20, -22, -14, -12, -20); box(-14, -25, 28, 3, [120, 32, 30]);
}

/** On two legs, but no people: monsterFigures.ts. */
const figure = (tall: number, spec: Figure, creature: CreatureName): Creature => ({ tall, draw: (frame, accent, shoots, held) => drawFigure(spec, frame === 'down' ? 'hurt' : frame, accent, shoots, held), who: (accent, weapon) => ({ creature, accent, ...(weapon && { weapon }) }) });
/** What the pictures of the beasts are of, where their name isn't it. */
const BEAST_OF: Record<string, CreatureName> = { 'wolf-head': 'wolf', 'spider-alt': 'spider', 'bear-face': 'bear', 'grim-reaper': 'wraith', 'spiked-dragon-head': 'dragon' };

const PEOPLE: Record<string, Creature> = {
  bandit: person({ beard: 'short', hairColor: '#3a261a', skin: '#c98f66', cloth: '#7a5a3a' }, { weapon: 'club', cape: false, gear: [bandana, 'bandana'] }),
  cultist: person({ wears: 'hood', outfit: 'robe', cloth: '#6e1f2a' }, { weapon: 'dagger', cape: false, gear: [shadowed([255, 196, 70]), 'shadow'] }),
  'light-helm': person({ outfit: 'mail', cloth: '#4a617e', beard: 'short', hair: 'bald' }, { weapon: 'spear', shield: true, cape: false, gear: [kettle, 'kettle'] }),
  archer: person({ build: 'slim', cloth: '#4f6b3a', hair: 'long', hairColor: '#8a5a2c' }, { weapon: 'bow', gear: [featherCap, 'feather'] }),
  'wizard-face': person({ wears: 'hat', outfit: 'robe', beard: 'long', hairColor: '#d8d8d2', cloth: '#3f6f8f', skin: '#dfb08c' }, { weapon: 'staff', cape: false }),
  'brutal-helm': person({ build: 'strong', outfit: 'plate', cloth: '#6f665c', hair: 'bald', beard: 'long', hairColor: '#7a3a1e' }, { weapon: 'halberd', cape: false, gear: [kettle, 'kettle'] }, 1.08),
  'hooded-assassin': person({ build: 'slim', wears: 'mask', cloth: '#34323e', skin: '#c9966e' }, { weapon: 'dagger' }),
  'black-knight-helm': person({ build: 'strong', outfit: 'plate', hair: 'bald', cloth: '#4d5668' }, { weapon: 'sword', shield: true, gear: [greatHelm, 'greatHelm'] }, 1.1),
  'old-king': person({ build: 'strong', outfit: 'fur', hair: 'long', beard: 'long', hairColor: '#4d3322', cloth: '#7b2f33', skin: '#cf976c' }, { weapon: 'sword', gear: [crown, 'crown'] }, 1.14),
  'skull-staff': person({ build: 'slim', wears: 'hood', head: 'skull', outfit: 'robe', cloth: '#3b2c4f' }, { weapon: 'skullStaff', gear: [(ctx, hurt) => { if (!hurt) { const { box } = tools(ctx); box(0, -19, 3, 3, [110, 250, 130]); box(9, -19, 3, 3, [110, 250, 130]); } }, 'glow'] }, 1.08),
};

/** Those of a city of tomorrow. Everyone has the name of their picture. */
const CITY_PEOPLE: Record<string, Creature> = {
  bandana: person({ build: 'strong', outfit: 'jacket', cloth: '#3f5878', skin: '#b9805a', beard: 'short', hairColor: '#2c1e18' }, { weapon: 'club', cape: false, extras: ['headscarf', 'steelForearm'] }),
  hoodie: person({ build: 'small', outfit: 'jacket', wears: 'hood', cloth: '#6a4bb0', skin: '#dba880' }, { weapon: 'switchblade', cape: false, extras: ['laptop'] }),
  'riot-shield': person({ build: 'strong', outfit: 'vest', cloth: '#4a5260', hair: 'bald' }, { weapon: 'shockSpear', shield: true, cape: false, extras: ['roundHelmet', 'shoulderPads'] }, 1.05),
  crosshair: person({ build: 'slim', outfit: 'coat', cloth: '#a08a62', skin: '#c98f66' }, { weapon: 'assaultRifle', cape: false, extras: ['flatCap', 'redLens', 'neckScarf'] }),
  'vr-headset': person({ build: 'slim', outfit: 'coat', cloth: '#2f6655', skin: '#e2b592', hairColor: '#2a2430' }, { weapon: 'steelPipe', cape: false, extras: ['headset', 'backTank'] }),
  'gas-mask': person({ build: 'strong', outfit: 'vest', cloth: '#7d7450', hair: 'bald' }, { weapon: 'arcGlaive', cape: false, extras: ['gasMask', 'plateShoulder'] }, 1.1),
  'ninja-mask': person({ build: 'slim', outfit: 'suit', cloth: '#363846', skin: '#e0b494', hairColor: '#1b181e' }, { weapon: 'switchblade', cape: false, extras: ['ponytail', 'eyeLine'] }),
  'cracked-mask': person({ outfit: 'jacket', cloth: '#cfc3ae', skin: '#c9a58c', hair: 'bald' }, { weapon: 'lightHammer', cape: false, extras: ['cracked', 'bareRods', 'namePatch'] }),
  'power-button': person({ outfit: 'jacket', cloth: '#8b9299', skin: '#8a5a3c', hair: 'bald' }, { cape: false, extras: ['chestRing', 'greenSeams', 'armStripes'] }),
  'bully-minion': person({ build: 'small', outfit: 'jacket', cloth: '#4a4250', skin: '#e6bc98', hair: 'bald' }, { weapon: 'switchblade', cape: false, extras: ['crest', 'spikedShoulders'] }),
  'nurse-male': person({ outfit: 'coat', cloth: '#e4e8e8', skin: '#a06a48', hairColor: '#241a16' }, { weapon: 'steelPipe', cape: false, extras: ['plainCap', 'medicPack'] }),
  'crowned-skull': person({ build: 'huge', outfit: 'coat', cloth: '#ece6da', skin: '#9a6444', hair: 'bald' }, { weapon: 'katana', cape: false, extras: ['furCollar', 'goldSpikes', 'chromeJaw', 'redEye'] }, 1.1),
  puppet: person({ build: 'slim', outfit: 'suit', cloth: '#6a3f86', skin: '#dcc0b0', hair: 'long', hairColor: '#2a2030' }, { weapon: 'baton', cape: false, extras: ['fourArms', 'tallHat'] }, 1.15),
};
/** The machines and the changed: only as small 3D figures. */
const machine = (creature: CreatureName, tall: number, flies = 0): Creature => ({ tall, flies, who: (accent, weapon) => ({ creature, accent, ...(weapon && { weapon }) }) });
const MACHINES: Record<string, Creature> = {
  mouse: machine('can-rat', 0.6), 'delivery-drone': machine('four-rotors', 0.62, 0.5), hound: machine('fin-hound', 0.95), 'angular-spider': machine('dome-walker', 0.8), forklift: machine('forks', 1.15), 'robot-grab': machine('crawler-arm', 1),
  megabot: machine('blocky', 1.4), 'robot-helmet': machine('strutted', 1.18), plug: machine('plugs', 0.98), holosphere: machine('bands', 1.05, 0.12), 'artificial-hive': machine('cubes', 1.25, 0.15), chainsaw: machine('chromed', 1.36),
  megaphone: machine('horn-drop', 1.15, 0.4), 'muscle-up': machine('vat-grown', 1.5), 'cyborg-face': machine('seamed', 1.22), 'charging-bull': machine('ram', 1.3), 'sea-dragon': machine('forge', 1.7), 'goo-skull': machine('oozing', 1.35),
};
/** Those of the Wild West. */
const WEST_PEOPLE: Record<string, Creature> = {
  'western-hat': person({ outfit: 'duster', wears: 'wideHat', cloth: '#7c6248', skin: '#c98f66', hairColor: '#2c1e18' }, { weapon: 'revolver', extras: ['faceScarf'] }),
  molotov: person({ build: 'slim', outfit: 'waistcoat', cloth: '#6a3a34', skin: '#e2b592', hairColor: '#b0522a' }, { weapon: 'dagger', extras: ['derby', 'bottleBelt', 'mustache'] }),
  'police-badge': person({ build: 'strong', outfit: 'waistcoat', wears: 'wideHat', cloth: '#3f5670', skin: '#d9a47a', hairColor: '#4a2f20' }, { weapon: 'revolver', extras: ['star', 'mustache'] }, 1.05),
  'winchester-rifle': person({ build: 'slim', outfit: 'poncho', wears: 'wideHat', cloth: '#6f7d4c', skin: '#a06a48', beard: 'short', hairColor: '#221a18' }, { weapon: 'repeater' }),
  'magic-hat': person({ build: 'slim', outfit: 'suit', cloth: '#5a3a70', skin: '#e6c0a4', hairColor: '#1b181e' }, { weapon: 'cane', extras: ['tallHat', 'cards', 'mustache'] }),
  scythe: person({ build: 'huge', outfit: 'waistcoat', cloth: '#80705c', skin: '#d99a74', hair: 'bald', hairColor: '#3a2418' }, { weapon: 'scythe', extras: ['suspenders', 'mustache'] }, 1.1),
  'wanted-reward': person({ outfit: 'duster', wears: 'wideHat', cloth: '#3c3a44', skin: '#8a5a3c', beard: 'short', hairColor: '#1b181e' }, { weapon: 'dagger', extras: ['bandolier'] }),
  'trench-body-armor': person({ build: 'strong', outfit: 'duster', cloth: '#5c5348', hair: 'bald' }, { weapon: 'saber', extras: ['boilerPlate', 'bucketHelmet'] }, 1.12),
  'gold-nuggets': person({ build: 'stout', outfit: 'waistcoat', wears: 'wideHat', cloth: '#8a6a3c', skin: '#d9a47a', beard: 'long', hairColor: '#dcd6c8' }, { weapon: 'maul', extras: ['prospectorPack', 'suspenders'] }),
  'gun-rose': person({ build: 'slim', outfit: 'duster', wears: 'wideHat', cloth: '#a8303a', skin: '#c08a62', hair: 'long', hairColor: '#241a14' }, { weapon: 'whip', extras: ['hatRose', 'bandolier'] }, 1.12),
  coffin: person({ build: 'slim', outfit: 'suit', cloth: '#34323c', skin: '#dcd0c0', hair: 'long', hairColor: '#8a8a88' }, { weapon: 'shovel', extras: ['tallHat', 'coffin'] }, 1.16),
};
const TALES: Record<string, Creature> = {
  'seated-mouse': machine('sand-rat', 0.58), 'evil-bat': machine('dust-bat', 0.62, 0.5), 'wolf-howl': machine('lean-dog', 0.86), 'spider-face': machine('hairy-spider', 0.8), 'bull-horns': machine('longhorn', 1.2), rattlesnake: machine('rattler', 0.9), 'bear-head': machine('humped-bear', 1.3),
  'animal-skull': machine('hat-bones', 1.05), miner: machine('lamp-miner', 1.02), 'desert-skull': machine('sand-ghoul', 1.05), 'floating-ghost': machine('feathered-ghost', 1.12, 0.2), 'cloaked-figure-on-horseback': machine('cloaked-rider', 1.45, 0.12),
  'rabbit-head': machine('horned-hare', 0.66), rabbit: machine('old-hare', 0.72), vulture: machine('bald-bird', 1.05, 0.5), 'axe-in-log': machine('plaid-giant', 1.5), cactus: machine('flowered-cactus', 1.3), bull: machine('boiler-bull', 1.35), 'steam-locomotive': machine('lamp-engine', 1.6), cauldron: machine('tar-witch', 1.35),
};

/** Those of the sea. */
const SEA_PEOPLE: Record<string, Creature> = {
  'pirate-hat': person({ build: 'strong', outfit: 'sailor', cloth: '#a8433a', skin: '#b9805a', beard: 'short', hairColor: '#2c1e18' }, { weapon: 'cutlass', extras: ['tricorn', 'eyePatch'] }),
  'tentacles-skull': person({ outfit: 'robe', cloth: '#5a3560', hair: 'bald', skin: '#c98f9a' }, { weapon: 'dagger', cape: false, extras: ['squidMask'] }),
  'captain-hat-profile': person({ outfit: 'frock', cloth: '#34507e', skin: '#d9a47a', hairColor: '#4a2f20' }, { weapon: 'boatHook', shield: true, extras: ['bicorne', 'crossBelts', 'shipWheel'] }, 1.05),
  spyglass: person({ build: 'slim', outfit: 'sailor', cloth: '#4f7d8c', skin: '#a06a48', beard: 'short', hairColor: '#221a18' }, { weapon: 'braceOfPistols', extras: ['knitCap', 'spyglass'] }),
  'witch-flight': person({ build: 'slim', outfit: 'robe', cloth: '#2f6f6a', skin: '#a8b8a0', hair: 'long', hairColor: '#d8e0d8' }, { weapon: 'oar', cape: false, extras: ['shellCrown', 'netShawl'] }),
  'pirate-coat': person({ build: 'huge', outfit: 'frock', cloth: '#6a5038', skin: '#8a5a3c', beard: 'long', hairColor: '#6e3a22' }, { weapon: 'pike', extras: ['headscarf', 'goldEarring'] }, 1.1),
  'pirate-hook': person({ outfit: 'frock', cloth: '#33343e', skin: '#e0b494', hair: 'long', hairColor: '#1b181e' }, { weapon: 'dagger', extras: ['tricorn', 'faceScarf', 'pistolBelts'] }),
  'diving-helmet': person({ build: 'strong', outfit: 'plate', cloth: '#8a7448', hair: 'bald' }, { weapon: 'cutlass', cape: false, extras: ['divingHelmet', 'leadPlates'] }, 1.12),
  'pirate-captain': person({ build: 'huge', outfit: 'frock', cloth: '#9a2c34', skin: '#c98f66', hair: 'long', beard: 'long', hairColor: '#221a18' }, { weapon: 'cutlass', extras: ['plumedTricorn', 'goldChains', 'parrot'] }, 1.14),
  'ringing-bell': person({ build: 'slim', head: 'skull', outfit: 'frock', cloth: '#2f5a5c', hair: 'bald' }, { weapon: 'shipBell', extras: ['tricorn', 'seaweedBeard'] }, 1.16),
};
const DEEP: Record<string, Creature> = {
  beaver: machine('ringed-rat', 0.6), 'swamp-bat': machine('cliff-bat', 0.62, 0.5), monkey: machine('capuchin', 0.72), 'long-legged-spider': machine('leaf-legs', 0.8), crab: machine('wide-claws', 0.9), octopus: machine('eight-arms', 0.95), 'croc-jaws': machine('long-jaws', 1.15),
  'pirate-skull': machine('cutlass-bones', 1.05), drowning: machine('soaked', 1.02), 'ceiling-barnacle': machine('crusted', 1.02), haunting: machine('hammock-ghost', 1.1, 0.2), fog: machine('grey-cloud', 1.25, 0.12),
  'evil-fork': machine('fork-imp', 0.68), cook: machine('ladle-imp', 0.72), 'shark-jaws': machine('grey-fin', 1.22), mermaid: machine('wave-singer', 1.1, 0.25), 'palm-tree': machine('flower-giant', 1.5), 'fish-monster': machine('weedy', 1.4), 'crested-helmet': machine('horned-helm', 1.3),
  'sea-serpent': machine('humped-serpent', 1.7), 'giant-squid': machine('many-arms', 1.6),
};

/** Those between the stars. */
const RED_RAY = '#ff5a46';
const SPACE_PEOPLE: Record<string, Creature> = {
  'ray-gun': person({ outfit: 'flightsuit', cloth: '#7a4a34', skin: '#c98f66', beard: 'short', hairColor: '#2c1e18', grip: RED_RAY }, { weapon: 'rayGun', extras: ['finHelmet', 'neckScarf'] }),
  'comet-spark': person({ build: 'slim', outfit: 'robe', cloth: '#3a3478', hair: 'bald', skin: '#d9a47a' }, { weapon: 'laserKnife', cape: false, extras: ['cometMask'] }),
  'visored-helm': person({ build: 'strong', outfit: 'spacesuit', cloth: '#c3ccd8', hair: 'bald' }, { weapon: 'rayGun', shield: true, extras: ['goldVisor', 'energyShield'] }, 1.05),
  'target-laser': person({ build: 'slim', outfit: 'flightsuit', cloth: '#5c6a3e', skin: '#8a5a3c', hair: 'mohawk', hairColor: '#e08a3a', grip: RED_RAY }, { weapon: 'laserRifle', extras: ['redLens', 'jetpack'] }),
  'psychic-waves': person({ build: 'slim', outfit: 'robe', cloth: '#7c2f5c', skin: '#a8c4c0', hair: 'bald' }, { weapon: 'gravityStaff', cape: false, extras: ['thinkingCap'] }),
  'mechanical-arm': person({ build: 'huge', outfit: 'spacesuit', cloth: '#8a7a56', skin: '#a06a48', beard: 'long', hairColor: '#4a3a30' }, { weapon: 'dockingHook', extras: ['serviceArm', 'plateShoulder', 'eyePatch'] }, 1.1),
  'duality-mask': person({ outfit: 'uniform', cloth: '#3f6e92', skin: '#e0b494', hair: 'short', hairColor: '#4a2f20' }, { weapon: 'laserKnife', extras: ['slippingFace'] }),
  jetpack: person({ build: 'huge', outfit: 'flightsuit', cloth: '#8e2f3c', skin: '#c08a62', beard: 'long', hair: 'long', hairColor: '#d8c8a0', grip: RED_RAY }, { weapon: 'laserSword', cape: true, extras: ['starCrown', 'furCollar', 'jetpack'] }, 1.14),
  'ringed-planet': person({ build: 'slim', head: 'skull', outfit: 'uniform', cloth: '#47527a', hair: 'bald' }, { weapon: 'gravityStaff', extras: ['crackedBubble', 'epaulettes', 'starryShroud'] }, 1.16),
};
const VOID: Record<string, Creature> = {
  squirrel: machine('jar-rat', 0.6), 'bat-wing': machine('rust-wings', 0.62, 0.5), direwolf: machine('two-tailed', 0.9), 'spider-bot': machine('shard-legs', 0.84), 'boar-tusks': machine('pitted-tusker', 1), 'venus-flytrap': machine('toothed-bloom', 1.05), asteroid: machine('boulder-back', 1.3),
  'space-suit': machine('broad-plates', 1.22), 'alien-skull': machine('bowl-bones', 1.05), 'astronaut-helmet': machine('thawed', 1.05), 'battery-pack': machine('wall-socket', 1.02), 'ghost-ally': machine('ticket-holder', 1.1, 0.2), 'black-hole-bolas': machine('hole-inside', 1.25, 0.15),
  'imp-laugh': machine('loose-screw', 0.68), 'alien-stare': machine('head-mirror', 0.72), 'alien-bug': machine('four-fists', 1.25), jellyfish: machine('bell-drifter', 1.1, 0.4), 'rock-golem': machine('stacked-stones', 1.5), 'transparent-slime': machine('lost-and-found', 1.35), 'triceratops-head': machine('three-horns', 1.3),
  'horned-reptile': machine('night-drake', 1.7), 'gooey-daemon': machine('jelly-crown', 1.45),
};

/** Those of a small town full of legends, and round it. */
const TOWN_PEOPLE: Record<string, Creature> = {
  'robber-mask': person({ outfit: 'cowhide', cloth: '#6a4632', skin: '#a9714c', beard: 'short', hairColor: '#221814' }, { weapon: 'club', extras: ['faceScarf', 'leatherHat', 'ropeCoil'] }),
  'primitive-torch': person({ build: 'slim', outfit: 'checkered', cloth: '#5c4a42', skin: '#c08a62', hairColor: '#8a3a24' }, { weapon: 'pocketKnife', extras: ['burningPack', 'headscarf'] }),
  farmer: person({ build: 'strong', outfit: 'cowhide', cloth: '#8c5a34', skin: '#8a5a3c', beard: 'short', hairColor: '#1b1614' }, { weapon: 'pitchfork', shield: true, extras: ['strawHat', 'washboard'] }, 1.05),
  bowman: person({ build: 'slim', outfit: 'cowhide', cloth: '#5d6238', skin: '#b9805a', hair: 'long', hairColor: '#2a1d16' }, { weapon: 'bow', extras: ['leatherHat', 'neckScarf'] }),
  'ice-pop': person({ build: 'stout', outfit: 'checkered', cloth: '#d8e4ea', skin: '#d9a47a', hairColor: '#3a261a' }, { weapon: 'walkingStick', extras: ['plainCap', 'icePopBox', 'mustache'] }),
  brute: person({ build: 'huge', outfit: 'checkered', cloth: '#58383c', skin: '#a06a48', hair: 'bald', hairColor: '#2c1e18' }, { weapon: 'scythe', extras: ['eyePatch', 'suspenders', 'mustache'] }, 1.12),
  'wolf-trap': person({ outfit: 'cowhide', cloth: '#4c4a34', skin: '#8a5a3c', beard: 'long', hairColor: '#3a2c22' }, { weapon: 'machete', extras: ['leafCloak', 'headscarf'] }, 1.05),
  saucepan: person({ build: 'strong', outfit: 'leather', cloth: '#4c5160', hair: 'bald' }, { weapon: 'caneCutter', cape: false, extras: ['potHelmet', 'potSuit'] }, 1.14),
  'woman-elf-face': person({ build: 'slim', outfit: 'robe', cloth: '#e4eef6', skin: '#cfe0ea', hair: 'long', hairColor: '#f2eede' }, { cape: false, extras: ['moonVeil'] }, 1.14),
  'top-hat': person({ build: 'stout', outfit: 'suit', cloth: '#ece6d6', skin: '#e0ac86', hair: 'short', hairColor: '#c9c5ba' }, { weapon: 'caneCutter', extras: ['panama', 'baronSash', 'mustache'] }, 1.16),
};
/** Those of an old city at night. */
const NIGHT_PEOPLE: Record<string, Creature> = {
  'hasty-grave': person({ outfit: 'overcoat', cloth: '#5c4a38', skin: '#c9a184', beard: 'short', hairColor: '#4a382c' }, { weapon: 'shovel', extras: ['flatCap', 'lootSack', 'neckScarf'] }),
  sing: person({ build: 'slim', outfit: 'robe', wears: 'hood', cloth: '#3c4a66', skin: '#d6b8a4', hairColor: '#2a2430' }, { weapon: 'candlestick', cape: false, extras: ['songSheet'] }),
  'custodian-helmet': person({ build: 'strong', outfit: 'overcoat', cloth: '#2c3656', skin: '#e0ac86', beard: 'short', hairColor: '#5a3a24' }, { weapon: 'watchHook', extras: ['watchHelmet', 'bullLantern', 'mustache'] }, 1.05),
  'hunter-eyes': person({ build: 'slim', outfit: 'overcoat', wears: 'hood', cloth: '#46503c', skin: '#b9805a', hairColor: '#2a1d16' }, { weapon: 'armyRifle', extras: ['spyglass'] }),
  'crystal-ball': person({ outfit: 'gown', hair: 'long', cloth: '#5e3478', skin: '#c98f66', hairColor: '#d8d2cc' }, { weapon: 'cane', extras: ['headscarf', 'goldEarring', 'shawl', 'seersBall'] }),
  'bow-tie': person({ build: 'slim', outfit: 'suit', hair: 'short', cloth: '#26262e', skin: '#dfd0c4', hairColor: '#8e8a90' }, { weapon: 'curtainPole', extras: ['bowTie', 'whiteTowel'] }, 1.12),
  'carnival-mask': person({ build: 'slim', outfit: 'gown', hair: 'long', cloth: '#7a2438', skin: '#e2c2aa', hairColor: '#2a1a1c' }, { weapon: 'letterOpener', extras: ['carnivalMask'] }, 1.04),
  'ship-wreck': person({ build: 'strong', outfit: 'sailor', cloth: '#3a5a72', skin: '#8fb4a4', beard: 'long', hairColor: '#3a5a4c' }, { extras: ['knitCap', 'seaweedBeard', 'drippingWeed'] }, 1.05),
  'vampire-dracula': person({ build: 'slim', outfit: 'suit', hair: 'short', cloth: '#2a2430', skin: '#dcdce6', hairColor: '#17151c' }, { extras: ['operaCape', 'fangs'] }, 1.12),
  'potion-of-madness': person({ build: 'strong', outfit: 'suit', hair: 'mohawk', cloth: '#4c5a44', skin: '#c8c49a', hairColor: '#3a3428' }, { weapon: 'cane', extras: ['goggles', 'brewArm'] }, 1.3),
};
const DREAD: Record<string, Creature> = {
  'cheese-wedge': machine('pantry-rat', 0.62), raven: machine('black-bird', 0.56, 0.5), 'sniffing-dog': machine('street-hound', 0.95), 'hanging-spider': machine('long-thread', 0.86), goat: machine('cellar-goat', 0.92), 'suckered-tentacle': machine('one-arm', 1.15), 'banana-peeled': machine('red-ape', 1.15),
  'heavy-helm': machine('hollow-steel', 1.1), 'matryoshka-dolls': machine('painted-face', 0.66), 'egyptian-urns': machine('unwound', 1.05), 'tear-tracks': machine('long-veil', 1.12, 0.15),
  'angler-fish': machine('little-fin', 0.85), octoman: machine('tide-caller', 1.12), anchor: machine('deep-brute', 1.36), screaming: machine('night-voice', 1.12, 0.4), 'frankenstein-creature': machine('sewn-together', 1.5), slime: machine('drain-crawler', 0.95), 'moon-claws': machine('torn', 1.36),
  'cloak-dagger': machine('coat-only', 1.25), 'sunken-eye': machine('old-sleeper', 1.75), 'spooky-house': machine('wall-woman', 1.55),
};
const OLD_TALES: Record<string, Creature> = {
  ant: machine('six-legs', 0.62), 'bat-mask': machine('leaf-nose', 0.62, 0.5), 'pig-face': machine('white-collar', 0.8), 'masked-spider': machine('fruit-legs', 0.86), armadillo: machine('banded-back', 0.9), 'snake-totem': machine('river-coils', 1.15), feline: machine('rosettes', 1.12),
  'raise-skeleton': machine('party-bones', 1.03), 'mummy-head': machine('dry-bark', 1.05), barefoot: machine('long-nails', 0.95), shouting: machine('wide-mouth', 1.15, 0.2),
  'baby-face': machine('big-teeth', 0.7), 'monster-grasp': machine('under-the-bed', 1.12), ram: machine('ember-goat', 1.12), 'barn-owl': machine('night-whistle', 1.12, 0.5), gorilla: machine('black-mane', 1.36), sloth: machine('belly-mouth', 1.55), 'fire-tail': machine('neck-of-fire', 1.36),
  werewolf: machine('seventh-son', 1.4), 'burning-eye': machine('burning-coils', 1.7), gecko: machine('scaled-witch', 1.45),
};

/** Those of the worlds round a far star (alphaCephei.ts): working people, most of them, with what they carry. */
const FAR_PEOPLE: Record<string, Creature> = {
  'mining-helmet': person({ build: 'strong', outfit: 'spacesuit', cloth: '#a8683c', skin: '#b9805a', beard: 'short', hairColor: '#2c1e18' }, { weapon: 'sword', extras: ['bubbleHelmet', 'toolBelt', 'backTank'] }, 1.05),
  sunglasses: person({ build: 'huge', outfit: 'suit', wears: 'visor', cloth: '#2e3440', skin: '#8a5a3c', hair: 'bald' }, { weapon: 'silencedPistol', cape: false }, 1.08),
  'shaking-hands': person({ build: 'slim', outfit: 'suit', cloth: '#d8dce6', skin: '#e0b494', hair: 'long', hairColor: '#7a4a2a' }, { weapon: 'derringer', cape: false, extras: ['baronSash', 'goldEarring'] }),
  microphone: person({ build: 'slim', outfit: 'jacket', cloth: '#c23c8c', skin: '#c08a62', hair: 'long', hairColor: '#46d0d8' }, { cape: false, extras: ['microphone', 'glowArms', 'goldEarring'] }),
  'brass-knuckles': person({ build: 'strong', outfit: 'coat', cloth: '#6a2430', skin: '#d9a47a', beard: 'short', hairColor: '#1b181e' }, { weapon: 'magnum', cape: false, extras: ['furCollar', 'goldChains', 'eyePatch'] }, 1.05),
  guards: person({ build: 'strong', outfit: 'vest', cloth: '#4c5a4a', skin: '#c98f66', hairColor: '#2c1e18' }, { weapon: 'assaultRifle', cape: false, extras: ['roundHelmet', 'neckScarf'] }),
  medal: person({ build: 'strong', outfit: 'vest', cloth: '#39463c', skin: '#a06a48', beard: 'short', hairColor: '#c9c9c4' }, { weapon: 'assaultRifle', cape: false, extras: ['officerCap', 'plateShoulder', 'armStripes', 'eyePatch'] }, 1.04),
  'photo-camera': person({ build: 'slim', outfit: 'jacket', cloth: '#c8a24a', skin: '#e2b592', hairColor: '#8a3a24' }, { weapon: 'derringer', cape: false, extras: ['headset', 'laptop', 'spyglass'] }),
  compass: person({ outfit: 'poncho', cloth: '#8a6a44', skin: '#7a4a30', beard: 'short', hairColor: '#1b1614' }, { weapon: 'armyRifle', extras: ['goggles', 'neckScarf', 'leatherHat'] }),
  'samus-helmet': person({ build: 'huge', outfit: 'spacesuit', cloth: '#5a6238', skin: '#c08a62', hair: 'mohawk', hairColor: '#2a1d16' }, { weapon: 'plasmaRifle', extras: ['redEye', 'plateShoulder', 'bandolier', 'backTank'] }, 1.1),
  'jewel-crown': person({ build: 'slim', outfit: 'frock', cloth: '#5a2f86', skin: '#e6c0a4', hair: 'long', hairColor: '#e2d6b4' }, { weapon: 'saber', cape: true, extras: ['epaulettes'] }, 1.02),
  'magnifying-glass': person({ outfit: 'overcoat', wears: 'wideHat', cloth: '#a08a66', skin: '#d9a47a', beard: 'short', hairColor: '#5a4636' }, { weapon: 'magnum', extras: ['neckScarf'] }),
  'police-officer-head': person({ outfit: 'vest', cloth: '#2c4a86', skin: '#8a5a3c', hairColor: '#1b181e' }, { weapon: 'dartGun', cape: false, extras: ['officerCap', 'star', 'armStripes'] }),
  microscope: person({ build: 'slim', outfit: 'coat', cloth: '#eef0f2', skin: '#c98f66', hair: 'long', hairColor: '#3a2620', glasses: true }, { cape: false, extras: ['smallScreens'] }),
  'plane-pilot': person({ outfit: 'spacesuit', cloth: '#2f7a86', skin: '#d9a47a', hairColor: '#b0522a' }, { weapon: 'silencedPistol', extras: ['headset', 'toolBelt'] }),
  // On the bridge, where the space suit of the book hangs on its hook.
  'star-medal': person({ outfit: 'uniform', cloth: '#2c3a6c', skin: '#6b452f', hairColor: '#1b1614' }, { weapon: 'cutlass', extras: ['officerCap', 'epaulettes'] }, 1.03),
  'monkey-wrench': person({ build: 'stout', outfit: 'spacesuit', cloth: '#8a4e2c', skin: '#e0ac86', beard: 'long', hairColor: '#d6d2c8' }, { weapon: 'magnum', extras: ['chestPanel', 'toolBelt', 'helperArm'] }),
  toolbox: person({ build: 'small', outfit: 'vest', cloth: '#d8842c', skin: '#a9714c', hairColor: '#2c1e18' }, { weapon: 'wrench', cape: false, extras: ['goggles', 'toolBelt'] }),
  'headband-knot': person({ build: 'strong', outfit: 'cowhide', cloth: '#35323a', skin: '#e6bc98', hair: 'mohawk', hairColor: '#c23c3c' }, { weapon: 'baton', cape: false, extras: ['spikedShoulders'] }),
  'cargo-crate': person({ build: 'stout', outfit: 'waistcoat', cloth: '#3f7a5c', skin: '#c08a62', hairColor: '#4a382c' }, { extras: ['mustache', 'laptop', 'goldChains', 'plainCap'] }),
};
/** What lives there, wild. */
const FAR_LIFE: Record<string, Creature> = {
  'evil-wings': machine('cliff-thief', 0.74, 0.5), 'tropical-fish': machine('striped-fish', 0.62), eel: machine('deep-jaws', 1.6), 'dripping-goo': machine('dripping-dark', 1.12), 'worried-eyes': machine('lamp-eyes', 0.5), 'sea-star': machine('horned-star', 1.25),
  'earth-worm': machine('ringed-shell', 0.6), 'insect-jaws': machine('stilt-stinger', 1.7), 'lizard-tongue': machine('leafy-lizard', 1.05), 'interlaced-tentacles': machine('mud-coils', 1.4), 'bestial-fangs': machine('bog-hulk', 1.5), 'high-grass': machine('red-blades', 0.95),
  centipede: machine('many-feet', 0.66), butterfly: machine('pale-wings', 1.1, 0.35), 'leeching-worm': machine('red-feelers', 0.7), toucan: machine('bright-beak', 0.56, 0.6), 'mushroom-gills': machine('cap-head', 1.4), 'needle-jaws': machine('toothed-tangle', 0.7),
  'rhinoceros-horn': machine('plated-back', 1.25), 'thorny-vine': machine('bramble-bear', 1.35), 'stegosaurus-scales': machine('yellow-spines', 1), bison: machine('folded-hide', 1.4), 'carnivore-mouth': machine('digging-legs', 1.25), 'sharped-teeth-skull': machine('black-ribs', 1.3),
};

export const BESTIARY: Record<string, Creature> = {
  ...PEOPLE,
  ...CITY_PEOPLE,
  ...MACHINES,
  ...WEST_PEOPLE,
  ...TALES,
  ...SEA_PEOPLE,
  ...DEEP,
  ...SPACE_PEOPLE,
  ...VOID,
  ...TOWN_PEOPLE,
  ...OLD_TALES,
  ...NIGHT_PEOPLE,
  ...DREAD,
  ...FAR_PEOPLE,
  ...FAR_LIFE,
  ...Object.fromEntries(Object.entries(FIGURES).map(([art, [tall, spec]]) => [art, figure(tall, spec, art as CreatureName)])),
  ...Object.fromEntries(Object.entries(BEASTS).map(([art, beast]) => [art, { ...beast, who: (accent: Rgb) => ({ creature: BEAST_OF[art] ?? (art as CreatureName), accent }) }])),
};

/** The other tokens (art.ts), those of D&D: only the pictures of what has a body here, and how high they are for their token. */
const KIN: Record<string, [CreatureName, number?]> = {
  skeleton: ['skeleton'], 'shambling-zombie': ['shambling-zombie'], imp: ['imp'], bat: ['bat'], rat: ['rat'], 'spider-alt': ['spider'], 'snake-tongue': ['cobra'],
  frog: ['frog'], ghost: ['ghost'], spectre: ['wraith'], harpy: ['harpy'], 'dragon-head': ['dragon'], wyvern: ['wyvern'],
};
/** These have a name, a face and a trade as people do. */
const FOLK: Record<string, [CreatureName, number]> = { 'goblin-head': ['goblin-head', 0.6], 'orc-head': ['orc-head', 1.1], ogre: ['ogre', 1.24], troll: ['troll', 1.24], minotaur: ['minotaur', 1.24] };
const DRAGONS: [RegExp, DragonHide][] = [
  [/\b(blue|azul)\b/i, 'blue'], [/\b(green|verde)\b/i, 'green'], [/\b(black|shadow|negro|preto)\b/i, 'black'], [/\b(white|branco)\b/i, 'white'], [/\b(brass|lat[aã]o)\b/i, 'brass'],
  [/\bbronze\b/i, 'bronze'], [/\b(copper|cobre)\b/i, 'copper'], [/\b(gold|golden|dourado|ouro)\b/i, 'gold'], [/\b(silver|prata|prateado)\b/i, 'silver'],
];
/** By their name on the map, with the picture that their kind has or, but for the angels, none: Angel is a person's name too. */
const NAMED: [RegExp, CreatureName, number, RegExp?][] = [
  [/\b(mimics?|m[ií]micos?)\b/i, 'mimic', 0.9, /^(hydra)?$/],
  // A spider with the name of a wolf, and so with its picture.
  [/\b(wolf[- ]spiders?|aranhas?[- ]lobo)\b/i, 'spider', 1, /^(wolf-head|paw-print|spider-alt)?$/], [/\b(swarm of coins|living coins|enxame de moedas|moedas vivas)\b/i, 'coins', 0.9],
  // Before the angels: a seraph is one.
  [/\b(crowned (burnt|scorched) seraph|serafi[mn] queimad[oa] coroad[oa])\b/i, 'crowned-burnt-seraph', 1.2], [/\b((burnt|scorched) seraph(im)?|serafi[mn]s? queimad[oa]s?)\b/i, 'burnt-seraph', 1.06],
  [/\b(knights? (wrapped )?in linen|cavaleir[oa]s? (enfaixad[oa]s?|em linho))\b/i, 'linen-knight', 1], [/\b(iron doors?|living doors?|portas? (de ferro|vivas?))\b/i, 'iron-door', 1.55],
  [/\b(m[ae]n (in|with) white gloves|home(m|ns) de luvas brancas)\b/i, 'white-gloves', 1], [/\b(m[ae]n with burnt hands|home(m|ns) de m[aã]os queimadas)\b/i, 'burnt-hands', 1],
  [/\b(angels?|devas?|planetars?|solars?|seraph(im)?|anjos?|serafi[mn]s?)\b/i, 'angel', 1, /^angel-wings$/],
  // With fewer heads first: their names have the shorter one in them.
  [/\b(two[- ]headed fire chimera|quimera de fogo de duas cabe[cç]as)\b/i, 'two-headed-fire-chimera', 1.08], [/\b(one[- ]headed fire chimera|quimera de fogo de uma cabe[cç]a)\b/i, 'one-headed-fire-chimera', 1.08], [/\b(fire chimeras?|quimeras? de fogo)\b/i, 'fire-chimera', 1.08],
  [/\b(riders? on (a |the )?(\w+ )?horse(s|back)?|cavaleir[oa]s? (a|em um) cavalo)\b/i, 'horse-rider', 1.12],
  [/\b(many[- ]winged birds?|p[aá]ssaros? de muitas asas)\b/i, 'many-winged-bird', 0.63], [/\b(living (mill |water)?wheels?|rodas? vivas?)\b/i, 'living-wheel', 1.05], [/\b(living (planks|boards|bridges?)|t[aá]buas vivas)\b/i, 'living-planks', 1.05],
  [/\b((pale|white) hinds?|cor[cç]as? (p[aá]lidas?|brancas?))\b/i, 'pale-hind', 1.2], [/\b(bark elders?|anci(ã|ao|ão)s? de casca)\b/i, 'bark-elder', 1], [/\b(flying books?|livros? voadore?s?)\b/i, 'flying-book', 1], [/\b(stone bearers?|portador(a|es)? da pedra)\b/i, 'stone-bearer', 0.9],
  [/\b(weeping serpents?|serpentes? que choram?)\b/i, 'weeping-serpent', 1.28], [/\b(waking serpents?|serpentes? que acordam?)\b/i, 'waking-serpent', 1.28],
  // The longer names first, as above.
  [/\b(angry lamp hydras?|hidras? de l[aâ]mpadas furiosas?)\b/i, 'angry-lamp-hydra', 1.08], [/\b(lamp hydras?|hidras? de l[aâ]mpadas)\b/i, 'lamp-hydra', 1.08], [/\b(storm birds?|p[aá]ssaros? da tempestade)\b/i, 'storm-bird', 1], [/\b(lightning birds?|p[aá]ssaros? de raios)\b/i, 'lightning-bird', 1],
  [/\b((somebody|one|spirit) (with|of) many faces|algu[eé]m de muitas faces)\b/i, 'many-faces', 1], [/\b(crown of faces|coroa de faces)\b/i, 'crown-of-faces', 1],
  [/\b(hiding night dragons?|drag(ão|ao|ões|oes) da noite escondidos?)\b/i, 'hiding-night-dragon', 1], [/\b(torn night dragons?|drag(ão|ao|ões|oes) da noite rasgados?)\b/i, 'torn-night-dragon', 1], [/\b(night dragons?|drag(ão|ao|ões|oes) da noite)\b/i, 'night-dragon', 1],
  [/\b(whirling page readers?|leitor(a|es)? no redemoinho de p[aá]ginas)\b/i, 'whirling-page-reader', 1], [/\b(page readers?|leitor(a|es)? de p[aá]ginas)\b/i, 'page-reader', 1], [/\b(demons? with a broken lamp|dem[oô]nios? da l[aâ]mpada quebrada)\b/i, 'broken-lamp-demon', 1.45], [/\b(lamp demons?|dem[oô]nios? da l[aâ]mpada)\b/i, 'lamp-demon', 1.45],
];
/** Whole words, with a plural: \b knows no letter with an accent ("Água"). */
const words = (list: string) => new RegExp(`(?<!\\p{L})(?:${list})(?:e?s)?(?!\\p{L})`, 'iu');
/** Pictures that many kinds share, or that were one flat sign: who it is when the name says nothing. */
const SHARED: Record<string, [CreatureName, number?]> = {
  hydra: ['hydra'], lizardman: ['lizardfolk'], 'dinosaur-rex': ['tyrannosaurus', 1.1], 'robot-golem': ['shield-guardian'], 'fire-silhouette': ['fire-elemental'], 'magic-swirl': ['air-elemental'], slime: ['ochre-jelly', 0.9], fairy: ['sprite'], mermaid: ['merfolk'],
  squid: ['many-arms'], octopus: ['eight-arms', 0.9], crab: ['wide-claws', 0.9], 'sea-serpent': ['humped-serpent', 1.1], scorpion: ['scorpion', 0.9], 'barn-owl': ['owl', 0.9], centaur: ['centaur', 1.28], gargoyle: ['gargoyle'], pegasus: ['pegasus'], 'angel-wings': ['angel'], mushrooms: ['shrieker', 0.9],
};
/** Kinds without a name of their own in art.ts have the picture of their type. There a Portuguese name is looked for too. */
const BY_TYPE = new Set(['paw-print', 'tree-face']);
const ELEMENTS = /^(magic-swirl|fire-silhouette)$/;
/** Whom the names mean, with one of those pictures. The first that fits; in English and in Portuguese. */
const KINDS: [RegExp, CreatureName, number, RegExp?][] = [
  [words('andro ?(?:sphinx|esfinge)'), 'androsphinx', 1], [words('(?:g[yi]no ?)?(?:sphinx|esfinge)'), 'gynosphinx', 1], [words('ankheg|anquegue'), 'ankheg', 1], [words('basilisk|basilisco'), 'basilisk', 1], [words('behir'), 'behir', 1], [words('bulette'), 'bulette', 1],
  [words('chimera|quimera'), 'chimera', 1], [words('cockatrice|cocatriz'), 'cockatrice', 0.9], [words('darkmantle|manto negro'), 'darkmantle', 0.9], [words('doppelg[aä]nger'), 'face-taker', 1], [words('drider'), 'drider', 1], [words('gorgon|g[oó]rgona?'), 'gorgon', 1],
  [words('grick'), 'grick', 0.9], [words('hippogriff|hipogrifo|grifo'), 'hippogriff', 1], [words('l[aâ]mia'), 'lamia', 1.05], [words('manticore|mant[ií]cora'), 'manticore', 1], [words('purple worm|vermes? p[uú]rpura'), 'purple-worm', 1.1], [words('remorhaz|remorraz'), 'remorhaz', 1.1],
  [words('roper'), 'roper', 1], [words('rust monster|monstros? da ferrugem'), 'rust-monster', 1], [words('tarrasque|tarrasca'), 'tarrasque', 1.1], [words('hydra|hidra'), 'hydra', 1], [words('minotauro'), 'minotaur', 1.24], [words('harpia'), 'harpy', 1],
  [words('kobold'), 'kobold', 0.62], [words('crocodile|crocodilo|alligator|jacar[eé]'), 'long-jaws', 0.9], [words('salamander|salamandra'), 'salamander', 1.05], [words('lizard(?![ -]?(?:folk|king|queen|man|men|woman|shaman))|lagarto'), 'lizard', 0.9],
  [words('triceratops|tricer[aá]topo|ankylosaurus|anquilossauro'), 'three-horns', 1], [words('plesiosaurus|plesiossauro'), 'plesiosaurus', 1], [words('pteranodon(?:te)?|pterod[aá][ck]t[iy]lo?'), 'wyvern', 0.9], [words('tyrannosaurus|tiranossauro'), 'tyrannosaurus', 1.1],
  [words('animated armou?r|armaduras? animada'), 'hollow-steel', 1], [words('flying sword|espadas? voadora'), 'flying-sword', 1], [words('rug|carpet|tapete'), 'rug', 1], [words('homuncul(?:us|i)|hom[uú]nculo'), 'homunculus', 1],
  [words('azer'), 'azer', 1], [words('efreeti?|ifrit'), 'efreeti', 1], [words('magmin'), 'magmin', 1], [words('djinni?|g[eê]nio'), 'djinni', 1], [words('invisible stalker|perseguidor(?:es)? invis[ií]ve(?:l|is)'), 'stalker', 1], [words('xorn'), 'xorn', 1], [words('g[aá]rgula'), 'gargoyle', 1],
  [words('dust mephit|mephit.*(?:poeira|p[oó])'), 'dust-mephit', 1], [words('ice mephit|mephit.*gelo'), 'ice-mephit', 1], [words('magma mephit|mephit.*(?:magma|lava)'), 'magma-mephit', 1], [words('mephit'), 'steam-mephit', 1],
  [words('earth|stone|terra|pedra'), 'earth-elemental', 1, ELEMENTS], [words('water|[aá]gua'), 'water-elemental', 1, ELEMENTS], [words('fire|fogo'), 'fire-elemental', 1, ELEMENTS],
  [words('black pudding|pudi(?:m|ns) negro'), 'black-pudding', 0.9], [words('gr[ae]y ooze|(?:lodo|limo)s? cinzento'), 'gray-ooze', 0.9], [words('gelatinous cube|cubos? gelatinoso|cube|cubo'), 'gelatinous-cube', 1.1, /^slime$/],
  [words('dryad|dr[ií]ade'), 'dryad', 1], [words('satyr|s[aá]tiro|fauno?'), 'satyr', 1], [words('merrow'), 'merrow', 1], [words('sahuagin'), 'sahuagin', 1], [words('couatl'), 'couatl', 1], [words('unic[oó]rnio'), 'unicorn', 0.95], [words('p[eé]gaso'), 'pegasus', 1], [words('centauro'), 'centaur', 1.28],
  [words('violet fung(?:us|i)|fungos? violeta'), 'violet-fungus', 0.9], [words('escorpi(?:ão|ao|ões|oes)'), 'scorpion', 0.9], [words('coruja'), 'owl', 0.9], [words('polvo'), 'eight-arms', 0.9], [words('caranguejo'), 'wide-claws', 0.9],
];
/** Off the ground, in squares: these, whatever their picture says. A dryad has the picture of the fairies. */
const ALOFT: Partial<Record<CreatureName, number>> = {
  'many-winged-bird': 0.5, 'weeping-serpent': 0.26, 'waking-serpent': 0.26, 'lamp-hydra': 0.3, 'angry-lamp-hydra': 0.3, 'burnt-seraph': 0.35, 'crowned-burnt-seraph': 0.35,
  sprite: 0.45, pegasus: 0.45, couatl: 0.45, owl: 0.45, angel: 0.45, 'dust-mephit': 0.45, 'ice-mephit': 0.45, 'magma-mephit': 0.45, 'steam-mephit': 0.45, homunculus: 0.45, darkmantle: 0.45, wyvern: 0.45, harpy: 0.45,
  'flying-sword': 0.2, 'air-elemental': 0.15, stalker: 0.15, djinni: 0.1,
};
/** A trade, if the name ends with it: "Hydra cultist", "Priest of the Kraken" and "Kraken priest 2", but not "Guard scorpion" or "Homunculus of the mage". */
const TRADE = /(?<!\p{L})(cultist|cult fanatic|priest(ess)?|knight|rider|hunter|slayer|mage|guard|cultista|sacerdot(e|isa)|cavaleir[oa]|ca[cç]ador(a)?|mag[oa]|guarda)s?[\s\d#]*$/iu;
/** Words of who serves, rides or hunts one, at the end of a word too ("Archmage", "Bodyguard"): a "Guardian Naga" guards, and is a snake, and an "Image" is no mage. */
const SERVES = words('\\p{L}*(?:cultist|priest(?:ess)?|knight|(?<!st)rider|hunter|slayer|(?<!i|da|ho|rum)mage|guard(?:s?man)?|dragonborn)');
const hasTrade = (name: string) => TRADE.test(name.replace(/(?<!\p{L})(of|from|do|da|de|dos|das)(?!\p{L}).*$|\(.*$/iu, ''));
/** Of the monsters of srdMore.ts also these mean a person: a trade anywhere, "Lich's apprentice", "Servo do vampiro". A spawn is a monster. */
const BOUND = words('thrall|servant|cultista|sacerdot(?:e|isa)|cavaleir[oa]|ca[cç]ador(?:a)?|mag[oa]|guarda');
const OWNED = /(?<!\p{L})(?:of|from|d[aeo]s?)(?!\p{L})[^§]*§|§['’]s?\s+(?!spawn)\p{L}/iu;
/** A raven, a hawk or an eagle is a name of people too: the bird is only the one that is called no more than that, a number, a letter or a size. */
const BIRDS = new Set<string>(['raven', 'vulture', 'eagle', 'giant-eagle', 'hawk', 'blood-hawk']);
const BARE = /^(?:[^\p{L}]|(?<!\p{L})(?:\p{L}|tiny|small|medium|large|huge|gargantuan|giant|pequen[oa]|grande|m[eé]di[oa]|min[uú]scul[oa]|enorme|imens[oa]|gigante|colossal)s?(?!\p{L}))*$/iu;
/** `list`: the words of the kind; what the name says besides them. */
const onlyServes = (list: string, creature: CreatureName, name: string) => {
  const rest = name.replace(new RegExp(words(list), 'giu'), '§');
  return BIRDS.has(creature) ? !BARE.test(rest.replaceAll('§', '')) : SERVES.test(rest) || BOUND.test(rest) || OWNED.test(rest);
};
const kindOf = (slug: string, name: string): [CreatureName, number, string?] | null => {
  const [own, high = 1] = SHARED[slug] ?? [];
  const shares = !!own || BY_TYPE.has(slug);
  // Those of srdMore.ts first: theirs may be the longer name. Some of them have a picture of their own.
  const more = SRD_KINDS.find(([list, , , art]) => (art ? art.test(slug) : shares) && words(list).test(name));
  if (more) return [more[1], more[2], more[0]];
  if (!shares) return null;
  const kind = KINDS.find(([word, , , art]) => word.test(name) && (!art || art.test(slug)));
  return kind ? [kind[1], kind[2]] : own ? [own, high] : null;
};
/** The picture is of what they serve, ride or hunt: they are a person. A kobold priest is a kobold. */
export const isPerson = (slug: string, name: string): boolean => { const kind = kindOf(slug, name); return !!kind && !isFolk(kind[0]) && (kind[2] ? onlyServes(kind[2], kind[0], name) : hasTrade(name)); };
/** `oneself`: with a portrait of their own, or played by a player: an orc is then a person with an orc's head, as anybody can change them. */
export function kinOf(slug: string, name: string, accent: Rgb, { weapon, oneself }: { weapon?: Weapon | undefined; oneself?: boolean | undefined } = {}): { who: Creature3d; tall: number; upright: boolean; flies?: number } | null {
  const folk = FOLK[slug];
  if (folk && (oneself || /half-?\s?orc|meio-?\s?orc/i.test(name))) return null;
  // "Dragon cultist" and "Snake priest" are no dragon and no snake.
  if (!folk && SERVES.test(name) && /^(dragon-head|snake-tongue)$/.test(slug)) return null;
  // A player's own Angel is a person, unless the picture says more.
  const named = (oneself && !slug) || hasTrade(name) ? undefined : NAMED.find(([word, , , art]) => word.test(name) && (!art || art.test(slug)));
  const kind = isPerson(slug, name) ? null : named ? ([named[1], named[2]] as const) : kindOf(slug, name);
  if (kind) {
    const [creature, tall] = kind;
    // Small folk are as high on a medium token as on a small one: a kobold beside a goblin.
    return { who: { creature, accent, ...(weapon && { weapon }) }, tall, upright: creature === 'kobold', flies: ALOFT[creature] ?? SRD_ALOFT[creature as SrdMoreName] ?? 0 };
  }
  if (SHARED[slug]) return null;
  if (FOUR_LEGS.has(slug)) return { who: { creature: animalOf(slug), accent }, tall: 0.95, upright: false };
  const [own, tall = 1] = folk ?? KIN[slug] ?? [];
  if (!own) return null;
  // One drawing for both.
  const creature = own === 'frog' && /\btoad\b/i.test(name) ? 'toad' : own;
  const holds = weapon ?? (creature === 'goblin-head' ? 'sword' : undefined);
  const hide = creature === 'dragon' && DRAGONS.find(([word]) => word.test(name))?.[1];
  return { who: { creature, accent, ...(holds && { weapon: holds }), ...(hide && { hide }) }, tall, upright: !!folk };
}

export interface BodyStands { /** Against a man, on a medium token. */ tall: number; /** Off the ground, in squares. */ flies: number; /** Has a pose of its own for `down`. */ lies: boolean }
const STANDS_AS = new Map<string, BodyStands>();
/** How high a body is and how high it flies, by its name alone, as the first of the tables above says it: for who picks a body and not a monster. Null for a name that is no body. */
export function bodyStands(body: string): BodyStands | null {
  if (!STANDS_AS.size) {
    const add = (name: string, tall = 1, flies = ALOFT[name as CreatureName] ?? SRD_ALOFT[name as SrdMoreName] ?? 0, lies = false) => { if (!STANDS_AS.has(name)) STANDS_AS.set(name, { tall, flies, lies }); };
    for (const c of Object.values(BESTIARY)) { const who = c.who([128, 128, 128]); if ('creature' in who) add(who.creature, c.tall, c.flies, c.lies); }
    for (const [, name, tall] of [...NAMED, ...SRD_KINDS, ...KINDS]) add(name, tall);
    for (const [name, tall] of [...Object.values(FOLK), ...Object.values(KIN), ...Object.values(SHARED)]) add(name, tall);
    for (const slug of FOUR_LEGS) add(animalOf(slug), 0.95);
    // `kinOf` makes it of the frog's picture.
    add('toad');
  }
  return STANDS_AS.get(body) ?? null;
}

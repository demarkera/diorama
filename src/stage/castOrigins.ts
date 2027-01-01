/**
 * Which game each creature, enemy and hero was made for (core/origins.ts has the values).
 * As with critAndRun.ts, nothing in the engine imports this file: a list of creatures by game tells the players which enemies there
 * are. It is of the figures here, not of the flat pictures that an app puts on its tokens. It needs no three.js.
 */
import { eachOnce, type Origin, type Origins } from '../core/origins.js';
import { CEPHEI_CREATURES, CEPHEI_PEOPLE } from './alphaCephei.js';
import {
  CITY_ENEMIES, CITY_HEROES, ENEMIES, FOLK_ENEMIES, FOLK_HEROES, HEROES, NIGHT_ENEMIES, NIGHT_HEROES, SEA_ENEMIES, SEA_HEROES, SPACE_ENEMIES, SPACE_HEROES, WEST_ENEMIES, WEST_HEROES, type Ready,
} from './critAndRun.js';

/** The bodies (CREATURES of figures/index.ts), by the game that each was built for. */
const BODIES: Partial<Record<Origin, string>> = {
  // Built for no game of this list. D&D uses all but the coins.
  general: 'toad frog mimic coins angel fire-chimera two-headed-fire-chimera one-headed-fire-chimera horse-rider many-winged-bird living-wheel living-planks burnt-seraph crowned-burnt-seraph linen-knight iron-door white-gloves burnt-hands pale-hind bark-elder flying-book stone-bearer weeping-serpent waking-serpent lamp-hydra angry-lamp-hydra storm-bird lightning-bird many-faces crown-of-faces night-dragon hiding-night-dragon torn-night-dragon page-reader whirling-page-reader lamp-demon broken-lamp-demon',
  dnd5e: 'hyena lion tiger sabre horse unicorn deer goat elephant beast imp wyvern'
    + ' basilisk behir bulette lizard androsphinx gynosphinx manticore chimera pegasus hippogriff cockatrice owl ankheg rust-monster scorpion xorn purple-worm grick remorhaz couatl hydra gorgon plesiosaurus tyrannosaurus'
    + ' air-elemental stalker fire-elemental water-elemental flying-sword rug black-pudding gray-ooze ochre-jelly gelatinous-cube roper darkmantle shrieker violet-fungus dust-mephit ice-mephit magma-mephit steam-mephit homunculus'
    + ' kobold lizardfolk sahuagin tarrasque gargoyle earth-elemental magmin azer efreeti shield-guardian face-taker satyr dryad sprite centaur lamia drider merfolk merrow salamander djinni'
    + ' hill-giant stone-giant frost-giant fire-giant cloud-giant storm-giant ettin clay-golem stone-golem iron-golem balor pit-fiend horned-devil ice-devil barbed-devil bearded-devil bone-devil chain-devil erinyes succubus night-hag vrock glabrezu hezrou nalfeshnee dretch lemure rakshasa marilith hell-hound green-hag sea-hag lich vampire-spawn vampire vampire-mist medusa treant awakened-tree awakened-shrub shambling-mound raven vulture eagle giant-eagle hawk blood-hawk roc raven-swarm reef-shark hunter-shark giant-shark killer-whale aboleth chuul cloaker gibbering-mouther otyugh griffon guardian-naga',
  'critrun-medieval': 'skeleton shambling-zombie fanged-skull goblin-head goblin orc-head ogre troll minotaur witch-face rat wolf boar bear bat spider cobra harpy ghost wraith dragon',
  'critrun-cyberpunk': 'can-rat four-rotors fin-hound dome-walker forks crawler-arm blocky strutted plugs bands cubes chromed horn-drop vat-grown seamed ram forge oozing',
  'critrun-wild-west': 'sand-rat dust-bat lean-dog hairy-spider longhorn rattler humped-bear horned-hare old-hare boiler-bull cloaked-rider bald-bird feathered-ghost hat-bones lamp-miner sand-ghoul plaid-giant flowered-cactus tar-witch lamp-engine',
  'critrun-buccaneering': 'ringed-rat cliff-bat capuchin leaf-legs wide-claws eight-arms long-jaws cutlass-bones soaked crusted hammock-ghost grey-cloud fork-imp ladle-imp grey-fin wave-singer flower-giant weedy horned-helm humped-serpent many-arms',
  'critrun-outer-space': 'jar-rat rust-wings two-tailed shard-legs pitted-tusker toothed-bloom boulder-back broad-plates bowl-bones thawed wall-socket ticket-holder hole-inside loose-screw head-mirror four-fists bell-drifter stacked-stones lost-and-found three-horns night-drake jelly-crown',
  'critrun-folclore': 'six-legs leaf-nose white-collar fruit-legs banded-back river-coils rosettes party-bones dry-bark long-nails wide-mouth big-teeth under-the-bed ember-goat night-whistle black-mane belly-mouth neck-of-fire seventh-son burning-coils scaled-witch',
  'critrun-nightmare': 'pantry-rat black-bird street-hound long-thread cellar-goat one-arm red-ape hollow-steel painted-face unwound long-veil night-voice little-fin tide-caller deep-brute sewn-together drain-crawler torn coat-only old-sleeper wall-woman',
  alphacephei: 'cliff-thief striped-fish deep-jaws dripping-dark lamp-eyes horned-star ringed-shell stilt-stinger leafy-lizard mud-coils bog-hulk red-blades many-feet pale-wings red-feelers bright-beak cap-head toothed-tangle plated-back bramble-bear yellow-spines folded-hide digging-legs black-ribs',
};
/** Those of another game that have it too: in D&D the monsters that bestiary.ts gives the body, in Épico RPG the creatures that it suits. */
const ALSO: Partial<Record<Origin, string>> = {
  dnd5e: 'skeleton shambling-zombie goblin-head orc-head ogre troll minotaur rat wolf boar bear bat spider cobra harpy ghost wraith dragon wide-claws eight-arms long-jaws humped-serpent many-arms three-horns hollow-steel toad frog mimic angel unwound sewn-together',
  epico: 'shambling-zombie fanged-skull goblin-head orc-head ogre minotaur wolf horse harpy ghost dragon wyvern imp gargoyle tyrannosaurus air-elemental fire-elemental earth-elemental shield-guardian face-taker'
    + ' blocky strutted lean-dog seventh-son street-hound digging-legs black-ribs',
};

const listOf = (names: string) => names.split(' ');
const GAME_OF = eachOnce(Object.entries(BODIES).flatMap(([game, names]) => listOf(names).map((body) => [body, game as Origin] as const)));
const also = Object.entries(ALSO).map(([game, names]) => [game as Origin, listOf(names)] as const);
const unknown = also.flatMap(([, names]) => names).filter((body) => !GAME_OF[body]);
if (unknown.length) throw new Error(`No such body: ${unknown.join(', ')}`);
/** By the name of the body: what a figure in 3D is (`creature` in figures/index.ts). */
export const BODY_ORIGINS: Readonly<Record<string, Origins | undefined>> = Object.fromEntries(Object.entries(GAME_OF).map(([body, game]): [string, Origins] => [body, [game, ...also.flatMap(([other, names]) => (names.includes(body) ? [other] : []))]]));

/** Everybody of the ready casts, by their game: enemies, heroes and people. */
export const READY_CASTS: readonly (readonly [Origin, readonly Ready[]])[] = [
  ['critrun-medieval', [...HEROES, ...ENEMIES]], ['critrun-cyberpunk', [...CITY_HEROES, ...CITY_ENEMIES]], ['critrun-wild-west', [...WEST_HEROES, ...WEST_ENEMIES]], ['critrun-buccaneering', [...SEA_HEROES, ...SEA_ENEMIES]],
  ['critrun-outer-space', [...SPACE_HEROES, ...SPACE_ENEMIES]], ['critrun-folclore', [...FOLK_HEROES, ...FOLK_ENEMIES]], ['critrun-nightmare', [...NIGHT_HEROES, ...NIGHT_ENEMIES]], ['alphacephei', [...CEPHEI_PEOPLE, ...CEPHEI_CREATURES]],
];

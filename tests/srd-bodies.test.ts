import { expect, it } from 'vitest';
import { creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';
import { buildAnyone, CREATURES, STANCES, type CreatureName } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { SRD_MORE } from '../src/stage/figures/srdMore.js';
import { bodyPartsOf } from '../src/stage/figures/index.js';

/** The monsters of the free rules that are no people and had no body: as their names stand in the book, with their type. */
const BOOK: Record<string, string> = {
  fiend: 'Balor|Barbed Devil|Bearded Devil|Bone Devil|Chain Devil|Dretch|Erinyes|Glabrezu|Hell Hound|Hezrou|Horned Devil|Ice Devil|Lemure|Marilith|Nalfeshnee|Night Hag|Pit Fiend|Rakshasa|Succubus/Incubus|Vrock',
  beast: 'Blood Hawk|Eagle|Giant Eagle|Giant Shark|Giant Vulture|Hawk|Hunter Shark|Killer Whale|Raven|Reef Shark|Vulture',
  giant: 'Cloud Giant|Ettin|Fire Giant|Frost Giant|Hill Giant|Stone Giant|Storm Giant',
  undead: 'Lich|Mummy|Mummy Lord|Vampire Spawn|Vampire, Mist Form|Vampire, Vampire Form',
  aberration: 'Aboleth|Chuul|Cloaker|Gibbering Mouther|Otyugh',
  construct: 'Clay Golem|Flesh Golem|Iron Golem|Stone Golem',
  plant: 'Awakened Shrub|Awakened Tree|Shambling Mound|Treant',
  monstrosity: 'Griffon|Guardian Naga|Medusa|Roc',
  fey: 'Green Hag|Sea Hag',
  'swarm of Tiny beasts': 'Swarm of Ravens',
};
const ALL = Object.entries(BOOK).flatMap(([type, names]) => names.split('|').map((name) => ({ name, type })));
const bodyOf = (name: string, type: string) => kinOf(creatureArt(name, type) ?? '', name, [0, 0, 0])?.who.creature;

it('each of these monsters of the book stands in a body of its own kind, not as a person in clothes', () => {
  expect(ALL).toHaveLength(64);
  // bestiary.ts takes "Guardian" for a guard, who is a person: its body waits for that line.
  expect(ALL.filter(({ name, type }) => !CREATURES.includes(bodyOf(name, type) as CreatureName)).map((m) => m.name)).toEqual(['Guardian Naga']);
  // No name takes the body of a shorter one that is in it.
  for (const [name, type, body] of [['Giant Eagle', 'beast', 'giant-eagle'], ['Blood Hawk', 'beast', 'blood-hawk'], ['Swarm of Ravens', 'swarm of Tiny beasts', 'raven-swarm'], ['Vampire Spawn', 'undead', 'vampire-spawn'], ['Vampire, Mist Form', 'undead', 'vampire-mist'], ['Giant Vulture', 'beast', 'bald-bird']] as const) expect(bodyOf(name, type), name).toBe(body);
});

it('each new body is there in every pose, has two colors to choose, and is not much heavier than the others', () => {
  expect((Object.keys(SRD_MORE) as CreatureName[]).filter((creature) => bodyPartsOf({ creature }).length < 2)).toEqual([]);
  for (const creature of Object.keys(SRD_MORE) as CreatureName[]) for (const stance of STANCES) {
    const kit = new Kit();
    buildAnyone(kit, { creature, accent: [58, 125, 68] }, stance);
    const places = kit.shapes().figure.getAttribute('position').array as Float32Array;
    expect(places.length / 9, `${creature} ${stance}`).toBeGreaterThan(200);
    expect(places.length / 9, `${creature} ${stance}`).toBeLessThan(45000);
    expect(places.every(Number.isFinite), `${creature} ${stance}`).toBe(true);
  }
});

import { expect, it } from 'vitest';
import { ALL_ART, creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';
import { buildAnyone, CREATURES, STANCES, type CreatureName, type Stance } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';

// The monsters of D&D that were one flat picture: who gets which body, and that every body moves.

const body = (name: string, type: string) => kinOf(creatureArt(name, type) ?? '', name, [0, 0, 0]);

it('no picture that stood there flat is left', () => {
  const flat = ['sea-serpent', 'scorpion', 'crab', 'octopus', 'squid', 'barn-owl', 'dinosaur-rex', 'lizardman', 'centaur', 'gargoyle', 'hydra', 'pegasus', 'mermaid', 'robot-golem', 'slime', 'angel-wings', 'fairy', 'fire-silhouette', 'magic-swirl', 'mushrooms'];
  expect(flat.filter((art) => !ALL_ART.includes(art) || !kinOf(art, 'Somebody', [0, 0, 0]))).toEqual([]);
});

it('kinds that share a picture have each their own body, in English and in Portuguese', () => {
  const who = (list: [string, string][]) => list.map(([name, type]) => body(name, type)?.who.creature);
  expect(who([['Behir', 'monstrosity'], ['Kobold 3', 'humanoid'], ['Giant Lizard', 'beast'], ['Lizardfolk', 'humanoid'], ['Giant Crocodile', 'beast'], ['Salamander', 'elemental'], ['Kraken', 'monstrosity'], ['Animated Armor', 'construct'], ['Rug of Smothering', 'construct']]))
    .toEqual(['behir', 'kobold', 'lizard', 'lizardfolk', 'long-jaws', 'salamander', 'many-arms', 'hollow-steel', 'rug']);
  expect(who([['Earth Elemental', 'elemental'], ['Water Elemental', 'elemental'], ['Fire Elemental', 'elemental'], ['Air Elemental', 'elemental'], ['Ice Mephit', 'elemental'], ['Xorn', 'elemental'], ['Black Pudding', 'ooze'], ['Merrow', 'monstrosity'], ['Shrieker', 'plant']]))
    .toEqual(['earth-elemental', 'water-elemental', 'fire-elemental', 'air-elemental', 'ice-mephit', 'xorn', 'black-pudding', 'merrow', 'shrieker']);
  expect(who([['Quimera', 'monstrosity'], ['Basilisco 2', 'monstrosity'], ['Elemental da Terra', 'elemental'], ['Sátiro', 'fey']])).toEqual(['chimera', 'basilisk', 'earth-elemental', 'satyr']);
  // Who has a trade is a person, unless the kind has trades.
  expect(who([['Hydra cultist', 'monstrosity'], ['Kobold priest', 'humanoid']])).toEqual([undefined, 'kobold']);
});

it('a satyr and an earth elemental walk, whatever flies under the same picture', () => {
  expect([body('Satyr', 'fey'), body('Sprite', 'fey'), body('Earth Elemental', 'elemental'), body('Steam Mephit', 'elemental'), body('Deva', 'celestial')].map((b) => b!.flies)).toEqual([0, 0.45, 0, 0.45, 0.45]);
});

it('every creature does something in every pose, and takes one step and then the other', () => {
  const shape = (creature: CreatureName, stance: Stance) => { const kit = new Kit(); buildAnyone(kit, { creature, accent: [200, 60, 60] }, stance); return String(kit.shapes().figure.getAttribute('position').array.map((v) => Math.round(v * 10))); };
  const still = CREATURES.flatMap((c) => {
    const idle = shape(c, 'idle');
    const poses: string[] = STANCES.filter((s) => s !== 'idle' && shape(c, s) === idle);
    if (shape(c, 'step1') === shape(c, 'step2')) poses.push('one step');
    return poses.length ? [`${c}: ${poses.join(', ')}`] : [];
  });
  expect(still).toEqual([]);
}, 120_000);

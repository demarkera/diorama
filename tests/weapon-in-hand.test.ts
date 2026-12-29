import { expect, it } from 'vitest';
import { weaponNamed } from '../src/core/weaponNames.js';
import { filmOf, sceneOf } from '../src/core/recapFilm.js';
import type { Actor, Beat, Recap } from '../src/core/story.js';

const actor = (id: string): Actor => ({ id, name: id, size: 'medium', color: '#7b2f33', imageUrl: '', art: null, hero: id === 'h', by: null, start: { x: id === 'h' ? 1 : 2, y: 1 }, health: 4, down: false, dead: false }) as unknown as Actor;
const strike = (who: string, label: string, style: string): Beat => ({ kind: 'strike', who, target: who === 'h' ? 'm' : 'h', label, style, outcome: 'hit', crit: false, damage: 3, part: null, hurts: [{ who: who === 'h' ? 'm' : 'h', health: 3, down: false, dead: false, up: false }] }) as unknown as Beat;

it('in a film the last weapon used stays in the hand: also when they are hit, cast, or use their fists', () => {
  const beats = [strike('m', 'Claws', 'claw'), strike('h', 'Longsword', 'slash'), strike('h', 'Longbow', 'arrow'), strike('m', 'Claws', 'claw'), strike('h', 'Fire Bolt', 'fire'), strike('h', 'Unarmed strike', 'blunt'), strike('m', 'Claws', 'claw')];
  const film = filmOf({ cast: [actor('h'), actor('m')], beats, result: { rounds: 1, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } } as unknown as Recap);
  // From the first picture of each shot.
  const held = film.shots.flatMap((shot, i) => (shot.beat?.kind === 'strike' ? [sceneOf(film, i, 0).actors.find((a) => a.id === 'h')!.struck?.label ?? null] : []));
  expect(held).toEqual([null, 'Longsword', 'Longbow', 'Longbow', 'Longbow', 'Longbow', 'Longbow']);
  expect(film.after.get('h')!.struck?.label).toBe('Longbow');
  // Claws are no weapon.
  expect(film.after.get('m')!.struck).toBeUndefined();
});

it('the kind of a weapon is told from its name alone, as a server has it; a flaming sword is a sword', () => {
  const srd: [string, string][] = [
    ['Longsword', 'sword'], ['Shortsword', 'shortsword'], ['Greatsword', 'greatsword'], ['Dagger', 'dagger'], ['Mace', 'mace'], ['Shortbow', 'bow'], ['Longbow', 'longbow'], ['Light crossbow', 'crossbow'], ['Battleaxe', 'axe'],
    ['Espada longa', 'sword'], ['Adaga', 'dagger'], ['Arco curto', 'bow'], ['Unarmed strike', 'none'], ['Fire Bolt', 'none'], ['Eldritch Blast', 'none'], ['Fury', 'none'],
  ];
  expect(srd.map(([name]) => [name, weaponNamed(name)])).toEqual(srd);
  expect([weaponNamed('Flaming longsword', 'fire'), weaponNamed('Shock spear', 'lightning')]).toEqual(['sword', 'shockSpear']);
});

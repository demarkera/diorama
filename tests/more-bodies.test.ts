import { expect, it } from 'vitest';
import { creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';
import type { Weapon } from '../src/stage/people.js';
import { bodyFor } from '../src/stage/sprites.js';
import { buildAnyone, STANCES, type CreatureName } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { MORE_BODIES } from '../src/stage/figures/moreBodies.js';

const body = (name: string, type = 'monstrosity') => kinOf(creatureArt(name, type) ?? '', name, [0, 0, 0])?.who.creature;
const placesOf = (creature: CreatureName, stance: (typeof STANCES)[number], weapon?: Weapon) => {
  const kit = new Kit();
  buildAnyone(kit, { creature, accent: [58, 125, 68], ...(weapon && { weapon }) }, stance);
  return kit.shapes().figure.getAttribute('position').array as Float32Array;
};

it('a beast of fire is found by its name with three heads, two or one', () => {
  expect(['Fire chimera', 'Fire Chimera 2', 'Two-headed fire chimera', 'One-headed fire chimera', 'Quimera de fogo', 'Quimera de fogo de duas cabeças', 'Quimera de fogo de uma cabeça'].map((name) => body(name)))
    .toEqual(['fire-chimera', 'fire-chimera', 'two-headed-fire-chimera', 'one-headed-fire-chimera', 'fire-chimera', 'two-headed-fire-chimera', 'one-headed-fire-chimera']);
  // The chimera of the old stories stays, and who hunts one is a person.
  expect([body('Chimera'), body('Fire chimera hunter')]).toEqual(['chimera', undefined]);
});

it('a rider on a horse, a bird with too many wings, a wheel and planks have bodies by name too, without a picture', () => {
  const named = (name: string) => bodyFor({ hero: false, name }, null, [0, 0, 0], {})?.who;
  expect(['Rider on a white horse', 'Riders on horseback', 'Cavaleira a cavalo', 'Many-winged bird', 'Living mill wheel', 'Living planks'].map((name) => named(name) && 'creature' in named(name)! && (named(name) as { creature: string }).creature))
    .toEqual(['horse-rider', 'horse-rider', 'horse-rider', 'many-winged-bird', 'living-wheel', 'living-planks']);
  expect(kinOf('', 'Many-winged bird', [0, 0, 0])?.flies).toBe(0.5);
  expect([named('Rider'), named('Horseman'), body('Riding horse', 'beast'), body('Raven', 'beast')]).toEqual([undefined, undefined, 'horse', 'raven']);
});

it('those who come out of a burnt or a walled place have bodies by name too', () => {
  const named = (name: string) => kinOf('', name, [0, 0, 0])?.who.creature;
  expect(['Burnt seraph', 'Scorched Seraph 2', 'Serafim queimado', 'Crowned burnt seraph', 'Knight in linen', 'Cavaleiro enfaixado 2', 'Iron door', 'Porta viva', 'Man in white gloves', 'Homem de mãos queimadas'].map(named))
    .toEqual(['burnt-seraph', 'burnt-seraph', 'burnt-seraph', 'crowned-burnt-seraph', 'linen-knight', 'linen-knight', 'iron-door', 'iron-door', 'white-gloves', 'burnt-hands']);
  // A seraph that is not burnt is the angel of before.
  expect(body('Seraph', 'celestial')).toBe('angel');
  expect([kinOf('', 'Burnt seraph', [0, 0, 0])?.flies, kinOf('', 'Iron door', [0, 0, 0])?.flies]).toEqual([0.35, 0]);
});

it('each is there in every pose, and not much heavier than the others', () => {
  for (const creature of Object.keys(MORE_BODIES) as CreatureName[]) for (const stance of STANCES) {
    const places = placesOf(creature, stance);
    expect(places.length / 9, `${creature} ${stance}`).toBeGreaterThan(200);
    expect(places.length / 9, `${creature} ${stance}`).toBeLessThan(45000);
    expect(places.every(Number.isFinite), `${creature} ${stance}`).toBe(true);
  }
}, 60_000);

it('the rider holds what the fight says, in place of the reins', () => {
  const [bare, armed] = [placesOf('horse-rider', 'idle'), placesOf('horse-rider', 'idle', 'sword')];
  expect(String(armed)).not.toBe(String(bare));
});

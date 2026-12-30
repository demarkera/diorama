import { readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { THINGS, type Thing } from '../src/core/scenery.js';
import { dyeOf } from '../src/stage/dye.js';
import { bodyPartsOf, buildAnyone, CREATURES, type CreatureName } from '../src/stage/figures/index.js';
import { piecesOf } from '../src/stage/figures/body.js';
import { BUILDS } from '../src/stage/figures/built.js';
import { built, Kit, stuffsOf } from '../src/stage/figures/kit.js';
import { rgbOf } from '../src/stage/people.js';

type Who = Parameters<typeof buildAnyone>[1];
const of = (who: Who) => stuffsOf((kit) => buildAnyone(kit, who, 'idle'));
const accent: [number, number, number] = [90, 120, 200];
/** How many parts a body is put together of. */
const counting = (count: { n: number }, build: (kit: Kit) => void) => (kit: Kit) => {
  const put = kit.put.bind(kit);
  kit.put = (...part) => { count.n++; put(...part); };
  build(kit);
};
const PAINT = { primary: '#e8c020', secondary: '#9fb0c8' };

describe('what a figure is made of in the sharp photo', () => {
  test('a grey or white animal does not shine as metal', () => {
    for (const creature of ['wolf', 'elephant', 'unicorn', 'pegasus', 'ochre-jelly'] as const) // The two yellow eyes of the wolf are two small balls of 425 points each.
      expect([creature, (of({ creature, accent }).metal ?? 0) > 850]).toEqual([creature, false]);
  });
  test('coins and armor still shine', () => {
    expect(of({ creature: 'coins', accent }).metal).toBeGreaterThan(1000);
    const look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'plate', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' } as const;
    expect(of({ look, accent, weapon: 'sword', shield: true }).metal).toBeGreaterThan(1000);
  });
  test('painted metal and plastic is what a part says is paint, and nothing else', () => {
    const ball = (said: boolean) => stuffsOf((kit) => {
      const put = () => { for (const c of [[236, 236, 236], [170, 178, 190], [200, 40, 40]] as const) kit.ball([...c], [0, 30, 0], 20); };
      if (said) kit.as('paint', put); else put();
    });
    expect(Object.keys(ball(true))).toEqual(['paint']);
    expect(Object.keys(ball(false))).not.toContain('paint');
  });
  test('paint changes no material of a creature', () => {
    expect(CREATURES.filter((creature) => JSON.stringify(of({ creature, accent })) !== JSON.stringify(of({ creature, accent, ...PAINT })))).toEqual([]);
  }, 120_000);
  test('paint changes no material of a thing', () => {
    const changed = (Object.keys(BUILDS) as Thing[]).filter((thing) => {
      // Two colors that every thing that can be painted takes: a strong one and a bluish grey.
      const dye = dyeOf(thing, { primary: 'yellow', secondary: 'white' });
      return JSON.stringify(stuffsOf((kit) => BUILDS[thing]!(kit, 0))) !== JSON.stringify(stuffsOf((kit) => BUILDS[thing]!(kit, 0), dye));
    });
    expect(changed).toEqual([]);
    expect(Object.keys(THINGS).length).toBeGreaterThan(300);
  }, 120_000);
  // Paint counts the parts as they are put (body.ts): a body that is another one in the sharp photo would get it on the wrong parts.
  test('a body has the same parts in the sharp photo as in the plain one', () => {
    expect(CREATURES.filter((creature) => {
      const [sharp, plain] = [{ n: 0 }, { n: 0 }];
      stuffsOf(counting(sharp, (kit) => buildAnyone(kit, { creature, accent }, 'idle')));
      piecesOf(counting(plain, (kit) => buildAnyone(kit, { creature, accent }, 'idle')));
      // Claws and eyes, which keep their colors, are not noted as pieces: they are counted all the same.
      return sharp.n !== plain.n;
    })).toEqual([]);
  }, 120_000);
});

/** The color that covers most of the main part and of the second, as hex. */
const colorsOf = (creature: CreatureName) => {
  const pieces = piecesOf((kit) => buildAnyone(kit, { creature, accent: [196, 64, 204] }, 'idle'));
  return bodyPartsOf({ creature }).map((part) => {
    const much = new Map<string, number>();
    for (const p of pieces) if (part.is(p.color)) { const key = `#${p.color.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`; much.set(key, (much.get(key) ?? 0) + p.much); }
    return [...much].sort((a, b) => b[1] - a[1])[0]![0];
  });
};
/** As they were in 0.22.0: who has painted a creature finds the same two parts. `SAVE_COLORS=1` writes the list anew. */
test('each creature keeps its main and its second color', () => {
  const file = new URL('body-colors.json', import.meta.url);
  const now = Object.fromEntries(CREATURES.map((c) => [c, colorsOf(c)]));
  if (process.env.SAVE_COLORS) writeFileSync(file, `${JSON.stringify(now).replaceAll('],', '],\n')}\n`);
  const saved = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string[]>;
  const near = (a: string, b: string) => Math.hypot(...[0, 1, 2].map((k) => rgbOf(a)[k]! - rgbOf(b)[k]!)) < 40;
  expect(Object.entries(saved).filter(([c, colors]) => colors.length !== now[c]?.length || colors.some((color, i) => !near(color, now[c]![i]!))).map(([c]) => [c, saved[c], now[c as CreatureName]])).toEqual([]);
}, 120_000);

test('a painted thing is built a second time once, not for each of its colors, and keeps what it is made of', () => {
  const round = new THREE.SphereGeometry(1, 16, 12);
  const builds = { n: 0 };
  const chair = (kit: Kit) => { builds.n++; kit.ball([200, 160, 40], [0, 0, 0], 10); };
  const smooth = (color: 'yellow' | 'red') => {
    const kit = new Kit({ sphere: round, cone: new THREE.ConeGeometry(1, 1, 8), tube: () => new THREE.CylinderGeometry() } as never, dyeOf('chair', { primary: color }));
    Object.defineProperty(kit, 'smooth', { value: true });
    return built(chair, kit, 'chair 9');
  };
  const [first, second] = [smooth('yellow'), smooth('red')];
  expect(builds.n).toBe(3);
  expect(second.unpainted).toEqual(first.unpainted);
});


import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BESTIARY } from '../src/stage/bestiary.js';
import { ENEMIES, HEROES } from '../src/stage/critAndRun.js';

it('each enemy of the book has a body of its own: one without would stand there as a plain person', () => {
  expect(ENEMIES).toHaveLength(31);
  expect(ENEMIES.filter((e) => !BESTIARY[e.art!.replace('enemies/', '')]).map((e) => e.name)).toEqual([]);
  expect(new Set(ENEMIES.map((e) => e.art)).size).toBe(31);
});

it('the ten heroes can be told from each other: no two with the same colour, or the same clothes and weapon', () => {
  expect(HEROES).toHaveLength(10);
  expect(new Set(HEROES.map((h) => h.color)).size).toBe(10);
  expect(new Set(HEROES.map((h) => `${JSON.stringify(h.look)} ${h.arms!.weapon}`)).size).toBe(10);
});

it('the list of enemies comes only with its own file: at a table it would tell the players what there is', () => {
  for (const f of ['bestiary', 'sprites', 'scene', 'people', 'looks', 'figures/index']) expect(readFileSync(`src/stage/${f}.ts`, 'utf8'), f).not.toMatch(/critAndRun/);
});

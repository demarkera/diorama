import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
// @ts-expect-error a script without types
import { changedThere, filesOf, lostWork, makeCopy, takeBack } from '../scripts/copy.mjs';

let app: string;
beforeEach(() => { app = mkdtempSync(join(tmpdir(), 'diorama-copy-')); });
afterEach(() => rmSync(app, { recursive: true, force: true }));

it('a copy says what somebody changed in it, so that the next release cannot lose their work', () => {
  makeCopy('.', app, 'abc');
  expect(filesOf(app)).toContain('src/stage/scene.ts');
  expect(changedThere(app)).toEqual([]);
  // Git on Windows writes other line ends: no change.
  const file = join(app, 'src/core/cells.ts');
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'));
  expect(changedThere(app)).toEqual([]);
  appendFileSync(file, '// a fix');
  writeFileSync(join(app, 'src/core/more.ts'), '');
  rmSync(join(app, 'src/stage/pens.ts'));
  expect(changedThere(app)).toEqual(['src/core/cells.ts', 'src/core/more.ts', 'src/stage/pens.ts']);
});

it('the package in an app never runs our own setup there', () => {
  makeCopy('.', app, 'abc');
  expect(Object.keys(JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')).scripts)).toEqual(['build', 'typecheck']);
});

it('a fix made in an app comes back, and only then does a release go over it', () => {
  makeCopy('.', app, 'abc');
  const here = mkdtempSync(join(tmpdir(), 'diorama-here-'));
  makeCopy('.', here, 'abc');
  const file = join(app, 'src/core/cells.ts');
  appendFileSync(file, '// a fix');
  const had = (content: string) => content === readFileSync(join(here, 'src/core/cells.ts'), 'utf8');
  expect(lostWork(app, here, had)).toEqual(['src/core/cells.ts']);
  // On another version it would put old files over new ones.
  expect(() => takeBack(app, here, 'def')).toThrow('abc');
  expect(takeBack(app, here, 'abc')).toEqual(['src/core/cells.ts']);
  expect(readFileSync(join(here, 'src/core/cells.ts'), 'utf8')).toMatch(/\/\/ a fix$/);
  expect(lostWork(app, here, had)).toEqual([]);
  rmSync(here, { recursive: true, force: true });
});

import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
// @ts-expect-error a script without types
import { changedThere, filesOf, makeCopy } from '../scripts/copy.mjs';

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

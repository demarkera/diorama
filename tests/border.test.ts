import { readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { expect, it } from 'vitest';

const files = (dir: string) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).map((f) => posix.join(dir, f.replaceAll('\\', '/')));
const imports = (file: string) => [...readFileSync(file, 'utf8').matchAll(/(?:\bfrom|\bimport\(?)\s*['"]([^'"]+)['"]/g)].map((m) => m[1]!);
const outside = (dir: string, allowed: (to: string) => boolean) =>
  files(dir).flatMap((f) => imports(f).filter((to) => !allowed(to.startsWith('.') ? posix.join(posix.dirname(f), to) : to)).map((to) => `${f} <- ${to}`));

it('the core needs nothing but itself, so that a server can use it; the stage needs only the core and three.js', () => {
  expect(files('src/core').length).toBeGreaterThan(10);
  expect(outside('src/core', (to) => to.startsWith('src/core/'))).toEqual([]);
  expect(outside('src/stage', (to) => to.startsWith('src/') || to === 'three')).toEqual([]);
  for (const f of files('src/core')) expect(readFileSync(f, 'utf8'), f).not.toMatch(/\b(document|window|localStorage|fetch)[.(]/);
});

it('nothing loads a ready cast by itself: at a table its names would tell the players what enemies there are', () => {
  const all = files('src').filter((f) => !/\/(critAndRun|alphaCephei|castOrigins|castThemes)\.ts$/.test(f));
  expect(all.length).toBeGreaterThan(40);
  expect(all.filter((f) => imports(f).some((to) => /critAndRun|alphaCephei|castOrigins|castThemes/.test(to)))).toEqual([]);
});

it('the flat map is drawn without three.js: a page that never opens 3D must not load it', () => {
  const seen = new Set<string>();
  const walk = (f: string): boolean => {
    if (seen.has(f)) return false;
    seen.add(f);
    // Only what is left after the types are gone.
    const real = [...readFileSync(f, 'utf8').matchAll(/^import (?!type\b)[^;]*?from '([^']+)'/gm)].map((m) => m[1]!);
    return real.some((to) => to === 'three' || walk(posix.join(posix.dirname(f), to).replace(/\.js$/, '.ts')));
  };
  // And a server asks the last two.
  expect(['src/stage/sceneryArt.ts', 'src/stage/mapPicture.ts', 'src/stage/pens.ts', 'src/stage/castOrigins.ts', 'src/stage/castThemes.ts'].filter(walk)).toEqual([]);
});

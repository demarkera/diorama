/** The copy of Diorama that an app keeps, as a workspace of its own: what is in it, and whether somebody changed it there. */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const NOTE = 'COPY.json';
/** The licence goes with every copy: it asks for that itself. */
const PARTS = ['src', 'tsconfig.json', 'LICENSE'];
const text = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

export const noteOf = (dir) => JSON.parse(text(join(dir, NOTE)));

/** Every file of a copy but the note itself, and nothing that is built or installed there. */
export const filesOf = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name).slice(join(dir, '/').length).replaceAll('\\', '/'))
    .filter((f) => f !== NOTE && !/^(dist|node_modules)\//.test(f))
    .sort();
const sums = (dir) => Object.fromEntries(filesOf(dir).map((f) => [f, createHash('sha256').update(text(join(dir, f))).digest('hex').slice(0, 16)]));

/** What an app needs of package.json: our own `prepare` would change the hooks of its repo. */
function forApp({ name, version, license, description, type, exports, engines, dependencies, devDependencies }) {
  return {
    name, version, private: true, license, description, type, exports, engines,
    scripts: { build: 'tsc -p tsconfig.json', typecheck: 'tsc -p tsconfig.json --noEmit' },
    dependencies,
    devDependencies: { '@types/three': devDependencies['@types/three'] },
  };
}

/** Puts this version in `to`, in the place of the one that is there. */
export function makeCopy(from, to, commit) {
  const pack = JSON.parse(text(join(from, 'package.json')));
  mkdirSync(to, { recursive: true });
  for (const p of PARTS) {
    rmSync(join(to, p), { recursive: true, force: true });
    cpSync(join(from, p), join(to, p), { recursive: true });
  }
  for (const f of filesOf(to)) writeFileSync(join(to, f), text(join(to, f)));
  writeFileSync(join(to, 'package.json'), JSON.stringify(forApp(pack), null, 2) + '\n');
  writeFileSync(join(to, 'README.md'), `# Diorama ${pack.version}, a copy\n\nThe 3D engine of the tabletop. Do not change it here: its home is https://github.com/demarkera/diorama, and each release comes here by pull request.\nMust it be changed here at once? Then do, and say so in an issue there: the next release waits until the change is in Diorama too.\n`);
  writeFileSync(join(to, NOTE), JSON.stringify({ version: pack.version, commit, files: sums(to) }, null, 2) + '\n');
}

/** The files somebody changed, added or took away since the copy was made. */
export function changedThere(dir) {
  if (!existsSync(join(dir, NOTE))) return [];
  const { files } = noteOf(dir);
  const now = sums(dir);
  return [...new Set([...Object.keys(files), ...Object.keys(now)])].filter((f) => files[f] !== now[f]).sort();
}

/** What makeCopy writes itself: no change there can come back as a file. */
const WRITTEN = ['package.json', 'README.md'];

/** Brings the files somebody changed in a copy into this folder, which must be at the commit the copy was made from: git merges the rest. `byHand` are those it cannot bring. */
export function takeBack(copy, here, commit) {
  const note = noteOf(copy);
  if (note.commit !== commit) throw new Error(`That copy is ${note.version}. Start a branch there first: git switch -c fix/from-the-app ${note.commit}`);
  const changed = changedThere(copy);
  const brought = changed.filter((f) => !WRITTEN.includes(f));
  for (const f of brought) {
    if (!existsSync(join(copy, f))) rmSync(join(here, f), { force: true });
    else { mkdirSync(dirname(join(here, f)), { recursive: true }); writeFileSync(join(here, f), text(join(copy, f))); }
  }
  return { brought, byHand: changed.filter((f) => WRITTEN.includes(f)) };
}

const needs = (pack) => JSON.stringify({ ...pack, version: null });

/** The changed files that a new copy would lose. `had(content)` says whether Diorama got that content since the copy was made: a file put back to an older version is a change too. */
export function lostWork(copy, here, had) {
  return changedThere(copy).filter((f) => {
    if (!existsSync(join(copy, f))) return existsSync(join(here, f));
    if (f === 'package.json') return needs(JSON.parse(text(join(copy, f)))) !== needs(forApp(JSON.parse(text(join(here, f)))));
    return !had(text(join(copy, f)));
  });
}

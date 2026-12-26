import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, expect, it } from 'vitest';
// @ts-expect-error a script without types
import { makeCopy } from '../scripts/copy.mjs';

// Releases, played on repositories in a temporary folder. Only `gh` is replaced; npm asks its registry for three.js.

const env = { ...process.env, GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com' };
/** The scripts find the name and the address where a person has them: in the repository. */
const { GIT_AUTHOR_NAME: _a, GIT_AUTHOR_EMAIL: _b, GIT_COMMITTER_NAME: _c, GIT_COMMITTER_EMAIL: _d, ...nobody } = env;
let dir: string;
const at = (...p: string[]) => join(dir, ...p);
const git = (where: string, ...args: string[]) => execFileSync('git', args, { cwd: at(where), encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const play = (script: string, args: string[] = [], more: Record<string, string> = {}): string => {
  try {
    return execFileSync('node', ['--import', pathToFileURL(at('gh.mjs')).href, `scripts/${script}.mjs`, ...args], { cwd: at('diorama'), encoding: 'utf8', env: { ...nobody, ...more }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    return String((e as { stderr: string }).stderr);
  }
};
const commit = (where: string, what: string) => { git(where, 'add', '-A'); git(where, 'commit', '-q', '-m', what); git(where, 'push', '-q', 'origin', 'HEAD:main'); };
const raise = (version: string) => {
  const file = at('diorama/package.json');
  writeFileSync(file, readFileSync(file, 'utf8').replace(/"version": "[^"]+"/, `"version": "${version}"`));
  appendFileSync(at('diorama/src/core/cells.ts'), `// ${version}\n`);
  commit('diorama', version);
};
/** The app takes what the release offers. */
const merge = (version: string) => { git('app', 'pull', '-q', '--no-edit', 'origin', `diorama-v${version}`); git('app', 'push', '-q', 'origin', 'HEAD:main'); };
const tags = () => git('diorama.git', 'tag').split('\n').filter(Boolean);

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'diorama-play-'));
  for (const name of ['diorama', 'app']) {
    mkdirSync(at(`${name}.git`));
    git(`${name}.git`, 'init', '-q', '--bare', '-b', 'main');
    mkdirSync(at(name));
    git(name, 'init', '-q', '-b', 'main');
    git(name, 'config', 'core.autocrlf', 'false');
    git(name, 'remote', 'add', 'origin', at(`${name}.git`));
  }
  git('diorama', 'config', 'user.name', 'Test');
  git('diorama', 'config', 'user.email', 'private@example.com');
  for (const f of execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n')) {
    mkdirSync(dirname(at('diorama', f)), { recursive: true });
    cpSync(f, at('diorama', f));
  }
  commit('diorama', 'first');
  writeFileSync(at('app/package.json'), JSON.stringify({ name: 'app', private: true, workspaces: ['packages/*'], dependencies: { '@demarkera/diorama': '*' } }));
  makeCopy(at('diorama'), at('app/packages/diorama'), git('diorama', 'rev-parse', 'HEAD'));
  commit('app', 'the first copy');
  writeFileSync(at('gh.mjs'), `import cp from 'node:child_process'; import { syncBuiltinESMExports } from 'node:module'; const real = cp.execFileSync;
cp.execFileSync = (cmd, args, o) => { if (cmd !== 'gh') return real(cmd, args, o);
  if (args[0] === 'repo') { real('git', ['clone', '-q', ${JSON.stringify(at('app.git'))}, args[3]], o); return ''; }
  if (args[1] === 'list') return process.env.OPEN ?? '';
  if (process.env.NO_PR) throw new Error('gh is down'); return 'opened ' + args[args.indexOf('--head') + 1]; }; syncBuiltinESMExports();`);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

it('releases, and never goes over what somebody did in the app', { timeout: 120_000 }, () => {
  raise('8.1.0');
  // Its last step fails: run again, it goes on.
  expect(play('release', [], { NO_PR: '1' })).toContain('gh is down');
  expect(play('release')).toBe('opened diorama-v8.1.0');
  expect(play('release', [], { OPEN: 'https://pull/1' })).toContain('open already: https://pull/1');
  // GitHub refuses the computer's own address where it is private.
  expect(git('app.git', 'log', '-1', '--format=%ae %ce', 'diorama-v8.1.0')).toBe('private@example.com private@example.com');
  merge('8.1.0');
  expect(JSON.parse(readFileSync(at('app/package-lock.json'), 'utf8')).packages['node_modules/@demarkera/diorama']).toEqual({ resolved: 'packages/diorama', link: true });

  // An urgent fix there: no release, no tag, until it is here too.
  appendFileSync(at('app/packages/diorama/src/core/area.ts'), '// urgent\n');
  commit('app', 'urgent');
  raise('8.2.0');
  expect(play('release')).toMatch(/Somebody changed the copy[^]*src\/core\/area\.ts/);
  expect(tags()).toEqual(['v8.1.0']);
  git('diorama', 'switch', '-q', '-c', 'fix', 'v8.1.0');
  expect(play('take-back', [at('app/packages/diorama')])).toContain('src/core/area.ts');
  expect(play('take-back', [at('app/packages/diorama')])).toContain('not committed');
  git('diorama', 'commit', '-qam', 'from the app');
  git('diorama', 'switch', '-q', 'main');
  git('diorama', 'merge', '-q', '--no-edit', 'fix');
  git('diorama', 'push', '-q', 'origin', 'main');
  expect(play('release')).toBe('opened diorama-v8.2.0');
  merge('8.2.0');

  // Put back to an older version there, because the new one broke something.
  git('app', 'checkout', '-q', 'HEAD~3', '--', 'packages/diorama/src/core/cells.ts');
  commit('app', 'back');
  raise('8.3.0');
  expect(play('release')).toMatch(/Somebody changed the copy[^]*src\/core\/cells\.ts/);
});

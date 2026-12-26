/**
 * A release: the tag, and a pull request in the app with the new copy. `npm run release`, on a clean `main`, after the
 * version in package.json went up by pull request. Nothing is pushed before all that can fail is done. If the last steps
 * fail (no network), run it again: it uses the tag that is there.
 * `-- --accept=README.md` goes over a file that somebody changed in the copy.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lostWork, makeCopy, NOTE, noteOf } from './copy.mjs';

const APP = { repo: 'riboniOE/myrpg', at: 'packages/diorama', label: 'for-giuliano' };
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }).trim();
const git = (...args) => run('git', args);
const stop = (why) => { throw new Error(why); };
const accepted = process.argv.filter((a) => a.startsWith('--accept=')).map((a) => a.slice(9));

const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'));
const tag = `v${version}`;
git('fetch', '-q', '--tags', 'origin', 'main');
if (git('status', '--porcelain')) stop('There is work that is not committed.');
const commit = git('rev-parse', 'HEAD');
const released = Boolean(git('tag', '-l', tag));
if (released && git('rev-parse', `${tag}^{commit}`) !== commit) stop(`${tag} exists. Raise the version in package.json, by pull request.`);
if (!released && commit !== git('rev-parse', 'origin/main')) stop('Only the newest main is released.');

const branch = `diorama-${tag}`;
// Somebody may have added to it: never push over an open one.
const open = run('gh', ['pr', 'list', '-R', APP.repo, '--head', branch, '--json', 'url', '--jq', '.[].url']);
if (open) stop(`Its pull request is open already: ${open}`);

const dir = mkdtempSync(join(tmpdir(), 'diorama-'));
try {
  run('gh', ['repo', 'clone', APP.repo, dir, '--', '-q', '--depth', '1']);
  // The clone knows only this computer's name and address: GitHub refuses a private one. Those of this repo are right.
  for (const key of ['user.name', 'user.email']) { const own = git('config', '--default', '', '--get', key); if (own) run('git', ['config', key, own], dir); }
  const to = join(dir, APP.at);
  if (!existsSync(join(to, NOTE))) stop(`${APP.repo} has no copy in ${APP.at} yet: the first one goes in by hand, with the changes of the app.`);
  const known = new Set(git('rev-list', '--objects', `${noteOf(to).commit}..HEAD`).split('\n').map((l) => l.split(' ')[0]));
  const had = (content) => known.has(execFileSync('git', ['hash-object', '--stdin'], { input: content, encoding: 'utf8' }).trim());
  const lost = lostWork(to, '.', had).filter((f) => !accepted.includes(f));
  if (lost.length) stop(`Somebody changed the copy in ${APP.repo}. Bring it into Diorama first (npm run take-back):\n  ${lost.join('\n  ')}\nIf Diorama has that already in another way, go over it: npm run release -- ${lost.map((f) => `--accept=${f}`).join(' ')}`);
  makeCopy('.', to, commit);
  const npm = process.platform === 'win32' ? ['cmd', ['/c', 'npm']] : ['npm', []];
  run(npm[0], [...npm[1], 'install', '--package-lock-only', '--no-audit', '--no-fund'], dir);
  // A package of that name from npm would be a stranger's.
  const lock = JSON.parse(readFileSync(join(dir, 'package-lock.json'), 'utf8')).packages;
  const strange = Object.keys(lock).filter((k) => k.endsWith(`node_modules/${name}`) && !(lock[k].link && lock[k].resolved === APP.at));
  if (strange.length) stop(`npm did not take the copy for ${name}. The app must ask for version "*".`);
  if (!run('git', ['status', '--porcelain'], dir)) stop(`${APP.repo} has ${tag} already.`);
  run('git', ['switch', '-q', '-c', branch], dir);
  run('git', ['add', '-A', APP.at, 'package-lock.json'], dir);
  run('git', ['commit', '-q', '-m', `Diorama ${version}`], dir);

  if (!released) git('tag', '-a', tag, '-m', `Diorama ${version}`);
  git('push', '-q', 'origin', tag);
  // No pull request is open for this branch, so it can only be from a try that failed.
  run('git', ['push', '-q', '--force', '-u', 'origin', branch], dir);
  const body = `The new version of the 3D engine, as a copy in \`${APP.at}\`.\n\nWhat is new: https://github.com/demarkera/diorama/commits/${tag}\n\nMade by the release of Diorama. Nothing else changes here. After the pull: \`npm install\`, then \`npm run build\`.`;
  console.log(run('gh', ['pr', 'create', '-R', APP.repo, '--base', 'main', '--head', branch, '--title', `Diorama ${version}`, '--body', body, '--label', APP.label], dir));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

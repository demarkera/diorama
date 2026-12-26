/**
 * A release: the tag, and a pull request in the app with the new copy. `npm run release`, on a clean `main`, after the
 * version in package.json went up by pull request. `npm run release -- --copy-only` does it again for a tag that exists.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lostWork, makeCopy } from './copy.mjs';

const APP = { repo: 'riboniOE/myrpg', at: 'packages/diorama', label: 'for-giuliano' };
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const git = (...args) => run('git', args);
const stop = (why) => { throw new Error(why); };

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const tag = `v${version}`;
git('fetch', '-q', '--tags', 'origin', 'main');
if (git('status', '--porcelain')) stop('There is work that is not committed.');
const commit = git('rev-parse', 'HEAD');
const released = git('tag', '-l', tag);
if (process.argv.includes('--copy-only')) {
  if (!released || git('rev-parse', `${tag}^{commit}`) !== commit) stop(`Go to ${tag} first: git switch --detach ${tag}`);
} else {
  if (commit !== git('rev-parse', 'origin/main')) stop('Only the newest main is released.');
  if (released) stop(`${tag} exists. Raise the version in package.json, by pull request.`);
  git('tag', '-a', tag, '-m', `Diorama ${version}`);
  git('push', '-q', 'origin', tag);
}

const dir = mkdtempSync(join(tmpdir(), 'diorama-'));
try {
  run('gh', ['repo', 'clone', APP.repo, dir, '--', '-q', '--depth', '1']);
  const to = join(dir, APP.at);
  const known = new Set(git('rev-list', '--objects', 'HEAD').split('\n').map((l) => l.split(' ')[0]));
  const had = (content) => known.has(execFileSync('git', ['hash-object', '--stdin'], { input: content, encoding: 'utf8' }).trim());
  const lost = lostWork(to, '.', had);
  if (lost.length) stop(`Somebody changed the copy in ${APP.repo}. Bring it into Diorama first (npm run take-back):\n  ${lost.join('\n  ')}`);
  makeCopy('.', to, commit);
  const npm = process.platform === 'win32' ? ['cmd', ['/c', 'npm']] : ['npm', []];
  run(npm[0], [...npm[1], 'install', '--package-lock-only', '--no-audit', '--no-fund'], dir);
  if (!run('git', ['status', '--porcelain'], dir)) stop(`${APP.repo} has ${tag} already.`);
  const branch = `diorama-${tag}`;
  run('git', ['switch', '-q', '-c', branch], dir);
  run('git', ['add', '-A', APP.at, 'package-lock.json'], dir);
  run('git', ['commit', '-q', '-m', `Diorama ${version}`], dir);
  run('git', ['push', '-q', '-u', 'origin', branch], dir);
  const body = `The new version of the 3D engine, as a copy in \`${APP.at}\`.\n\nWhat is new: https://github.com/demarkera/diorama/commits/${tag}\n\nMade by the release of Diorama. Nothing else changes here.`;
  console.log(run('gh', ['pr', 'create', '-R', APP.repo, '--base', 'main', '--head', branch, '--title', `Diorama ${version}`, '--body', body, '--label', APP.label], dir));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

/** `npm run take-back -- <folder of the copy>`: brings what somebody changed in an app's copy into this branch. Look at it with git, then commit. */
import { execFileSync } from 'node:child_process';
import { takeBack } from './copy.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const copy = process.argv[2];
if (!copy) throw new Error('Say where the copy is: npm run take-back -- ../myrpg/packages/diorama');
if (git('status', '--porcelain')) throw new Error('There is work here that is not committed: this would go over it.');
const { brought, byHand } = takeBack(copy, '.', git('rev-parse', 'HEAD'));
if (brought.length) console.log(`Brought here:\n  ${brought.join('\n  ')}`);
if (byHand.length) console.log(`Changed there too, and written by the release. Make the same change here by hand (a version of three.js goes in package.json):\n  ${byHand.join('\n  ')}`);
if (!brought.length && !byHand.length) console.log('Nobody changed that copy.');

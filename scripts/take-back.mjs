/** `npm run take-back -- <folder of the copy>`: brings what somebody changed in an app's copy into this branch. Look at it with git, then commit. */
import { execFileSync } from 'node:child_process';
import { takeBack } from './copy.mjs';

const copy = process.argv[2];
if (!copy) throw new Error('Say where the copy is: npm run take-back -- ../myrpg/packages/diorama');
const files = takeBack(copy, '.', execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim());
console.log(files.length ? `Brought here:\n  ${files.join('\n  ')}` : 'Nobody changed that copy.');

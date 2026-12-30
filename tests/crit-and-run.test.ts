import { expect, it } from 'vitest';
import type { Beat } from '../src/core/story.js';
import { creatureArt } from '../src/core/art.js';
import { LARGES } from '../src/core/large.js';
import { THINGS } from '../src/core/scenery.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { actorOf, CITY_ENEMIES, CITY_HEROES, ENEMIES, FOLK_ENEMIES, FOLK_HEROES, HEROES, NIGHT_ENEMIES, NIGHT_HEROES, readyNamed, SEA_ENEMIES, SEA_HEROES, SPACE_ENEMIES, SPACE_HEROES, WEST_ENEMIES, WEST_HEROES } from '../src/stage/critAndRun.js';
import { CREATURES } from '../src/stage/figures/index.js';
import { guessOf, type Setting } from '../src/core/recapLooks.js';
import { EXTRAS } from '../src/stage/figures/extras.js';
import { WEAPONS } from '../src/stage/people.js';
import { armsOf } from '../src/stage/sprites.js';

it('each enemy of the book has a body of its own: one without would stand there as a plain person', () => {
  for (const cast of [ENEMIES, CITY_ENEMIES, WEST_ENEMIES, SEA_ENEMIES, SPACE_ENEMIES, FOLK_ENEMIES, NIGHT_ENEMIES]) {
    expect(cast).toHaveLength(31);
    expect(cast.filter((e) => !BESTIARY[e.art!.replace('enemies/', '')]).map((e) => e.name)).toEqual([]);
  }
  // Found by the name that the book gives them.
  expect(NIGHT_ENEMIES.map((e) => e.name).sort()).toEqual([
    'Banshee', 'Black goat', 'Cellar rat', 'Cellar spider', 'Crawling ooze', 'Cult lookout', 'Cult singer', 'Dr. Jekyll',
    'Drowned sailor', 'Empty armor', 'Fake medium', 'Fish brute', 'Fish priest', 'Fishling', 'Fog hound', 'Grave robber',
    'Jack the Ripper', 'Masked guest', 'Mummy', 'Night watchman', 'Porcelain doll', 'Raven', 'Runaway orangutan', 'Sinister butler',
    'Stitched giant', 'Tentacle', 'The Great One', 'Vampire', 'Weeping bride', 'Werewolf', 'Witch in the Walls',
  ]);
  // No picture stands for two of them, also not one of each setting.
  expect(new Set([...ENEMIES, ...CITY_ENEMIES, ...WEST_ENEMIES, ...SEA_ENEMIES, ...SPACE_ENEMIES, ...FOLK_ENEMIES, ...NIGHT_ENEMIES].map((e) => e.art)).size).toBe(217);
});

it('what every page loads has no name of an enemy of another setting: players of another setting would read what comes', () => {
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, '');
  // Not a secret in these: what D&D has too, and pictures by their name at game-icons.net.
  const common = ['raven', 'tentacle', 'mummy', 'vampire', 'werewolf', 'seadragon', 'spiderbot'];
  const inside = [...WEAPONS, ...Object.keys(EXTRAS), ...Object.keys(BESTIARY)].map(plain);
  const creatures = CREATURES.map(plain);
  const things = [THINGS, LARGES].flatMap((all) => Object.entries(all).flatMap(([id, { name }]) => [id, name])).map(plain);
  const names = [...CITY_ENEMIES, ...WEST_ENEMIES, ...SEA_ENEMIES, ...SPACE_ENEMIES, ...FOLK_ENEMIES, ...NIGHT_ENEMIES].map((e) => plain(e.name));
  // A creature of D&D may be called as one of a setting is; a thing may not.
  expect(names.filter((name) => things.some((text) => text.includes(name)) || (!common.includes(name) && creatures.some((text) => text.includes(name))))).toEqual([]);
  expect(names.filter((name) => !common.includes(name) && inside.some((text) => text.includes(name)))).toEqual([]);
});

it('what flies in the book is in the air, in each setting', () => {
  const flyers = ['Giant bat', 'Harpy', 'Ghost', 'Micro drone', 'Siren drone', 'Living hologram', 'Mine bat', 'Singing buzzard', 'Saloon ghost', 'Cave bat', 'Siren', "Ship's ghost", 'Hull bat', 'Ghost passenger', 'Singing jellyfish', 'Vampire bat', 'Bradador', 'Matinta Pereira', 'Raven', 'Weeping bride', 'Banshee'];
  expect(flyers.filter((name) => !BESTIARY[readyNamed(name)!.art!.replace('enemies/', '')]!.flies)).toEqual([]);
});

it('a mercenary of the city is not the one with the halberd', () => {
  expect(readyNamed('Mercenary')!.art).toBe('enemies/brutal-helm');
  expect(readyNamed('mercenary', 'cyberpunk')!.art).toBe('enemies/gas-mask');
  expect(readyNamed('Pixel')).toBe(CITY_HEROES[1]);
  expect(readyNamed('mercenary', 'outer-space')!.art).toBe('enemies/mechanical-arm');
  expect(readyNamed('steam bull', 'wild-west')).toBe(WEST_ENEMIES[26]);
  expect(new Set([HEROES, CITY_HEROES, WEST_HEROES, SEA_HEROES, SPACE_HEROES, FOLK_HEROES, NIGHT_HEROES].flat().map((h) => readyNamed(h.name))).size).toBe(70);
});

it('a new hero of another setting wears the clothes of their calling, and a knight still wears plate', () => {
  const clothes = (kind: string, setting?: Setting) => { const { outfit, wears } = guessOf({ race: '', kind, setting }); return [outfit, wears]; };
  expect(clothes('Hacker')).toEqual(['coat', 'visor']);
  expect(clothes('Enforcer')[0]).toBe('vest');
  expect(clothes('Infiltrator')[0]).toBe('jacket');
  expect(clothes('Handler')[0]).toBe('suit');
  expect(clothes('Enforcer · Handler')[0]).toBe('vest');
  expect(clothes('Paladin')[0]).toBe('plate');
  expect(['Brawler', 'Gunslinger', 'Conjurer', 'Sheriff', 'Inventor'].map((kind) => clothes(kind))).toEqual([['waistcoat', 'nothing'], ['duster', 'wideHat'], ['suit', 'nothing'], ['waistcoat', 'wideHat'], ['waistcoat', 'nothing']]);
  expect(['Buccaneer', 'Scoundrel', 'Stormcaller', 'Captain', 'Shipwright'].map((kind) => clothes(kind))).toEqual([['sailor', 'nothing'], ['sailor', 'nothing'], ['robe', 'nothing'], ['frock', 'nothing'], ['sailor', 'nothing']]);
  expect(['Star Knight', 'Smuggler', 'Psychic', 'Captain', 'Mechanic'].map((kind) => clothes(kind, 'outer-space'))).toEqual([['spacesuit', 'nothing'], ['flightsuit', 'nothing'], ['robe', 'nothing'], ['uniform', 'nothing'], ['spacesuit', 'nothing']]);
  expect(['Cowhand', 'Trickster', 'Storyteller', 'Dance Caller', 'Tinkerer'].map((kind) => clothes(kind, 'folclore'))).toEqual([['cowhide', 'nothing'], ['checkered', 'nothing'], ['robe', 'nothing'], ['checkered', 'nothing'], ['checkered', 'nothing']]);
  expect(['Survivor', 'Cat Burglar', 'Occultist', 'Detective', 'Professor'].map((kind) => clothes(kind, 'nightmare'))).toEqual([['suit', 'nothing'], ['overcoat', 'nothing'], ['overcoat', 'nothing'], ['overcoat', 'nothing'], ['suit', 'nothing']]);
  // With two callings, the clothes of old games stay.
  expect(['Captain · Buccaneer', 'Shipwright · Captain'].map((kind) => clothes(kind)[0])).toEqual(['sailor', 'sailor']);
  // By name on a map of another world: a token's picture, then its name.
  expect([' Siege engineer', ' Dog handler', 'light-helm Guard handler', ' Sheriff', ' Inventor', ' Guard captain'].map((kind) => clothes(kind)[0])).toEqual(['leather', 'leather', 'plate', 'leather', 'leather', 'plate']);
});

it('a hero has their weapon before the first blow; what they strike with later wins, and both hands on it leave none for the shield', () => {
  const tomas = readyNamed('tomas vale')!;
  const actor = actorOf(tomas, 't', { x: 0, y: 0 });
  const blow = (label: string) => ({ kind: 'strike', who: 't', target: 'x', label, style: 'slash', outcome: 'hit', crit: false, hurts: [] }) as unknown as Beat;
  expect(armsOf(actor, [], tomas.arms)).toBe('spear true false');
  expect(armsOf(actor, [blow('Greatsword')], tomas.arms)).toBe('greatsword false false');
  expect(armsOf(actor, [])).toBe('none false false');
});

it('the cast of Outer Space holds what the book gives, with an energy shield where the hand is free', () => {
  const holds = (name: string) => { const r = readyNamed(name, 'outer-space')!; const { weapon, shield, extras } = r.arms ?? (BESTIARY[r.art!.replace('enemies/', '')]!.who([0, 0, 0]) as { weapon: string; shield?: boolean; extras?: readonly string[] }); return `${weapon}${shield ? ` ${extras?.includes('energyShield') ? 'and shield' : 'and a shield of another world'}` : ''}`; };
  expect(['Raider', 'Comet cultist', 'Station guard', 'Raider gunner', 'Rogue psychic', 'Mercenary', 'Shapeshifter', 'Raider King', 'Ghost ship captain'].map(holds)).toEqual(['rayGun', 'laserKnife', 'rayGun and shield', 'laserRifle', 'gravityStaff', 'dockingHook', 'laserKnife', 'laserSword', 'gravityStaff']);
  expect(SPACE_HEROES.map(({ name }) => holds(name))).toEqual(['laserSword and shield', 'throwingDiscs and shield', 'gravityStaff and shield', 'energySpear and shield', 'plasmaRifle and shield', 'needleBlade and shield', 'cometFlail and shield', 'longLaser', 'giantLaserSword', 'gravityStaff and shield']);
  const oona = readyNamed('Oona the Endless')!;
  const struck = (label: string) => armsOf(actorOf(oona, 'o', { x: 0, y: 0 }), [{ kind: 'strike', who: 'o', target: 'x', label, style: 'blunt', outcome: 'hit', crit: false, hurts: [] } as unknown as Beat], oona.arms);
  // Her page says "Staff".
  expect([struck('Staff'), struck('Laser knife')]).toEqual(['gravityStaff false false', 'laserKnife true false']);
});

it('the cast of Folclore holds what the book gives, with a washboard where the hand is free', () => {
  const holds = (name: string) => { const r = readyNamed(name, 'folclore')!; const { weapon, shield, extras } = r.arms ?? (BESTIARY[r.art!.replace('enemies/', '')]!.who([0, 0, 0]) as { weapon: string; shield?: boolean; extras?: readonly string[] }); return `${weapon}${shield ? ` ${extras?.includes('washboard') ? 'and washboard' : 'and a shield of another world'}` : ''}`; };
  expect(['Cattle thief', 'Forest burner', 'Ranch guard', 'Poacher', 'Crooked ice-pop seller', 'Hired thug', 'Trapper', 'Tin Colonel', 'Alamoa', 'Land Baron'].map(holds)).toEqual(['club', 'pocketKnife', 'pitchfork and washboard', 'bow', 'walkingStick', 'scythe', 'machete', 'caneCutter', 'none', 'caneCutter']);
  expect(FOLK_HEROES.map(({ name }) => holds(name))).toEqual(['caneCutter and washboard', 'spinningTops and washboard', 'walkingStick and washboard', 'fishingSpear and washboard', 'bottleRocket and washboard', 'umbrella and washboard', 'coconutRope and washboard', 'longbow', 'canoePaddle', 'walkingStick and washboard']);
  const lorota = readyNamed('Mestre Lorota')!;
  // His page says "Stick"; what he struck with last is in his hand.
  const struck = (...labels: string[]) => armsOf(actorOf(lorota, 'l', { x: 0, y: 0 }), labels.map((label) => ({ kind: 'strike', who: 'l', target: 'x', label, style: 'blunt', outcome: 'hit', crit: false, hurts: [] }) as unknown as Beat), lorota.arms);
  expect([struck('Stick'), struck('Stick', 'Stick', 'Pocket knife'), struck('Pocket knife', 'Hooves')]).toEqual(['walkingStick true false', 'pocketKnife true false', 'pocketKnife true false']);
});

it('the cast of Nightmare holds what the book gives, with a silver tray where the hand is free', () => {
  const holds = (name: string) => { const r = readyNamed(name, 'nightmare')!; const { weapon, shield, extras } = r.arms ?? (BESTIARY[r.art!.replace('enemies/', '')]!.who([0, 0, 0]) as { weapon: string; shield?: boolean; extras?: readonly string[] }); return `${weapon}${shield ? ` ${extras?.includes('silverTray') ? 'and tray' : 'and a shield of another world'}` : ''}`; };
  expect(['Grave robber', 'Cult singer', 'Night watchman', 'Cult lookout', 'Fake medium', 'Sinister butler', 'Masked guest', 'Vampire', 'Dr. Jekyll'].map(holds)).toEqual(['shovel', 'candlestick', 'watchHook', 'armyRifle', 'cane', 'curtainPole', 'letterOpener', 'none', 'cane']);
  // A shovel, a rifle and the museum's sword need both hands.
  expect(NIGHT_HEROES.map(({ name }) => holds(name))).toEqual(['saber and tray', 'silverKnives and tray', 'shovel', 'pitchfork and tray', 'armyRifle', 'swordCane and tray', 'crowbar and tray', 'elephantGun', 'museumSword', 'shovel']);
});

it('a big animal is no giant, and a vampire bat no vampire: neither lends its picture to who has that name', () => {
  const art = ([name, type]: readonly [string, string]) => creatureArt(name, type);
  expect(([['Giant ant', ''], ['Giant Badger', 'beast'], ['Giant Rat', 'beast'], ['Hill Giant', 'giant'], ['Giant 2', ''], ['Giant of the pass', ''], ['Giant chief', ''], ['Vampire bat', ''], ['Vampire', 'undead']] as const).map(art))
    .toEqual([null, 'paw-print', 'rat', 'giant', 'giant', 'giant', 'giant', 'bat', 'vampire-dracula']);
});

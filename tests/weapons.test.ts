import { expect, it } from 'vitest';
import type { Beat, Style } from '../src/core/story.js';
import { actorOf, readyNamed } from '../src/stage/critAndRun.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { holdWeapon } from '../src/stage/figures/arms.js';
import { Kit } from '../src/stage/figures/kit.js';
import { buildPerson, STANCES } from '../src/stage/figures/person.js';
import { weaponParts } from '../src/stage/dye.js';
import { drawWeapon, WEAPONS } from '../src/stage/people.js';
import { sound, type Look } from '../src/stage/looks.js';
import { armsOf, bodyFor } from '../src/stage/sprites.js';

const actor = actorOf(readyNamed('Tomas Vale')!, 't', { x: 0, y: 0 });
const holds = (label: string, style: Style) =>
  armsOf(actor, [{ kind: 'strike', who: 't', target: 'x', label, style, outcome: 'hit', crit: false, hurts: [] } as unknown as Beat], { weapon: 'none', shield: true }).split(' ').slice(0, 2).join(' ');

it('who strikes with a weapon of Crit and Run is seen with that one, and with a shield where the book lets them', () => {
  const book: [label: string, style: Style, drawn: string][] = [
    ['Dagger', 'pierce', 'dagger true'], ['Club', 'blunt', 'club true'], ['Handaxe', 'slash', 'handaxe true'], ['Shortsword', 'slash', 'shortsword true'], ['Sword', 'slash', 'sword true'], ['Axe', 'slash', 'axe true'],
    ['Spear', 'pierce', 'spear true'], ['Mace', 'blunt', 'mace true'], ['Greataxe', 'slash', 'greataxe false'], ['Greatsword', 'slash', 'greatsword false'], ['Halberd', 'slash', 'halberd false'], ['Rapier', 'pierce', 'rapier true'],
    ['Flail', 'blunt', 'flail true'], ['Throwing knives', 'arrow', 'throwingKnives true'], ['Sling', 'arrow', 'sling true'], ['Hand crossbow', 'arrow', 'handCrossbow true'], ['Bow', 'arrow', 'bow false'], ['Javelin', 'throw', 'javelin true'],
    ['Throwing axe', 'slash', 'throwingAxe true'], ['Longbow', 'arrow', 'longbow false'], ['Heavy crossbow', 'arrow', 'heavyCrossbow false'], ['Bolas', 'arrow', 'bolas true'],
    // Here the drawing needs both hands, whatever the book says.
    ['Staff', 'blunt', 'staff false'], ['Crossbow', 'arrow', 'crossbow false'],
  ];
  expect(book).toHaveLength(24);
  expect(book.map(([label, style]) => [label, holds(label, style)])).toEqual(book.map(([label, , drawn]) => [label, drawn]));
});

it('names of D&D, and in Portuguese, find theirs too; claws and what is not known stay as they were', () => {
  const others: [string, Style, string][] = [
    ['Crossbow, hand', 'arrow', 'handCrossbow'], ['Club with nails', 'blunt', 'club'], ['Crossbow, heavy', 'arrow', 'heavyCrossbow'], ['Light Crossbow', 'arrow', 'crossbow'], ['Shortbow', 'arrow', 'bow'], ['Longsword', 'slash', 'sword'], ['Battleaxe', 'slash', 'axe'],
    ['Machadinha', 'slash', 'handaxe'], ['Espada curta', 'slash', 'shortsword'], ['Mangual', 'blunt', 'flail'], ['Funda', 'arrow', 'sling'], ['Arco longo', 'arrow', 'longbow'], ['Besta', 'arrow', 'crossbow'], ['Machado', 'slash', 'axe'],
    ['Off-hand axe', 'slash', 'axe'], ['Hand-axe', 'slash', 'handaxe'], ['Two hand crossbow', 'arrow', 'crossbow'], ['Flailing arms', 'claw', 'none'],
    ['Tridente', 'pierce', 'trident'], ['Chicote', 'slash', 'whip'], ['Lança', 'pierce', 'spear'], ['Martelo de guerra', 'blunt', 'warhammer'], ['Cimitarra', 'slash', 'scimitar'],
    ['Blow gun', 'arrow', 'blowgun'], ['Rail-gun', 'arrow', 'railgun'], ['Power-fist', 'blunt', 'powerFist'], ['Silenced sniper rifle', 'arrow', 'sniperRifle'], ['Net gun', 'arrow', 'snareGun'], ['Lances', 'pierce', 'lance'], ['Lança-chamas', 'fire', 'none'], ['Lança de montaria', 'pierce', 'lance'], ['Maça-estrela', 'pierce', 'morningstar'], ['Machado grande', 'slash', 'greataxe'], ['Espada grande', 'slash', 'greatsword'],
    ['Repeater crossbow', 'arrow', 'crossbow'], ['Heavy crossbow repeater', 'arrow', 'heavyCrossbow'], ['Laser saber', 'slash', 'plasmaBlade'],
    ['Claws', 'claw', 'none'], ['Fists', 'blunt', 'none'], ['Unknown thing', 'arrow', 'bow'],
  ];
  expect(others.map(([label, style]) => [label, holds(label, style).split(' ')[0]])).toEqual(others.map(([label, , drawn]) => [label, drawn]));
});

it('the other weapons of the SRD, and those of the other settings, each have a model of their own', () => {
  const [srd, city, west, sea, space, town, night]: [string, Style, string][][] = [
    [
      ['Greatclub', 'blunt', 'greatclub false'], ['Light hammer', 'blunt', 'lightHammer true'], ['Warhammer', 'blunt', 'warhammer true'], ['Maul', 'blunt', 'maul false'], ['Morningstar', 'pierce', 'morningstar true'], ['War pick', 'pierce', 'warPick true'],
      ['Scimitar', 'slash', 'scimitar true'], ['Glaive', 'slash', 'glaive false'], ['Pike', 'pierce', 'pike false'], ['Lance', 'pierce', 'lance true'], ['Trident', 'pierce', 'trident true'], ['Quarterstaff', 'blunt', 'quarterstaff false'],
      ['Dart', 'arrow', 'dart true'], ['Whip', 'slash', 'whip true'], ['Blowgun', 'arrow', 'blowgun true'], ['Net', 'arrow', 'net true'],
    ],
    [
      ['Switchblade', 'pierce', 'switchblade true'], ['Baton', 'blunt', 'baton true'], ['Hatchet', 'slash', 'handaxe true'], ['Machete', 'slash', 'machete true'], ['Katana', 'slash', 'katana true'], ['Fire axe', 'slash', 'fireAxe true'],
      ['Shock spear', 'pierce', 'shockSpear true'], ['Steel pipe', 'blunt', 'steelPipe true'], ['Power fist', 'blunt', 'powerFist true'], ['Chainsaw', 'slash', 'chainsaw false'], ['Plasma blade', 'slash', 'plasmaBlade false'], ['Arc glaive', 'slash', 'arcGlaive false'],
      ['Monowire', 'pierce', 'monowire true'], ['Shock hammer', 'blunt', 'shockHammer true'], ['Throwing stars', 'arrow', 'throwingStars true'], ['Silenced pistol', 'arrow', 'silencedPistol true'], ['Magnum', 'arrow', 'magnum true'], ['Assault rifle', 'arrow', 'assaultRifle false'],
      ['SMG', 'throw', 'smg true'], ['Rail carbine', 'arrow', 'railCarbine false'], ['Shotgun', 'slash', 'shotgun false'], ['Sniper rifle', 'arrow', 'sniperRifle false'], ['Railgun', 'arrow', 'railgun false'], ['Snare gun', 'arrow', 'snareGun true'],
    ],
    [
      ['Boot knife', 'pierce', 'dagger true'], ['Billy club', 'blunt', 'club true'], ['Hatchet', 'slash', 'handaxe true'], ['Bowie knife', 'slash', 'bowieKnife true'], ['Saber', 'slash', 'saber true'], ['Wood axe', 'slash', 'woodAxe true'],
      ['Pitchfork', 'pierce', 'pitchfork true'], ['Walking cane', 'blunt', 'cane true'], ['Branding iron', 'blunt', 'brandingIron true'], ['Sledgehammer', 'slash', 'maul false'], ['Two-man saw', 'slash', 'twoManSaw false'], ['Scythe', 'slash', 'scythe false'],
      ['Bullwhip', 'pierce', 'whip true'], ['Pickaxe', 'blunt', 'pickaxe true'], ['Throwing knives', 'arrow', 'throwingKnives true'], ['Slingshot', 'arrow', 'slingshot true'], ['Derringer', 'arrow', 'derringer true'], ['Repeater', 'arrow', 'repeater false'],
      ['Revolver', 'throw', 'revolver true'], ['Carbine', 'arrow', 'carbine false'], ['Coach gun', 'slash', 'shotgun false'], ['Long rifle', 'arrow', 'longRifle false'], ['Buffalo rifle', 'arrow', 'buffaloRifle false'], ['Lasso', 'arrow', 'lasso true'],
    ],
    [
      ['Dirk', 'pierce', 'dagger true'], ['Belaying pin', 'blunt', 'belayingPin true'], ['Hook hand', 'slash', 'hookHand true'], ['Gutting knife', 'slash', 'guttingKnife true'], ['Cutlass', 'slash', 'cutlass true'], ['Boarding axe', 'slash', 'axe true'],
      ['Boat hook', 'pierce', 'boatHook true'], ['Oar', 'blunt', 'oar false'], ['Frying pan', 'blunt', 'fryingPan true'], ['Anchor', 'slash', 'anchor false'], ['Frozen swordfish', 'slash', 'frozenSwordfish false'], ['Boarding pike', 'slash', 'pike false'],
      ['Rapier', 'pierce', 'rapier true'], ['Ball and chain', 'blunt', 'ballAndChain true'], ['Throwing knives', 'arrow', 'throwingKnives true'], ['Blowpipe', 'arrow', 'blowgun true'], ['Flintlock', 'arrow', 'flintlock true'], ['Flintlock musket', 'arrow', 'musket false'], ['Brace of pistols', 'arrow', 'braceOfPistols false'],
      ['Harpoon', 'throw', 'harpoon true'], ['Blunderbuss', 'arrow', 'blunderbuss false'], ['Cannonball', 'throw', 'cannonball true'], ['Giant slingshot', 'arrow', 'giantSlingshot false'], ['Musket', 'arrow', 'musket false'], ['Fishing net', 'arrow', 'net true'],
      // Of its enemies.
      ['Rusty cutlass', 'slash', 'cutlass true'], ['Fork', 'pierce', 'tableFork true'], ['Ladle', 'blunt', 'ladle true'], ['Palm tree', 'blunt', 'palmTree false'], ["Ship's bell", 'blunt', 'shipBell false'], ['Tentacles', 'claw', 'none true'], ['Horn', 'claw', 'none true'],
    ],
    [
      ['Laser knife', 'pierce', 'laserKnife true'], ['Wrench', 'blunt', 'wrench true'], ['Hull cutter', 'slash', 'hullCutter true'], ['Claw glove', 'slash', 'clawGlove true'], ['Laser sword', 'slash', 'laserSword true'], ['Laser axe', 'slash', 'laserAxe true'],
      ['Energy spear', 'pierce', 'energySpear true'], ['Gravity staff', 'blunt', 'gravityStaff false'], ['Magnet mace', 'blunt', 'magnetMace true'], ['Asteroid drill', 'slash', 'asteroidDrill false'], ['Giant laser sword', 'slash', 'giantLaserSword false'], ['Docking hook', 'slash', 'dockingHook false'],
      ['Needle blade', 'pierce', 'needleBlade true'], ['Comet flail', 'blunt', 'cometFlail true'], ['Throwing discs', 'arrow', 'throwingDiscs true'], ['Dart gun', 'arrow', 'dartGun true'], ['Pocket laser', 'arrow', 'pocketLaser true'], ['Laser rifle', 'arrow', 'laserRifle false'],
      ['Ray gun', 'throw', 'rayGun true'], ['Plasma rifle', 'arrow', 'plasmaRifle false'], ['Scatter gun', 'arrow', 'scatterGun false'], ['Long laser', 'arrow', 'longLaser false'], ['Plasma cannon', 'arrow', 'plasmaCannon false'], ['Tangle orbs', 'arrow', 'tangleOrbs true'],
      // What its enemies hold.
      ['Rusty wrench', 'blunt', 'wrench true'], ['Screwdriver', 'pierce', 'screwdriver true'], ['Slime whip', 'slash', 'whip true'], ['Four fists', 'blunt', 'none true'], ['Stingers', 'claw', 'none true'], ['Goo arms', 'claw', 'none true'], ['Cold touch', 'claw', 'none true'], ['Horns', 'claw', 'none true'],
    ],
    [
      ['Pocket knife', 'pierce', 'pocketKnife true'], ['Rolling pin', 'blunt', 'rollingPin true'], ['Hatchet', 'slash', 'handaxe true'], ['Machete', 'slash', 'machete true'], ['Cane cutter', 'slash', 'caneCutter true'], ['Wood axe', 'slash', 'woodAxe true'],
      ['Fishing spear', 'pierce', 'fishingSpear true'], ['Walking stick', 'blunt', 'walkingStick true'], ['Giant pestle', 'blunt', 'giantPestle false'], ['Canoe paddle', 'blunt', 'canoePaddle false'], ['Greasy pole', 'pierce', 'greasyPole false'], ['Umbrella', 'pierce', 'umbrella true'],
      ['Coconut on a rope', 'blunt', 'coconutRope true'], ['Frying pan', 'blunt', 'fryingPan true'], ['Spinning tops', 'arrow', 'spinningTops true'], ['Slingshot', 'arrow', 'slingshot true'], ['Firecracker', 'arrow', 'firecracker true'], ['Bow', 'arrow', 'bow false'], ['Harpoon', 'arrow', 'harpoon true'],
      ['Bottle rocket', 'arrow', 'bottleRocket true'], ['Horseshoe', 'arrow', 'horseshoe true'], ['Rocket tube', 'arrow', 'rocketTube true'], ['Longbow', 'arrow', 'longbow false'], ['Boleadeira', 'arrow', 'bolas true'],
      // What its enemies hold.
      ['Big stick', 'blunt', 'club true'], ['Spare bone', 'blunt', 'spareBone true'], ['Pitchfork', 'pierce', 'pitchfork true'], ['Scythe', 'slash', 'scythe false'], ['Hooves', 'claw', 'none true'], ['Tusks', 'claw', 'none true'], ['Teeth', 'claw', 'none true'], ['Talons', 'claw', 'none true'],
    ],
    [
      ['Letter opener', 'pierce', 'letterOpener true'], ['Candlestick', 'blunt', 'candlestick true'], ['Cleaver', 'slash', 'cleaver true'], ['Big knife', 'slash', 'kitchenKnife true'], ['Saber', 'slash', 'saber true'], ['Fire axe', 'slash', 'fireAxe true'],
      ['Pitchfork', 'pierce', 'pitchfork true'], ['Shovel', 'blunt', 'shovel false'], ['Fire poker', 'blunt', 'firePoker true'], ["Ship's anchor", 'slash', 'anchor false'], ['Museum sword', 'slash', 'museumSword false'], ['Whaling lance', 'slash', 'whalingLance false'],
      ['Sword cane', 'pierce', 'swordCane true'], ['Crowbar', 'blunt', 'crowbar true'], ['Silver knives', 'arrow', 'silverKnives true'], ['Slingshot', 'arrow', 'slingshot true'], ['Pocket pistol', 'arrow', 'derringer true'], ['Hunting rifle', 'arrow', 'longRifle false'],
      ['Revolver', 'throw', 'revolver true'], ['Army rifle', 'arrow', 'armyRifle false'], ['Rifle', 'arrow', 'armyRifle false'], ['Sawed-off', 'arrow', 'sawedOff true'], ['Elephant gun', 'arrow', 'elephantGun false'], ['Harpoon gun', 'arrow', 'harpoonGun false'], ['Curtain rope', 'arrow', 'curtainRope true'],
      // What its enemies hold.
      ['Big scissors', 'pierce', 'bigScissors true'], ['Curtain pole', 'slash', 'curtainPole false'], ['Long hook', 'pierce', 'watchHook true'], ['Long knife', 'slash', 'kitchenKnife true'], ['Cane', 'blunt', 'cane true'], ['Nails', 'slash', 'none true'], ['Slap', 'blunt', 'none true'], ['Splash', 'blunt', 'none true'],
    ],
  ];
  expect([srd!.length, city!.length, west!.length, sea!.length, space!.length, town!.length, night!.length]).toEqual([16, 24, 24, 32, 32, 32, 33]);
  for (const all of [srd!, city!, west!, sea!, space!, town!, night!]) expect(all.map(([label, style]) => [label, holds(label, style)])).toEqual(all.map(([label, , drawn]) => [label, drawn]));
});

it('the quarterstaff of whoever casts has a gem', () => {
  const beats = [{ kind: 'strike', who: 't', target: 'x', label: 'Quarterstaff', style: 'blunt' }, { kind: 'cast', who: 't', label: 'Light' }] as unknown as Beat[];
  expect([armsOf(actor, beats.slice(0, 1)), armsOf(actor, beats)].map((a) => a.split(' ')[0])).toEqual(['quarterstaff', 'staff']);
});

it('each weapon there is has a shape in 3D, and no two the same', () => {
  const shapes = WEAPONS.map((weapon) => {
    const kit = new Kit();
    holdWeapon(kit, weapon, { hand: [0, 50, 0], d: [0, 1, 0], edge: [1, 0, 0] });
    return JSON.stringify([...(kit.shapes().figure.getAttribute('position').array as Float32Array)]);
  });
  expect(shapes.filter((s) => s === '[]')).toHaveLength(1);
  expect(new Set(shapes).size).toBe(WEAPONS.length);
});

for (const build of ['average', 'small'] as const) it(`no weapon goes through the floor, whoever stands with it: ${build}`, () => {
  const deep: string[] = [];
  for (const weapon of WEAPONS) for (const stance of STANCES) {
    if (stance === 'down') continue;
    const kit = new Kit();
    buildPerson(kit, { look: { ...sound({}), build } as Look, accent: [0, 0, 0], weapon, shield: false }, stance);
    const at = kit.shapes().figure.getAttribute('position').array;
    let low = 0;
    for (let i = 1; i < at.length; i += 3) low = Math.min(low, at[i]!);
    // The end of a bow reaches a little into it, for who kneels.
    if (low < -9.5) deep.push(`${build} ${weapon} ${stance} ${low.toFixed(0)}`);
  }
  expect(deep).toEqual([]);
  // Each weapon in each pose: a slow computer needs more than the usual five seconds.
}, 60_000);

it('an enemy with a shield keeps it while it throws, and not with a bow', () => {
  const guard = Object.values(BESTIARY).map((c) => [c.who([0, 0, 0]), c.who([0, 0, 0], 'javelin'), c.who([0, 0, 0], 'longbow')]).filter(([own]) => 'shield' in own! && own.shield);
  expect(guard.length).toBeGreaterThan(0);
  for (const [, throws, shoots] of guard) expect([throws, shoots]).toMatchObject([{ weapon: 'javelin', shield: true }, { weapon: 'longbow', shield: false }]);
});

it('the two colors of a weapon are seen on it, in 3D and on the flat map', () => {
  const inks = (weapon: (typeof WEAPONS)[number], colors: { blade?: string; grip?: string }) => {
    const kit = new Kit();
    holdWeapon(kit, weapon, { hand: [0, 50, 0], d: [0, 1, 0], edge: [1, 0, 0] }, colors);
    const flat: unknown[] = [];
    const ctx = new Proxy({}, { get: () => () => {}, set: (_, key, value) => { if (/Style$/.test(String(key))) flat.push(value); return true; } });
    drawWeapon(ctx as never, weapon, 0, 0, 0, undefined, colors);
    return [kit.shapes().figure.getAttribute('color').array.join(), flat.join()];
  };
  for (const weapon of WEAPONS.filter((w) => w !== 'none')) {
    const looks = [inks(weapon, {}), inks(weapon, { blade: '#c23a2e' }), inks(weapon, { grip: '#c23a2e' })];
    // A bow is all of wood, and bolas of leather.
    const seen = weaponParts(weapon)![1] ? 3 : 2;
    for (const k of [0, 1]) expect(new Set(looks.map((l) => l[k])).size, `${weapon} ${k ? 'flat' : '3D'}`).toBe(seen);
  }
});

it('a goblin with a blade of another color is still a goblin; one that was dressed is drawn as a person', () => {
  const [goblin, blade] = [{ hero: false, name: 'Goblin' }, '#c23a2e'];
  const plain = bodyFor(goblin, 'goblin-head', [0, 0, 0], {})!;
  expect(bodyFor(goblin, 'goblin-head', [0, 0, 0], { blade })).toEqual({ ...plain, who: { ...plain.who, blade } });
  expect(bodyFor(goblin, 'goblin-head', [0, 0, 0], { blade, outfit: 'robe' })).toBeNull();
  // Whatever a browser kept.
  expect(sound({ blade, grip: 'red; x' })).toEqual({ blade });
});

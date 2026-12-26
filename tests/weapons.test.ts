import { expect, it } from 'vitest';
import type { Beat, Style } from '../src/core/story.js';
import { actorOf, readyNamed } from '../src/stage/critAndRun.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { holdWeapon } from '../src/stage/figures/arms.js';
import { Kit } from '../src/stage/figures/kit.js';
import { weaponParts } from '../src/stage/dye.js';
import { drawWeapon, WEAPONS } from '../src/stage/people.js';
import { sound } from '../src/stage/looks.js';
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
    ['Crossbow, hand', 'arrow', 'handCrossbow'], ['Crossbow, heavy', 'arrow', 'heavyCrossbow'], ['Light Crossbow', 'arrow', 'crossbow'], ['Shortbow', 'arrow', 'bow'], ['Scimitar', 'slash', 'sword'], ['Warhammer', 'blunt', 'mace'], ['Greatclub', 'blunt', 'club'],
    ['Machadinha', 'slash', 'handaxe'], ['Espada curta', 'slash', 'shortsword'], ['Mangual', 'blunt', 'flail'], ['Funda', 'arrow', 'sling'], ['Arco longo', 'arrow', 'longbow'], ['Besta', 'arrow', 'crossbow'], ['Machado', 'slash', 'axe'],
    ['Off-hand axe', 'slash', 'axe'], ['Hand-axe', 'slash', 'handaxe'], ['Two hand crossbow', 'arrow', 'crossbow'], ['Flailing arms', 'claw', 'none'],
    ['Claws', 'claw', 'none'], ['Unknown thing', 'arrow', 'bow'],
  ];
  expect(others.map(([label, style]) => [label, holds(label, style).split(' ')[0]])).toEqual(others.map(([label, , drawn]) => [label, drawn]));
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

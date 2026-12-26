import { expect, it } from 'vitest';
import type { Beat, Style } from '../src/core/story.js';
import { actorOf, readyNamed } from '../src/stage/critAndRun.js';
import { armsOf } from '../src/stage/sprites.js';

const actor = actorOf(readyNamed('Tomas Vale')!, 't', { x: 0, y: 0 });
const holds = (label: string, style: Style) =>
  armsOf(actor, [{ kind: 'strike', who: 't', target: 'x', label, style, outcome: 'hit', crit: false, hurts: [] } as unknown as Beat], { weapon: 'none', shield: true }).split(' ').slice(0, 2).join(' ');

it('who strikes with a weapon of Crit and Run is seen with that one, and with a shield where the book lets them', () => {
  const book: [label: string, style: Style, drawn: string][] = [
    ['Dagger', 'pierce', 'dagger true'], ['Club', 'blunt', 'club true'], ['Handaxe', 'slash', 'handaxe true'], ['Shortsword', 'slash', 'shortsword true'], ['Sword', 'slash', 'sword true'], ['Axe', 'slash', 'axe true'],
    ['Spear', 'pierce', 'spear true'], ['Mace', 'blunt', 'mace true'], ['Greataxe', 'slash', 'greataxe false'], ['Greatsword', 'slash', 'greatsword false'], ['Halberd', 'slash', 'halberd false'], ['Rapier', 'pierce', 'rapier true'],
    ['Flail', 'blunt', 'flail true'], ['Throwing knives', 'arrow', 'throwingKnives true'], ['Sling', 'arrow', 'sling true'], ['Hand crossbow', 'arrow', 'handCrossbow true'], ['Bow', 'arrow', 'bow false'], ['Javelin', 'throw', 'javelin true'],
    ['Throwing axe', 'arrow', 'throwingAxe true'], ['Longbow', 'arrow', 'longbow false'], ['Heavy crossbow', 'arrow', 'heavyCrossbow false'], ['Bolas', 'arrow', 'bolas true'],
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
    ['Claws', 'claw', 'none'], ['Unknown thing', 'arrow', 'bow'],
  ];
  expect(others.map(([label, style]) => [label, holds(label, style).split(' ')[0]])).toEqual(others.map(([label, , drawn]) => [label, drawn]));
});

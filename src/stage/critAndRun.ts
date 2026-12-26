/**
 * A cast that is ready to use: the enemies and the starter heroes of Crit and Run, a role-playing game by riboniOE
 * (https://github.com/riboniOE/crit-and-run), used with permission. Only names and looks: the numbers and the rules are the game's.
 * Nothing in the engine imports this file: an app whose players must not know what enemies there are does not send it to them.
 */
import type { Cell } from '../core/cells.js';
import type { Actor } from '../core/story.js';
import type { Look } from './looks.js';
import type { Arms } from './sprites.js';

export interface Ready {
  name: string;
  /** A hero's calling. */
  title?: string;
  color: string;
  /** Which body of the bestiary; null for a hero, who has a look. */
  art: string | null;
  look?: Look;
  arms?: Arms;
}

const enemies = (color: string, all: [name: string, art: string][]): Ready[] => all.map(([name, art]) => ({ name, color, art: `enemies/${art}` }));
/** In the order of the book: beasts, people, undead, monsters, bosses. */
export const ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Giant rat', 'rat'], ['Giant bat', 'bat'], ['Wolf', 'wolf-head'], ['Giant spider', 'spider-alt'], ['Boar', 'boar'], ['Giant snake', 'cobra'], ['Cave bear', 'bear-face']]),
  ...enemies('#a0523a', [['Bandit', 'bandit'], ['Cultist', 'cultist'], ['Town guard', 'light-helm'], ['Archer', 'archer'], ['Hedge mage', 'wizard-face'], ['Mercenary', 'brutal-helm'], ['Assassin', 'hooded-assassin'], ['Knight', 'black-knight-helm']]),
  ...enemies('#8f8fa8', [['Skeleton', 'skeleton'], ['Zombie', 'shambling-zombie'], ['Ghoul', 'fanged-skull'], ['Ghost', 'ghost'], ['Wraith', 'grim-reaper']]),
  ...enemies('#5a8a4a', [['Goblin', 'goblin-head'], ['Goblin shaman', 'goblin'], ['Orc warrior', 'orc-head'], ['Harpy', 'harpy'], ['Ogre', 'ogre'], ['Troll', 'troll'], ['Minotaur', 'minotaur']]),
  ...enemies('#a03a5a', [['Bandit King', 'old-king'], ['Necromancer', 'skull-staff'], ['Young dragon', 'spiked-dragon-head'], ['Swamp hag', 'witch-face']]),
];

const PLAIN: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };
const hero = (name: string, title: string, color: string, look: Partial<Look>, weapon: Arms['weapon'], shield = false): Ready => ({ name, title, color, art: null, look: { ...PLAIN, ...look }, arms: { weapon, shield } });
/** The weapon is the first of the book, or the nearest there is a drawing of (a mace for a flail), and the shield is the book's. Clothes, faces and colours are ours. */
export const HEROES: readonly Ready[] = [
  hero('Brunna Oakhand', 'Warrior', '#b8442f', { build: 'strong', outfit: 'mail', hair: 'long', hairColor: '#8a4a24', cloth: '#7a3426' }, 'sword', true),
  hero('Nix Larkspur', 'Rogue', '#7a5ab8', { build: 'slim', wears: 'hood', cloth: '#4a3f66', skin: '#c08a62' }, 'dagger', true),
  hero('Mira Cinder', 'Mystic', '#e0782c', { build: 'slim', outfit: 'robe', hair: 'long', hairColor: '#c04a22', cloth: '#8a3a24', skin: '#e6b892' }, 'staff', true),
  hero('Tomas Vale', 'Leader', '#2f6fb0', { outfit: 'mail', beard: 'short', hairColor: '#2e2018', cloth: '#2f527a', skin: '#8a5a3c' }, 'spear', true),
  hero('Gerda Cogwell', 'Specialist', '#c09a2e', { build: 'stout', outfit: 'mail', glasses: true, hairColor: '#b8b4aa', cloth: '#7a6230' }, 'crossbow', true),
  hero('Silvain Reed', 'Duelist', '#3f9a6a', { build: 'slim', hair: 'long', beard: 'short', hairColor: '#241a14', cloth: '#245a44' }, 'rapier', true),
  hero('Marn Holloway', 'Warden', '#4aa0a8', { build: 'strong', outfit: 'mail', wears: 'hood', hairColor: '#6a6a68', cloth: '#3a6a70', skin: '#a06a48' }, 'mace', true),
  hero('Wren Ashdown', 'Hunter', '#7aa03a', { build: 'slim', hair: 'long', hairColor: '#5a3a22', cloth: '#4a5a2e' }, 'bow'),
  hero('Hild Ravenhall', 'Champion', '#5a6a8a', { build: 'huge', outfit: 'mail', hair: 'long', hairColor: '#d8bc72', cloth: '#7a8494', skin: '#e6bc98' }, 'greatsword'),
  hero('Alaric Quill', 'Archmage', '#3f4fc0', { outfit: 'robe', wears: 'hat', beard: 'long', hairColor: '#e0ddd4', cloth: '#2e3a86' }, 'staff', true),
];

/** By the name in the book, whatever the letters' case. */
export const readyNamed = (name: string): Ready | undefined => [...HEROES, ...ENEMIES].find((r) => r.name.toLowerCase() === name.toLowerCase());

/** One of them on a square, for a stage's cast. Its picture: `spriteOf(actor, [], null, ready.look, null, undefined, ready.arms)`. */
export const actorOf = ({ name, color, art, look }: Ready, id: string, start: Cell): Actor => ({ id, name, color, art, start, size: 'medium', imageUrl: '', hero: !!look, by: null, health: 4, down: false, dead: false });

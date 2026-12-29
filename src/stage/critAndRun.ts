/**
 * A cast that is ready to use: the enemies and the starter heroes of Crit and Run, a role-playing game by riboniOE
 * (https://github.com/riboniOE/crit-and-run), used with permission. Only names and looks: the numbers and the rules are the game's.
 * Nothing in the engine imports this file: an app whose players must not know what enemies there are does not send it to them.
 */
import { muscleOf } from '../core/physique.js';
import type { Cell } from '../core/cells.js';
import type { Setting } from '../core/recapLooks.js';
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
/** Each setting of the game has a cast of its own. */
export type { Setting };

const enemies = (color: string, all: [name: string, art: string][]): Ready[] => all.map(([name, art]) => ({ name, color, art: `enemies/${art}` }));
/** In the order of the book: beasts, people, undead, monsters, bosses. */
export const ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Giant rat', 'rat'], ['Giant bat', 'bat'], ['Wolf', 'wolf-head'], ['Giant spider', 'spider-alt'], ['Boar', 'boar'], ['Giant snake', 'cobra'], ['Cave bear', 'bear-face']]),
  ...enemies('#a0523a', [['Bandit', 'bandit'], ['Cultist', 'cultist'], ['Town guard', 'light-helm'], ['Archer', 'archer'], ['Hedge mage', 'wizard-face'], ['Mercenary', 'brutal-helm'], ['Assassin', 'hooded-assassin'], ['Knight', 'black-knight-helm']]),
  ...enemies('#8f8fa8', [['Skeleton', 'skeleton'], ['Zombie', 'shambling-zombie'], ['Ghoul', 'fanged-skull'], ['Ghost', 'ghost'], ['Wraith', 'grim-reaper']]),
  ...enemies('#5a8a4a', [['Goblin', 'goblin-head'], ['Goblin shaman', 'goblin'], ['Orc warrior', 'orc-head'], ['Harpy', 'harpy'], ['Ogre', 'ogre'], ['Troll', 'troll'], ['Minotaur', 'minotaur']]),
  ...enemies('#a03a5a', [['Bandit King', 'old-king'], ['Necromancer', 'skull-staff'], ['Young dragon', 'spiked-dragon-head'], ['Swamp hag', 'witch-face']]),
];
/** In the order of the book: critters and machines, people, synths and glitches, the changed, bosses. */
export const CITY_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Scrap rat', 'mouse'], ['Micro drone', 'delivery-drone'], ['Cyber hound', 'hound'], ['Spider bot', 'angular-spider'], ['Loader bot', 'forklift'], ['Grabber bot', 'robot-grab'], ['Riot mech', 'megabot']]),
  ...enemies('#a0523a', [['Ganger', 'bandana'], ['Script kiddie', 'hoodie'], ['Corp guard', 'riot-shield'], ['Marksman', 'crosshair'], ['Rogue hacker', 'vr-headset'], ['Mercenary', 'gas-mask'], ['Corp assassin', 'ninja-mask'], ['Exo trooper', 'robot-helmet']]),
  ...enemies('#8f8fa8', [['Broken synth', 'cracked-mask'], ['Reboot synth', 'power-button'], ['Power leech', 'plug'], ['Living hologram', 'holosphere'], ['Nano swarm', 'artificial-hive']]),
  ...enemies('#5a8a4a', [['Street punk', 'bully-minion'], ['Street medic', 'nurse-male'], ['Chromed brute', 'chainsaw'], ['Siren drone', 'megaphone'], ['Vat giant', 'muscle-up'], ['Combat synth', 'cyborg-face'], ['Charger mech', 'charging-bull']]),
  ...enemies('#a03a5a', [['Gang boss', 'crowned-skull'], ['Botmaster', 'puppet'], ['Dragon mech', 'sea-dragon'], ['Sludge queen', 'goo-skull']]),
];

/** In the order of the book: critters, people, the undead, tall tales, bosses. */
export const WEST_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Prairie rat', 'seated-mouse'], ['Mine bat', 'evil-bat'], ['Coyote', 'wolf-howl'], ['Giant tarantula', 'spider-face'], ['Angry longhorn', 'bull-horns'], ['Giant rattlesnake', 'rattlesnake'], ['Grizzly', 'bear-head']]),
  ...enemies('#a0523a', [['Outlaw', 'western-hat'], ['Firebug', 'molotov'], ['Deputy', 'police-badge'], ['Sharpshooter', 'winchester-rifle'], ['Crooked conjurer', 'magic-hat'], ['Hired muscle', 'scythe'], ['Bounty hunter', 'wanted-reward'], ['Ironclad outlaw', 'trench-body-armor']]),
  ...enemies('#8f8fa8', [['Skeleton cowpoke', 'animal-skull'], ['Buried miner', 'miner'], ['Dust ghoul', 'desert-skull'], ['Saloon ghost', 'floating-ghost'], ['Phantom rider', 'cloaked-figure-on-horseback']]),
  ...enemies('#5a8a4a', [['Jackalope', 'rabbit-head'], ['Jackalope elder', 'rabbit'], ['Wild prospector', 'gold-nuggets'], ['Singing buzzard', 'vulture'], ['Giant lumberjack', 'axe-in-log'], ['Walking cactus', 'cactus'], ['Steam bull', 'bull']]),
  ...enemies('#a03a5a', [['Outlaw Queen', 'gun-rose'], ['Crooked undertaker', 'coffin'], ['Possessed locomotive', 'steam-locomotive'], ['Tar pit witch', 'cauldron']]),
];

/** In the order of the book: critters, people, the drowned, tall tales, bosses. */
export const SEA_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Ship rat', 'beaver'], ['Cave bat', 'swamp-bat'], ['Thieving monkey', 'monkey'], ['Jungle spider', 'long-legged-spider'], ['Giant crab', 'crab'], ['Giant octopus', 'octopus'], ['Giant crocodile', 'croc-jaws']]),
  ...enemies('#a0523a', [['Rival pirate', 'pirate-hat'], ['Kraken cultist', 'tentacles-skull'], ['Navy marine', 'captain-hat-profile'], ['Lookout', 'spyglass'], ['Sea witch', 'witch-flight'], ['Bosun', 'pirate-coat'], ['Pirate hunter', 'pirate-hook'], ['Iron diver', 'diving-helmet']]),
  ...enemies('#8f8fa8', [['Skeleton sailor', 'pirate-skull'], ['Drowned sailor', 'drowning'], ['Barnacle ghoul', 'ceiling-barnacle'], ["Ship's ghost", 'haunting'], ['Living fog', 'fog']]),
  ...enemies('#5a8a4a', [['Ship gremlin', 'evil-fork'], ['Gremlin cook', 'cook'], ['Shark pirate', 'shark-jaws'], ['Siren', 'mermaid'], ['Island giant', 'palm-tree'], ['Seaweed giant', 'fish-monster'], ['Narwhal knight', 'crested-helmet']]),
  ...enemies('#a03a5a', [['Pirate King', 'pirate-captain'], ['Ghost ship captain', 'ringing-bell'], ['Sea dragon', 'sea-serpent'], ['Kraken', 'giant-squid']]),
];

/** In the order of the book: critters, people, those of the ghost ship, aliens, bosses. */
export const SPACE_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Cargo rat', 'squirrel'], ['Hull bat', 'bat-wing'], ['Moon wolf', 'direwolf'], ['Crystal spider', 'spider-bot'], ['Crater boar', 'boar-tusks'], ['Snapping vine', 'venus-flytrap'], ['Asteroid bear', 'asteroid']]),
  ...enemies('#a0523a', [['Raider', 'ray-gun'], ['Comet cultist', 'comet-spark'], ['Station guard', 'visored-helm'], ['Raider gunner', 'target-laser'], ['Rogue psychic', 'psychic-waves'], ['Mercenary', 'mechanical-arm'], ['Shapeshifter', 'duality-mask'], ['Battle suit duelist', 'space-suit']]),
  ...enemies('#8f8fa8', [['Space skeleton', 'alien-skull'], ['Frozen astronaut', 'astronaut-helmet'], ['Battery ghoul', 'battery-pack'], ['Ghost passenger', 'ghost-ally'], ['Void wraith', 'black-hole-bolas']]),
  ...enemies('#5a8a4a', [['Space gremlin', 'imp-laugh'], ['Gremlin medic', 'alien-stare'], ['Four-armed brawler', 'alien-bug'], ['Singing jellyfish', 'jellyfish'], ['Rock giant', 'rock-golem'], ['Goo monster', 'transparent-slime'], ['Horned charger', 'triceratops-head']]),
  ...enemies('#a03a5a', [['Raider King', 'jetpack'], ['Ghost ship captain', 'ringed-planet'], ['Star dragon', 'horned-reptile'], ['Slime Empress', 'gooey-daemon']]),
];

/** In the order of the book: wild animals, people, night frights, legends, bosses. */
export const FOLK_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Giant ant', 'ant'], ['Vampire bat', 'bat-mask'], ['Peccary', 'pig-face'], ['Giant banana spider', 'masked-spider'], ['Giant armadillo', 'armadillo'], ['Anaconda', 'snake-totem'], ['Jaguar', 'feline']]),
  ...enemies('#a0523a', [['Cattle thief', 'robber-mask'], ['Forest burner', 'primitive-torch'], ['Ranch guard', 'farmer'], ['Poacher', 'bowman'], ['Crooked ice-pop seller', 'ice-pop'], ['Hired thug', 'brute'], ['Trapper', 'wolf-trap'], ['Tin Colonel', 'saucepan']]),
  ...enemies('#8f8fa8', [['Dancing skeleton', 'raise-skeleton'], ['Corpo-seco', 'mummy-head'], ['Pisadeira', 'barefoot'], ['Bradador', 'shouting'], ['Alamoa', 'woman-elf-face']]),
  ...enemies('#5a8a4a', [['Little bogeyman', 'baby-face'], ['Bicho-papão', 'monster-grasp'], ['Cabra Cabriola', 'ram'], ['Matinta Pereira', 'barn-owl'], ['Tutu Marambá', 'gorilla'], ['Mapinguari', 'sloth'], ['Mula sem cabeça', 'fire-tail']]),
  ...enemies('#a03a5a', [['Land Baron', 'top-hat'], ['Lobisomem', 'werewolf'], ['Boitatá', 'burning-eye'], ['Cuca', 'gecko']]),
];

const PLAIN: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };
const hero = (name: string, title: string, color: string, look: Partial<Look>, weapon: Arms['weapon'], shield = false, extras?: Arms['extras']): Ready => ({ name, title, color, art: null, look: { ...PLAIN, ...look }, arms: { weapon, shield, ...(extras && { extras }) } });
/** Their Body in the book: each setting has its ten in the same order. */
const BODIES = [2, 0, 0, 1, 0, 0, 3, 0, 4, 0];
const embodied = (heroes: readonly Ready[]): readonly Ready[] => heroes.map((h, i) => ({ ...h, look: { ...h.look!, muscle: muscleOf({ body: BODIES[i]! }) } }));
/** The weapon is the first of the book, and so is the shield. Clothes, faces and colours are ours. */
export const HEROES: readonly Ready[] = embodied([
  hero('Brunna Oakhand', 'Warrior', '#b8442f', { build: 'strong', outfit: 'mail', hair: 'long', hairColor: '#8a4a24', cloth: '#7a3426' }, 'sword', true),
  hero('Nix Larkspur', 'Rogue', '#7a5ab8', { build: 'slim', wears: 'hood', cloth: '#4a3f66', skin: '#c08a62' }, 'throwingKnives', true),
  hero('Mira Cinder', 'Mystic', '#e0782c', { build: 'slim', outfit: 'robe', hair: 'long', hairColor: '#c04a22', cloth: '#8a3a24', skin: '#e6b892' }, 'staff', true),
  hero('Tomas Vale', 'Leader', '#2f6fb0', { outfit: 'mail', beard: 'short', hairColor: '#2e2018', cloth: '#2f527a', skin: '#8a5a3c' }, 'spear', true),
  hero('Gerda Cogwell', 'Specialist', '#c09a2e', { build: 'stout', outfit: 'mail', glasses: true, hairColor: '#b8b4aa', cloth: '#7a6230' }, 'crossbow', true),
  hero('Silvain Reed', 'Duelist', '#3f9a6a', { build: 'slim', hair: 'long', beard: 'short', hairColor: '#241a14', cloth: '#245a44' }, 'rapier', true),
  hero('Marn Holloway', 'Warden', '#4aa0a8', { build: 'strong', outfit: 'mail', wears: 'hood', hairColor: '#6a6a68', cloth: '#3a6a70', skin: '#a06a48' }, 'flail', true),
  hero('Wren Ashdown', 'Hunter', '#7aa03a', { build: 'slim', hair: 'long', hairColor: '#5a3a22', cloth: '#4a5a2e' }, 'longbow'),
  hero('Hild Ravenhall', 'Champion', '#5a6a8a', { build: 'huge', outfit: 'mail', hair: 'long', hairColor: '#d8bc72', cloth: '#7a8494', skin: '#e6bc98' }, 'greatsword'),
  hero('Alaric Quill', 'Archmage', '#3f4fc0', { outfit: 'robe', wears: 'hat', beard: 'long', hairColor: '#e0ddd4', cloth: '#2e3a86' }, 'staff', true),
]);

export const CITY_HEROES: readonly Ready[] = embodied([
  hero('Tank Moreno', 'Enforcer', '#d2452f', { build: 'strong', outfit: 'vest', beard: 'short', hairColor: '#221a18', cloth: '#8a3026', skin: '#b07a50' }, 'katana', true, ['steelArm']),
  hero('Pixel', 'Infiltrator', '#35c3d8', { build: 'small', outfit: 'jacket', wears: 'visor', hairColor: '#39c6d6', cloth: '#27375c', skin: '#e8bf9c' }, 'throwingStars'),
  hero('Ada Static', 'Hacker', '#a05ae0', { outfit: 'coat', wears: 'visor', hair: 'long', hairColor: '#1b1820', cloth: '#4a2f70', skin: '#6b452f' }, 'steelPipe', false, ['laptop']),
  hero('Vic Encore', 'Handler', '#e8b02c', { outfit: 'suit', beard: 'short', hairColor: '#c9c9c4', cloth: '#8a6420', skin: '#d9a47a' }, 'shockSpear', true, ['microphone']),
  hero('Bolt Okafor', 'Engineer', '#f07f24', { build: 'stout', outfit: 'vest', hair: 'bald', glasses: true, cloth: '#a8581c', skin: '#4a2f22' }, 'railCarbine', false, ['helperArm']),
  hero('Silk', 'Duelist', '#e0508f', { build: 'slim', outfit: 'jacket', hair: 'long', hairColor: '#e6e2ea', cloth: '#3a2030', skin: '#c99a78' }, 'monowire', false, ['glowArms']),
  hero('Doc Marrow', 'Street Medic', '#3fae8c', { build: 'strong', outfit: 'coat', beard: 'long', glasses: true, hairColor: '#8a8a88', cloth: '#cfd4cc', skin: '#8a5a3c' }, 'shockHammer', true, ['crossLamp']),
  hero('Longshot', 'Hunter', '#8aa63a', { build: 'slim', outfit: 'coat', hair: 'long', hairColor: '#6e3a22', cloth: '#4b5530', skin: '#f0cdb0' }, 'sniperRifle', false, ['redLens']),
  hero('Mama Titan', 'Champion', '#5a78c8', { build: 'huge', outfit: 'vest', hair: 'mohawk', hairColor: '#dcc070', cloth: '#41557e', skin: '#a06a48' }, 'plasmaBlade', false, ['steelArms']),
  hero('Professor Null', 'Master Hacker', '#4a5ae6', { build: 'slim', outfit: 'suit', hair: 'bald', beard: 'long', hairColor: '#e0ddd4', cloth: '#252c5c', skin: '#7a4a30' }, 'steelPipe', false, ['headCables', 'smallScreens']),
]);

export const WEST_HEROES: readonly Ready[] = embodied([
  hero('Big Dolores', 'Brawler', '#c8452f', { build: 'huge', outfit: 'waistcoat', hair: 'long', hairColor: '#7a3a1e', cloth: '#7a3a30', skin: '#d9a47a' }, 'saber', true, ['suspenders']),
  hero('Dusty Malone', 'Gunslinger', '#d8a03a', { build: 'slim', outfit: 'duster', wears: 'wideHat', beard: 'short', hairColor: '#8a5a30', cloth: '#a08458', skin: '#c98f66' }, 'throwingKnives', false, ['bandolier']),
  hero('Madame Zuzu', 'Conjurer', '#a050c8', { outfit: 'suit', hair: 'long', hairColor: '#1b1820', cloth: '#5a2f70', skin: '#6b452f' }, 'cane', false, ['tallHat', 'cards']),
  hero('Amos Bell', 'Sheriff', '#3f78b8', { build: 'strong', outfit: 'waistcoat', wears: 'wideHat', hairColor: '#c9c5ba', cloth: '#34506e', skin: '#5a3826' }, 'pitchfork', true, ['star', 'mustache']),
  hero('Cricket Whitlock', 'Inventor', '#d87f2c', { build: 'slim', outfit: 'waistcoat', hair: 'short', hairColor: '#c8642a', cloth: '#6e5a34', skin: '#f0cdb0' }, 'carbine', false, ['goggles', 'suspenders']),
  hero('Whip Calloway', 'Duelist', '#3f9a7a', { build: 'slim', outfit: 'waistcoat', wears: 'wideHat', hair: 'long', hairColor: '#241a14', cloth: '#28584a', skin: '#a06a48' }, 'whip'),
  hero('Doc Barrow', 'Frontier Doctor', '#4aa8a0', { build: 'stout', outfit: 'suit', beard: 'long', glasses: true, hairColor: '#9a9a96', cloth: '#5a5650', skin: '#e0b090' }, 'pickaxe', false, ['derby', 'doctorBag']),
  hero('Quiet June', 'Hunter', '#8aa63a', { build: 'slim', outfit: 'poncho', wears: 'wideHat', hair: 'long', hairColor: '#1f1a18', cloth: '#5e6a3c', skin: '#b07a50' }, 'longRifle'),
  hero('Granny Thunder', 'Champion', '#6a78b0', { build: 'strong', outfit: 'waistcoat', hair: 'long', glasses: true, hairColor: '#e6e2da', cloth: '#5a5a80', skin: '#e6bc98' }, 'twoManSaw', false, ['bonnet', 'shawl']),
  hero('The Great Fandango', 'Master Conjurer', '#4a5ae0', { outfit: 'suit', hair: 'short', hairColor: '#2a2430', cloth: '#26306e', skin: '#c08a62' }, 'cane', false, ['tallHat', 'mustache', 'cards']),
]);

export const SEA_HEROES: readonly Ready[] = embodied([
  hero('Iron Marge', 'Buccaneer', '#c8452f', { build: 'strong', outfit: 'sailor', hair: 'long', hairColor: '#c8642a', cloth: '#8a3026', skin: '#e2b592' }, 'cutlass', true, ['headscarf', 'shipWheel']),
  hero('Finn Quickwater', 'Scoundrel', '#3f9ab8', { build: 'slim', outfit: 'sailor', hairColor: '#8a5a30', cloth: '#2f5f7a', skin: '#c98f66' }, 'throwingKnives', true, ['shipWheel', 'goldEarring', 'ropeCoil']),
  hero('Coral Nightingale', 'Stormcaller', '#e07a5a', { build: 'slim', outfit: 'robe', hair: 'long', hairColor: '#1b1820', cloth: '#2e6a78', skin: '#8a5a3c' }, 'oar', false, ['shellCrown', 'littleCloud']),
  hero('Pip Hollow', 'Captain', '#d8a03a', { build: 'small', outfit: 'frock', hairColor: '#5a3a22', cloth: '#2f4a86', skin: '#e8bf9c' }, 'boatHook', true, ['tricorn', 'shipWheel']),
  hero('Tilly Tarbucket', 'Shipwright', '#e8902c', { build: 'stout', outfit: 'sailor', hair: 'short', glasses: true, hairColor: '#a8401e', cloth: '#7a6230', skin: '#e6b892' }, 'blunderbuss', false, ['toolBelt', 'knitCap']),
  hero('Dashing Delacroix', 'Duelist', '#a0408a', { build: 'slim', outfit: 'frock', hair: 'long', beard: 'short', hairColor: '#241a14', cloth: '#5a2f5e', skin: '#d9a47a' }, 'rapier', true, ['plumedTricorn', 'mustache', 'shipWheel']),
  hero('Doc Saltwater', "Ship's Surgeon", '#4aa8a0', { build: 'strong', outfit: 'frock', beard: 'long', glasses: true, hairColor: '#c9c5ba', cloth: '#4a5a60', skin: '#a06a48' }, 'ballAndChain', true, ['stainedApron', 'shipWheel']),
  hero('Deadeye Dot', 'Hunter', '#7aa03a', { build: 'slim', outfit: 'sailor', hair: 'long', hairColor: '#e0c070', cloth: '#4e6a34', skin: '#f0cdb0' }, 'giantSlingshot', false, ['eyePatch', 'pistolBelts']),
  hero('Big Bertrand', 'Champion', '#5a78c8', { build: 'huge', outfit: 'sailor', hair: 'bald', beard: 'long', hairColor: '#6e3a22', cloth: '#3a5088', skin: '#c08a62' }, 'frozenSwordfish', false, ['goldChains', 'goldEarring']),
  hero('Old Tempest', 'Master Stormcaller', '#5a6ae0', { outfit: 'frock', hair: 'long', beard: 'long', hairColor: '#e6e2da', cloth: '#2c3666', skin: '#7a4a30' }, 'oar', false, ['littleCloud', 'pistolBelts']),
]);

export const SPACE_HEROES: readonly Ready[] = embodied([
  hero('Orla Ironmoon', 'Star Knight', '#c8452f', { build: 'strong', outfit: 'spacesuit', hair: 'long', hairColor: '#1f1a20', cloth: '#d2d8e2', skin: '#a06a48' }, 'laserSword', true, ['epaulettes', 'energyShield']),
  hero('Zip Calder', 'Smuggler', '#e0a03a', { build: 'slim', outfit: 'flightsuit', hairColor: '#8a4a24', cloth: '#6e4a30', skin: '#e8bf9c' }, 'throwingDiscs', true, ['goggles', 'energyShield']),
  hero('Luma Vey', 'Psychic', '#b05ad0', { build: 'slim', outfit: 'robe', hair: 'long', hairColor: '#d6e6ee', cloth: '#4a3a8a', skin: '#8a5a3c' }, 'gravityStaff', true, ['littlePlanets', 'energyShield']),
  hero('Bram Okoro', 'Captain', '#3f78c8', { outfit: 'uniform', beard: 'short', hairColor: '#1b181e', cloth: '#2f4a86', skin: '#5a3826' }, 'energySpear', true, ['officerCap', 'epaulettes', 'energyShield']),
  hero('Pim Gasket', 'Mechanic', '#e8802c', { build: 'small', outfit: 'spacesuit', glasses: true, hairColor: '#c8642a', cloth: '#d08a3a', skin: '#f0cdb0' }, 'plasmaRifle', true, ['toolBelt', 'serviceArm', 'energyShield']),
  hero('Count Velo', 'Duelist', '#a8305a', { build: 'slim', outfit: 'uniform', hair: 'long', beard: 'short', hairColor: '#c9c5ba', cloth: '#5a2440', skin: '#dcc0b0' }, 'needleBlade', true, ['mustache', 'energyShield']),
  hero('Nurse Tanaka', "Ship's Medic", '#3fae8c', { outfit: 'uniform', hairColor: '#1b181e', cloth: '#dfe6e6', skin: '#e2b592' }, 'cometFlail', true, ['medicPack', 'crossLamp', 'energyShield']),
  hero('Silent Ona', 'Hunter', '#7aa03a', { build: 'slim', outfit: 'flightsuit', hair: 'mohawk', hairColor: '#4ac0b0', cloth: '#48563a', skin: '#6b452f' }, 'longLaser', false, ['redLens', 'neckScarf']),
  hero('Grandpa Gravity', 'Champion', '#5a78c8', { build: 'huge', outfit: 'spacesuit', hair: 'bald', beard: 'long', hairColor: '#f0ede4', cloth: '#6a7cae', skin: '#e0b090' }, 'giantLaserSword', false, ['bubbleHelmet', 'chestPanel']),
  hero('Oona the Endless', 'Master Psychic', '#4a5ae6', { build: 'slim', outfit: 'robe', hair: 'bald', hairColor: '#e0ddd4', cloth: '#252c5c', skin: '#92a8d0' }, 'gravityStaff', true, ['starryShroud', 'littlePlanets', 'energyShield']),
]);

export const FOLK_HEROES: readonly Ready[] = embodied([
  hero('Dona Zefa', 'Cowhand', '#c8452f', { build: 'strong', outfit: 'cowhide', hair: 'long', hairColor: '#2a1c18', cloth: '#9a5e34', skin: '#8a5a3c' }, 'caneCutter', true, ['leatherHat', 'tinVest', 'washboard']),
  hero('Tico Ventania', 'Trickster', '#e8b03a', { build: 'slim', outfit: 'checkered', hairColor: '#1f1916', cloth: '#3f7f6a', skin: '#6b452f' }, 'spinningTops', true, ['plainCap', 'washboard']),
  hero('Grandma Candinha', 'Storyteller', '#9a5ad0', { build: 'small', outfit: 'robe', hair: 'long', hairColor: '#e8e4dc', cloth: '#6a4488', skin: '#c98f66', glasses: true }, 'walkingStick', true, ['shawl', 'garlicBraid', 'washboard']),
  hero('Bento Sanfona', 'Dance Caller', '#3f78c8', { build: 'stout', outfit: 'checkered', hairColor: '#2c1e18', cloth: '#a8433a', skin: '#a06a48' }, 'fishingSpear', true, ['ribbonHat', 'accordion', 'mustache', 'tinVest', 'washboard']),
  hero('Nina Parafuso', 'Tinkerer', '#e8802c', { build: 'slim', outfit: 'checkered', hair: 'short', hairColor: '#7a3a1e', cloth: '#58708e', skin: '#e8bf9c' }, 'bottleRocket', true, ['goggles', 'toolBelt', 'tinVest', 'washboard']),
  hero('Duda Sombrinha', 'Duelist', '#d8488a', { build: 'slim', outfit: 'cowhide', hair: 'mohawk', hairColor: '#241a18', cloth: '#7a3f4c', skin: '#8a5a3c' }, 'umbrella', true, ['neckScarf', 'goldEarring', 'washboard']),
  hero('Tonho Raiz', 'Herb Doctor', '#4f9a58', { build: 'strong', outfit: 'cowhide', beard: 'long', hairColor: '#8a8078', cloth: '#6a6a3e', skin: '#6b452f' }, 'coconutRope', true, ['herbBasket', 'garlicBraid', 'tinVest', 'washboard']),
  hero('Lia Coruja', 'Lookout', '#c09a4a', { build: 'slim', outfit: 'cowhide', hair: 'long', hairColor: '#3a261a', cloth: '#54603c', skin: '#b9805a' }, 'longbow', false, ['littleOwl', 'headscarf']),
  hero('Dona Marlene', 'Champion', '#2f9ab0', { build: 'huge', outfit: 'checkered', hair: 'long', hairColor: '#c9c5ba', cloth: '#2f6a80', skin: '#7a4a30' }, 'canoePaddle', false, ['strawHat', 'tinVest']),
  hero('Mestre Lorota', 'Master Storyteller', '#4a5ae6', { build: 'slim', outfit: 'robe', beard: 'long', hairColor: '#f0ede4', cloth: '#34407e', skin: '#c08a62' }, 'walkingStick', true, ['panama', 'garlicBraid', 'washboard']),
]);

/** In the order of the book: animals, people, the dead, monsters, bosses. */
export const NIGHT_ENEMIES: readonly Ready[] = [
  ...enemies('#8a7a5a', [['Cellar rat', 'cheese-wedge'], ['Raven', 'raven'], ['Fog hound', 'sniffing-dog'], ['Cellar spider', 'hanging-spider'], ['Black goat', 'goat'], ['Tentacle', 'suckered-tentacle'], ['Runaway orangutan', 'banana-peeled']]),
  ...enemies('#a0523a', [['Grave robber', 'hasty-grave'], ['Cult singer', 'sing'], ['Night watchman', 'custodian-helmet'], ['Cult lookout', 'hunter-eyes'], ['Fake medium', 'crystal-ball'], ['Sinister butler', 'bow-tie'], ['Masked guest', 'carnival-mask'], ['Empty armor', 'heavy-helm']]),
  ...enemies('#8f8fa8', [['Porcelain doll', 'matryoshka-dolls'], ['Drowned sailor', 'ship-wreck'], ['Mummy', 'egyptian-urns'], ['Weeping bride', 'tear-tracks'], ['Vampire', 'vampire-dracula']]),
  ...enemies('#5a8a4a', [['Fishling', 'angler-fish'], ['Fish priest', 'octoman'], ['Fish brute', 'anchor'], ['Banshee', 'screaming'], ['Stitched giant', 'frankenstein-creature'], ['Crawling ooze', 'slime'], ['Werewolf', 'moon-claws']]),
  ...enemies('#a03a5a', [['Jack the Ripper', 'cloak-dagger'], ['Dr. Jekyll', 'potion-of-madness'], ['The Great One', 'sunken-eye'], ['Witch in the Walls', 'spooky-house']]),
];

export const NIGHT_HEROES: readonly Ready[] = embodied([
  hero('Nora Grimshaw', 'Survivor', '#c8452f', { build: 'strong', outfit: 'suit', hair: 'long', hairColor: '#8a3a24', cloth: '#6a3a40', skin: '#e8bf9c' }, 'saber', true, ['paddedVest', 'headscarf', 'silverTray']),
  hero('Felix Nightly', 'Cat Burglar', '#e0a03a', { build: 'slim', outfit: 'overcoat', hairColor: '#1b181e', cloth: '#3a3c50', skin: '#8a5a3c' }, 'silverKnives', true, ['flatCap', 'bullLantern', 'silverTray']),
  hero('Ivy Thorne', 'Occultist', '#9a5ad0', { build: 'slim', outfit: 'overcoat', hair: 'long', hairColor: '#241c2a', cloth: '#4c3866', skin: '#d9b49a', glasses: true }, 'shovel', false, ['chainedBook', 'shawl']),
  hero('Barnaby Crane', 'Detective', '#3f78c8', { outfit: 'suit', hairColor: '#6a4a30', cloth: '#6e5a42', skin: '#e0ac86' }, 'pitchfork', true, ['deerstalker', 'mustache', 'paddedVest', 'silverTray']),
  hero('Edith Moth', 'Professor', '#4f9a58', { outfit: 'gown', hair: 'long', hairColor: '#d8d2cc', cloth: '#3f5e4c', skin: '#c98f66', glasses: true }, 'armyRifle', false, ['paddedVest', 'goggles']),
  hero('Vesper Lane', 'Cat Burglar', '#d8488a', { build: 'slim', outfit: 'overcoat', hair: 'short', hairColor: '#c9b48a', cloth: '#5a2c44', skin: '#e2c2aa' }, 'swordCane', true, ['tallHat', 'silverTray']),
  hero('Hattie Graves', 'Night Nurse', '#2f9ab0', { build: 'strong', outfit: 'gown', hairColor: '#1f1916', cloth: '#5c8092', skin: '#6b452f' }, 'crowbar', true, ['nurseCap', 'doctorBag', 'paddedVest', 'silverTray']),
  hero('Silas Fenn', 'Monster Hunter', '#c09a4a', { outfit: 'overcoat', beard: 'short', hairColor: '#8a8078', cloth: '#5a4a36', skin: '#b9805a' }, 'elephantGun', false, ['leatherHat', 'garlicBraid']),
  hero('Mabel Stone', 'Survivor', '#e8802c', { build: 'strong', outfit: 'suit', hair: 'short', hairColor: '#3a261a', cloth: '#58607a', skin: '#a06a48' }, 'museumSword', false, ['paddedVest', 'neckScarf']),
  hero('Osric Hale', 'Master Occultist', '#4a5ae6', { build: 'slim', outfit: 'overcoat', beard: 'long', hairColor: '#e8e4dc', cloth: '#2e3454', skin: '#c08a62' }, 'shovel', false, ['tallHat', 'chainedBook', 'shawl']),
]);

const CASTS: Record<Setting, readonly Ready[]> = { medieval: [...HEROES, ...ENEMIES], cyberpunk: [...CITY_HEROES, ...CITY_ENEMIES], 'wild-west': [...WEST_HEROES, ...WEST_ENEMIES], buccaneering: [...SEA_HEROES, ...SEA_ENEMIES], 'outer-space': [...SPACE_HEROES, ...SPACE_ENEMIES], folclore: [...FOLK_HEROES, ...FOLK_ENEMIES], nightmare: [...NIGHT_HEROES, ...NIGHT_ENEMIES] };
/** By the name in the book, whatever the letters' case, first in this setting. A mercenary is in three of them, and in each somebody else. */
export function readyNamed(name: string, setting: Setting = 'medieval'): Ready | undefined {
  return [CASTS[setting], ...Object.values(CASTS)].flat().find((r) => r.name.toLowerCase() === name.toLowerCase());
}

/** One of them on a square, for a stage's cast. Its picture: `spriteOf(actor, [], null, ready.look, null, undefined, ready.arms)`. */
export const actorOf = ({ name, color, art, look }: Ready, id: string, start: Cell): Actor => ({ id, name, color, art, start, size: 'medium', imageUrl: '', hero: !!look, by: null, health: 4, down: false, dead: false });

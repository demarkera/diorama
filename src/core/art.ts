/**
 * Built-in token art: game-icons.net silhouettes (CC BY 3.0, see public/token-art/CREDITS.md),
 * served from /token-art/<slug>.svg. Creatures are matched by name first, then by type;
 * characters by class. No match means no art, and the token keeps its initials.
 */

/** Name keywords, checked in order: the first whole-word match wins (a trailing "s" is allowed). */
const BY_NAME: [string[], string][] = [
  [['hobgoblin'], 'orc-head'],
  [['bugbear'], 'troll'],
  [['goblin'], 'goblin-head'],
  [['orc', 'half-orc'], 'orc-head'],
  [['werewolf', 'wererat', 'weretiger', 'werebear', 'wereboar'], 'werewolf'],
  [['wolf', 'worg', 'jackal', 'mastiff', 'dog'], 'wolf-head'],
  [['bear', 'owlbear'], 'bear-head'],
  [['wyvern'], 'wyvern'],
  [['dragon', 'wyrmling', 'pseudodragon', 'faerie dragon'], 'dragon-head'],
  [['skeleton', 'minotaur skeleton'], 'skeleton'],
  [['zombie', 'ghoul', 'ghast'], 'shambling-zombie'],
  [['ghost', 'poltergeist'], 'ghost'],
  [['specter', 'wraith', 'shadow', 'banshee', 'will-o’-wisp', "will-o'-wisp", 'wight'], 'spectre'],
  [['bat'], 'bat'],
  [['vampire'], 'vampire-dracula'],
  [['mummy'], 'mummy-head'],
  [['lich'], 'skull-staff'],
  [['spider', 'ettercap', 'phase spider'], 'spider-alt'],
  [['rat'], 'rat'],
  [['sea serpent'], 'sea-serpent'],
  [['snake', 'serpent', 'constrictor', 'viper', 'naga'], 'snake-tongue'],
  [['scorpion'], 'scorpion'],
  [['crab'], 'crab'],
  [['shark', 'killer whale'], 'shark-jaws'],
  [['octopus'], 'octopus'],
  [['squid', 'kraken'], 'squid'],
  [['frog', 'toad'], 'frog'],
  [['boar'], 'boar'],
  [['horse', 'pony', 'warhorse', 'mule', 'camel', 'nightmare'], 'horse-head'],
  [['deer', 'elk', 'stag'], 'deer-head'],
  [['goat'], 'goat'],
  [['lion'], 'lion'],
  [['tiger'], 'tiger-head'],
  [['panther', 'leopard', 'cat', 'saber-toothed tiger', 'displacer beast'], 'saber-toothed-cat-head'],
  [['eagle', 'hawk', 'vulture', 'griffon', 'roc', 'raven', 'blood hawk'], 'eagle-head'],
  [['owl'], 'barn-owl'],
  [['hyena', 'gnoll'], 'hyena-head'],
  [['elephant', 'mammoth'], 'elephant-head'],
  [['tyrannosaurus', 'triceratops', 'allosaurus', 'ankylosaurus', 'plesiosaurus', 'pteranodon', 'dinosaur'], 'dinosaur-rex'],
  [['kenku'], 'kenku-head'],
  [['kobold', 'lizardfolk', 'lizard', 'crocodile', 'troglodyte', 'salamander'], 'lizardman'],
  [['medusa'], 'medusa-head'],
  [['minotaur'], 'minotaur'],
  [['centaur'], 'centaur'],
  [['harpy'], 'harpy'],
  [['gargoyle'], 'gargoyle'],
  [['hydra'], 'hydra'],
  [['cyclops'], 'cyclops'],
  [['unicorn'], 'unicorn'],
  [['pegasus'], 'pegasus'],
  [['merfolk', 'merrow', 'sahuagin'], 'mermaid'],
  [['golem'], 'golem-head'],
  [['animated armor', 'flying sword', 'homunculus', 'shield guardian'], 'robot-golem'],
  [['ooze', 'pudding', 'jelly', 'gelatinous cube'], 'slime'],
  [['imp', 'quasit'], 'imp'],
  [['devil', 'demon', 'balor', 'pit fiend', 'succubus', 'incubus', 'hell hound', 'rakshasa', 'night hag'], 'devil-mask'],
  [['deva', 'planetar', 'solar', 'couatl'], 'angel-wings'],
  [['sprite', 'pixie', 'dryad', 'satyr'], 'fairy'],
  [['fire elemental', 'fire snake', 'azer', 'efreeti', 'magmin', 'flameskull'], 'fire-silhouette'],
  [['elemental', 'djinni', 'invisible stalker', 'mephit'], 'magic-swirl'],
  [['troll'], 'troll'],
  [['ogre', 'oni'], 'ogre'],
  [['giant', 'ettin', 'cyclops'], 'giant'],
  [['treant', 'shrub', 'blight', 'awakened tree'], 'tree-face'],
  [['shrieker', 'violet fungus', 'myconid'], 'mushrooms'],
  [['beholder', 'spectator', 'gas spore'], 'evil-eyes'],
  [['aboleth', 'mind flayer', 'chuul', 'otyugh', 'gibbering mouther', 'cloaker'], 'brain-tentacle'],
  [['cult fanatic', 'cultist'], 'cultist'],
  [['bandit', 'thug', 'pirate'], 'bandit'],
  [['knight', 'gladiator'], 'black-knight-helm'],
  [['guard', 'soldier', 'veteran', 'berserker', 'tribal warrior', 'scout'], 'brutal-helm'],
  [['mage', 'archmage', 'priest', 'acolyte', 'druid', 'hag', 'sea hag', 'green hag'], 'wizard-face'],
  [['assassin', 'spy'], 'hooded-assassin'],
  [['commoner', 'noble'], 'cowled'],
];

const BY_TYPE: [string, string][] = [
  ['aberration', 'brain-tentacle'],
  ['beast', 'paw-print'],
  ['celestial', 'angel-wings'],
  ['construct', 'robot-golem'],
  ['dragon', 'dragon-head'],
  ['elemental', 'magic-swirl'],
  ['fey', 'fairy'],
  ['fiend', 'devil-mask'],
  ['giant', 'giant'],
  ['humanoid', 'cowled'],
  ['monstrosity', 'hydra'],
  ['ooze', 'slime'],
  ['plant', 'tree-face'],
  ['undead', 'death-skull'],
];

const BY_CLASS: Record<string, string> = {
  barbarian: 'barbarian',
  bard: 'lyre',
  cleric: 'holy-symbol',
  druid: 'oak-leaf',
  fighter: 'crossed-swords',
  monk: 'monk-face',
  paladin: 'templar-shield',
  ranger: 'archer',
  rogue: 'hooded-assassin',
  sorcerer: 'fire-ray',
  warlock: 'warlock-hood',
  wizard: 'wizard-face',
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAME_RULES = BY_NAME.map(([words, art]) => ({ re: new RegExp(`(^|[^a-z])(${words.map(escape).join('|')})s?($|[^a-z])`, 'i'), art }));

/** Art for a creature from its stat-block name and type ("swarm of Tiny beasts" counts as beast). */
export function creatureArt(name: string, type: string): string | null {
  // "Giant" in front of an animal is only its size: a Giant badger is no giant, a Giant king is one.
  const animal = name.replace(/^\s*giant\s+(?!(of|the|king|queen|prince|princess|lord|lady|chief|chieftain|warrior|shaman|guard|elder|child|mother|father|boss|leader|hunter|mage|witch|priest)\b)(?=[a-z])/i, '');
  for (const rule of NAME_RULES) if (rule.re.test(animal)) return rule.art;
  const t = type.toLowerCase();
  for (const [key, art] of BY_TYPE) if (new RegExp(`\\b${key}s?\\b`).test(t)) return art;
  return null;
}

/** A Crit and Run enemy's picture has its own background and fills the token; the rest are silhouettes on the token's color. */
export const isFullPicture = (art: string) => art.startsWith('enemies/');

/** Art for a character from their first class. */
export function classArt(className: string): string | null {
  return BY_CLASS[className.trim().toLowerCase()] ?? null;
}

/** Every slug this module can return: each must have a file in public/token-art. */
export const ALL_ART = [...new Set([...BY_NAME.map(([, a]) => a), ...BY_TYPE.map(([, a]) => a), ...Object.values(BY_CLASS)])];

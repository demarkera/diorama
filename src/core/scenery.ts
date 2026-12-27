/**
 * What the game master builds on a map: things (trees, walls, tables) and the ground under them, one of each to a square.
 * And the lie of the land: how high it is and where it is difficult. The flat map shows it from above and the 3D view
 * stands it up, both from this. Walls and shut doors stop the players' moves (walls.ts), and what a move
 * costs in D&D reads `rough` (terrain.ts). Nothing here gives cover.
 */
import type { FogMask, FogRect } from './cells.js';
import { colorsLetter, colorsOf, type Colors } from './colors.js';
import { isOwn, largeLetter, largeSize, LONGEST, pieceOf, type Large, type Piece, type Turn } from './large.js';

/** How a thing is in 3D, in squares: raised from the ground, a picture that stands up (`joins`: along what it touches), or flat on the ground. */
type Stands = { block: number; side?: Side } | { tall: number; joins?: true } | { flat: true };
/** The sides of what is raised; without one they have the colour of its edge. */
export const SIDES = ['brick', 'books', 'planks', 'rock', 'timber', 'ashlar', 'concrete', 'steel', 'bar', 'ribbed', 'glass', 'boards', 'hull', 'bamboo', 'panels', 'painted', 'mud', 'soot', 'wallpaper'] as const;
export type Side = (typeof SIDES)[number];
/** What a thing is: each a part of the Build palette. */
export const KINDS = ['Architecture', 'Furniture', 'Storage', 'Decor', 'Lights', 'Outdoors', 'Vehicles', 'Critters', 'Townsfolk'] as const;
export type Kind = (typeof KINDS)[number];
/** Where it is found: the palette shows only those on request. */
export const TAGS = ['Dungeon', 'Tavern', 'Castle', 'Town', 'Wilds', "Wizard's lab", 'Library', 'Throne room', 'Guard house', 'Arena', 'River', 'Market', 'Temple', 'Harbor', 'Graveyard', 'Camp', 'Mine', 'Sewer', 'City', 'Bar', 'Lab', 'Server room', 'Old West', 'Saloon', 'Railway', 'Desert', 'Ship', 'Island', 'Sea cave', 'Space station', 'Starship', 'Alien planet', 'Festival', 'Ranch', 'Rainforest', "Witch's cave", 'Foggy street', 'Haunted house', 'Cult cellar', 'Theater', 'Night fair', 'Mad laboratory'] as const;
export type Tag = (typeof TAGS)[number];
interface ThingInfo {
  /** Its squares in `things`, where nobody turned it. */
  letter: string;
  name: string;
  kind: Kind;
  tags: readonly Tag[];
  stands: Stands;
  /** Gives light: how much, 0 to 1, and how high up. `tall`: its flame, in squares, where that is a small one. `glow`: it shines in this color, and nothing burns. */
  fire?: { power: number; z: number; tall?: number; glow?: string };
}

const list = <T extends Record<string, ThingInfo>>(things: T): { readonly [K in keyof T]: ThingInfo } => things;
export const THINGS = list({
  tree: { letter: 't', name: 'Tree', kind: 'Outdoors', tags: ['Town', 'Wilds', 'River', 'Graveyard', 'Camp', 'Festival', 'Ranch', 'Rainforest'], stands: { tall: 3.2 } },
  pine: { letter: 'p', name: 'Pine', kind: 'Outdoors', tags: ['Wilds', 'Camp'], stands: { tall: 3.6 } },
  deadTree: { letter: 'd', name: 'Dead tree', kind: 'Outdoors', tags: ['Wilds', 'River', 'Graveyard', 'Old West', 'Desert', 'Rainforest', 'Foggy street'], stands: { tall: 2.8 } },
  bush: { letter: 'b', name: 'Bush', kind: 'Outdoors', tags: ['Town', 'Wilds', 'River', 'Graveyard', 'Camp', 'Old West', 'Island', 'Ranch', 'Rainforest'], stands: { tall: 0.85 } },
  rock: { letter: 'r', name: 'Rock', kind: 'Outdoors', tags: ['Dungeon', 'Wilds', 'River', 'Camp', 'Mine', 'Old West', 'Desert', 'Island', 'Sea cave', 'Alien planet', 'Ranch', 'Rainforest', "Witch's cave"], stands: { tall: 0.55 } },
  boulder: { letter: 'o', name: 'Boulder', kind: 'Outdoors', tags: ['Dungeon', 'Wilds', 'River', 'Mine', 'Camp', 'Old West', 'Desert', 'Island', 'Sea cave', 'Alien planet', 'Rainforest', "Witch's cave"], stands: { tall: 1.15 } },
  grass: { letter: 'g', name: 'Tall grass', kind: 'Outdoors', tags: ['Wilds', 'River', 'Graveyard', 'Camp', 'Desert', 'Island', 'Ranch', 'Rainforest'], stands: { tall: 0.7 } },
  stump: { letter: 's', name: 'Stump', kind: 'Outdoors', tags: ['Wilds', 'River', 'Camp', 'Old West', 'Island', 'Ranch', 'Rainforest'], stands: { tall: 0.45 } },
  campfire: { letter: 'f', name: 'Campfire', kind: 'Lights', tags: ['Wilds', 'River', 'Camp', 'Old West', 'Desert', 'Island', 'Festival', 'Rainforest'], stands: { tall: 0.35 }, fire: { power: 0.7, z: 0.08 } },
  wall: { letter: 'W', name: 'Brick wall', kind: 'Architecture', tags: ['Dungeon', 'Town', 'Library', "Wizard's lab", 'Arena', 'Sewer', 'Cult cellar', 'Mad laboratory'], stands: { block: 2.6, side: 'brick' } },
  doorway: { letter: 'D', name: 'Doorway', kind: 'Architecture', tags: ['Dungeon', 'Tavern', 'Castle', 'Town', 'Temple', 'Sewer', 'Old West', 'Ship', 'Space station', 'Starship', 'Ranch', "Witch's cave", 'Cult cellar', 'Haunted house'], stands: { tall: 2.6, joins: true } },
  pillar: { letter: 'P', name: 'Pillar', kind: 'Architecture', tags: ['Dungeon', 'Castle', 'Throne room', 'Library', 'Temple', 'Cult cellar', 'Theater'], stands: { block: 2.6, side: 'brick' } },
  fence: { letter: 'F', name: 'Fence', kind: 'Architecture', tags: ['Town', 'Wilds', 'Market', 'Camp', 'Old West', 'Railway', 'Festival', 'Ranch'], stands: { tall: 0.75, joins: true } },
  table: { letter: 'T', name: 'Table', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', 'Guard house', 'Library', 'Ship', 'Space station', 'Starship', 'Festival', 'Ranch', "Witch's cave", 'Haunted house', 'Mad laboratory'], stands: { block: 0.42 } },
  chair: { letter: 'C', name: 'Chair', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', 'Library', 'Guard house', 'Saloon', 'Ship', 'Space station', 'Festival', 'Ranch', "Witch's cave", 'Haunted house', 'Mad laboratory'], stands: { tall: 0.8 } },
  barrel: { letter: 'B', name: 'Barrel', kind: 'Storage', tags: ['Dungeon', 'Tavern', 'Town', 'Guard house', 'Market', 'Harbor', 'Mine', 'Camp', 'City', 'Old West', 'Saloon', 'Railway', 'Ship', 'Festival', 'Ranch', "Witch's cave", 'Cult cellar', 'Foggy street'], stands: { tall: 0.7 } },
  crate: { letter: 'X', name: 'Crate', kind: 'Storage', tags: ['Dungeon', 'Tavern', 'Town', 'Market', 'Harbor', 'Mine', 'Camp', 'City', 'Old West', 'Saloon', 'Railway', 'Ship', 'Space station', 'Starship', 'Alien planet', 'Festival', 'Ranch', "Witch's cave", 'Foggy street', 'Theater'], stands: { block: 0.6, side: 'planks' } },
  chest: { letter: 'H', name: 'Chest', kind: 'Storage', tags: ['Dungeon', 'Tavern', 'Castle', "Wizard's lab", 'Throne room', 'Harbor', 'Camp', 'Ship', 'Sea cave', "Witch's cave", 'Haunted house'], stands: { tall: 0.55 } },
  shelf: { letter: 'K', name: 'Bookshelf', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', "Wizard's lab", 'Library', 'Haunted house', 'Mad laboratory'], stands: { block: 1.7, side: 'books' } },
  statue: { letter: 'S', name: 'Statue', kind: 'Decor', tags: ['Dungeon', 'Castle', 'Town', 'Throne room', 'Temple', 'Graveyard', 'Haunted house'], stands: { tall: 1.9 } },
  brazier: { letter: 'R', name: 'Brazier', kind: 'Lights', tags: ['Dungeon', 'Castle', 'Throne room', 'Arena', 'Temple', 'Camp', "Witch's cave"], stands: { tall: 0.95 }, fire: { power: 0.6, z: 0.8 } },
  caveWall: { letter: 'w', name: 'Cave wall', kind: 'Architecture', tags: ['Dungeon', 'Wilds', 'Mine', 'Desert', 'Sea cave', 'Alien planet', "Witch's cave"], stands: { block: 2.6, side: 'rock' } },
  timberWall: { letter: 'm', name: 'Timber wall', kind: 'Architecture', tags: ['Tavern', 'Town', 'Guard house', 'Market', 'Harbor'], stands: { block: 2.6, side: 'timber' } },
  castleWall: { letter: 'c', name: 'Castle wall', kind: 'Architecture', tags: ['Castle', 'Throne room', 'Guard house', 'Temple', 'Graveyard', 'Cult cellar'], stands: { block: 3.2, side: 'ashlar' } },
  battlement: { letter: 'n', name: 'Battlement', kind: 'Architecture', tags: ['Castle', 'Guard house'], stands: { block: 0.6, side: 'ashlar' } },
  door: { letter: 'O', name: 'Door', kind: 'Architecture', tags: ['Dungeon', 'Tavern', 'Castle', 'Town', "Wizard's lab", 'Library', 'Throne room', 'Guard house', 'Temple', 'Graveyard', 'Harbor', 'Sewer', 'City', 'Bar', 'Lab', 'Server room', 'Old West', 'Saloon', 'Railway', 'Ship', 'Island', 'Space station', 'Starship', 'Ranch', "Witch's cave", 'Foggy street', 'Haunted house', 'Cult cellar', 'Theater', 'Mad laboratory'], stands: { tall: 2.6, joins: true } },
  portcullis: { letter: 'G', name: 'Portcullis', kind: 'Architecture', tags: ['Dungeon', 'Castle', 'Guard house', 'Arena'], stands: { tall: 2.6, joins: true } },
  stairs: { letter: 'u', name: 'Stairs', kind: 'Architecture', tags: ['Dungeon', 'Tavern', 'Castle', 'Town', 'Temple', 'Sewer', 'Harbor', 'City', 'Bar', 'Lab', 'Server room', 'Old West', 'Saloon', 'Ship', 'Space station', 'Haunted house', 'Cult cellar', 'Theater', 'Mad laboratory'], stands: { flat: true } },
  trapdoor: { letter: 'v', name: 'Trapdoor', kind: 'Architecture', tags: ['Dungeon', 'Tavern', 'Harbor', 'Sewer', 'City', 'Old West', 'Ship', 'Haunted house', 'Theater'], stands: { flat: true } },
  bones: { letter: 'x', name: 'Bones', kind: 'Decor', tags: ['Dungeon', 'Wilds', 'Arena', "Wizard's lab", 'Sewer', 'Graveyard', 'Desert', 'Island', 'Sea cave', 'Alien planet', "Witch's cave"], stands: { flat: true } },
  stalagmites: { letter: 'a', name: 'Stalagmites', kind: 'Outdoors', tags: ['Dungeon', 'Mine', 'Sea cave', 'Alien planet', "Witch's cave"], stands: { tall: 1.3 } },
  torch: { letter: 'i', name: 'Torch', kind: 'Lights', tags: ['Dungeon', 'Castle', 'Guard house', 'Arena', 'Mine', 'Sewer', 'Old West', 'Sea cave', 'Festival', "Witch's cave"], stands: { tall: 1.45 }, fire: { power: 0.5, z: 1.3, tall: 0.5 } },
  cage: { letter: 'E', name: 'Cage', kind: 'Decor', tags: ['Dungeon', 'Town', "Wizard's lab", 'Arena', 'Market', 'Lab', "Witch's cave", 'Mad laboratory', 'Night fair'], stands: { tall: 1.5 } },
  sarcophagus: { letter: 'Q', name: 'Sarcophagus', kind: 'Decor', tags: ['Dungeon', 'Temple', 'Graveyard'], stands: { block: 0.5, side: 'ashlar' } },
  altar: { letter: 'A', name: 'Altar', kind: 'Decor', tags: ['Dungeon', 'Castle', 'Temple', 'Cult cellar'], stands: { block: 0.6, side: 'ashlar' } },
  counter: { letter: 'U', name: 'Counter', kind: 'Furniture', tags: ['Tavern', 'Town', 'Saloon'], stands: { block: 0.6, side: 'planks' } },
  roundTable: { letter: 'q', name: 'Round table', kind: 'Furniture', tags: ['Tavern', 'Bar', 'Saloon', 'Haunted house', 'Theater'], stands: { tall: 0.6 } },
  stool: { letter: 'e', name: 'Stool', kind: 'Furniture', tags: ['Tavern', 'Town', 'Guard house', 'Bar', 'Saloon', 'Ship', 'Space station', 'Festival', 'Ranch'], stands: { tall: 0.42 } },
  kegs: { letter: 'k', name: 'Kegs', kind: 'Storage', tags: ['Tavern', 'Harbor', 'Bar', 'Saloon', 'Ship'], stands: { tall: 1.15 } },
  hearth: { letter: 'h', name: 'Hearth', kind: 'Lights', tags: ['Tavern', 'Castle', 'Town', 'Saloon', 'Haunted house'], stands: { tall: 1.9 }, fire: { power: 0.7, z: 0.12, tall: 0.55 } },
  wardrobe: { letter: 'j', name: 'Wardrobe', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', 'Old West', 'Saloon', 'Haunted house', 'Theater'], stands: { tall: 1.6 } },
  candles: { letter: 'l', name: 'Candles', kind: 'Lights', tags: ['Dungeon', 'Tavern', 'Castle', "Wizard's lab", 'Library', 'Temple', 'Graveyard', 'Saloon', "Witch's cave", 'Haunted house', 'Cult cellar'], stands: { tall: 0.5 }, fire: { power: 0.25, z: 0.42, tall: 0.2 } },
  throne: { letter: 'N', name: 'Throne', kind: 'Furniture', tags: ['Castle', 'Throne room'], stands: { tall: 1.7 } },
  banner: { letter: 'z', name: 'Banner', kind: 'Decor', tags: ['Castle', 'Town', 'Throne room', 'Arena', 'Temple', 'Camp'], stands: { tall: 2.2 } },
  armor: { letter: 'M', name: 'Suit of armor', kind: 'Decor', tags: ['Castle', 'Throne room', 'Guard house', 'Haunted house'], stands: { tall: 1.25 } },
  weaponRack: { letter: 'Y', name: 'Weapon rack', kind: 'Storage', tags: ['Dungeon', 'Castle', 'Town', 'Guard house', 'Arena', 'Camp'], stands: { tall: 1.1 } },
  fountain: { letter: 'y', name: 'Fountain', kind: 'Decor', tags: ['Castle', 'Town', 'Market'], stands: { tall: 1.1 } },
  candelabra: { letter: 'J', name: 'Candelabra', kind: 'Lights', tags: ['Castle', "Wizard's lab", 'Throne room', 'Temple', 'Haunted house', 'Theater'], stands: { tall: 1.35 }, fire: { power: 0.4, z: 1.22, tall: 0.24 } },
  handcart: { letter: '1', name: 'Handcart', kind: 'Vehicles', tags: ['Town', 'Wilds', 'Market', 'Mine', 'Harbor', 'Camp', 'Old West', 'Festival', 'Ranch'], stands: { tall: 1 } },
  wheelbarrow: { letter: '2', name: 'Wheelbarrow', kind: 'Vehicles', tags: ['Town', 'Mine', 'Graveyard', 'Old West', 'Ranch'], stands: { tall: 0.7 } },
  mineCart: { letter: '3', name: 'Mine cart', kind: 'Vehicles', tags: ['Dungeon', 'Mine'], stands: { tall: 0.8 } },
  rowboat: { letter: '4', name: 'Rowing boat', kind: 'Vehicles', tags: ['Town', 'Wilds', 'River', 'Harbor', 'Ship', 'Island', 'Sea cave', 'Rainforest'], stands: { tall: 0.6 } },
  sled: { letter: '5', name: 'Sled', kind: 'Vehicles', tags: ['Wilds'], stands: { tall: 0.6 } },
  rat: { letter: '6', name: 'Rat', kind: 'Critters', tags: ['Dungeon', 'Tavern', 'Town', 'Sewer', 'Harbor', 'Mine', 'City', 'Ship', 'Starship', 'Foggy street', 'Cult cellar', 'Mad laboratory'], stands: { tall: 0.3 } },
  cat: { letter: '7', name: 'Cat', kind: 'Critters', tags: ['Tavern', 'Town', "Wizard's lab", 'Library', 'Market', 'Harbor', 'City', 'Saloon', 'Ship', 'Starship', "Witch's cave", 'Foggy street', 'Haunted house'], stands: { tall: 0.5 } },
  dog: { letter: '8', name: 'Dog', kind: 'Critters', tags: ['Tavern', 'Castle', 'Town', 'Guard house', 'Market', 'Camp', 'City', 'Old West', 'Festival', 'Ranch'], stands: { tall: 0.75 } },
  chicken: { letter: '9', name: 'Chicken', kind: 'Critters', tags: ['Tavern', 'Town', 'Market', 'Old West', 'Ranch'], stands: { tall: 0.5 } },
  pig: { letter: '0', name: 'Pig', kind: 'Critters', tags: ['Town', 'Ranch'], stands: { tall: 0.65 } },
  sheep: { letter: 'I', name: 'Sheep', kind: 'Critters', tags: ['Town', 'Wilds', 'Market'], stands: { tall: 0.75 } },
  // From here on letters with accents: the plain ones are used up.
  rabbit: { letter: 'À', name: 'Rabbit', kind: 'Critters', tags: ['Town', 'Wilds'], stands: { tall: 0.45 } },
  cow: { letter: 'L', name: 'Cow', kind: 'Critters', tags: ['Town', 'Wilds', 'Old West', 'Ranch'], stands: { tall: 1.1 } },
  horse: { letter: 'V', name: 'Horse', kind: 'Critters', tags: ['Castle', 'Town', 'Wilds', 'Market', 'Camp', 'Old West', 'Ranch'], stands: { tall: 1.45 } },
  crow: { letter: 'Z', name: 'Crow', kind: 'Critters', tags: ['Castle', 'Town', 'Wilds', 'Graveyard', 'Desert', "Witch's cave", 'Foggy street'], stands: { tall: 0.4 } },
  frog: { letter: '+', name: 'Frog', kind: 'Critters', tags: ['Wilds', 'River', 'Sewer', 'Island', 'Rainforest', "Witch's cave"], stands: { tall: 0.3 } },
  snake: { letter: '~', name: 'Snake', kind: 'Critters', tags: ['Dungeon', 'Wilds', 'Sewer', 'Old West', 'Desert', 'Island', 'Rainforest', "Witch's cave"], stands: { flat: true } },
  spider: { letter: '*', name: 'Spider', kind: 'Critters', tags: ['Dungeon', 'Wilds', 'Mine', 'Sewer', 'Rainforest', 'Haunted house', 'Cult cellar'], stands: { tall: 0.5 } },
  alchemy: { letter: 'Á', name: 'Alchemy table', kind: 'Furniture', tags: ["Wizard's lab", "Witch's cave", 'Mad laboratory'], stands: { block: 0.42 } },
  desk: { letter: 'Â', name: 'Desk', kind: 'Furniture', tags: ['Castle', 'Town', "Wizard's lab", 'Library', 'Old West', 'Railway', 'Haunted house', 'Mad laboratory'], stands: { block: 0.42 } },
  fruit: { letter: 'Ã', name: 'Crate of fruit', kind: 'Storage', tags: ['Town', 'Market', 'Festival'], stands: { block: 0.45, side: 'planks' } },
  cauldron: { letter: 'Ä', name: 'Cauldron', kind: 'Decor', tags: ['Dungeon', "Wizard's lab", 'Camp', "Witch's cave"], stands: { tall: 0.8 } },
  magicCircle: { letter: 'Å', name: 'Magic circle', kind: 'Decor', tags: ['Dungeon', "Wizard's lab", 'Temple', "Witch's cave", 'Cult cellar'], stands: { flat: true } },
  crystalBall: { letter: 'Æ', name: 'Crystal ball', kind: 'Decor', tags: ["Wizard's lab", "Witch's cave", 'Night fair'], stands: { tall: 1 } },
  telescope: { letter: 'Ç', name: 'Telescope', kind: 'Decor', tags: ["Wizard's lab", 'Library', 'Mad laboratory'], stands: { tall: 1.4 } },
  globe: { letter: 'È', name: 'Globe', kind: 'Decor', tags: ['Castle', "Wizard's lab", 'Library', 'Haunted house'], stands: { tall: 1 } },
  crystals: { letter: 'É', name: 'Crystals', kind: 'Outdoors', tags: ['Dungeon', "Wizard's lab", 'Mine', 'Sea cave', 'Alien planet', "Witch's cave"], stands: { tall: 1.1 } },
  lectern: { letter: 'Ê', name: 'Lectern', kind: 'Furniture', tags: ['Castle', "Wizard's lab", 'Library', 'Temple', 'Cult cellar', 'Theater'], stands: { tall: 1.1 } },
  books: { letter: 'Ë', name: 'Pile of books', kind: 'Decor', tags: ["Wizard's lab", 'Library', "Witch's cave", 'Haunted house', 'Mad laboratory'], stands: { tall: 0.45 } },
  armchair: { letter: 'Ì', name: 'Armchair', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Library', 'Bar', 'Saloon', 'Haunted house'], stands: { tall: 1 } },
  ladder: { letter: 'Í', name: 'Ladder', kind: 'Architecture', tags: ['Dungeon', 'Town', 'Library', 'Mine', 'Sewer', 'City', 'Old West', 'Desert', 'Ship', 'Starship'], stands: { tall: 2 } },
  plant: { letter: 'Î', name: 'Potted plant', kind: 'Decor', tags: ['Castle', 'Town', 'Library', 'Throne room', 'City', 'Bar', 'Lab', 'Saloon'], stands: { tall: 1 } },
  urn: { letter: 'Ï', name: 'Urn', kind: 'Decor', tags: ['Dungeon', 'Castle', 'Throne room', 'Market', 'Temple', 'Graveyard'], stands: { tall: 0.85 } },
  dummy: { letter: 'Ð', name: 'Training dummy', kind: 'Decor', tags: ['Castle', 'Guard house', 'Arena'], stands: { tall: 1.35 } },
  target: { letter: 'Ñ', name: 'Archery target', kind: 'Decor', tags: ['Castle', 'Guard house', 'Arena', 'Old West'], stands: { tall: 1.15 } },
  bell: { letter: 'Ò', name: 'Alarm bell', kind: 'Decor', tags: ['Castle', 'Town', 'Guard house', 'Temple', 'Harbor', 'Old West', 'Railway', 'Ship'], stands: { tall: 1.7 } },
  bars: { letter: 'Ó', name: 'Cell bars', kind: 'Architecture', tags: ['Dungeon', 'Castle', 'Guard house', 'Arena', 'Sewer', 'Lab', 'Old West', 'Sea cave', 'Space station', 'Starship', 'Mad laboratory'], stands: { tall: 2.1, joins: true } },
  blood: { letter: 'Ô', name: 'Blood', kind: 'Decor', tags: ['Dungeon', 'Arena'], stands: { flat: true } },
  spikes: { letter: 'Õ', name: 'Spiked barricade', kind: 'Architecture', tags: ['Castle', 'Guard house', 'Arena', 'Camp'], stands: { tall: 0.75 } },
  spectators: { letter: 'Ö', name: 'Spectators', kind: 'Decor', tags: ['Arena'], stands: { tall: 1.7 } },
  reeds: { letter: 'Ø', name: 'Reeds', kind: 'Outdoors', tags: ['Wilds', 'River', 'Rainforest'], stands: { tall: 1.1 } },
  log: { letter: 'Ù', name: 'Fallen log', kind: 'Outdoors', tags: ['Wilds', 'River', 'Camp', 'Old West', 'Desert', 'Island', 'Rainforest'], stands: { tall: 0.5 } },
  lilies: { letter: 'Ú', name: 'Water lilies', kind: 'Outdoors', tags: ['Wilds', 'River', 'Rainforest'], stands: { flat: true } },
  signpost: { letter: 'Û', name: 'Signpost', kind: 'Outdoors', tags: ['Town', 'Wilds', 'River', 'Market', 'Graveyard', 'Old West', 'Railway', 'Festival'], stands: { tall: 1.4 } },
  sacks: { letter: 'Ü', name: 'Sacks', kind: 'Storage', tags: ['Tavern', 'Town', 'Guard house', 'Market', 'Harbor', 'Camp', 'Old West', 'Railway', 'Ship', 'Festival', 'Ranch'], stands: { tall: 0.7 } },
  well: { letter: 'Ý', name: 'Well', kind: 'Outdoors', tags: ['Town', 'Market', 'Old West', 'Ranch'], stands: { tall: 1.45 } },
  baskets: { letter: 'Þ', name: 'Baskets', kind: 'Storage', tags: ['Town', 'Market', 'Harbor', 'Old West', 'Festival', 'Ranch'], stands: { tall: 0.55 } },
  lampPost: { letter: 'ß', name: 'Street lamp', kind: 'Lights', tags: ['Town', 'Market', 'Harbor', 'Old West', 'Railway', 'Festival', 'Foggy street', 'Night fair'], stands: { tall: 2.3 }, fire: { power: 0.5, z: 1.84, tall: 0.24 } },
  flowers: { letter: 'à', name: 'Flowers', kind: 'Outdoors', tags: ['Town', 'Wilds', 'Market', 'Graveyard', 'Temple', 'Festival', 'Rainforest'], stands: { tall: 0.45 } },
  hay: { letter: 'á', name: 'Haystack', kind: 'Outdoors', tags: ['Town', 'Wilds', 'Market', 'Old West', 'Festival', 'Ranch'], stands: { tall: 0.95 } },
  // People to look at. Who moves, talks or fights is somebody of the game's own.
  guard: { letter: 'å', name: 'Town guard', kind: 'Townsfolk', tags: ['Castle', 'Town', 'Throne room', 'Guard house', 'Market', 'Festival'], stands: { tall: 1.3 } },
  merchant: { letter: 'æ', name: 'Merchant', kind: 'Townsfolk', tags: ['Town', 'Market', 'Harbor', 'Railway'], stands: { tall: 1.3 } },
  clerk: { letter: 'ç', name: 'Clerk', kind: 'Townsfolk', tags: ['Castle', 'Town', 'Library', 'Guard house', 'Railway'], stands: { tall: 1.3 } },
  priest: { letter: 'è', name: 'Priest', kind: 'Townsfolk', tags: ['Castle', 'Town', 'Temple', 'Graveyard', 'Old West'], stands: { tall: 1.3 } },
  townsman: { letter: 'é', name: 'Townsman', kind: 'Townsfolk', tags: ['Tavern', 'Town', 'Arena', 'Market', 'Old West'], stands: { tall: 1.3 } },
  townswoman: { letter: 'ê', name: 'Townswoman', kind: 'Townsfolk', tags: ['Tavern', 'Town', 'Arena', 'Market', 'Old West'], stands: { tall: 1.3 } },
  child: { letter: 'ë', name: 'Child', kind: 'Townsfolk', tags: ['Town', 'Market', 'Old West', 'Festival', 'Night fair'], stands: { tall: 0.85 } },
  farmer: { letter: 'ì', name: 'Farmer', kind: 'Townsfolk', tags: ['Town', 'Wilds', 'Market', 'Old West', 'Ranch'], stands: { tall: 1.3 } },
  blacksmith: { letter: 'í', name: 'Blacksmith', kind: 'Townsfolk', tags: ['Castle', 'Town', 'Market', 'Old West'], stands: { tall: 1.3 } },
  innkeeper: { letter: 'î', name: 'Innkeeper', kind: 'Townsfolk', tags: ['Tavern', 'Saloon'], stands: { tall: 1.3 } },
  noble: { letter: 'ï', name: 'Noble', kind: 'Townsfolk', tags: ['Castle', 'Throne room', 'Arena', 'Theater'], stands: { tall: 1.3 } },
  minstrel: { letter: 'ð', name: 'Minstrel', kind: 'Townsfolk', tags: ['Tavern', 'Castle', 'Town', 'Market', 'Saloon', 'Festival', 'Theater', 'Night fair'], stands: { tall: 1.3 } },
  // The places after the first twelve.
  font: { letter: 'ñ', name: 'Holy water font', kind: 'Decor', tags: ['Temple'], stands: { tall: 1 } },
  incense: { letter: 'ò', name: 'Incense burner', kind: 'Lights', tags: ['Temple', 'Throne room'], stands: { tall: 1.1 }, fire: { power: 0.3, z: 0.86, tall: 0.24 } },
  idol: { letter: 'ó', name: 'Idol', kind: 'Decor', tags: ['Temple', 'Dungeon'], stands: { tall: 1.7 } },
  bollard: { letter: 'ô', name: 'Mooring post', kind: 'Decor', tags: ['Harbor', 'River'], stands: { tall: 0.7 } },
  anchor: { letter: 'õ', name: 'Anchor', kind: 'Decor', tags: ['Harbor', 'Ship'], stands: { tall: 1.2 } },
  ropes: { letter: 'ö', name: 'Coil of rope', kind: 'Storage', tags: ['Harbor', 'Mine', 'Camp', 'Ship'], stands: { tall: 0.3 } },
  shipWheel: { letter: 'ø', name: "Ship's wheel", kind: 'Decor', tags: ['Harbor', 'Ship'], stands: { tall: 1.3 } },
  capstan: { letter: 'ù', name: 'Capstan', kind: 'Decor', tags: ['Harbor', 'Ship'], stands: { tall: 0.9 } },
  cannon: { letter: 'ú', name: 'Cannon', kind: 'Decor', tags: ['Harbor', 'Castle', 'Ship'], stands: { tall: 0.75 } },
  fish: { letter: 'û', name: 'Crate of fish', kind: 'Storage', tags: ['Harbor', 'Market', 'Ship'], stands: { tall: 0.5 } },
  shipRail: { letter: 'ü', name: "Ship's rail", kind: 'Architecture', tags: ['Harbor', 'Ship'], stands: { tall: 0.65, joins: true } },
  mast: { letter: 'ý', name: 'Mast', kind: 'Architecture', tags: ['Harbor', 'Ship'], stands: { tall: 5 } },
  tombstone: { letter: 'þ', name: 'Tombstone', kind: 'Decor', tags: ['Graveyard', 'Old West'], stands: { tall: 0.95 } },
  graveCross: { letter: 'ÿ', name: 'Grave cross', kind: 'Decor', tags: ['Graveyard', 'Wilds', 'Old West'], stands: { tall: 1 } },
  openGrave: { letter: '¡', name: 'Open grave', kind: 'Decor', tags: ['Graveyard', 'Old West'], stands: { flat: true } },
  graveMound: { letter: '¢', name: 'Fresh grave', kind: 'Decor', tags: ['Graveyard', 'Wilds', 'Old West'], stands: { tall: 0.3 } },
  ironFence: { letter: '£', name: 'Iron fence', kind: 'Architecture', tags: ['Graveyard', 'Town', 'City', 'Foggy street'], stands: { tall: 1.2, joins: true } },
  bedroll: { letter: '¤', name: 'Bedroll', kind: 'Furniture', tags: ['Camp', 'Wilds', 'Old West', 'Desert', 'Island', 'Rainforest'], stands: { tall: 0.25 } },
  spitRoast: { letter: '¥', name: 'Roasting spit', kind: 'Lights', tags: ['Camp', 'Wilds', 'Island'], stands: { tall: 1 }, fire: { power: 0.7, z: 0.08, tall: 0.5 } },
  backpack: { letter: '¦', name: 'Backpack', kind: 'Storage', tags: ['Camp', 'Wilds'], stands: { tall: 0.6 } },
  woodpile: { letter: '¨', name: 'Woodpile', kind: 'Storage', tags: ['Camp', 'Town', 'Wilds', 'Old West', 'Ranch'], stands: { tall: 0.7 } },
  rails: { letter: '©', name: 'Rails', kind: 'Architecture', tags: ['Mine', 'Railway'], stands: { flat: true } },
  mineProp: { letter: 'ª', name: 'Mine support', kind: 'Architecture', tags: ['Mine', 'Dungeon'], stands: { tall: 2.3 } },
  ore: { letter: '«', name: 'Ore vein', kind: 'Outdoors', tags: ['Mine', 'Dungeon'], stands: { tall: 1 } },
  lantern: { letter: '¬', name: 'Lantern', kind: 'Lights', tags: ['Mine', 'Camp', 'Harbor', 'Sewer', 'Graveyard', 'Ship', 'Festival'], stands: { tall: 0.5 }, fire: { power: 0.4, z: 0.14, tall: 0.2 } },
  powderKeg: { letter: '®', name: 'Powder keg', kind: 'Storage', tags: ['Mine', 'Harbor', 'Guard house', 'Old West', 'Railway', 'Ship'], stands: { tall: 0.7 } },
  pickaxes: { letter: '¯', name: 'Mining tools', kind: 'Storage', tags: ['Mine'], stands: { tall: 0.95 } },
  grate: { letter: '°', name: 'Drain grate', kind: 'Architecture', tags: ['Sewer', 'Dungeon', 'Town', 'City'], stands: { flat: true } },
  drainPipe: { letter: '±', name: 'Drain pipe', kind: 'Architecture', tags: ['Sewer'], stands: { tall: 1.2 } },
  mushrooms: { letter: '²', name: 'Mushrooms', kind: 'Outdoors', tags: ['Sewer', 'Dungeon', 'Wilds', 'Alien planet', 'Rainforest', "Witch's cave"], stands: { tall: 0.55 } },
  slime: { letter: '³', name: 'Slime', kind: 'Decor', tags: ['Sewer', 'Dungeon', 'Lab'], stands: { flat: true } },
  garbage: { letter: 'µ', name: 'Rubbish heap', kind: 'Decor', tags: ['Sewer', 'Town', 'City'], stands: { tall: 0.5 } },
  // A city of machines and neon.
  ledLight: { letter: 'Ā', name: 'LED street light', kind: 'Lights', tags: ['City', 'Space station'], stands: { tall: 2.7 }, fire: { power: 0.5, z: 2.4, tall: 0.3, glow: '#f3f7ff' } },
  neonSign: { letter: 'ā', name: 'Neon sign', kind: 'Lights', tags: ['City', 'Bar', 'Space station'], stands: { tall: 2.1 }, fire: { power: 0.25, z: 1.5, tall: 0.3, glow: '#ff5ab4' } },
  lightTube: { letter: 'Ă', name: 'Light tube', kind: 'Lights', tags: ['Bar', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 1.5 }, fire: { power: 0.25, z: 0.7, tall: 0.3, glow: '#a86cf8' } },
  paperLanterns: { letter: 'ă', name: 'Paper lanterns', kind: 'Lights', tags: ['City', 'Bar', 'Festival'], stands: { tall: 2.2 }, fire: { power: 0.25, z: 1.55, tall: 0.3, glow: '#ff6a4a' } },
  fireBarrel: { letter: 'Ą', name: 'Fire barrel', kind: 'Lights', tags: ['City'], stands: { tall: 1.1 }, fire: { power: 0.5, z: 0.92, tall: 0.6 } },
  trafficLight: { letter: 'ą', name: 'Traffic light', kind: 'Lights', tags: ['City'], stands: { tall: 2.4 }, fire: { power: 0.25, z: 1.6, tall: 0.3, glow: '#78f09a' } },
  vending: { letter: 'Ć', name: 'Vending machine', kind: 'Storage', tags: ['City', 'Bar', 'Lab', 'Space station'], stands: { tall: 1.8 }, fire: { power: 0.25, z: 0.95, tall: 0.3, glow: '#a8d4ff' } },
  arcade: { letter: 'ć', name: 'Arcade machine', kind: 'Decor', tags: ['City', 'Bar', 'Space station'], stands: { tall: 1.7 }, fire: { power: 0.25, z: 1, tall: 0.3, glow: '#5ad2ff' } },
  hologram: { letter: 'Ĉ', name: 'Hologram', kind: 'Lights', tags: ['City', 'Bar', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 1.7 }, fire: { power: 0.25, z: 1.05, tall: 0.3, glow: '#6cc4ff' } },
  computerDesk: { letter: 'ĉ', name: 'Computer desk', kind: 'Furniture', tags: ['City', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 1 }, fire: { power: 0.25, z: 0.6, tall: 0.3, glow: '#64c8f0' } },
  wallScreen: { letter: 'Ċ', name: 'Wall screen', kind: 'Decor', tags: ['City', 'Bar', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 1.9 }, fire: { power: 0.25, z: 1.2, tall: 0.3, glow: '#5aa0f0' } },
  trashCan: { letter: 'ċ', name: 'Trash can', kind: 'Storage', tags: ['City', 'Bar', 'Space station'], stands: { tall: 0.8 } },
  motorbike: { letter: 'Č', name: 'Motorbike', kind: 'Vehicles', tags: ['City'], stands: { tall: 0.95 } },
  barrier: { letter: 'č', name: 'Concrete barrier', kind: 'Architecture', tags: ['City'], stands: { tall: 0.75 } },
  chainFence: { letter: 'Ď', name: 'Chain-link fence', kind: 'Architecture', tags: ['City'], stands: { tall: 2, joins: true } },
  railing: { letter: 'ď', name: 'Metal railing', kind: 'Architecture', tags: ['City', 'Bar', 'Lab', 'Space station', 'Starship'], stands: { tall: 0.75, joins: true } },
  roofVent: { letter: 'Đ', name: 'Roof vent', kind: 'Architecture', tags: ['City', 'Alien planet'], stands: { tall: 0.95 } },
  airCon: { letter: 'đ', name: 'Air conditioner', kind: 'Decor', tags: ['City', 'Server room'], stands: { tall: 0.9 } },
  dish: { letter: 'Ē', name: 'Satellite dish', kind: 'Decor', tags: ['City', 'Alien planet'], stands: { tall: 1.5 } },
  securityCamera: { letter: 'ē', name: 'Security camera', kind: 'Decor', tags: ['City', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 2.2 } },
  barCounter: { letter: 'Ĕ', name: 'Bar counter', kind: 'Furniture', tags: ['Bar', 'Space station'], stands: { block: 0.65, side: 'bar' } },
  bottleShelf: { letter: 'ĕ', name: 'Bottle shelf', kind: 'Storage', tags: ['Bar', 'Saloon', 'Space station'], stands: { tall: 2.1 } },
  djDesk: { letter: 'Ė', name: 'DJ desk', kind: 'Decor', tags: ['Bar'], stands: { tall: 1 }, fire: { power: 0.25, z: 0.6, tall: 0.3, glow: '#e068e8' } },
  speakers: { letter: 'ė', name: 'Speakers', kind: 'Decor', tags: ['City', 'Bar', 'Space station'], stands: { tall: 1.6 } },
  sofa: { letter: 'Ę', name: 'Sofa', kind: 'Furniture', tags: ['City', 'Bar', 'Space station'], stands: { tall: 0.8 } },
  labBench: { letter: 'ę', name: 'Lab bench', kind: 'Furniture', tags: ['Lab', 'Starship'], stands: { block: 0.5 } },
  growthTank: { letter: 'Ě', name: 'Growth tank', kind: 'Decor', tags: ['Lab', 'Starship'], stands: { tall: 2.2 }, fire: { power: 0.25, z: 1.05, tall: 0.3, glow: '#6ef08c' } },
  synthPod: { letter: 'ě', name: 'Synth pod', kind: 'Decor', tags: ['Lab', 'Starship'], stands: { tall: 2 }, fire: { power: 0.25, z: 1, tall: 0.3, glow: '#7ac8ff' } },
  operatingTable: { letter: 'Ĝ', name: 'Operating table', kind: 'Furniture', tags: ['Lab', 'Starship'], stands: { tall: 1.15 } },
  robotArm: { letter: 'ĝ', name: 'Robot arm', kind: 'Decor', tags: ['Lab', 'Space station', 'Starship'], stands: { tall: 1.6 } },
  drums: { letter: 'Ğ', name: 'Chemical drums', kind: 'Storage', tags: ['City', 'Lab', 'Space station', 'Starship'], stands: { tall: 0.85 } },
  serverRack: { letter: 'ğ', name: 'Server rack', kind: 'Storage', tags: ['Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 2.1 } },
  cables: { letter: 'Ġ', name: 'Cables', kind: 'Decor', tags: ['City', 'Lab', 'Server room', 'Starship', 'Mad laboratory'], stands: { flat: true } },
  powerBox: { letter: 'ġ', name: 'Power box', kind: 'Decor', tags: ['City', 'Lab', 'Server room', 'Space station', 'Starship', 'Mad laboratory'], stands: { tall: 1.3 } },
  cleaningRobot: { letter: 'Ģ', name: 'Cleaning robot', kind: 'Critters', tags: ['City', 'Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 0.6 } },
  robotCat: { letter: 'ģ', name: 'Robot cat', kind: 'Critters', tags: ['City'], stands: { tall: 0.45 } },
  concreteWall: { letter: 'Ĥ', name: 'Concrete wall', kind: 'Architecture', tags: ['City', 'Bar'], stands: { block: 2.6, side: 'concrete' } },
  steelWall: { letter: 'ĥ', name: 'Steel wall', kind: 'Architecture', tags: ['Lab', 'Server room', 'Space station', 'Starship'], stands: { block: 2.6, side: 'steel' } },
  bartender: { letter: 'Ħ', name: 'Bartender', kind: 'Townsfolk', tags: ['Bar', 'Space station'], stands: { tall: 1.3 } },
  scientist: { letter: 'ħ', name: 'Scientist', kind: 'Townsfolk', tags: ['Lab', 'Server room', 'Space station', 'Starship'], stands: { tall: 1.3 } },
  officeWorker: { letter: 'Ĩ', name: 'Office worker', kind: 'Townsfolk', tags: ['City', 'Space station'], stands: { tall: 1.3 } },
  // The Wild West.
  plankWall: { letter: 'ĩ', name: 'Plank wall', kind: 'Architecture', tags: ['Town', 'Old West', 'Saloon', 'Railway'], stands: { block: 2.6, side: 'boards' } },
  swingDoors: { letter: 'Ī', name: 'Swing doors', kind: 'Architecture', tags: ['Old West', 'Saloon'], stands: { tall: 2.6, joins: true } },
  hitchingRail: { letter: 'ī', name: 'Hitching rail', kind: 'Architecture', tags: ['Town', 'Old West', 'Saloon', 'Ranch'], stands: { tall: 0.7, joins: true } },
  porchPost: { letter: 'Ĭ', name: 'Porch post', kind: 'Architecture', tags: ['Town', 'Old West', 'Railway'], stands: { tall: 2.45 } },
  trackBuffer: { letter: 'ĭ', name: 'Track buffer', kind: 'Architecture', tags: ['Railway', 'Mine'], stands: { tall: 0.7 } },
  cardTable: { letter: 'Į', name: 'Card table', kind: 'Furniture', tags: ['Old West', 'Saloon'], stands: { tall: 0.55 } },
  rockingChair: { letter: 'į', name: 'Rocking chair', kind: 'Furniture', tags: ['Town', 'Old West'], stands: { tall: 1.05 } },
  safe: { letter: 'İ', name: 'Safe', kind: 'Storage', tags: ['City', 'Old West', 'Railway'], stands: { tall: 1 } },
  dynamite: { letter: 'ı', name: 'Crate of dynamite', kind: 'Storage', tags: ['Mine', 'Old West'], stands: { tall: 0.65 } },
  suitcases: { letter: 'Ĳ', name: 'Suitcases', kind: 'Storage', tags: ['Town', 'Harbor', 'Railway', 'Space station', 'Theater'], stands: { tall: 0.65 } },
  piano: { letter: 'ĳ', name: 'Piano', kind: 'Decor', tags: ['Tavern', 'Bar', 'Old West', 'Saloon', 'Haunted house', 'Theater'], stands: { tall: 1.25 } },
  spittoon: { letter: 'Ĵ', name: 'Spittoon', kind: 'Decor', tags: ['Old West', 'Saloon'], stands: { tall: 0.35 } },
  wantedBoard: { letter: 'ĵ', name: 'Wanted board', kind: 'Decor', tags: ['Town', 'Old West', 'Railway'], stands: { tall: 1.7 } },
  townClock: { letter: 'Ķ', name: 'Town clock', kind: 'Decor', tags: ['Town', 'Old West', 'Railway'], stands: { tall: 2.65 } },
  wheeledClock: { letter: 'ķ', name: 'Clock on wheels', kind: 'Decor', tags: ['Old West', 'Mine'], stands: { tall: 1.85 } },
  saddleRack: { letter: 'ĸ', name: 'Saddle rack', kind: 'Decor', tags: ['Town', 'Old West', 'Camp', 'Ranch'], stands: { tall: 1 } },
  mineWinch: { letter: 'Ĺ', name: 'Mine winch', kind: 'Decor', tags: ['Mine', 'Old West'], stands: { tall: 0.9 } },
  goldSluice: { letter: 'ĺ', name: 'Gold sluice', kind: 'Decor', tags: ['Mine', 'River', 'Old West'], stands: { tall: 0.6 } },
  cowSkull: { letter: 'Ļ', name: 'Cow skull', kind: 'Decor', tags: ['Wilds', 'Desert', 'Ranch'], stands: { tall: 0.4 } },
  railSignal: { letter: 'ļ', name: 'Railway signal', kind: 'Lights', tags: ['Railway'], stands: { tall: 2.5 }, fire: { power: 0.25, z: 1.69, tall: 0.3, glow: '#ff6a4a' } },
  cactus: { letter: 'Ľ', name: 'Cactus', kind: 'Outdoors', tags: ['Wilds', 'Old West', 'Desert', 'Ranch'], stands: { tall: 2.2 } },
  pricklyPear: { letter: 'ľ', name: 'Prickly pear', kind: 'Outdoors', tags: ['Wilds', 'Old West', 'Desert'], stands: { tall: 0.75 } },
  tumbleweed: { letter: 'Ŀ', name: 'Tumbleweed', kind: 'Outdoors', tags: ['Wilds', 'Old West', 'Desert'], stands: { tall: 0.6 } },
  rockSpire: { letter: 'ŀ', name: 'Rock spire', kind: 'Outdoors', tags: ['Wilds', 'Desert'], stands: { tall: 2.1 } },
  waterTrough: { letter: 'Ł', name: 'Water trough', kind: 'Outdoors', tags: ['Town', 'Old West', 'Ranch'], stands: { tall: 0.45 } },
  handPump: { letter: 'ł', name: 'Hand pump', kind: 'Outdoors', tags: ['Town', 'Old West', 'Railway', 'Ranch'], stands: { tall: 1.1 } },
  telegraphPole: { letter: 'Ń', name: 'Telegraph pole', kind: 'Outdoors', tags: ['Old West', 'Railway', 'Desert'], stands: { tall: 2.9 } },
  hornedHare: { letter: 'ń', name: 'Horned hare', kind: 'Critters', tags: ['Wilds', 'Mine', 'Old West', 'Desert'], stands: { tall: 0.6 } },
  prairieWolf: { letter: 'Ņ', name: 'Prairie wolf', kind: 'Critters', tags: ['Wilds', 'Desert'], stands: { tall: 0.7 } },
  vulture: { letter: 'ņ', name: 'Vulture', kind: 'Critters', tags: ['Wilds', 'Graveyard', 'Desert', 'Ranch'], stands: { tall: 0.85 } },
  armadillo: { letter: 'Ň', name: 'Armadillo', kind: 'Critters', tags: ['Wilds', 'Desert', 'Ranch', 'Rainforest'], stands: { tall: 0.35 } },
  cowhand: { letter: 'ň', name: 'Cowhand', kind: 'Townsfolk', tags: ['Old West', 'Saloon', 'Ranch'], stands: { tall: 1.3 } },
  sheriff: { letter: 'ŉ', name: 'Sheriff', kind: 'Townsfolk', tags: ['Old West'], stands: { tall: 1.3 } },
  prospector: { letter: 'Ŋ', name: 'Prospector', kind: 'Townsfolk', tags: ['Mine', 'Old West', 'Desert'], stands: { tall: 1.3 } },
  hullWall: { letter: 'ŋ', name: "Ship's wall", kind: 'Architecture', tags: ['Ship', 'Harbor'], stands: { block: 2.6, side: 'hull' } },
  bambooWall: { letter: 'Ō', name: 'Bamboo wall', kind: 'Architecture', tags: ['Island'], stands: { block: 2.6, side: 'bamboo' } },
  rigging: { letter: 'ō', name: 'Rigging', kind: 'Architecture', tags: ['Ship'], stands: { tall: 2.75 } },
  deckHatch: { letter: 'Ŏ', name: 'Deck grating', kind: 'Architecture', tags: ['Ship'], stands: { flat: true } },
  hammock: { letter: 'ŏ', name: 'Hammock', kind: 'Furniture', tags: ['Ship', 'Island', 'Camp'], stands: { tall: 1 } },
  chartTable: { letter: 'Ő', name: 'Map table', kind: 'Furniture', tags: ['Ship', 'Harbor'], stands: { tall: 0.75 } },
  barrelTable: { letter: 'ő', name: 'Barrel table', kind: 'Furniture', tags: ['Tavern', 'Ship', 'Harbor'], stands: { tall: 0.95 } },
  treasureHeap: { letter: 'Œ', name: 'Heap of treasure', kind: 'Storage', tags: ['Dungeon', 'Sea cave', 'Island', 'Throne room'], stands: { tall: 0.6 } },
  openChest: { letter: 'œ', name: 'Open treasure chest', kind: 'Storage', tags: ['Dungeon', 'Sea cave', 'Ship', 'Island'], stands: { tall: 0.95 } },
  coconuts: { letter: 'Ŕ', name: 'Coconuts', kind: 'Storage', tags: ['Island', 'Ship', 'Sea cave', 'Market', 'Rainforest'], stands: { tall: 0.35 } },
  cannonballs: { letter: 'ŕ', name: 'Cannonballs', kind: 'Storage', tags: ['Ship', 'Harbor', 'Castle'], stands: { tall: 0.5 } },
  limeCrate: { letter: 'Ŗ', name: 'Crate of limes', kind: 'Storage', tags: ['Ship', 'Harbor', 'Market'], stands: { tall: 0.45 } },
  pirateFlag: { letter: 'ŗ', name: 'Pirate flag', kind: 'Decor', tags: ['Ship', 'Island', 'Harbor'], stands: { tall: 2.7 } },
  figurehead: { letter: 'Ř', name: 'Figurehead', kind: 'Decor', tags: ['Ship', 'Harbor'], stands: { tall: 1.7 } },
  divingSuit: { letter: 'ř', name: 'Diving suit', kind: 'Decor', tags: ['Ship', 'Harbor'], stands: { tall: 1.35 } },
  fishingNet: { letter: 'Ś', name: 'Fishing net', kind: 'Decor', tags: ['Harbor', 'Island', 'River'], stands: { tall: 1.3 } },
  mopBucket: { letter: 'ś', name: 'Mop and bucket', kind: 'Decor', tags: ['Ship', 'Tavern', 'Town'], stands: { tall: 1.15 } },
  stoneHead: { letter: 'Ŝ', name: 'Stone head', kind: 'Decor', tags: ['Island', 'Wilds'], stands: { tall: 1.6 } },
  totemPole: { letter: 'ŝ', name: 'Totem pole', kind: 'Decor', tags: ['Island', 'Wilds', 'Rainforest'], stands: { tall: 2.4 } },
  messageBottle: { letter: 'Ş', name: 'Message in a bottle', kind: 'Decor', tags: ['Island', 'Sea cave'], stands: { tall: 0.25 } },
  treasureMark: { letter: 'ş', name: 'X in the sand', kind: 'Decor', tags: ['Island', 'Desert'], stands: { flat: true } },
  bambooTorch: { letter: 'Š', name: 'Bamboo torch', kind: 'Lights', tags: ['Island', 'Sea cave', 'Camp'], stands: { tall: 1.85 }, fire: { power: 0.55, z: 1.56 } },
  shipLantern: { letter: 'š', name: "Ship's lantern", kind: 'Lights', tags: ['Ship', 'Harbor'], stands: { tall: 1.75 }, fire: { power: 0.6, z: 1.33, glow: '#ffe9c0' } },
  palmTree: { letter: 'Ţ', name: 'Palm tree', kind: 'Outdoors', tags: ['Island', 'Harbor', 'Rainforest'], stands: { tall: 3 } },
  jungleFern: { letter: 'ţ', name: 'Fern', kind: 'Outdoors', tags: ['Island', 'Wilds', 'Rainforest'], stands: { tall: 0.75 } },
  bananaPlant: { letter: 'Ť', name: 'Banana plant', kind: 'Outdoors', tags: ['Island', 'Rainforest'], stands: { tall: 1.75 } },
  driftwood: { letter: 'ť', name: 'Driftwood', kind: 'Outdoors', tags: ['Island', 'Sea cave', 'River'], stands: { tall: 0.4 } },
  shells: { letter: 'Ŧ', name: 'Shells', kind: 'Outdoors', tags: ['Island', 'Sea cave'], stands: { flat: true } },
  coral: { letter: 'ŧ', name: 'Coral', kind: 'Outdoors', tags: ['Sea cave', 'Island'], stands: { tall: 0.8 } },
  seaweed: { letter: 'Ũ', name: 'Seaweed', kind: 'Outdoors', tags: ['Sea cave', 'Harbor'], stands: { tall: 1.2 } },
  giantClam: { letter: 'ũ', name: 'Giant clam', kind: 'Outdoors', tags: ['Sea cave'], stands: { tall: 0.85 } },
  parrot: { letter: 'Ū', name: 'Parrot', kind: 'Critters', tags: ['Ship', 'Island', 'Tavern', 'Rainforest'], stands: { tall: 1.35 } },
  hatParrot: { letter: 'ū', name: 'Parrot in a hat', kind: 'Critters', tags: ['Ship', 'Tavern'], stands: { tall: 1.1 } },
  seagull: { letter: 'Ŭ', name: 'Seagull', kind: 'Critters', tags: ['Harbor', 'Ship', 'Island'], stands: { tall: 0.65 } },
  crab: { letter: 'ŭ', name: 'Crab', kind: 'Critters', tags: ['Island', 'Sea cave', 'Harbor'], stands: { tall: 0.35 } },
  monkey: { letter: 'Ů', name: 'Monkey', kind: 'Critters', tags: ['Island', 'Ship', 'Wilds', 'Rainforest'], stands: { tall: 0.65 } },
  seaTurtle: { letter: 'ů', name: 'Sea turtle', kind: 'Critters', tags: ['Island', 'Sea cave'], stands: { tall: 0.35 } },
  sailor: { letter: 'Ű', name: 'Sailor', kind: 'Townsfolk', tags: ['Ship', 'Harbor', 'Tavern'], stands: { tall: 1.3 } },
  seaCaptain: { letter: 'ű', name: 'Sea captain', kind: 'Townsfolk', tags: ['Ship', 'Harbor'], stands: { tall: 1.3 } },
  shipCook: { letter: 'Ų', name: "Ship's cook", kind: 'Townsfolk', tags: ['Ship', 'Tavern'], stands: { tall: 1.3 } },
  // Among the stars.
  shipWall: { letter: 'ų', name: 'Spaceship wall', kind: 'Architecture', tags: ['Space station', 'Starship'], stands: { block: 2.6, side: 'panels' } },
  steamPipes: { letter: 'Ŵ', name: 'Steam pipes', kind: 'Architecture', tags: ['Starship', 'Space station', 'Sewer'], stands: { tall: 2.36 } },
  energyFence: { letter: 'ŵ', name: 'Energy fence', kind: 'Architecture', tags: ['Space station', 'Starship', 'Lab'], stands: { tall: 1.05 }, fire: { power: 0.25, z: 0.55, tall: 0.3, glow: '#54def6' } },
  captainChair: { letter: 'Ŷ', name: "Captain's chair", kind: 'Furniture', tags: ['Starship'], stands: { tall: 1.2 } },
  eggChair: { letter: 'ŷ', name: 'Round chair', kind: 'Furniture', tags: ['Space station', 'Bar'], stands: { tall: 1.2 } },
  foldingChair: { letter: 'Ÿ', name: 'Folding chair', kind: 'Furniture', tags: ['Camp', 'Town', 'Alien planet'], stands: { tall: 0.92 } },
  cargoBox: { letter: 'Ź', name: 'Cargo box', kind: 'Storage', tags: ['Starship', 'Space station', 'Alien planet'], stands: { tall: 0.72 } },
  fuelTanks: { letter: 'ź', name: 'Fuel tanks', kind: 'Storage', tags: ['Starship', 'Space station'], stands: { tall: 1.25 } },
  suitRack: { letter: 'Ż', name: 'Space suit on a rack', kind: 'Storage', tags: ['Starship', 'Space station'], stands: { tall: 1.4 } },
  toolCart: { letter: 'ż', name: 'Tool cart', kind: 'Storage', tags: ['Starship', 'Space station', 'Lab'], stands: { tall: 0.75 } },
  coffeeMachine: { letter: 'Ž', name: 'Coffee machine', kind: 'Decor', tags: ['Starship', 'Space station', 'City'], stands: { tall: 1.28 } },
  helmConsole: { letter: 'ž', name: "Pilot's console", kind: 'Decor', tags: ['Starship'], stands: { tall: 0.9 }, fire: { power: 0.25, z: 0.75, tall: 0.3, glow: '#54def6' } },
  starChart: { letter: 'ſ', name: 'Star map', kind: 'Decor', tags: ['Starship', 'Space station'], stands: { tall: 1.05 }, fire: { power: 0.25, z: 0.8, tall: 0.3, glow: '#54def6' } },
  cryoPod: { letter: 'ƀ', name: 'Sleeping pod', kind: 'Decor', tags: ['Starship', 'Lab'], stands: { tall: 1.86 }, fire: { power: 0.25, z: 0.9, tall: 0.3, glow: '#60acce' } },
  reactor: { letter: 'Ɓ', name: 'Reactor', kind: 'Decor', tags: ['Starship', 'Space station', 'Lab'], stands: { tall: 2.36 }, fire: { power: 0.5, z: 1.1, tall: 0.3, glow: '#60e8fa' } },
  laserTurret: { letter: 'Ƃ', name: 'Laser turret', kind: 'Decor', tags: ['Starship', 'Space station'], stands: { tall: 1.05 } },
  escapePod: { letter: 'ƃ', name: 'Escape pod', kind: 'Decor', tags: ['Starship', 'Space station'], stands: { tall: 1.5 } },
  ticketMachine: { letter: 'Ƅ', name: 'Ticket machine', kind: 'Decor', tags: ['Space station', 'City', 'Railway'], stands: { tall: 1.46 }, fire: { power: 0.25, z: 1.1, tall: 0.3, glow: '#54def6' } },
  parkingSign: { letter: 'ƅ', name: 'Parking sign', kind: 'Decor', tags: ['Space station', 'City'], stands: { tall: 2.05 }, fire: { power: 0.25, z: 1.6, tall: 0.3, glow: '#54def6' } },
  cone: { letter: 'Ɔ', name: 'Traffic cones', kind: 'Decor', tags: ['Space station', 'City'], stands: { tall: 0.46 } },
  planetModel: { letter: 'Ƈ', name: 'Model of the planets', kind: 'Decor', tags: ["Wizard's lab", 'Library', 'Space station'], stands: { tall: 1 } },
  satellite: { letter: 'ƈ', name: 'Satellite', kind: 'Decor', tags: ['Alien planet', 'Space station'], stands: { tall: 1.3 } },
  spaceProbe: { letter: 'Ɖ', name: 'Space probe', kind: 'Decor', tags: ['Alien planet'], stands: { tall: 1.16 } },
  moonFlag: { letter: 'Ɗ', name: 'Flag on the moon', kind: 'Decor', tags: ['Alien planet'], stands: { tall: 1.78 } },
  monolith: { letter: 'Ƌ', name: 'Monolith', kind: 'Decor', tags: ['Alien planet', 'Desert'], stands: { tall: 2.4 }, fire: { power: 0.25, z: 1.3, tall: 0.3, glow: '#b870f8' } },
  beacon: { letter: 'ƌ', name: 'Warning light', kind: 'Lights', tags: ['Space station', 'Starship', 'City'], stands: { tall: 0.28 }, fire: { power: 0.25, z: 0.2, tall: 0.3, glow: '#ff5a48' } },
  orbLamp: { letter: 'ƍ', name: 'Floating lamp', kind: 'Lights', tags: ['Space station', 'Starship', "Wizard's lab"], stands: { tall: 1.66 }, fire: { power: 0.5, z: 1.4, glow: '#fff6d6' } },
  growShelf: { letter: 'Ǝ', name: 'Plant shelf with lamps', kind: 'Outdoors', tags: ['Space station', 'Starship', 'Lab'], stands: { tall: 1.84 }, fire: { power: 0.25, z: 1.2, tall: 0.3, glow: '#b870f8' } },
  eyePlant: { letter: 'Ə', name: 'Plant with eyes', kind: 'Outdoors', tags: ['Alien planet'], stands: { tall: 1.35 } },
  bubbleTree: { letter: 'Ɛ', name: 'Bubble tree', kind: 'Outdoors', tags: ['Alien planet'], stands: { tall: 2.7 } },
  curlFern: { letter: 'Ƒ', name: 'Curled fern', kind: 'Outdoors', tags: ['Alien planet'], stands: { tall: 0.95 } },
  glowShrooms: { letter: 'ƒ', name: 'Glowing mushrooms', kind: 'Outdoors', tags: ['Alien planet', 'Mine'], stands: { tall: 1.5 }, fire: { power: 0.25, z: 1.2, tall: 0.3, glow: '#78d8ec' } },
  strangeEggs: { letter: 'Ɠ', name: 'Strange eggs', kind: 'Outdoors', tags: ['Alien planet'], stands: { tall: 0.65 } },
  meteorite: { letter: 'Ɣ', name: 'Meteorite', kind: 'Outdoors', tags: ['Alien planet', 'Desert'], stands: { tall: 1 } },
  crystalSpires: { letter: 'ƕ', name: 'Tall crystals', kind: 'Outdoors', tags: ['Alien planet', 'Mine'], stands: { tall: 1.96 }, fire: { power: 0.25, z: 0.9, tall: 0.3, glow: '#70c4ee' } },
  crater: { letter: 'Ɩ', name: 'Small crater', kind: 'Outdoors', tags: ['Alien planet'], stands: { flat: true } },
  steamVent: { letter: 'Ɨ', name: 'Steam vent', kind: 'Outdoors', tags: ['Alien planet'], stands: { tall: 1.42 } },
  fluffHopper: { letter: 'Ƙ', name: 'Fluffy hopper', kind: 'Critters', tags: ['Alien planet', 'Space station'], stands: { tall: 0.58 } },
  spaceSlug: { letter: 'ƙ', name: 'Space slug', kind: 'Critters', tags: ['Alien planet', 'Starship'], stands: { tall: 0.48 } },
  helperRobot: { letter: 'ƚ', name: 'Helper robot', kind: 'Critters', tags: ['Space station', 'Starship', 'Bar'], stands: { tall: 1.05 } },
  jellyClerk: { letter: 'ƛ', name: 'Jelly in a small hat', kind: 'Townsfolk', tags: ['Space station'], stands: { tall: 0.95 } },
  astronaut: { letter: 'Ɯ', name: 'Astronaut', kind: 'Townsfolk', tags: ['Starship', 'Space station', 'Alien planet'], stands: { tall: 1.3 } },
  pilot: { letter: 'Ɲ', name: 'Space pilot', kind: 'Townsfolk', tags: ['Starship', 'Space station'], stands: { tall: 1.3 } },
  starTraveler: { letter: 'ƞ', name: 'Star traveler', kind: 'Townsfolk', tags: ['Space station', 'Alien planet'], stands: { tall: 1.3 } },
  // A town full of legends: its festival, its ranches, its forest, its witch.
  paintedWall: { letter: 'Ɵ', name: 'Painted house wall', kind: 'Architecture', tags: ['Town', 'Festival', 'Ranch'], stands: { block: 2.6, side: 'painted' } },
  mudWall: { letter: 'Ơ', name: 'Mud wall', kind: 'Architecture', tags: ['Ranch', 'Town', 'Rainforest'], stands: { block: 2.6, side: 'mud' } },
  bunting: { letter: 'ơ', name: 'Festival flags', kind: 'Decor', tags: ['Festival', 'Town', 'Market'], stands: { tall: 2.3 } },
  festivalFire: { letter: 'Ƣ', name: 'Festival bonfire', kind: 'Lights', tags: ['Festival', 'Camp'], stands: { tall: 1.6 }, fire: { power: 1, z: 0.7 } },
  paperBalloon: { letter: 'ƣ', name: 'Paper balloon', kind: 'Lights', tags: ['Festival'], stands: { tall: 2.1 }, fire: { power: 0.5, z: 1.5, tall: 0.3, glow: '#ffd070' } },
  popcornCart: { letter: 'Ƥ', name: 'Popcorn cart', kind: 'Storage', tags: ['Festival', 'Town', 'Market', 'Night fair'], stands: { tall: 1.2 } },
  cornPot: { letter: 'ƥ', name: 'Pot of corn', kind: 'Decor', tags: ['Festival', 'Market'], stands: { tall: 1.3 }, fire: { power: 0.25, z: 0.2, tall: 0.3 } },
  cakeTable: { letter: 'Ʀ', name: 'Table of sweets', kind: 'Furniture', tags: ['Festival', 'Market'], stands: { tall: 0.72 } },
  greasedPole: { letter: 'Ƨ', name: 'Greasy pole with prizes', kind: 'Decor', tags: ['Festival'], stands: { tall: 2.6 } },
  fishingGame: { letter: 'ƨ', name: 'Fishing game', kind: 'Decor', tags: ['Festival'], stands: { tall: 1 } },
  scarecrow: { letter: 'Ʃ', name: 'Scarecrow', kind: 'Decor', tags: ['Ranch', 'Festival', 'Wilds'], stands: { tall: 1.35 } },
  festivalDrum: { letter: 'ƪ', name: 'Drum and triangle', kind: 'Decor', tags: ['Festival', 'Tavern'], stands: { tall: 0.92 } },
  hornSpeakers: { letter: 'ƫ', name: 'Loudspeakers on a pole', kind: 'Decor', tags: ['Festival', 'Town'], stands: { tall: 2.3 } },
  hayBales: { letter: 'Ƭ', name: 'Hay bales', kind: 'Storage', tags: ['Ranch', 'Festival'], stands: { tall: 0.56 } },
  festivalOx: { letter: 'ƭ', name: 'Dancing ox of cloth', kind: 'Decor', tags: ['Festival'], stands: { tall: 1.1 } },
  streetPhone: { letter: 'Ʈ', name: 'Street phone', kind: 'Decor', tags: ['Town', 'City'], stands: { tall: 1.75 } },
  icePopCart: { letter: 'Ư', name: 'Ice-pop cart', kind: 'Storage', tags: ['Festival', 'Town', 'Market'], stands: { tall: 1.5 } },
  dominoTable: { letter: 'ư', name: 'Domino table', kind: 'Furniture', tags: ['Town', 'Tavern', 'Festival'], stands: { tall: 0.68 } },
  streetShrine: { letter: 'Ʊ', name: 'Street shrine', kind: 'Decor', tags: ['Town', 'Ranch'], stands: { tall: 1.56 } },
  clayFilter: { letter: 'Ʋ', name: 'Clay water filter', kind: 'Decor', tags: ['Town', 'Ranch'], stands: { tall: 1.04 } },
  woodStove: { letter: 'Ƴ', name: 'Wood stove', kind: 'Furniture', tags: ['Ranch', 'Town'], stands: { tall: 1.8 }, fire: { power: 0.5, z: 0.15, tall: 0.3 } },
  mortarPestle: { letter: 'ƴ', name: 'Mortar and pestle', kind: 'Decor', tags: ['Ranch', 'Rainforest'], stands: { tall: 1.45 } },
  milkCans: { letter: 'Ƶ', name: 'Milk cans', kind: 'Storage', tags: ['Ranch'], stands: { tall: 0.6 } },
  bicycle: { letter: 'ƶ', name: 'Bicycle', kind: 'Vehicles', tags: ['Town', 'City', 'Ranch'], stands: { tall: 0.78 } },
  sugarCane: { letter: 'Ʒ', name: 'Sugar cane', kind: 'Outdoors', tags: ['Ranch'], stands: { tall: 1.9 } },
  cornStalks: { letter: 'Ƹ', name: 'Corn', kind: 'Outdoors', tags: ['Ranch', 'Festival'], stands: { tall: 1.5 } },
  coffeeBush: { letter: 'ƹ', name: 'Coffee bush', kind: 'Outdoors', tags: ['Ranch'], stands: { tall: 1 } },
  termiteMound: { letter: 'ƺ', name: 'Termite mound', kind: 'Outdoors', tags: ['Ranch', 'Rainforest', 'Wilds'], stands: { tall: 1.12 } },
  umbrellaPine: { letter: 'ƻ', name: 'Umbrella pine', kind: 'Outdoors', tags: ['Rainforest', 'Ranch', 'Wilds'], stands: { tall: 2.9 } },
  trumpetTree: { letter: 'Ƽ', name: 'Yellow trumpet tree', kind: 'Outdoors', tags: ['Town', 'Rainforest', 'Ranch'], stands: { tall: 2.2 } },
  clawFlower: { letter: 'ƽ', name: 'Lobster-claw flower', kind: 'Outdoors', tags: ['Rainforest'], stands: { tall: 1.2 } },
  hangingVines: { letter: 'ƾ', name: 'Hanging vines', kind: 'Outdoors', tags: ['Rainforest'], stands: { tall: 2.6 } },
  giantLily: { letter: 'ƿ', name: 'Giant water lily', kind: 'Outdoors', tags: ['Rainforest', 'River'], stands: { tall: 0.2 } },
  backwardTracks: { letter: 'ǀ', name: 'Backward footprints', kind: 'Decor', tags: ['Rainforest'], stands: { flat: true } },
  whirlwind: { letter: 'ǁ', name: 'Whirlwind', kind: 'Outdoors', tags: ['Rainforest', 'Ranch', 'Desert'], stands: { tall: 1.7 } },
  whirlBottle: { letter: 'ǂ', name: 'Whirlwind in a bottle', kind: 'Decor', tags: ['Rainforest', "Witch's cave"], stands: { tall: 0.92 } },
  fireflies: { letter: 'ǃ', name: 'Fireflies', kind: 'Lights', tags: ['Rainforest'], stands: { tall: 1.3 }, fire: { power: 0.25, z: 0.8, tall: 0.3, glow: '#ffe88a' } },
  dugout: { letter: 'Ǎ', name: 'Dugout canoe', kind: 'Vehicles', tags: ['River', 'Rainforest'], stands: { tall: 0.36 } },
  redCap: { letter: 'ǎ', name: 'Red cap on a stump', kind: 'Decor', tags: ["Witch's cave", 'Rainforest'], stands: { tall: 0.98 } },
  pillowPile: { letter: 'Ǐ', name: 'Pile of pillows', kind: 'Decor', tags: ["Witch's cave", 'Town'], stands: { tall: 0.56 } },
  herbRack: { letter: 'ǐ', name: 'Rack of herbs', kind: 'Decor', tags: ["Witch's cave", "Wizard's lab", 'Ranch'], stands: { tall: 1.55 } },
  toucan: { letter: 'Ǒ', name: 'Toucan', kind: 'Critters', tags: ['Rainforest'], stands: { tall: 1.15 } },
  capybara: { letter: 'ǒ', name: 'Capybara', kind: 'Critters', tags: ['Rainforest', 'River'], stands: { tall: 0.72 } },
  anteater: { letter: 'Ǔ', name: 'Anteater', kind: 'Critters', tags: ['Rainforest', 'Ranch'], stands: { tall: 0.56 } },
  pinkDolphin: { letter: 'ǔ', name: 'Pink dolphin', kind: 'Critters', tags: ['River', 'Rainforest'], stands: { tall: 0.64 } },
  caiman: { letter: 'Ǖ', name: 'Caiman', kind: 'Critters', tags: ['River', 'Rainforest'], stands: { tall: 0.36 } },
  sloth: { letter: 'ǖ', name: 'Sloth', kind: 'Critters', tags: ['Rainforest'], stands: { tall: 1.35 } },
  zebu: { letter: 'Ǘ', name: 'Zebu ox', kind: 'Critters', tags: ['Ranch', 'Market'], stands: { tall: 1.1 } },
  saci: { letter: 'ǘ', name: 'Saci', kind: 'Townsfolk', tags: ['Rainforest', 'Festival', 'Town'], stands: { tall: 1.3 } },
  forestBoy: { letter: 'Ǚ', name: 'Curupira', kind: 'Townsfolk', tags: ['Rainforest'], stands: { tall: 1.2 } },
  accordionist: { letter: 'ǚ', name: 'Accordion player', kind: 'Townsfolk', tags: ['Festival', 'Town', 'Tavern'], stands: { tall: 1.3 } },
  festivalDancer: { letter: 'Ǜ', name: 'Festival dancer', kind: 'Townsfolk', tags: ['Festival'], stands: { tall: 1.3 } },
  foodSeller: { letter: 'ǜ', name: 'Food seller', kind: 'Townsfolk', tags: ['Festival', 'Market', 'Town'], stands: { tall: 1.3 } },
  riverFisher: { letter: 'ǝ', name: 'River fisher', kind: 'Townsfolk', tags: ['River', 'Rainforest'], stands: { tall: 1.3 } },
  // An old city in the fog: its streets, a house, a cellar, a theater, a fair, a laboratory.
  sootWall: { letter: 'Ǟ', name: 'Sooty house wall', kind: 'Architecture', tags: ['Foggy street', 'Town'], stands: { block: 2.6, side: 'soot' } },
  paperWall: { letter: 'ǟ', name: 'Wallpapered wall', kind: 'Architecture', tags: ['Haunted house', 'Theater', 'Town'], stands: { block: 2.6, side: 'wallpaper' } },
  fogBank: { letter: 'Ǡ', name: 'Bank of fog', kind: 'Outdoors', tags: ['Foggy street', 'Graveyard', 'Wilds', 'Harbor'], stands: { tall: 0.66 } },
  postBox: { letter: 'ǡ', name: 'Red post box', kind: 'Decor', tags: ['Foggy street', 'Town'], stands: { tall: 1.12 } },
  chestnutOven: { letter: 'Ǣ', name: "Chestnut seller's oven", kind: 'Storage', tags: ['Foggy street', 'Night fair', 'Market'], stands: { tall: 1.54 }, fire: { power: 0.25, z: 0.42, tall: 0.2 } },
  pram: { letter: 'ǣ', name: 'Baby carriage', kind: 'Vehicles', tags: ['Foggy street', 'Haunted house'], stands: { tall: 0.82 } },
  pennyBicycle: { letter: 'Ǥ', name: 'Penny-farthing', kind: 'Vehicles', tags: ['Foggy street', 'Night fair'], stands: { tall: 1.01 } },
  policeLamp: { letter: 'ǥ', name: 'Blue police lamp', kind: 'Lights', tags: ['Foggy street'], stands: { tall: 1.97 }, fire: { power: 0.5, z: 1.55, tall: 0.3, glow: '#5a9af0' } },
  barrelOrgan: { letter: 'Ǧ', name: 'Barrel organ', kind: 'Decor', tags: ['Foggy street', 'Night fair', 'Market'], stands: { tall: 1.09 } },
  velvetCurtain: { letter: 'ǧ', name: 'Velvet curtain', kind: 'Decor', tags: ['Theater', 'Haunted house', 'Castle', 'Throne room'], stands: { tall: 2.35 } },
  grandClock: { letter: 'Ǩ', name: 'Grandfather clock', kind: 'Furniture', tags: ['Haunted house', 'Library', 'Castle'], stands: { tall: 2.18 } },
  oldPortrait: { letter: 'ǩ', name: 'Portrait that looks at you', kind: 'Decor', tags: ['Haunted house', 'Castle', 'Library'], stands: { tall: 1.75 } },
  tallMirror: { letter: 'Ǫ', name: 'Tall mirror', kind: 'Furniture', tags: ['Haunted house', 'Theater', 'Castle'], stands: { tall: 1.77 } },
  sheetChair: { letter: 'ǫ', name: 'Chair under a sheet', kind: 'Furniture', tags: ['Haunted house'], stands: { tall: 1.05 } },
  dollHouse: { letter: 'Ǭ', name: "Doll's house", kind: 'Decor', tags: ['Haunted house'], stands: { tall: 1.31 } },
  rockingHorse: { letter: 'ǭ', name: 'Rocking horse', kind: 'Decor', tags: ['Haunted house', 'Night fair'], stands: { tall: 0.99 } },
  gramophone: { letter: 'Ǯ', name: 'Gramophone', kind: 'Decor', tags: ['Haunted house', 'Theater', 'Saloon'], stands: { tall: 1.27 } },
  teaTable: { letter: 'ǯ', name: 'Tea table', kind: 'Furniture', tags: ['Haunted house', 'Town', 'Library'], stands: { tall: 0.7 } },
  coatStand: { letter: 'Ǵ', name: 'Coat stand', kind: 'Furniture', tags: ['Haunted house', 'Foggy street', 'Town'], stands: { tall: 2.02 } },
  stuffedOwl: { letter: 'ǵ', name: 'Stuffed owl', kind: 'Decor', tags: ['Haunted house', 'Library'], stands: { tall: 1.27 } },
  cobwebs: { letter: 'Ƕ', name: 'Cobwebs', kind: 'Decor', tags: ['Haunted house', 'Cult cellar', 'Dungeon', 'Mine'], stands: { tall: 2.31 } },
  spiritTable: { letter: 'Ƿ', name: 'Table with a talking board', kind: 'Furniture', tags: ['Haunted house', 'Night fair'], stands: { tall: 0.75 } },
  clawBath: { letter: 'Ǹ', name: 'Bathtub with feet', kind: 'Furniture', tags: ['Haunted house', 'Town'], stands: { tall: 0.76 } },
  musicStand: { letter: 'ǹ', name: 'Music stand', kind: 'Decor', tags: ['Cult cellar', 'Theater'], stands: { tall: 1.06 } },
  candleHeap: { letter: 'Ǻ', name: 'Heap of candles', kind: 'Lights', tags: ['Cult cellar', 'Haunted house', 'Temple', 'Graveyard'], stands: { tall: 0.72 }, fire: { power: 0.6, z: 0.5, tall: 0.3 } },
  robeRack: { letter: 'ǻ', name: 'Hooded robes on pegs', kind: 'Storage', tags: ['Cult cellar', 'Theater'], stands: { tall: 1.57 } },
  deepIdol: { letter: 'Ǽ', name: 'Bored idol with many arms', kind: 'Decor', tags: ['Cult cellar', 'Sea cave', 'Dungeon'], stands: { tall: 1.28 } },
  wineRack: { letter: 'ǽ', name: 'Wine rack', kind: 'Storage', tags: ['Cult cellar', 'Haunted house', 'Tavern', 'Castle'], stands: { tall: 1.41 } },
  standingCoffin: { letter: 'Ǿ', name: 'Open coffin', kind: 'Decor', tags: ['Cult cellar', 'Haunted house', 'Graveyard'], stands: { tall: 1.9 } },
  chainedBook: { letter: 'ǿ', name: 'Book in chains', kind: 'Decor', tags: ['Cult cellar', 'Mad laboratory', "Wizard's lab", 'Library'], stands: { tall: 0.88 } },
  wetArm: { letter: 'Ȁ', name: 'Suckered arm from below', kind: 'Decor', tags: ['Cult cellar', 'Sewer', 'Sea cave'], stands: { tall: 1.19 } },
  redSeats: { letter: 'ȁ', name: 'Theater seats', kind: 'Furniture', tags: ['Theater'], stands: { tall: 0.87 } },
  footlights: { letter: 'Ȃ', name: 'Footlights', kind: 'Lights', tags: ['Theater'], stands: { tall: 0.27 }, fire: { power: 0.5, z: 0.14, tall: 0.3, glow: '#ffe8a8' } },
  limelight: { letter: 'ȃ', name: 'Limelight', kind: 'Lights', tags: ['Theater'], stands: { tall: 1.57 }, fire: { power: 0.5, z: 1.24, tall: 0.3, glow: '#fff2c8' } },
  harp: { letter: 'Ȅ', name: 'Harp', kind: 'Decor', tags: ['Theater', 'Castle', 'Tavern'], stands: { tall: 1.71 } },
  costumeRack: { letter: 'ȅ', name: 'Rack of costumes', kind: 'Storage', tags: ['Theater', 'Night fair'], stands: { tall: 1.53 } },
  puppetBooth: { letter: 'Ȇ', name: 'Puppet booth', kind: 'Decor', tags: ['Night fair', 'Market'], stands: { tall: 1.95 } },
  strengthTest: { letter: 'ȇ', name: 'Test of strength', kind: 'Decor', tags: ['Night fair'], stands: { tall: 2.43 } },
  balloons: { letter: 'Ȉ', name: 'Bunch of balloons', kind: 'Decor', tags: ['Night fair', 'Festival'], stands: { tall: 1.87 } },
  oddMirror: { letter: 'ȉ', name: 'Funny mirror', kind: 'Decor', tags: ['Night fair'], stands: { tall: 1.77 } },
  fairLights: { letter: 'Ȋ', name: 'String of lamps', kind: 'Lights', tags: ['Night fair', 'Festival', 'Market'], stands: { tall: 2.28 }, fire: { power: 0.5, z: 1.84, tall: 0.3, glow: '#ffd890' } },
  jackBox: { letter: 'ȋ', name: 'Jack-in-the-box', kind: 'Decor', tags: ['Night fair', 'Haunted house'], stands: { tall: 1.39 } },
  sparkCoil: { letter: 'Ȍ', name: 'Coil that throws sparks', kind: 'Decor', tags: ['Mad laboratory'], stands: { tall: 1.93 }, fire: { power: 0.5, z: 1.55, tall: 0.3, glow: '#8ab8ff' } },
  strapTable: { letter: 'ȍ', name: 'Table with straps', kind: 'Furniture', tags: ['Mad laboratory'], stands: { tall: 0.97 } },
  brainJar: { letter: 'Ȏ', name: 'Brain in a jar', kind: 'Decor', tags: ['Mad laboratory', 'Haunted house'], stands: { tall: 1.22 }, fire: { power: 0.25, z: 0.82, tall: 0.3, glow: '#9af0b8' } },
  bigLever: { letter: 'ȏ', name: 'Large switch', kind: 'Decor', tags: ['Mad laboratory'], stands: { tall: 1.74 } },
  blackboard: { letter: 'Ȑ', name: 'Blackboard', kind: 'Decor', tags: ['Mad laboratory', 'Lab', 'Library'], stands: { tall: 1.42 } },
  boneMan: { letter: 'ȑ', name: 'Skeleton on a stand', kind: 'Decor', tags: ['Mad laboratory', 'Library'], stands: { tall: 1.59 } },
  jarShelf: { letter: 'Ȓ', name: 'Shelf of jars', kind: 'Storage', tags: ['Mad laboratory', "Wizard's lab"], stands: { tall: 1.53 } },
  pharaohCase: { letter: 'ȓ', name: "Pharaoh's case", kind: 'Decor', tags: ['Haunted house', 'Library', 'Desert'], stands: { tall: 1.75 } },
  bat: { letter: 'Ȕ', name: 'Bat', kind: 'Critters', tags: ['Haunted house', 'Cult cellar', 'Dungeon', 'Mine'], stands: { tall: 1.15 } },
  owl: { letter: 'ȕ', name: 'Owl', kind: 'Critters', tags: ['Haunted house', 'Graveyard', 'Wilds'], stands: { tall: 1.29 } },
  moth: { letter: 'Ȗ', name: 'Large moth', kind: 'Critters', tags: ['Haunted house', 'Graveyard', 'Wilds'], stands: { tall: 1.14 } },
  constable: { letter: 'ȗ', name: 'Constable', kind: 'Townsfolk', tags: ['Foggy street'], stands: { tall: 1.3 } },
  lamplighter: { letter: 'Ș', name: 'Lamplighter', kind: 'Townsfolk', tags: ['Foggy street'], stands: { tall: 1.3 } },
  newsSeller: { letter: 'ș', name: 'Newspaper seller', kind: 'Townsfolk', tags: ['Foggy street', 'City'], stands: { tall: 1.3 } },
  chimneySweep: { letter: 'Ț', name: 'Chimney sweep', kind: 'Townsfolk', tags: ['Foggy street', 'Town'], stands: { tall: 1.3 } },
  sleepwalker: { letter: 'ț', name: 'Sleepwalker', kind: 'Townsfolk', tags: ['Foggy street', 'Haunted house'], stands: { tall: 1.3 } },
  crossLady: { letter: 'Ȝ', name: 'Small angry old lady', kind: 'Townsfolk', tags: ['Foggy street', 'Haunted house'], stands: { tall: 1.3 } },
  // A door as it was left. Not among what is built: a door becomes them.
  openDoor: { letter: 'â', name: 'Open door', kind: 'Architecture', tags: [], stands: { tall: 2.6, joins: true } },
  lockedDoor: { letter: 'ã', name: 'Locked door', kind: 'Architecture', tags: [], stands: { tall: 2.6, joins: true } },
  openPortcullis: { letter: 'ä', name: 'Open portcullis', kind: 'Architecture', tags: [], stands: { tall: 2.6, joins: true } },
});
export type Thing = keyof typeof THINGS;
/** What has a front, and which way its picture from above looks (facing.ts): T turns it. What is round, grown or joined has none. */
export const FRONTS: { readonly [K in Thing]?: number } = {
  chair: 4, armchair: 4, throne: 4, wardrobe: 4, lectern: 4, ladder: 4, chest: 4, kegs: 4, weaponRack: 4, hearth: 4, candelabra: 4,
  statue: 4, armor: 4, spectators: 4, cage: 4, banner: 4, globe: 4, books: 4, dummy: 4, target: 4, bell: 4, telescope: 1,
  spikes: 4, signpost: 4, well: 4, log: 2, handcart: 2, mineCart: 2, wheelbarrow: 6, rowboat: 6, sled: 2,
  rat: 2, cat: 2, dog: 2, chicken: 2, pig: 2, sheep: 2, rabbit: 2, cow: 2, horse: 2, crow: 2, frog: 2, snake: 2, spider: 2,
  guard: 4, merchant: 4, clerk: 4, priest: 4, townsman: 4, townswoman: 4, child: 4, farmer: 4, blacksmith: 4, innkeeper: 4, noble: 4, minstrel: 4,
  idol: 4, anchor: 4, shipWheel: 4, cannon: 2, fish: 4, mast: 4, tombstone: 4, graveCross: 4, openGrave: 4, graveMound: 4, bedroll: 4, spitRoast: 4, backpack: 4, woodpile: 4, mineProp: 4, pickaxes: 4, drainPipe: 4,
  ledLight: 4, neonSign: 4, paperLanterns: 4, trashCan: 4, drums: 4, trafficLight: 4, vending: 4, arcade: 4, computerDesk: 4, wallScreen: 4, motorbike: 4, barrier: 4, airCon: 4, dish: 4, securityCamera: 4, bottleShelf: 4, djDesk: 4, speakers: 4, sofa: 4, synthPod: 4,
  operatingTable: 4, robotArm: 4, serverRack: 4, powerBox: 4, cleaningRobot: 4, robotCat: 4, bartender: 4, scientist: 4, officeWorker: 4,
  porchPost: 4, trackBuffer: 4, rockingChair: 4, safe: 4, dynamite: 4, suitcases: 4, piano: 4, wantedBoard: 4, townClock: 4, wheeledClock: 4, saddleRack: 4, mineWinch: 4, goldSluice: 4, cowSkull: 4, railSignal: 4, waterTrough: 4, handPump: 4, telegraphPole: 4,
  hornedHare: 4, prairieWolf: 4, vulture: 4, armadillo: 4, cowhand: 4, sheriff: 4, prospector: 4,
  rigging: 4, hammock: 4, chartTable: 4, openChest: 4, coconuts: 4, limeCrate: 4, pirateFlag: 4, figurehead: 4, divingSuit: 4, fishingNet: 4, mopBucket: 4, stoneHead: 4, totemPole: 4, messageBottle: 4, bananaPlant: 4, driftwood: 4, shells: 4, giantClam: 4, parrot: 4, hatParrot: 4, seagull: 4, crab: 4, monkey: 4, seaTurtle: 4, sailor: 4, seaCaptain: 4, shipCook: 4,
  steamPipes: 4, energyFence: 4, captainChair: 4, eggChair: 4, foldingChair: 4, cargoBox: 4, fuelTanks: 4, suitRack: 4, toolCart: 4, coffeeMachine: 4, helmConsole: 4, cryoPod: 4, reactor: 4, laserTurret: 4, escapePod: 4, ticketMachine: 4, parkingSign: 4, satellite: 4, spaceProbe: 4, moonFlag: 4, monolith: 4, growShelf: 4, eyePlant: 4, fluffHopper: 4, spaceSlug: 4, helperRobot: 4, jellyClerk: 4, astronaut: 4, pilot: 4, starTraveler: 4,
  bunting: 4, popcornCart: 4, cakeTable: 4, fishingGame: 4, scarecrow: 4, festivalDrum: 4, hornSpeakers: 4, hayBales: 4, festivalOx: 4, streetPhone: 4, icePopCart: 4, streetShrine: 4, clayFilter: 4, woodStove: 4, bicycle: 4, hangingVines: 4, backwardTracks: 4, dugout: 2, redCap: 4, herbRack: 4, toucan: 4, capybara: 4, anteater: 4, pinkDolphin: 4, caiman: 4, sloth: 4, zebu: 4, saci: 4, forestBoy: 4, accordionist: 4, festivalDancer: 4, foodSeller: 4, riverFisher: 4,
  postBox: 4, chestnutOven: 4, pram: 4, pennyBicycle: 4, barrelOrgan: 4, velvetCurtain: 4, grandClock: 4, oldPortrait: 4, tallMirror: 4, sheetChair: 4, dollHouse: 4, rockingHorse: 4, gramophone: 4, teaTable: 4, coatStand: 4, stuffedOwl: 4, cobwebs: 4, spiritTable: 4, clawBath: 4, musicStand: 4, robeRack: 4, deepIdol: 4, wineRack: 4, standingCoffin: 4, chainedBook: 4, wetArm: 4, redSeats: 4, footlights: 4, limelight: 4, harp: 4, costumeRack: 4, puppetBooth: 4, strengthTest: 4, oddMirror: 4, fairLights: 4, jackBox: 4, strapTable: 4, brainJar: 4, bigLever: 4, blackboard: 4, boneMan: 4, jarShelf: 4, pharaohCase: 4, bat: 4, owl: 4, moth: 4, constable: 4, lamplighter: 4, newsSeller: 4, chimneySweep: 4, sleepwalker: 4, crossLady: 4,
};
export const canTurn = (t: Thing): boolean => FRONTS[t] !== undefined;
export const THING_IDS = Object.keys(THINGS) as [Thing, ...Thing[]];
/** They go on into each other, and a way through one of them is made of the same. */
export const WALLS = ['wall', 'caveWall', 'timberWall', 'castleWall', 'concreteWall', 'steelWall', 'plankWall', 'hullWall', 'bambooWall', 'shipWall', 'paintedWall', 'mudWall', 'sootWall', 'paperWall'] as const satisfies readonly Thing[];
export type Wall = (typeof WALLS)[number];
export const isWall = (t: Thing | null): t is Wall => (WALLS as readonly (Thing | null)[]).includes(t);
/** What stands in a gap of a wall. */
const DOOR_STATES = ['openDoor', 'lockedDoor', 'openPortcullis'] as const satisfies readonly Thing[];
export const WAYS = ['doorway', 'door', 'portcullis', 'swingDoors', ...DOOR_STATES] as const satisfies readonly Thing[];
export type Way = (typeof WAYS)[number];
export const isWay = (t: Thing): t is Way => (WAYS as readonly Thing[]).includes(t);
/** What the Build tool offers. */
export const BUILD_IDS = THING_IDS.filter((t) => !(DOOR_STATES as readonly Thing[]).includes(t));

export const GROUNDS = {
  /** `kind`: laid on a floor, it is also among the things of that kind. */
  grass: { letter: 'g', name: 'Grass', tags: ['Town', 'Wilds', 'River', 'Graveyard', 'Camp', 'Old West', 'Island', 'Festival', 'Ranch', 'Rainforest', 'Night fair'] },
  dirt: { letter: 'd', name: 'Dirt', tags: ['Dungeon', 'Town', 'Wilds', 'Arena', 'River', 'Graveyard', 'Camp', 'Mine', 'Old West', 'Railway', 'Desert', 'Island', 'Festival', 'Ranch'] },
  stone: { letter: 's', name: 'Stone floor', tags: ['Dungeon', 'Tavern', 'Castle', 'Town', 'Guard house', 'Library', 'Temple', 'Sewer', 'City', 'Mad laboratory', 'Cult cellar'] },
  wood: { letter: 'w', name: 'Wood floor', tags: ['Tavern', 'Town', 'Library', "Wizard's lab", 'Harbor', 'Old West', 'Saloon', 'Railway', 'Ship', 'Ranch', 'Haunted house', 'Theater'] },
  sand: { letter: 'a', name: 'Sand', tags: ['Wilds', 'Arena', 'Harbor', 'Old West', 'Desert', 'Island', 'Sea cave', 'Alien planet'] },
  snow: { letter: 'n', name: 'Snow', tags: ['Wilds'] },
  water: { letter: 'u', name: 'Water', tags: ['Dungeon', 'Town', 'Wilds', 'River', 'Harbor', 'Island', 'Sea cave', 'Ship', 'Rainforest'] },
  sewage: { letter: 'q', name: 'Sewage', tags: ['Sewer', 'Dungeon'] },
  lava: { letter: 'l', name: 'Lava', tags: ['Dungeon', 'Wilds', 'Alien planet'] },
  cobbles: { letter: 'c', name: 'Cobbles', tags: ['Castle', 'Town', 'Market', 'Harbor', 'Festival', 'Foggy street', 'Night fair'] },
  cave: { letter: 'v', name: 'Cave floor', tags: ['Dungeon', 'Mine', 'Desert', 'Sea cave', 'Alien planet', "Witch's cave"] },
  moss: { letter: 'm', name: 'Moss', tags: ['Dungeon', 'Wilds', 'Sewer', 'Graveyard', 'Sea cave', 'Alien planet', 'Rainforest', "Witch's cave"] },
  flagstones: { letter: 'f', name: 'Flagstones', tags: ['Dungeon', 'Castle', "Wizard's lab", 'Guard house', 'Temple', 'Sewer', 'Cult cellar'] },
  marble: { letter: 'b', name: 'Marble', tags: ['Castle', 'Throne room', 'Temple'] },
  tiles: { letter: 't', name: 'Tiles', tags: ['Castle', 'Town', "Wizard's lab", 'Throne room', 'Bar', 'Lab', 'Space station', 'Mad laboratory'] },
  straw: { letter: 'h', name: 'Straw', tags: ['Dungeon', 'Town', 'Guard house', 'Market', 'Camp', 'Old West', 'Ranch', 'Festival'] },
  gravel: { letter: 'e', name: 'Gravel', tags: ['Town', 'Wilds', 'Arena', 'River', 'Graveyard', 'Mine', 'Railway', 'Alien planet', 'Foggy street'] },
  rug: { letter: 'r', name: 'Rug', tags: ['Tavern', 'Castle', 'Town', "Wizard's lab", 'Library', 'Saloon', 'Haunted house'], kind: 'Decor' },
  carpet: { letter: 'p', name: 'Red carpet', tags: ['Castle', 'Throne room', 'Temple', 'Theater', 'Haunted house'], kind: 'Decor' },
  asphalt: { letter: 'j', name: 'Asphalt', tags: ['City'] },
  metalFloor: { letter: 'k', name: 'Metal floor', tags: ['Lab', 'Server room', 'City', 'Space station', 'Starship'] },
  danceFloor: { letter: 'o', name: 'Dance floor', tags: ['Bar'], kind: 'Decor' },
  crackedEarth: { letter: 'x', name: 'Cracked earth', tags: ['Wilds', 'Old West', 'Desert', 'Alien planet'] },
  deck: { letter: 'i', name: "Ship's deck", tags: ['Ship', 'Harbor'] },
  jungle: { letter: 'z', name: 'Jungle floor', tags: ['Island', 'Wilds', 'Rainforest'] },
  space: { letter: 'y', name: 'Space', tags: ['Space station', 'Starship', 'Alien planet'] },
  moonDust: { letter: 'A', name: 'Moon dust', tags: ['Alien planet'] },
  alienGrass: { letter: 'B', name: 'Alien grass', tags: ['Alien planet'] },
  redEarth: { letter: 'C', name: 'Red earth', tags: ['Ranch', 'Festival', 'Rainforest', 'Wilds'] },
  wavePaving: { letter: 'D', name: 'Wave pavement', tags: ['Town', 'City'] },
  brownWater: { letter: 'E', name: 'Brown river', tags: ['River', 'Rainforest'] },
  blackWater: { letter: 'F', name: 'Black water', tags: ['Cult cellar', 'Sewer', 'Harbor', 'Dungeon'] },
  checkers: { letter: 'G', name: 'Black and white tiles', tags: ['Haunted house', 'Mad laboratory', 'Theater', 'Castle'] },
  wetCobbles: { letter: 'H', name: 'Wet cobbles', tags: ['Foggy street', 'Town', 'Harbor'] },
  parquet: { letter: 'I', name: 'Parquet', tags: ['Haunted house', 'Theater', 'Library'] },
} as const satisfies Record<string, { letter: string; name: string; tags: readonly Tag[]; kind?: Kind }>;
export type Ground = keyof typeof GROUNDS;
export const GROUND_IDS = Object.keys(GROUNDS) as [Ground, ...Ground[]];

/** How far the ground may go up or down, in feet, and its letter. */
const HEIGHTS = [[-20, 'B'], [-10, 'C'], [-5, 'D'], [5, 'a'], [10, 'b'], [20, 'd'], [30, 'e']] as const;
export const HEIGHT_FEET: readonly number[] = HEIGHTS.map(([feet]) => feet);

/** Difficult ground, by what it is. */
export const ROUGHS = {
  roots: { letter: 'r', name: 'Roots' },
  mud: { letter: 'm', name: 'Mud' },
  rubble: { letter: 'b', name: 'Rubble' },
  undergrowth: { letter: 'u', name: 'Undergrowth' },
  shallows: { letter: 'w', name: 'Shallow water' },
  ice: { letter: 'i', name: 'Ice' },
  deepSnow: { letter: 's', name: 'Deep snow' },
} as const;
export type Rough = keyof typeof ROUGHS;
export const ROUGH_IDS = Object.keys(ROUGHS) as [Rough, ...Rough[]];

/**
 * What the map's own picture shows on a square, said by the game master: the 3D view guesses it otherwise. In squares, how
 * high it is. Among the things, but nothing is drawn for it: the picture is seen there.
 */
export const SEEN = {
  flat: { letter: '_', name: 'Flat', high: 0 },
  low: { letter: '=', name: 'Low', high: 0.42 },
  wall: { letter: '#', name: 'Wall', high: 2.6 },
} as const;
export type Seen = keyof typeof SEEN;
export const SEEN_IDS = Object.keys(SEEN) as [Seen, ...Seen[]];

/** One letter a square, row by row; '.' for none. A map with nothing at all has null instead. */
export interface Scenery {
  things: string;
  ground: string;
  /** Absent where all is level, and where nothing is difficult. */
  heights?: string;
  rough?: string;
  /** Pieces larger than a square, each on its top left one (large.ts). A square has a thing or a part of one of these, never both. */
  large?: string;
  /** Doors only the game master knows of, each in the wall on its square, which stays one. Players never get this (seenScenery). */
  secret?: string;
  /** What is painted: two colors in one letter (colors.ts), of a larger piece on its top left square. */
  colors?: string;
}
export const LAYERS = ['things', 'ground', 'heights', 'rough', 'large', 'secret', 'colors'] as const;
export type Layer = (typeof LAYERS)[number];
/** What Erase takes, in this order, the larger pieces with the things. Never the lie of the land: who clears bushes would flatten the hill under them. */
export const ERASED = ['things', 'ground'] as const satisfies readonly Layer[];
const NONE = '.';
const SAME = ' ';
const SECRET = 's';
/** Turned by hand, a thing has another letter: its own and the way it looks, 0 to 7. */
const letterOf = (t: Thing, turn?: number) => (turn === undefined ? THINGS[t].letter : String.fromCharCode(0x100 + THINGS[t].letter.charCodeAt(0) * 8 + turn));
const turnedOf = new Map(THING_IDS.filter(canTurn).flatMap((thing) => Array.from({ length: 8 }, (_, turn) => [letterOf(thing, turn), { thing, turn }] as const)));
const thingOf = new Map([...THING_IDS.map((id) => [THINGS[id].letter, id] as const), ...[...turnedOf].map(([letter, { thing }]) => [letter, thing] as const)]);
const seenOf = new Map(SEEN_IDS.map((id) => [SEEN[id].letter as string, id]));
const groundOf = new Map(GROUND_IDS.map((id) => [GROUNDS[id].letter as string, id]));
const roughKinds = new Map(ROUGH_IDS.map((id) => [ROUGHS[id].letter as string, id]));
const feetOf = new Map<string, number>(HEIGHTS.map(([feet, letter]) => [letter, feet]));
const heightLetter = new Map<number, string>(HEIGHTS.map(([feet, letter]) => [feet, letter]));
const LETTERS: Record<Layer, { has(letter: string): boolean }> = { things: new Map<string, unknown>([...thingOf, ...seenOf]), ground: groundOf, heights: feetOf, rough: roughKinds, large: { has: (c) => !!pieceOf(c) }, secret: new Set([SECRET]), colors: { has: (c) => !!colorsOf(c) } };

/** A larger piece on the map: its squares, as it is turned. */
export interface LargeOnMap extends FogRect { piece: Piece; turn: Turn }
const EMPTY: ReadonlyMap<number, LargeOnMap> = new Map();
/** By square. A scenery is never changed, only replaced. */
const covers = new WeakMap<Scenery, { cols: number; by: ReadonlyMap<number, LargeOnMap> }>();
function coverOf(s: Scenery | null, cols: number): ReadonlyMap<number, LargeOnMap> {
  if (!s?.large) return EMPTY;
  const known = covers.get(s);
  if (known?.cols === cols) return known.by;
  const by = new Map<number, LargeOnMap>();
  for (const l of piecesIn(s.large, cols)) for (const i of squaresOf(l, cols)) by.set(i, l);
  covers.set(s, { cols, by });
  return by;
}
function piecesIn(cells: string, cols: number): LargeOnMap[] {
  const out: LargeOnMap[] = [];
  for (let i = 0; i < cells.length; i++) {
    const is = cells[i] === NONE ? undefined : pieceOf(cells[i]!);
    if (is) out.push({ ...is, x: i % cols, y: Math.floor(i / cols), ...largeSize(is.piece, is.turn) });
  }
  return out;
}
const squaresOf = ({ x, y, w, h }: FogRect, cols: number) => Array.from({ length: w * h }, (_, i) => (y + Math.floor(i / w)) * cols + x + (i % w));
/** All of them, by their top left squares, row by row. */
export const largesOf = (s: Scenery | null, cols: number): LargeOnMap[] => [...new Set(coverOf(s, cols).values())];
/** The one that covers a square. */
export const largeAt = (s: Scenery | null, cols: number, x: number, y: number): LargeOnMap | null => (x < 0 || y < 0 || x >= cols ? null : (coverOf(s, cols).get(y * cols + x) ?? null));

export function thingAt(s: Scenery, cols: number, x: number, y: number): Thing | null {
  return x < 0 || y < 0 || x >= cols ? null : (thingOf.get(s.things[y * cols + x] ?? NONE) ?? null);
}
/** The way the game master turned it, clockwise from north; null where nobody did (fronts.ts says where it looks then). */
export const turnAt = (s: Scenery, cols: number, x: number, y: number): number | null => (x < 0 || y < 0 || x >= cols ? null : (turnedOf.get(s.things[y * cols + x] ?? NONE)?.turn ?? null));
/** These squares when their place is turned by a quarter, with the clock. */
export const turnedThings = (things: string): string => [...things].map((c) => { const is = turnedOf.get(c); return is ? letterOf(is.thing, (is.turn + 2) % 8) : c; }).join('');
export const seenAt = (s: Scenery, cols: number, x: number, y: number): Seen | null => (x < 0 || y < 0 || x >= cols ? null : (seenOf.get(s.things[y * cols + x] ?? NONE) ?? null));
export function groundAt(s: Scenery, cols: number, x: number, y: number): Ground | null {
  return x < 0 || y < 0 || x >= cols ? null : (groundOf.get(s.ground[y * cols + x] ?? NONE) ?? null);
}

/** The colors of what is on a square, a thing or a part of a larger piece; null where it has its own. */
export function colorsAt(s: Scenery | null, cols: number, x: number, y: number): Colors | null {
  if (!s?.colors || x < 0 || y < 0 || x >= cols) return null;
  const l = largeAt(s, cols, x, y);
  return colorsOf(l ? s.colors[l.y * cols + l.x] : s.colors[y * cols + x]);
}

/** What a way through a wall is made of: the first wall beside it or, in a wide gate, beside the ways next to it; else bricks. */
export const wallBeside = (s: Scenery, cols: number, x: number, y: number): Wall => wallOf(s, cols, x, y).wall;
/** And how that wall is painted. */
export function wallOf(s: Scenery, cols: number, x: number, y: number): { wall: Wall; colors: Colors | null } {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    let far = 1;
    let t = thingAt(s, cols, x + dx, y + dy);
    while (t && isWay(t)) t = thingAt(s, cols, x + dx * ++far, y + dy * far);
    if (isWall(t)) return { wall: t, colors: colorsAt(s, cols, x + dx * far, y + dy * far) };
  }
  return { wall: 'wall', colors: null };
}

/** In feet over the rest of the map, or under it. */
export function heightAt(s: Scenery | null, cols: number, x: number, y: number): number {
  return x < 0 || y < 0 || x >= cols ? 0 : (feetOf.get(s?.heights?.[y * cols + x] ?? NONE) ?? 0);
}
export function roughAt(s: Scenery | null, cols: number, x: number, y: number): Rough | null {
  return x < 0 || y < 0 || x >= cols ? null : (roughKinds.get(s?.rough?.[y * cols + x] ?? NONE) ?? null);
}

export const secretAt = (s: Scenery | null, cols: number, x: number, y: number): boolean => x >= 0 && y >= 0 && x < cols && s?.secret?.[y * cols + x] === SECRET;

/** Whether the game master made anything of this square: then nothing is guessed there from the map's picture. */
export const builtAt = (s: Scenery, cols: number, x: number, y: number): boolean => !!(thingAt(s, cols, x, y) ?? seenAt(s, cols, x, y) ?? groundAt(s, cols, x, y) ?? roughAt(s, cols, x, y) ?? largeAt(s, cols, x, y)) || heightAt(s, cols, x, y) !== 0;

/** Each joined part that is higher or lower than the map, by the first of its squares: its number goes there. */
export function heightParts(s: Scenery, cols: number, rows: number): { x: number; y: number; feet: number }[] {
  if (!s.heights) return [];
  const been = new Set<number>();
  const parts: { x: number; y: number; feet: number }[] = [];
  for (let start = 0; start < cols * rows; start++) {
    const feet = heightAt(s, cols, start % cols, Math.floor(start / cols));
    if (!feet || been.has(start)) continue;
    const part = [start];
    been.add(start);
    for (const i of part) {
      const [x, y] = [i % cols, Math.floor(i / cols)];
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
        const n = ny * cols + nx;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || been.has(n) || heightAt(s, cols, nx, ny) !== feet) continue;
        been.add(n);
        part.push(n);
      }
    }
    parts.push({ x: start % cols, y: Math.floor(start / cols), feet });
  }
  return parts;
}

/** One stroke of the Build tool. */
export type SceneryChange =
  /** `hollow`: only round the edge, a room. `turn`: the way it looks, for what has a front. Without `colors` it has its own; but a door that is opened or locked keeps those it has. */
  | { do: 'put'; rect: FogRect; thing: Thing; hollow?: boolean; turn?: number; colors?: Colors }
  | { do: 'seen'; rect: FogRect; seen: Seen }
  | { do: 'ground'; rect: FogRect; ground: Ground }
  /** 0 is level. */
  | { do: 'height'; rect: FogRect; feet: number }
  /** Null: easy to walk on again. */
  | { do: 'rough'; rect: FogRect; rough: Rough | null }
  /** On the walls there; an ordinary door put on it shows it. */
  | { do: 'secret'; rect: FogRect }
  /** One, on just these squares: not if they aren't all on the map. */
  | { do: 'large'; rect: FogRect; piece: Piece; turn: Turn; colors?: Colors }
  /** Paints what is there, each larger piece with a square in it too. Both parts: the one without a color gets its own again. What has none of the chosen parts stays as it is. null: its own colors again. */
  | { do: 'color'; rect: FogRect; colors: Colors | null }
  | { do: 'erase'; rect: FogRect }
  /**
   * Undo: these squares as they were, row by row; a space for one that stays as it is. `whole`: a place is put down there,
   * and every larger piece with a square in it goes first, also where the place has only floor. Never in an undo: it would
   * take what was put there since.
   */
  | ({ do: 'restore'; rect: FogRect; whole?: true } & Scenery)
  | { do: 'clear' };

const some = (cells: string | undefined): cells is string => !!cells && /[^.]/.test(cells);
const tidy = (all: Scenery): Scenery | null => {
  // Whatever took the wall away, its secret door is gone with it; and with anything its colors.
  const s = {
    ...all,
    ...(some(all.secret) && { secret: [...all.secret].map((c, i) => (isWall(thingOf.get(all.things[i]!) ?? null) ? c : NONE)).join('') }),
    ...(some(all.colors) && { colors: [...all.colors].map((c, i) => (all.things[i] !== NONE || (all.large?.[i] ?? NONE) !== NONE ? c : NONE)).join('') }),
  };
  if (!LAYERS.some((l) => some(s[l]))) return null;
  const { things, ground } = s;
  return { things, ground, ...Object.fromEntries(LAYERS.filter((l) => mayLack(l) && some(s[l])).map((l) => [l, s[l]])) };
};

/** Whether a square of a rectangle is on its edge: where the walls of a room go. */
export const onEdge = ({ x, y, w, h }: FogRect, cx: number, cy: number) => cx === x || cy === y || cx === x + w - 1 || cy === y + h - 1;

/** The larger pieces a stroke takes away: those with a square it writes on. */
export function largesHit(s: Scenery | null, cols: number, change: SceneryChange): LargeOnMap[] {
  if (change.do === 'clear') return largesOf(s, cols);
  if (change.do !== 'put' && change.do !== 'seen' && change.do !== 'erase' && change.do !== 'large' && !(change.do === 'restore' && change.whole)) return [];
  const { rect } = change;
  return largesIn(s, cols, rect, (cx, cy) => change.do !== 'put' || !change.hollow || onEdge(rect, cx, cy));
}
const largesIn = (s: Scenery | null, cols: number, { x, y, w, h }: FogRect, counts = (_x: number, _y: number) => true): LargeOnMap[] =>
  largesOf(s, cols).filter((l) => {
    for (let cy = Math.max(y, l.y); cy < Math.min(y + h, l.y + l.h); cy++) for (let cx = Math.max(x, l.x); cx < Math.min(x + w, l.x + l.w); cx++) if (counts(cx, cy)) return true;
    return false;
  });
/** Opened, shut or locked it is the same door, and players who may not know that it was locked must see no other. */
const sameDoor = (a: Thing | null, b: Thing) => !!a && isWay(a) && isWay(b) && /portcullis/i.test(a) === /portcullis/i.test(b);

const without = (large: string, gone: readonly LargeOnMap[], cols: number): string => {
  if (!gone.length) return large;
  const at = new Set(gone.map((l) => l.y * cols + l.x));
  return [...large].map((c, i) => (at.has(i) ? NONE : c)).join('');
};

/** One thing to a square again, and only whole pieces: what was just put back (`won`) stays, and what is in its way goes. */
function settled(s: Scenery, cols: number, rows: number, won: (l: 'things' | 'large', i: number) => boolean): Scenery {
  if (!some(s.large)) return s;
  const [things, large] = [[...s.things], [...s.large]];
  const taken = new Set<number>();
  const pieces = piecesIn(s.large, cols).map((l) => ({ l, at: l.y * cols + l.x })).map((p) => ({ ...p, back: won('large', p.at) }));
  for (const { l, at, back } of pieces.sort((a, b) => Number(b.back) - Number(a.back))) {
    const squares = squaresOf(l, cols);
    const stays = l.x + l.w <= cols && l.y + l.h <= rows && !squares.some((i) => taken.has(i) || (!back && things[i] !== NONE && won('things', i)));
    if (!stays) large[at] = NONE;
    else for (const i of squares) { taken.add(i); things[i] = NONE; }
  }
  return { ...s, things: things.join(''), large: large.join('') };
}

/** The scenery after a stroke, cut to the map. Erasing takes the things; where there are none, the ground. */
export function changeScenery(was: Scenery | null, cols: number, rows: number, change: SceneryChange): Scenery | null {
  if (change.do === 'clear') return null;
  const none = NONE.repeat(cols * rows);
  const s = { things: none, ground: none, heights: none, rough: none, large: none, secret: none, colors: none, ...was };
  const { x, y, w, h } = change.rect;
  const [x0, y0, x1, y1] = [Math.max(0, x), Math.max(0, y), Math.min(cols, x + w), Math.min(rows, y + h)];
  if (x0 >= x1 || y0 >= y1) return was;
  // Only its own rows are gone through: a replay does this for every stroke there ever was.
  const paint = (cells: string, letterAt: (cx: number, cy: number) => string) => {
    let out = cells.slice(0, y0 * cols);
    for (let cy = y0; cy < y1; cy++) {
      const row = cells.slice(cy * cols, (cy + 1) * cols);
      out += row.slice(0, x0);
      for (let cx = x0; cx < x1; cx++) {
        const letter = letterAt(cx, cy);
        out += letter === SAME ? row[cx] : letter;
      }
      out += row.slice(x1);
    }
    return out + cells.slice(y1 * cols);
  };
  if (change.do === 'restore') {
    if (LAYERS.some((l) => (change[l]?.length ?? w * h) !== w * h)) return was;
    const back = (l: Layer) => { const were = change[l]; return were === undefined ? s[l] : paint(s[l], (cx, cy) => were[(cy - y) * w + cx - x]!); };
    if (change.whole) s.large = without(s.large, largesHit(was, cols, change), cols);
    const all = { things: back('things'), ground: back('ground'), heights: back('heights'), rough: back('rough'), large: back('large'), secret: s.secret, colors: s.colors };
    // Another wall there has no secret door but its own.
    all.secret = paint(s.secret, (cx, cy) => { const i = (cy - y) * w + cx - x; return change.secret?.[i] ?? (change.things[i] === SAME ? SAME : NONE); });
    // And another thing none of the colors that were there.
    all.colors = paint(s.colors, (cx, cy) => { const i = (cy - y) * w + cx - x; return change.colors?.[i] ?? (change.things[i] === SAME && (change.large?.[i] ?? SAME) === SAME ? SAME : NONE); });
    const won = (l: Layer, i: number) => { const [cx, cy] = [i % cols - x, Math.floor(i / cols) - y]; return cx >= 0 && cy >= 0 && cx < w && cy < h && (change[l]?.[cy * w + cx] ?? SAME) !== SAME; };
    return tidy(settled(all, cols, rows, won));
  }
  if (change.do === 'ground') return tidy({ ...s, ground: paint(s.ground, () => GROUNDS[change.ground].letter) });
  if (change.do === 'height') return tidy({ ...s, heights: paint(s.heights, () => heightLetter.get(change.feet) ?? NONE) });
  if (change.do === 'rough') return tidy({ ...s, rough: paint(s.rough, () => (change.rough ? ROUGHS[change.rough].letter : NONE)) });
  if (change.do === 'secret') return tidy({ ...s, secret: paint(s.secret, () => SECRET) });
  if (change.do === 'color') {
    const { primary, secondary } = change.colors ?? {};
    // What has none of the chosen parts stays as it is.
    const letter = (what: Thing | Large, none: string) => { const is = colorsLetter({ primary, secondary }, what); return is === NONE && (primary || secondary) ? none : is; };
    const colors = [...paint(s.colors, (cx, cy) => { const t = thingAt(s, cols, cx, cy); return t ? letter(t, SAME) : SAME; })];
    for (const l of largesIn(was, cols, change.rect)) if (!isOwn(l.piece)) colors[l.y * cols + l.x] = letter(l.piece, colors[l.y * cols + l.x]!);
    return tidy({ ...s, colors: colors.join('') });
  }
  const gone = largesHit(was, cols, change);
  const large = without(s.large, gone, cols);
  if (change.do === 'large') {
    const size = largeSize(change.piece, change.turn);
    if (x < 0 || y < 0 || x + w > cols || y + h > rows || w !== size.w || h !== size.h) return was;
    const at = y * cols + x;
    const painted = isOwn(change.piece) ? NONE : colorsLetter(change.colors ?? {}, change.piece);
    return tidy({ ...s, things: paint(s.things, () => NONE), large: large.slice(0, at) + largeLetter(change.piece, change.turn) + large.slice(at + 1), colors: paint(s.colors, (cx, cy) => (cx === x && cy === y ? painted : NONE)) });
  }
  if (change.do === 'seen') return tidy({ ...s, large, things: paint(s.things, () => SEEN[change.seen].letter), colors: paint(s.colors, () => NONE) });
  if (change.do === 'put') {
    const letter = letterOf(change.thing, change.turn);
    const there = (put: string) => (cx: number, cy: number) => (change.hollow && !onEdge(change.rect, cx, cy) ? SAME : put);
    const painted = there(change.colors ? colorsLetter(change.colors, change.thing) : NONE);
    const colors = paint(s.colors, (cx, cy) => (!change.colors && sameDoor(thingAt(s, cols, cx, cy), change.thing) ? SAME : painted(cx, cy)));
    return tidy({ ...s, large, things: paint(s.things, there(letter)), secret: paint(s.secret, there(NONE)), colors });
  }
  for (const l of ERASED) {
    const left = paint(s[l], () => NONE);
    if (left !== s[l] || (l === 'things' && gone.length)) return tidy({ ...s, large, [l]: left });
  }
  return was;
}

/** What takes a stroke back: the squares it changes, as they are before it. Null if it changes none. */
export function undoOf(before: Scenery | null, cols: number, rows: number, change: SceneryChange): SceneryChange | null {
  const r = change.do === 'clear' ? { x: 0, y: 0, w: cols, h: rows } : change.rect;
  // A larger piece it takes away or paints may begin well outside of it.
  const more = largesHit(before, cols, change).length || (change.do === 'color' && largesIn(before, cols, r).length) ? LONGEST - 1 : 0;
  const [x, y] = [Math.max(0, r.x - more), Math.max(0, r.y - more)];
  const [w, h] = [Math.min(cols, r.x + r.w + more) - x, Math.min(rows, r.y + r.h + more) - y];
  if (w <= 0 || h <= 0) return null;
  return patchTo(before, changeScenery(before, cols, rows, change), cols, { x, y, w, h });
}
/** The one stroke that makes `before` of `after`, which differ only on these squares; null where they don't. */
export function patchTo(before: Scenery | null, after: Scenery | null, cols: number, { x, y, w, h }: FogRect): SceneryChange | null {
  const cut = (layer: Layer) => {
    let out = '';
    for (let cy = y; cy < y + h; cy++) {
      for (let i = cy * cols + x; i < cy * cols + x + w; i++) {
        const was = before?.[layer]?.[i] ?? NONE;
        // Another thing's colors say so too, or this one would get what is painted there by the time it comes back.
        const other = layer === 'colors' && (before?.things[i] !== after?.things[i] || before?.large?.[i] !== after?.large?.[i]);
        out += was === (after?.[layer]?.[i] ?? NONE) && !other ? SAME : was;
      }
    }
    return out;
  };
  const were = Object.fromEntries(LAYERS.map((l) => [l, cut(l)])) as Record<Layer, string>;
  // Not trim(): among the letters of own things there are some that count as spaces.
  const changes = (l: Layer) => [...were[l]].some((c) => c !== SAME);
  if (!LAYERS.some(changes)) return null;
  const { things, ground } = were;
  // The secret doors and the colors always go with it: one that a place brought in the same square would look unchanged, and go with that place's wall.
  const goes = (l: Layer) => mayLack(l) && (l === 'colors' ? !!before?.colors || !!after?.colors : changes(l) || (l === 'secret' && !!before?.secret));
  return { do: 'restore', rect: { x, y, w, h }, things, ground, ...Object.fromEntries(LAYERS.filter(goes).map((l) => [l, were[l]])) };
}

/** Whether these are the letters of so many squares. */
const fits = (cells: unknown, squares: number, letters: { has(letter: string): boolean }): cells is string => typeof cells === 'string' && cells.length === squares && [...new Set(cells)].every((c) => c === NONE || letters.has(c));
const mayLack = (l: Layer) => l !== 'things' && l !== 'ground';
/** Whether an undo gives back what there can be on so many squares. */
export const isPatch = (s: Scenery, squares: number) => LAYERS.every((l) => (s[l] === undefined && mayLack(l)) || fits(s[l]?.replaceAll(SAME, NONE), squares, LETTERS[l]));

/** For a resized grid: everything stays on its square. */
export function resizeScenery(s: Scenery | null, oldCols: number, oldRows: number, cols: number, rows: number): Scenery | null {
  if (!s) return null;
  const fit = (cells: string) => {
    let out = '';
    for (let y = 0; y < rows; y++) out += (y < oldRows ? cells.slice(y * oldCols, y * oldCols + Math.min(cols, oldCols)) : '').padEnd(cols, NONE);
    return out;
  };
  const all = { things: fit(s.things), ground: fit(s.ground), heights: s.heights && fit(s.heights), rough: s.rough && fit(s.rough), large: s.large && fit(s.large), secret: s.secret && fit(s.secret), colors: s.colors && fit(s.colors) };
  return tidy(settled(all, cols, rows, () => false));
}

/** Square by square: `a` where the mask says '1', else `b`. */
const pick = (mask: FogMask, a: string, b: string) => [...mask].map((m, i) => (m === '1' ? a[i] : b[i])).join('');

/**
 * What somebody has of it who sees it now where `fog` is off, and elsewhere remembers `known`: only a merge, with its
 * secrets still in it (sceneryKnown.ts). A larger piece is seen whole from the first of its squares; one remembered is gone
 * as soon as one of its squares is seen without it.
 */
export function seenWith(now: Scenery | null, known: Scenery | null, fog: FogMask | null, cols: number): Scenery | null {
  if (!fog || (!now && !known)) return now;
  const none = NONE.repeat(fog.length);
  const [a, b] = [now ?? { things: none, ground: none }, known ?? { things: none, ground: none }];
  const of = (l: Layer) => (a[l] || b[l] ? pick(fog, a[l] ?? none, b[l] ?? none) : undefined);
  const seen = tidy({ things: pick(fog, a.things, b.things), ground: pick(fog, a.ground, b.ground), heights: of('heights'), rough: of('rough'), colors: of('colors') });
  if (!a.large && !b.large) return seen;
  const [things, large, colors] = [[...(seen?.things ?? none)], [...none], [...(seen?.colors ?? none)]];
  const taken = new Set<number>();
  const clear = (i: number) => fog[i] === '1';
  const place = (l: LargeOnMap, of: Scenery) => {
    const at = l.y * cols + l.x;
    large[at] = largeLetter(l.piece, l.turn);
    for (const i of squaresOf(l, cols)) { taken.add(i); things[i] = colors[i] = NONE; }
    colors[at] = of.colors?.[at] ?? NONE;
  };
  for (const l of largesOf(a, cols)) if (squaresOf(l, cols).some(clear)) place(l, a);
  for (const l of largesOf(b, cols)) if (!squaresOf(l, cols).some((i) => clear(i) || taken.has(i))) place(l, b);
  return tidy({ things: things.join(''), ground: seen?.ground ?? none, heights: seen?.heights, rough: seen?.rough, large: large.join(''), colors: colors.join('') });
}

/**
 * As it was stored; none if it can't be read or isn't for a map of this many squares. A letter this version doesn't know
 * stays: a newer one put it there, and the next stroke saves the whole map again.
 */
export function sceneryFrom(stored: unknown, squares: number): Scenery | null {
  try {
    const s = JSON.parse(String(stored ?? 'null')) as Partial<Scenery> | null;
    const right = (cells: unknown) => typeof cells === 'string' && cells.length === squares;
    return s && LAYERS.every((l) => (s[l] === undefined && mayLack(l)) || right(s[l])) ? tidy(s as Scenery) : null;
  } catch {
    return null;
  }
}

/** Which of its shapes a thing has: by its square, so that it is the same for everyone and stays when others are placed. */
export function shapeAt(x: number, y: number, shapes: number): number {
  const v = Math.sin(x * 127.1 + y * 311.7 + 0.5) * 43758.5453;
  return Math.floor((v - Math.floor(v)) * shapes);
}

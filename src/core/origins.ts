/**
 * Where a piece of art comes from: the game that it was made for, first in its list, and then the others that use it too.
 * It is no licence and says nothing of a book: "made for". Creatures and heroes are in stage/castOrigins.ts, which players must not get.
 */
import { LARGES, type Large } from './large.js';
import { GROUNDS, THINGS, type Ground, type Tag, type Thing } from './scenery.js';

/** `general`: for every game. */
export const ORIGINS = ['general', 'dnd5e', 'critrun-medieval', 'critrun-cyberpunk', 'critrun-wild-west', 'critrun-buccaneering', 'critrun-outer-space', 'critrun-folclore', 'critrun-nightmare', 'alphacephei', 'epico'] as const;
export type Origin = (typeof ORIGINS)[number];
export const ORIGIN_NAMES: Readonly<Record<Origin, string>> = {
  general: 'General', dnd5e: 'Dungeons & Dragons 5e', 'critrun-medieval': 'Crit & Run: Medieval', 'critrun-cyberpunk': 'Crit & Run: Cyberpunk', 'critrun-wild-west': 'Crit & Run: Wild West',
  'critrun-buccaneering': 'Crit & Run: Buccaneering', 'critrun-outer-space': 'Crit & Run: Outer Space', 'critrun-folclore': 'Crit & Run: Folclore', 'critrun-nightmare': 'Crit & Run: Nightmare',
  alphacephei: 'Alpha Cephei', epico: 'Épico RPG',
};
/** Never empty. The first is what it was made for, or `general` for a plain thing; the others use it too, or it suits them. */
export type Origins = readonly [Origin, ...Origin[]];

/** What was made for which game, each name once. A name that is in none is an error of the types below. `tags`: the places that only this game has. */
interface Made { tags: readonly Tag[]; things: readonly Thing[]; larges: readonly Large[]; grounds: readonly Ground[] }
const MADE = {
  general: {
    tags: ['Dungeon', 'Tavern', 'Castle', 'Town', 'Wilds', "Wizard's lab", 'Library', 'Throne room', 'Guard house', 'Arena', 'River', 'Market', 'Temple', 'Harbor', 'Graveyard', 'Camp', 'Mine', 'Sewer', 'Desert'],
    things: [
      'tree', 'pine', 'deadTree', 'bush', 'rock', 'boulder', 'grass', 'stump', 'campfire', 'wall', 'doorway', 'pillar', 'fence', 'table', 'chair', 'barrel', 'crate', 'chest', 'shelf', 'statue',
      'brazier', 'caveWall', 'timberWall', 'castleWall', 'battlement', 'door', 'portcullis', 'stairs', 'trapdoor', 'bones', 'stalagmites', 'torch', 'cage', 'sarcophagus', 'altar', 'counter',
      'roundTable', 'stool', 'kegs', 'hearth', 'wardrobe', 'candles', 'throne', 'banner', 'armor', 'weaponRack', 'fountain', 'candelabra', 'handcart', 'wheelbarrow', 'mineCart', 'rowboat', 'sled',
      'rat', 'cat', 'dog', 'chicken', 'pig', 'sheep', 'rabbit', 'cow', 'horse', 'crow', 'frog', 'snake', 'spider', 'alchemy', 'desk', 'fruit', 'cauldron', 'magicCircle', 'crystalBall', 'telescope',
      'globe', 'crystals', 'lectern', 'books', 'armchair', 'ladder', 'plant', 'urn', 'dummy', 'target', 'bell', 'bars', 'blood', 'spikes', 'spectators', 'reeds', 'log', 'lilies', 'signpost', 'sacks',
      'well', 'baskets', 'lampPost', 'flowers', 'hay', 'openDoor', 'lockedDoor', 'openPortcullis', 'guard', 'merchant', 'clerk', 'priest', 'townsman', 'townswoman', 'child', 'farmer', 'blacksmith',
      'innkeeper', 'noble', 'minstrel', 'font', 'incense', 'idol', 'bollard', 'anchor', 'ropes', 'shipWheel', 'capstan', 'cannon', 'fish', 'shipRail', 'mast', 'tombstone', 'graveCross', 'openGrave',
      'graveMound', 'ironFence', 'bedroll', 'spitRoast', 'backpack', 'woodpile', 'rails', 'mineProp', 'ore', 'lantern', 'powderKeg', 'pickaxes', 'grate', 'drainPipe', 'mushrooms', 'slime', 'garbage',
    ],
    larges: ['bed', 'bench', 'stage', 'wideStairs', 'woodBridge', 'wagon', 'bunkBed', 'stoneBridge', 'marketStall', 'carriage', 'brokenCart', 'fishingBoat', 'pew', 'organ', 'crane', 'gangplank', 'tent', 'coffin'],
    grounds: ['grass', 'dirt', 'stone', 'wood', 'sand', 'snow', 'water', 'lava', 'cobbles', 'cave', 'moss', 'flagstones', 'marble', 'tiles', 'straw', 'gravel', 'rug', 'carpet', 'sewage'],
  },
  'critrun-cyberpunk': {
    tags: ['City', 'Bar', 'Lab', 'Server room'],
    things: [
      'ledLight', 'neonSign', 'lightTube', 'paperLanterns', 'fireBarrel', 'trafficLight', 'vending', 'arcade', 'hologram', 'computerDesk', 'wallScreen', 'trashCan', 'motorbike', 'barrier',
      'chainFence', 'railing', 'roofVent', 'airCon', 'dish', 'securityCamera', 'barCounter', 'bottleShelf', 'djDesk', 'speakers', 'sofa', 'labBench', 'growthTank', 'synthPod', 'operatingTable',
      'robotArm', 'drums', 'serverRack', 'cables', 'powerBox', 'cleaningRobot', 'robotCat', 'concreteWall', 'steelWall', 'bartender', 'scientist', 'officeWorker',
    ],
    larges: ['car', 'airTaxi', 'dumpster', 'noodleStall', 'billboard', 'skylight'],
    grounds: ['asphalt', 'metalFloor', 'danceFloor'],
  },
  'critrun-wild-west': {
    tags: ['Old West', 'Saloon', 'Railway'],
    things: [
      'plankWall', 'swingDoors', 'hitchingRail', 'porchPost', 'trackBuffer', 'cardTable', 'rockingChair', 'safe', 'dynamite', 'suitcases', 'piano', 'spittoon', 'wantedBoard', 'townClock',
      'wheeledClock', 'saddleRack', 'mineWinch', 'goldSluice', 'cowSkull', 'railSignal', 'cactus', 'pricklyPear', 'tumbleweed', 'rockSpire', 'waterTrough', 'handPump', 'telegraphPole', 'hornedHare',
      'prairieWolf', 'vulture', 'armadillo', 'cowhand', 'sheriff', 'prospector',
    ],
    larges: ['locomotive', 'railCar', 'waterTower', 'coveredWagon', 'windPump', 'trainTrack'],
    grounds: ['crackedEarth'],
  },
  'critrun-buccaneering': {
    tags: ['Ship', 'Island', 'Sea cave'],
    things: [
      'hullWall', 'bambooWall', 'rigging', 'deckHatch', 'hammock', 'chartTable', 'barrelTable', 'treasureHeap', 'openChest', 'coconuts', 'cannonballs', 'limeCrate', 'pirateFlag', 'figurehead',
      'divingSuit', 'fishingNet', 'mopBucket', 'stoneHead', 'totemPole', 'messageBottle', 'treasureMark', 'bambooTorch', 'shipLantern', 'palmTree', 'jungleFern', 'bananaPlant', 'driftwood', 'shells',
      'coral', 'seaweed', 'giantClam', 'parrot', 'hatParrot', 'seagull', 'crab', 'monkey', 'seaTurtle', 'sailor', 'seaCaptain', 'shipCook',
    ],
    larges: ['sailMast', 'lighthouse', 'wreck', 'ropeBridge', 'raft', 'palmHut'],
    grounds: ['deck', 'jungle'],
  },
  'critrun-outer-space': {
    tags: ['Space station', 'Starship', 'Alien planet'],
    things: [
      'shipWall', 'steamPipes', 'energyFence', 'captainChair', 'eggChair', 'foldingChair', 'cargoBox', 'fuelTanks', 'suitRack', 'toolCart', 'coffeeMachine', 'helmConsole', 'starChart', 'cryoPod',
      'reactor', 'laserTurret', 'escapePod', 'ticketMachine', 'parkingSign', 'cone', 'planetModel', 'satellite', 'spaceProbe', 'moonFlag', 'monolith', 'beacon', 'orbLamp', 'growShelf', 'eyePlant',
      'bubbleTree', 'curlFern', 'glowShrooms', 'strangeEggs', 'meteorite', 'crystalSpires', 'crater', 'steamVent', 'fluffHopper', 'spaceSlug', 'helperRobot', 'jellyClerk', 'astronaut', 'pilot',
      'starTraveler',
    ],
    larges: ['starship', 'crashedShip', 'moonHut', 'moonRover', 'landingPad', 'bigDish'],
    grounds: ['space', 'moonDust', 'alienGrass'],
  },
  'critrun-folclore': {
    tags: ['Festival', 'Ranch', 'Rainforest', "Witch's cave"],
    things: [
      'paintedWall', 'mudWall', 'bunting', 'festivalFire', 'paperBalloon', 'popcornCart', 'cornPot', 'cakeTable', 'greasedPole', 'fishingGame', 'scarecrow', 'festivalDrum', 'hornSpeakers',
      'hayBales', 'festivalOx', 'streetPhone', 'icePopCart', 'dominoTable', 'streetShrine', 'clayFilter', 'woodStove', 'mortarPestle', 'milkCans', 'bicycle', 'sugarCane', 'cornStalks', 'coffeeBush',
      'termiteMound', 'umbrellaPine', 'trumpetTree', 'clawFlower', 'hangingVines', 'giantLily', 'backwardTracks', 'whirlwind', 'whirlBottle', 'fireflies', 'dugout', 'redCap', 'pillowPile',
      'herbRack', 'toucan', 'capybara', 'anteater', 'pinkDolphin', 'caiman', 'sloth', 'zebu', 'saci', 'forestBoy', 'accordionist', 'festivalDancer', 'foodSeller', 'riverFisher',
    ],
    larges: ['bandstand', 'chapelFront', 'stiltHouse', 'giantTree', 'oxCart', 'riverBoat', 'pillowBed'],
    grounds: ['redEarth', 'wavePaving', 'brownWater'],
  },
  'critrun-nightmare': {
    tags: ['Foggy street', 'Haunted house', 'Cult cellar', 'Theater', 'Night fair', 'Mad laboratory'],
    things: [
      'sootWall', 'paperWall', 'fogBank', 'postBox', 'chestnutOven', 'pram', 'pennyBicycle', 'policeLamp', 'barrelOrgan', 'velvetCurtain', 'grandClock', 'oldPortrait', 'tallMirror', 'sheetChair',
      'dollHouse', 'rockingHorse', 'gramophone', 'teaTable', 'coatStand', 'stuffedOwl', 'cobwebs', 'spiritTable', 'clawBath', 'musicStand', 'candleHeap', 'robeRack', 'deepIdol', 'wineRack',
      'standingCoffin', 'chainedBook', 'wetArm', 'redSeats', 'footlights', 'limelight', 'harp', 'costumeRack', 'puppetBooth', 'strengthTest', 'balloons', 'oddMirror', 'fairLights', 'jackBox',
      'sparkCoil', 'strapTable', 'brainJar', 'bigLever', 'blackboard', 'boneMan', 'jarShelf', 'pharaohCase', 'bat', 'owl', 'moth', 'constable', 'lamplighter', 'newsSeller', 'chimneySweep',
      'sleepwalker', 'crossLady',
    ],
    larges: ['terraceFront', 'hansomCab', 'carousel', 'curtainedBed', 'sleepingEye', 'dinosaurBones', 'stormMachine'],
    grounds: ['blackWater', 'checkers', 'wetCobbles', 'parquet'],
  },
} as const satisfies Partial<Record<Origin, Made>>;
/** The exceptions: made with those of a setting, and as plain as a chair. They are general first, and that setting's too. */
const PLAIN: ReadonlySet<string> = new Set<Thing | Large | Ground>([
  'trashCan', 'sofa', 'bottleShelf',
  'rockingChair', 'suitcases', 'piano', 'hitchingRail', 'saddleRack', 'waterTrough', 'handPump', 'vulture',
  'hammock', 'barrelTable', 'treasureHeap', 'openChest', 'cannonballs', 'fishingNet', 'mopBucket', 'palmTree', 'driftwood', 'shells', 'seaweed', 'seagull', 'crab', 'monkey', 'jungleFern', 'sailor', 'hullWall', 'rigging', 'shipLantern',
  'foldingChair', 'planetModel',
  'cakeTable', 'scarecrow', 'hayBales', 'woodStove', 'mortarPestle', 'milkCans', 'cornStalks', 'hangingVines', 'fireflies', 'herbRack',
  'fogBank', 'velvetCurtain', 'grandClock', 'tallMirror', 'teaTable', 'coatStand', 'cobwebs', 'musicStand', 'candleHeap', 'wineRack', 'standingCoffin', 'harp', 'bat', 'owl', 'moth',
  'ropeBridge', 'raft', 'sailMast', 'giantTree', 'curtainedBed',
  'crackedEarth', 'deck', 'jungle', 'blackWater', 'wetCobbles', 'parquet',
]);

/** A name in two lists is a mistake: without this the last one would win in silence. */
export function eachOnce<T>(pairs: readonly (readonly [name: string, T])[]): Record<string, T> {
  const all = Object.fromEntries(pairs);
  if (Object.keys(all).length < pairs.length) throw new Error(`In two lists: ${pairs.map(([name]) => name).filter((name, i, names) => names.indexOf(name) < i).join(', ')}`);
  return all;
}
type Listed<P extends keyof Made> = (typeof MADE)[keyof typeof MADE][P][number];
const gameOf = <P extends keyof Made>(part: P) => eachOnce(Object.entries<Made>(MADE).flatMap(([game, made]) => made[part].map((id) => [id, game] as const))) as Record<Listed<P>, Origin>;
export const TAG_GAMES: Readonly<Record<Tag, Origin>> = gameOf('tags');
/** After its own, the settings in whose places it is found. A tree is found in each setting and is of none. */
const listsOf = <P extends keyof Made>(part: P, tagsOf: (id: Listed<P>) => readonly Tag[]) => Object.fromEntries((Object.entries(gameOf(part)) as [Listed<P>, Origin][]).map(([id, game]) =>
  [id, game === 'general' ? [game] : [...new Set<Origin>([...(PLAIN.has(id) ? ['general' as const] : []), game, ...tagsOf(id).map((t) => TAG_GAMES[t]).filter((o) => o !== 'general')])]])) as unknown as Record<Listed<P>, Origins>;
export const THING_ORIGINS: Readonly<Record<Thing, Origins>> = listsOf('things', (t) => THINGS[t].tags);
export const LARGE_ORIGINS: Readonly<Record<Large, Origins>> = listsOf('larges', (l) => LARGES[l].tags);
export const GROUND_ORIGINS: Readonly<Record<Ground, Origins>> = listsOf('grounds', (g) => GROUNDS[g].tags);

const each = (origin: Origin, ids: string): [string, Origins][] => ids.split(' ').map((id) => [id, [origin]]);
/** By their id: the maps of readyMaps.ts, then the places of readyPlaces.ts, winterPlaces.ts, mountainPlaces.ts, oldCityPlaces.ts and sleepingLandPlaces.ts. By name, so that nobody loads those maps for it. */
export const PLACE_ORIGINS: Readonly<Record<string, Origins | undefined>> = eachOnce([
  ...each('critrun-medieval', 'arena forest cave tavern bridge'),
  ...each('general', 'logRoad fenVillage timberInn woodChapel millRoom fishCellar bridgeDyke reedMaze witchHut floodedCloister longCrypt crystalCave tollDyke'),
  ...each('general', 'marketTown candleShop innWithBeds innCellar scribeOffice winterRoad stoneRing caveHome barrowGuard barrowThrone barrowKing greatCrystal longWayOut winterValley longBridge hillCamp'),
  ...each('general', 'mountainHall floodedMine crystalCavern darkWood woodRing glassStair wheeledTower towerFloors lakeCastle lampHouse northRoad'),
  ...each('general', 'siegeCamp harborStreets almshouse nightQuays burntQuarter churchSquare domeRoof ringCrypts roundCells towerCauseway ironStair crownHall whiteLand smallHarbor'),
  ...each('general', 'wardedHarbor councilRoom villageMarket rootCellar seaCave blackLake glassCourt longHall glassHalls roundLibrary giantTrees hillFires'),
]);

/**
 * The colors that what is built can have: one for its main part and one for its second; all else of it stays as it is.
 * They come from a palette, so that one letter of the map holds both and an agent can say their names.
 */
import type { Large } from './large.js';
import type { Thing } from './scenery.js';

/** `number`: for ever, maps already built are read with it. */
export const COLORS = {
  white: { number: 1, name: 'White', hex: '#ece7da' },
  silver: { number: 2, name: 'Silver', hex: '#b4bbc5' },
  grey: { number: 3, name: 'Grey', hex: '#7f7f80' },
  black: { number: 4, name: 'Black', hex: '#38363e' },
  brown: { number: 5, name: 'Brown', hex: '#754a28' },
  tan: { number: 6, name: 'Tan', hex: '#c49a62' },
  red: { number: 7, name: 'Red', hex: '#a8302e' },
  orange: { number: 8, name: 'Orange', hex: '#d0702a' },
  yellow: { number: 9, name: 'Yellow', hex: '#dcb23c' },
  lime: { number: 10, name: 'Lime', hex: '#8fae3c' },
  green: { number: 11, name: 'Green', hex: '#3f7a3c' },
  teal: { number: 12, name: 'Teal', hex: '#2f807c' },
  blue: { number: 13, name: 'Blue', hex: '#3566a8' },
  navy: { number: 14, name: 'Navy', hex: '#2b3b68' },
  purple: { number: 15, name: 'Purple', hex: '#6a4196' },
  pink: { number: 16, name: 'Pink', hex: '#d0809c' },
} as const satisfies Record<string, { number: number; name: string; hex: string }>;
export type Color = keyof typeof COLORS;
export const COLOR_IDS = Object.keys(COLORS) as [Color, ...Color[]];
/** What is not said has its own color. */
export interface Colors { primary?: Color | undefined; secondary?: Color | undefined }

/** What a part is made of, by which the drawing finds it (stage/dye.ts). Whoever is `worn` has the colors in their own data. */
export type Stuff = 'wood' | 'paleWood' | 'darkWood' | 'metal' | 'gold' | 'stone' | 'named' | 'red' | 'green' | 'freshGreen' | 'blue' | 'purple' | 'pale' | 'clay' | 'cloth' | 'bright' | 'all' | 'worn';
export interface Part { name: string; of: readonly Stuff[] }
const part = (name: string, ...of: Stuff[]): Part => ({ name, of });
const [WOOD, METAL, GOLD, STONE, JOINTS, LEAVES, FRESH] = [part('Wood', 'wood'), part('Metal', 'metal'), part('Fittings', 'gold'), part('Stone', 'stone'), part('Joints', 'named'), part('Leaves', 'green'), part('Light leaves', 'freshGreen')];
const [LEGS, FRAME] = [part('Legs', 'darkWood'), part('Frame', 'paleWood')];
const [CLOTHES, TRIM, COAT] = [part('Clothes', 'worn'), part('Trim', 'worn'), part('Coat', 'worn')];
const coat = (second: string): [Part, Part] => [COAT, part(second, 'worn')];
const PEOPLE: [Part, Part] = [CLOTHES, TRIM];
const APRON: [Part, Part] = [CLOTHES, part('Apron', 'worn')];
const DOOR: [Part, Part] = [WOOD, part('Fittings', 'metal', 'gold')];

/** The main part of each and, where it has one, the second. */
export const PARTS: Record<Thing | Large, readonly [Part, Part?]> = {
  tree: [LEAVES, FRESH], pine: [LEAVES, FRESH], bush: [LEAVES, FRESH], deadTree: [part('Bark', 'all')], rock: [STONE], boulder: [STONE, part('Moss', 'green')], grass: [LEAVES, FRESH],
  stump: [part('Bark', 'wood'), part('Cut wood', 'paleWood')], campfire: [WOOD, STONE],
  wall: [STONE, JOINTS], caveWall: [STONE, JOINTS], timberWall: [WOOD, part('Plaster', 'named')], castleWall: [STONE, JOINTS], battlement: [STONE, JOINTS],
  doorway: DOOR, door: DOOR, openDoor: DOOR, lockedDoor: DOOR, portcullis: [part('Bars', 'metal')], openPortcullis: [part('Bars', 'metal')],
  pillar: [STONE], fence: [WOOD], stairs: [STONE], trapdoor: [WOOD, METAL], bars: [METAL], spikes: [WOOD, part('Points', 'paleWood', 'pale', 'cloth')], ladder: [WOOD, part('Rungs', 'paleWood')],
  table: [part('Top', 'wood'), part('Edge and legs', 'darkWood')], chair: [WOOD, LEGS], stool: [WOOD, LEGS], counter: [WOOD, part('Panels', 'darkWood')], roundTable: [WOOD, part('Dishes', 'stone', 'metal', 'pale')], wardrobe: [WOOD, GOLD], shelf: [WOOD, part('Books', 'bright')],
  desk: [WOOD, part('Cloth', 'green')], alchemy: [WOOD, part('Glass', 'bright', 'blue', 'green')], lectern: [WOOD, part('Book', 'pale')], armchair: [part('Cloth', 'green'), WOOD], throne: [part('Frame', 'gold', 'wood'), part('Cushion', 'red')],
  barrel: [WOOD, part('Hoops', 'metal')], crate: [WOOD, FRAME], chest: [WOOD, GOLD], kegs: [WOOD, part('Hoops', 'metal')], sacks: [part('Cloth', 'cloth', 'gold', 'wood')], baskets: [part('Basket', 'gold', 'wood'), part('Fruit', 'red', 'green')], fruit: [WOOD, part('Fruit', 'bright')],
  weaponRack: [WOOD, METAL], statue: [STONE], bones: [part('Bones', 'all')], cage: [METAL, GOLD], sarcophagus: [STONE], altar: [STONE, part('Cloth', 'red')], banner: [part('Cloth', 'red'), part('Sign', 'gold')], armor: [METAL, part('Stand', 'wood')],
  fountain: [STONE, part('Water', 'blue')], cauldron: [METAL, part('Brew', 'green')], magicCircle: [part('Lines', 'all')], crystalBall: [part('Cloth', 'purple'), part('Ball', 'blue')], telescope: [part('Tube', 'gold'), part('Stand', 'wood')], globe: [part('Sea', 'blue'), part('Land', 'green')],
  books: [part('Covers', 'bright'), part('Pages', 'pale')], plant: [LEAVES, part('Pot', 'clay')], urn: [part('Clay', 'clay')], dummy: [part('Straw', 'cloth', 'gold'), WOOD], target: [part('Straw', 'gold'), part('Rings', 'blue', 'red')], bell: [part('Bell', 'gold'), WOOD], blood: [part('Blood', 'all')],
  spectators: [part('Seats', 'stone', 'wood'), part('Clothes', 'bright')],
  brazier: [METAL], torch: [METAL, part('Handle', 'wood')], hearth: [STONE, part('Mantel', 'paleWood')], candles: [part('Wax', 'pale'), METAL], candelabra: [part('Stand', 'gold'), part('Wax', 'pale')], lampPost: [METAL],
  stalagmites: [part('Stone', 'all')], crystals: [part('Crystal', 'purple')], reeds: [LEAVES, part('Heads', 'clay', 'wood')], log: [part('Bark', 'wood'), part('Moss', 'green')], lilies: [LEAVES, part('Flowers', 'pale', 'red')], signpost: [WOOD], well: [STONE, part('Roof', 'red')], flowers: [part('Flowers', 'bright'), LEAVES], hay: [part('Hay', 'gold')],
  handcart: [WOOD, part('Sacks', 'cloth')], wheelbarrow: [WOOD, part('Load', 'named')], mineCart: [METAL, part('Ore', 'stone', 'gold')], rowboat: [WOOD, part('Rim and seats', 'paleWood')], sled: [WOOD, part('Load', 'named', 'cloth')],
  rat: coat('Tail and ears'), cat: coat('Muzzle'), dog: coat('Ears'), chicken: coat('Tail'), pig: coat('Snout'), sheep: [part('Wool', 'worn'), part('Face', 'worn')], rabbit: coat('Tail'), cow: coat('Spots'), horse: coat('Mane'), crow: coat('Beak'), frog: coat('Belly'), snake: coat('Pattern'), spider: coat('Legs'),
  guard: PEOPLE, merchant: PEOPLE, clerk: PEOPLE, priest: PEOPLE, townsman: PEOPLE, townswoman: PEOPLE, child: PEOPLE, farmer: [CLOTHES, part('Hat', 'worn')], blacksmith: APRON, innkeeper: APRON, noble: PEOPLE, minstrel: PEOPLE,
  bed: [WOOD, part('Blanket', 'red')], bunkBed: [WOOD, part('Blanket', 'blue')], bench: [WOOD, FRAME], stage: [WOOD, FRAME], wideStairs: [STONE], woodBridge: [WOOD], stoneBridge: [STONE], wagon: [WOOD, METAL], marketStall: [part('Awning', 'red'), WOOD],
  carriage: [part('Coach', 'green'), GOLD], brokenCart: [WOOD, part('Load', 'cloth')], fishingBoat: [WOOD, part('Trim', 'blue', 'red')],
  font: [STONE, part('Water', 'blue')], incense: [part('Bowl', 'gold')], idol: [part('Idol', 'gold'), part('Eyes and stone', 'red')], bollard: [WOOD, part('Rope', 'cloth')], anchor: [METAL, part('Rope', 'cloth')], ropes: [part('Rope', 'cloth')],
  shipWheel: [WOOD, GOLD], capstan: [WOOD, METAL], cannon: [part('Barrel', 'metal'), part('Carriage', 'wood')], fish: [WOOD, part('Fish', 'blue', 'metal')], shipRail: [WOOD], mast: [WOOD, part('Sail', 'pale')],
  tombstone: [STONE, part('Moss', 'green')], graveCross: [WOOD], openGrave: [part('Earth', 'all')], graveMound: [part('Earth', 'wood'), part('Flowers', 'red')], ironFence: [METAL],
  bedroll: [part('Blanket', 'red'), part('Pillow', 'pale')], spitRoast: [WOOD, part('Stones', 'stone')], backpack: [part('Leather', 'wood'), part('Blanket', 'red')], woodpile: [part('Bark', 'wood'), part('Cut wood', 'paleWood')],
  rails: [METAL, part('Sleepers', 'wood')], mineProp: [WOOD, METAL], ore: [part('Stone', 'stone'), part('Ore', 'gold')], lantern: [METAL], powderKeg: [WOOD, part('Hoops', 'metal')], pickaxes: [WOOD, METAL],
  grate: [METAL], drainPipe: [STONE, part('Water', 'green')], mushrooms: [part('Caps', 'red'), part('Stalks', 'pale')], slime: [part('Slime', 'all')], garbage: [part('Rubbish', 'all')],
  ledLight: [METAL, part('Lamp', 'pale')], neonSign: [part('Neon', 'bright'), part('Post', 'metal')], lightTube: [part('Light', 'bright'), part('Foot', 'metal')], paperLanterns: [part('Paper', 'red'), part('Pole', 'metal')], fireBarrel: [part('Barrel', 'clay'), part('Bands', 'metal')],
  trafficLight: [part('Box', 'gold'), part('Post', 'metal')], vending: [part('Case', 'red'), part('Window', 'blue')], arcade: [part('Cabinet', 'purple'), part('Screen', 'blue')], hologram: [part('Light', 'blue'), part('Disc', 'metal')], computerDesk: [part('Desk', 'metal'), part('Screens', 'blue')], wallScreen: [part('Frame', 'metal'), part('Screen', 'blue')],
  trashCan: [part('Can', 'green'), part('Lid', 'metal')], motorbike: [part('Paint', 'red'), METAL], barrier: [part('Concrete', 'stone'), part('Stripes', 'gold')], chainFence: [METAL], railing: [METAL], roofVent: [METAL], airCon: [part('Case', 'pale'), part('Fan', 'metal')], dish: [part('Dish', 'pale'), part('Stand', 'metal')], securityCamera: [part('Case', 'pale'), part('Pole', 'metal')],
  barCounter: [part('Counter', 'metal'), part('Light line', 'bright')], bottleShelf: [part('Shelf', 'wood'), part('Bottles', 'bright')], djDesk: [part('Desk', 'metal'), part('Lights', 'bright')], speakers: [part('Boxes', 'metal'), part('Rings', 'bright')], sofa: [part('Leather', 'red'), part('Feet', 'metal')],
  labBench: [part('Top', 'pale'), part('Flasks', 'green', 'blue')], growthTank: [part('Fluid', 'green'), METAL], synthPod: [part('Case', 'pale'), part('Light line', 'blue')], operatingTable: [part('Sheet', 'green'), METAL], robotArm: [part('Arm', 'clay'), part('Joints', 'metal')], drums: [part('Drums', 'gold'), part('Bands', 'metal')],
  serverRack: [part('Cabinet', 'metal'), part('Lights', 'green', 'blue')], cables: [part('Cables', 'bright')], powerBox: [part('Case', 'metal'), part('Sign', 'gold')], cleaningRobot: [part('Shell', 'pale'), part('Eye', 'blue')], robotCat: [part('Plates', 'pale'), part('Eyes', 'blue')],
  concreteWall: [part('Concrete', 'stone'), part('Joints', 'named')], steelWall: [METAL, part('Light line', 'blue')], bartender: APRON, scientist: [part('Coat', 'worn'), TRIM], officeWorker: PEOPLE,
  plankWall: [part('Boards', 'wood'), part('Joints', 'named')], swingDoors: [WOOD, METAL], hitchingRail: [WOOD, part('Rope', 'cloth')], porchPost: [part('Beam', 'wood'), part('Post', 'paleWood')], trackBuffer: [WOOD, part('Stripes', 'red', 'pale')],
  cardTable: [part('Cloth', 'green'), WOOD], rockingChair: [WOOD, part('Cushion', 'red')], safe: [METAL, GOLD], dynamite: [WOOD, part('Sticks', 'red')], suitcases: [part('Leather', 'wood'), part('Second case', 'green')],
  piano: [WOOD, part('Keys and sheets', 'pale', 'cloth')], spittoon: [part('Brass', 'gold')], wantedBoard: [WOOD, part('Paper', 'pale')], townClock: [METAL, GOLD], wheeledClock: [WOOD, METAL], saddleRack: [part('Leather and wood', 'wood'), part('Blanket', 'red')],
  mineWinch: [WOOD, METAL], goldSluice: [WOOD, part('Gold', 'gold')], cowSkull: [part('Bone', 'pale'), part('Sand', 'cloth')], railSignal: [part('Arm and lamp', 'red'), part('Post', 'pale', 'metal')],
  cactus: [part('Cactus', 'green'), part('Flowers', 'red')], pricklyPear: [part('Cactus', 'green'), part('Flowers', 'red')], tumbleweed: [part('Twigs', 'all')], rockSpire: [part('Stone', 'clay'), part('Bands', 'cloth')],
  waterTrough: [WOOD, part('Water', 'blue')], handPump: [METAL, part('Handle', 'red')], telegraphPole: [WOOD, part('Glass', 'green')],
  hornedHare: [part('Coat', 'cloth'), part('Horns', 'wood')], prairieWolf: [part('Coat', 'cloth'), part('Belly', 'pale')], vulture: [part('Feathers', 'wood'), part('Head', 'red')], armadillo: [part('Shell', 'cloth'), part('Skin', 'clay')],
  cowhand: PEOPLE, sheriff: PEOPLE, prospector: PEOPLE,
  hullWall: [part('Planks', 'wood'), GOLD],
  bambooWall: [part('Bamboo', 'gold'), part('Ropes', 'wood')],
  rigging: [part('Rope', 'cloth'), WOOD],
  deckHatch: [WOOD],
  hammock: [part('Cloth', 'pale', 'cloth'), part('Stripes', 'red')],
  chartTable: [WOOD, part('Map', 'pale')],
  barrelTable: [WOOD, METAL],
  treasureHeap: [part('Gold', 'gold'), part('Stones', 'red', 'blue', 'green')],
  openChest: [WOOD, part('Gold', 'gold')],
  coconuts: [part('Coconuts', 'wood')],
  cannonballs: [part('Balls', 'metal'), WOOD],
  limeCrate: [WOOD, part('Limes', 'green')],
  pirateFlag: [part('Cloth', 'purple'), part('Sign', 'pale')],
  figurehead: [part('Tail', 'blue', 'green'), GOLD],
  divingSuit: [part('Helmet', 'gold'), part('Suit', 'cloth')],
  fishingNet: [part('Net', 'cloth'), part('Floats', 'red')],
  mopBucket: [WOOD, part('Mop', 'pale')],
  stoneHead: [STONE, part('Moss', 'green')],
  totemPole: [part('Heads', 'green', 'blue', 'clay'), part('Wings', 'red')],
  messageBottle: [part('Glass', 'green'), part('Letter', 'pale')],
  treasureMark: [part('Paint', 'red')],
  bambooTorch: [part('Bamboo', 'gold')],
  shipLantern: [part('Brass', 'gold'), WOOD],
  palmTree: [LEAVES, part('Trunk', 'wood', 'cloth')],
  jungleFern: [LEAVES],
  bananaPlant: [LEAVES, part('Bananas', 'gold')],
  driftwood: [part('Wood', 'cloth', 'stone')],
  shells: [part('Star', 'clay')],
  coral: [part('Coral', 'bright')],
  seaweed: [LEAVES],
  giantClam: [part('Shell', 'metal', 'blue'), part('Lips', 'purple')],
  parrot: [part('Feathers', 'green'), part('Wings', 'blue')],
  hatParrot: [part('Feathers', 'green'), part('Wings', 'blue')],
  seagull: [part('Feathers', 'pale'), part('Wings', 'metal')],
  crab: [part('Shell', 'red', 'clay')],
  monkey: [part('Coat', 'wood'), part('Face', 'cloth')],
  seaTurtle: [part('Shell', 'wood'), part('Skin', 'green')],
  sailor: PEOPLE,
  seaCaptain: [COAT, TRIM],
  shipCook: APRON,
  sailMast: [part('Sail', 'pale'), WOOD], lighthouse: [part('Wall', 'pale'), part('Stripes', 'red')], wreck: [part('Wood', 'cloth', 'stone', 'wood')], ropeBridge: [WOOD, part('Rope', 'cloth')], raft: [WOOD, part('Sail', 'pale')], palmHut: [part('Leaves', 'gold'), WOOD],
  shipWall: [part('Plates', 'pale'), part('Stripe', 'clay')],
  steamPipes: [METAL, part('One pipe', 'clay')],
  energyFence: [part('Rays', 'blue'), METAL],
  captainChair: [part('Cushions', 'red'), METAL],
  eggChair: [part('Shell', 'pale'), part('Cushion', 'clay')],
  foldingChair: [part('Stripes', 'red'), part('Cloth', 'pale')],
  cargoBox: [METAL, part('Corners', 'clay')],
  fuelTanks: [part('Tanks', 'pale'), part('Bands', 'clay')],
  suitRack: [part('Suit', 'pale'), part('Bands', 'clay')],
  toolCart: [part('Paint', 'red'), METAL],
  coffeeMachine: [part('Paint', 'red'), METAL],
  helmConsole: [part('Case', 'metal'), part('Screens', 'blue')],
  starChart: [part('Light', 'blue'), part('Foot', 'metal')],
  cryoPod: [part('Case', 'pale'), part('Fluid', 'blue')],
  reactor: [part('Fire', 'blue'), METAL],
  laserTurret: [part('Paint', 'pale'), part('Lamps', 'red')],
  escapePod: [part('Hull', 'pale'), part('Ring', 'clay')],
  ticketMachine: [part('Case', 'clay'), part('Screen', 'blue')],
  parkingSign: [part('Sign', 'blue'), part('Post', 'metal')],
  cone: [part('Cones', 'clay'), part('Bands', 'pale')],
  planetModel: [part('Brass', 'gold'), WOOD],
  satellite: [part('Body', 'gold'), part('Panels', 'blue')],
  spaceProbe: [part('Body', 'gold'), part('Head', 'pale')],
  moonFlag: [part('Cloth', 'blue'), part('Planet', 'clay')],
  monolith: [part('Stone', 'metal'), part('Signs', 'purple')],
  beacon: [part('Lamp', 'red'), METAL],
  orbLamp: [part('Lamp', 'pale'), part('Ring', 'gold')],
  growShelf: [part('Frame', 'pale'), LEAVES],
  eyePlant: [LEAVES, part('Eyes', 'pale')],
  bubbleTree: [part('Bubbles', 'bright'), part('Trunk', 'purple')],
  curlFern: [LEAVES],
  glowShrooms: [part('Large caps', 'blue'), part('Small caps', 'purple')],
  strangeEggs: [part('Eggs', 'green'), part('Roots', 'purple')],
  meteorite: [part('Stone', 'stone'), part('Fire', 'clay')],
  crystalSpires: [part('Crystal', 'blue')],
  crater: [part('Dust', 'stone')],
  steamVent: [part('Stone', 'clay'), part('Steam', 'metal')],
  fluffHopper: [part('Fur', 'clay')],
  spaceSlug: [part('Skin', 'green'), part('Spots', 'purple')],
  helperRobot: [part('Shell', 'pale'), part('Bands', 'clay')],
  jellyClerk: [part('Jelly', 'blue')],
  astronaut: PEOPLE,
  pilot: PEOPLE,
  starTraveler: PEOPLE,
  starship: [part('Hull', 'pale'), part('Stripes', 'clay')], crashedShip: [part('Hull', 'pale'), part('Stripes', 'clay')], moonHut: [part('Panels', 'pale'), part('Frame', 'metal')], moonRover: [part('Paint', 'pale'), part('Seats', 'clay')], landingPad: [METAL, part('Lines', 'gold')], bigDish: [part('Dish', 'pale'), METAL],
  locomotive: [part('Paint', 'red'), GOLD], railCar: [part('Paint', 'red'), GOLD], waterTower: [WOOD, METAL], coveredWagon: [part('Canvas', 'pale'), WOOD], windPump: [WOOD, part('Wheel', 'metal')], trainTrack: [METAL, part('Sleepers', 'wood')],
  car: [part('Paint', 'blue'), part('Trim', 'metal')], airTaxi: [part('Paint', 'gold'), part('Trim', 'metal')], dumpster: [part('Paint', 'green'), part('Lid', 'metal')], noodleStall: [part('Awning', 'red'), part('Counter', 'wood')], billboard: [part('Picture', 'bright'), part('Frame', 'metal')], skylight: [part('Frame', 'metal'), part('Glass', 'blue')],
  pew: [WOOD, FRAME], organ: [WOOD, part('Pipes', 'gold')], crane: [WOOD, part('Rope', 'cloth')], gangplank: [WOOD], tent: [part('Canvas', 'cloth'), part('Poles', 'wood')], coffin: [WOOD, GOLD],
};

/** Both in one letter, none of the plain ones; '.' for none. A color never changes its number, nor a pair its letter. */
const [FIRST, ROOM, NONE] = [0x100, 32, '.'];
const byNumber = new Map<number, Color>(COLOR_IDS.map((c) => [COLORS[c].number, c]));
/** Only of the parts that it has. */
export function colorsLetter({ primary, secondary }: Colors, what: Thing | Large): string {
  const [one, two] = [primary ? COLORS[primary].number : 0, secondary && PARTS[what][1] ? COLORS[secondary].number : 0];
  return one || two ? String.fromCharCode(FIRST + one * ROOM + two) : NONE;
}
/** Null for none, and for a letter this version doesn't know. */
export function colorsOf(letter: string | undefined): Colors | null {
  const n = (letter ?? NONE).charCodeAt(0) - FIRST;
  if (!(n > 0) || n >= ROOM * ROOM) return null;
  const [one, two] = [Math.floor(n / ROOM), n % ROOM];
  const [primary, secondary] = [byNumber.get(one), byNumber.get(two)];
  return (one && !primary) || (two && !secondary) ? null : { ...(primary && { primary }), ...(secondary && { secondary }) };
}

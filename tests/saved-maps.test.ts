import { expect, it } from 'vitest';
import { LARGE_IDS, LARGES } from '../src/core/large.js';
import { canTurn, changeScenery, GROUNDS, sceneryFrom, SEEN, THING_IDS, THINGS } from '../src/core/scenery.js';



const SAVED = {
  things: { tree: 't', pine: 'p', deadTree: 'd', bush: 'b', rock: 'r', boulder: 'o', grass: 'g', stump: 's', campfire: 'f', wall: 'W', doorway: 'D', pillar: 'P', fence: 'F', table: 'T', chair: 'C', barrel: 'B', crate: 'X', chest: 'H', shelf: 'K', statue: 'S', brazier: 'R', caveWall: 'w', timberWall: 'm', castleWall: 'c', battlement: 'n', door: 'O', portcullis: 'G', stairs: 'u', trapdoor: 'v', bones: 'x', stalagmites: 'a', torch: 'i', cage: 'E', sarcophagus: 'Q', altar: 'A', counter: 'U', roundTable: 'q', stool: 'e', kegs: 'k', hearth: 'h', wardrobe: 'j', candles: 'l', throne: 'N', banner: 'z', armor: 'M', weaponRack: 'Y', fountain: 'y', candelabra: 'J', handcart: '1', wheelbarrow: '2', mineCart: '3', rowboat: '4', sled: '5', rat: '6', cat: '7', dog: '8', chicken: '9', pig: '0', sheep: 'I', rabbit: 'À', cow: 'L', horse: 'V', crow: 'Z', frog: '+', snake: '~', spider: '*', alchemy: 'Á', desk: 'Â', fruit: 'Ã', cauldron: 'Ä', magicCircle: 'Å', crystalBall: 'Æ', telescope: 'Ç', globe: 'È', crystals: 'É', lectern: 'Ê', books: 'Ë', armchair: 'Ì', ladder: 'Í', plant: 'Î', urn: 'Ï', dummy: 'Ð', target: 'Ñ', bell: 'Ò', bars: 'Ó', blood: 'Ô', spikes: 'Õ', spectators: 'Ö', reeds: 'Ø', log: 'Ù', lilies: 'Ú', signpost: 'Û', sacks: 'Ü', well: 'Ý', baskets: 'Þ', lampPost: 'ß', flowers: 'à', hay: 'á', openDoor: 'â', lockedDoor: 'ã', openPortcullis: 'ä', guard: 'å', merchant: 'æ', clerk: 'ç', priest: 'è', townsman: 'é', townswoman: 'ê', child: 'ë', farmer: 'ì', blacksmith: 'í', innkeeper: 'î', noble: 'ï', minstrel: 'ð', font: 'ñ', incense: 'ò', idol: 'ó', bollard: 'ô', anchor: 'õ', ropes: 'ö', shipWheel: 'ø', capstan: 'ù', cannon: 'ú', fish: 'û', shipRail: 'ü', mast: 'ý', tombstone: 'þ', graveCross: 'ÿ', openGrave: '¡', graveMound: '¢', ironFence: '£', bedroll: '¤', spitRoast: '¥', backpack: '¦', woodpile: '¨', rails: '©', mineProp: 'ª', ore: '«', lantern: '¬', powderKeg: '®', pickaxes: '¯', grate: '°', drainPipe: '±', mushrooms: '²', slime: '³', garbage: 'µ', ledLight: 'Ā', neonSign: 'ā', lightTube: 'Ă', paperLanterns: 'ă', fireBarrel: 'Ą', trafficLight: 'ą', vending: 'Ć', arcade: 'ć', hologram: 'Ĉ', computerDesk: 'ĉ', wallScreen: 'Ċ', trashCan: 'ċ', motorbike: 'Č', barrier: 'č', chainFence: 'Ď', railing: 'ď', roofVent: 'Đ', airCon: 'đ', dish: 'Ē', securityCamera: 'ē', barCounter: 'Ĕ', bottleShelf: 'ĕ', djDesk: 'Ė', speakers: 'ė', sofa: 'Ę', labBench: 'ę', growthTank: 'Ě', synthPod: 'ě', operatingTable: 'Ĝ', robotArm: 'ĝ', drums: 'Ğ', serverRack: 'ğ', cables: 'Ġ', powerBox: 'ġ', cleaningRobot: 'Ģ', robotCat: 'ģ', concreteWall: 'Ĥ', steelWall: 'ĥ', bartender: 'Ħ', scientist: 'ħ', officeWorker: 'Ĩ', plankWall: 'ĩ', swingDoors: 'Ī', hitchingRail: 'ī', porchPost: 'Ĭ', trackBuffer: 'ĭ', cardTable: 'Į', rockingChair: 'į', safe: 'İ', dynamite: 'ı', suitcases: 'Ĳ', piano: 'ĳ', spittoon: 'Ĵ', wantedBoard: 'ĵ', townClock: 'Ķ', wheeledClock: 'ķ', saddleRack: 'ĸ', mineWinch: 'Ĺ', goldSluice: 'ĺ', cowSkull: 'Ļ', railSignal: 'ļ', cactus: 'Ľ', pricklyPear: 'ľ', tumbleweed: 'Ŀ', rockSpire: 'ŀ', waterTrough: 'Ł', handPump: 'ł', telegraphPole: 'Ń', hornedHare: 'ń', prairieWolf: 'Ņ', vulture: 'ņ', armadillo: 'Ň', cowhand: 'ň', sheriff: 'ŉ', prospector: 'Ŋ', hullWall: 'ŋ', bambooWall: 'Ō', rigging: 'ō', deckHatch: 'Ŏ', hammock: 'ŏ', chartTable: 'Ő', barrelTable: 'ő', treasureHeap: 'Œ', openChest: 'œ', coconuts: 'Ŕ', cannonballs: 'ŕ', limeCrate: 'Ŗ', pirateFlag: 'ŗ', figurehead: 'Ř', divingSuit: 'ř', fishingNet: 'Ś', mopBucket: 'ś', stoneHead: 'Ŝ', totemPole: 'ŝ', messageBottle: 'Ş', treasureMark: 'ş', bambooTorch: 'Š', shipLantern: 'š', palmTree: 'Ţ', jungleFern: 'ţ', bananaPlant: 'Ť', driftwood: 'ť', shells: 'Ŧ', coral: 'ŧ', seaweed: 'Ũ', giantClam: 'ũ', parrot: 'Ū', hatParrot: 'ū', seagull: 'Ŭ', crab: 'ŭ', monkey: 'Ů', seaTurtle: 'ů', sailor: 'Ű', seaCaptain: 'ű', shipCook: 'Ų', shipWall: 'ų', steamPipes: 'Ŵ', energyFence: 'ŵ', captainChair: 'Ŷ', eggChair: 'ŷ', foldingChair: 'Ÿ', cargoBox: 'Ź', fuelTanks: 'ź', suitRack: 'Ż', toolCart: 'ż', coffeeMachine: 'Ž', helmConsole: 'ž', starChart: 'ſ', cryoPod: 'ƀ', reactor: 'Ɓ', laserTurret: 'Ƃ', escapePod: 'ƃ', ticketMachine: 'Ƅ', parkingSign: 'ƅ', cone: 'Ɔ', planetModel: 'Ƈ', satellite: 'ƈ', spaceProbe: 'Ɖ', moonFlag: 'Ɗ', monolith: 'Ƌ', beacon: 'ƌ', orbLamp: 'ƍ', growShelf: 'Ǝ', eyePlant: 'Ə', bubbleTree: 'Ɛ', curlFern: 'Ƒ', glowShrooms: 'ƒ', strangeEggs: 'Ɠ', meteorite: 'Ɣ', crystalSpires: 'ƕ', crater: 'Ɩ', steamVent: 'Ɨ', fluffHopper: 'Ƙ', spaceSlug: 'ƙ', helperRobot: 'ƚ', jellyClerk: 'ƛ', astronaut: 'Ɯ', pilot: 'Ɲ', starTraveler: 'ƞ', paintedWall: 'Ɵ', mudWall: 'Ơ', bunting: 'ơ', festivalFire: 'Ƣ', paperBalloon: 'ƣ', popcornCart: 'Ƥ', cornPot: 'ƥ', cakeTable: 'Ʀ', greasedPole: 'Ƨ', fishingGame: 'ƨ', scarecrow: 'Ʃ', festivalDrum: 'ƪ', hornSpeakers: 'ƫ', hayBales: 'Ƭ', festivalOx: 'ƭ', streetPhone: 'Ʈ', icePopCart: 'Ư', dominoTable: 'ư', streetShrine: 'Ʊ', clayFilter: 'Ʋ', woodStove: 'Ƴ', mortarPestle: 'ƴ', milkCans: 'Ƶ', bicycle: 'ƶ', sugarCane: 'Ʒ', cornStalks: 'Ƹ', coffeeBush: 'ƹ', termiteMound: 'ƺ', umbrellaPine: 'ƻ', trumpetTree: 'Ƽ', clawFlower: 'ƽ', hangingVines: 'ƾ', giantLily: 'ƿ', backwardTracks: 'ǀ', whirlwind: 'ǁ', whirlBottle: 'ǂ', fireflies: 'ǃ', dugout: 'Ǎ', redCap: 'ǎ', pillowPile: 'Ǐ', herbRack: 'ǐ', toucan: 'Ǒ', capybara: 'ǒ', anteater: 'Ǔ', pinkDolphin: 'ǔ', caiman: 'Ǖ', sloth: 'ǖ', zebu: 'Ǘ', saci: 'ǘ', forestBoy: 'Ǚ', accordionist: 'ǚ', festivalDancer: 'Ǜ', foodSeller: 'ǜ', riverFisher: 'ǝ' },
  grounds: { grass: 'g', dirt: 'd', stone: 's', wood: 'w', sand: 'a', snow: 'n', water: 'u', lava: 'l', cobbles: 'c', cave: 'v', moss: 'm', flagstones: 'f', marble: 'b', tiles: 't', straw: 'h', gravel: 'e', rug: 'r', carpet: 'p', sewage: 'q', asphalt: 'j', metalFloor: 'k', danceFloor: 'o', crackedEarth: 'x', deck: 'i', jungle: 'z', space: 'y', moonDust: 'A', alienGrass: 'B', redEarth: 'C', wavePaving: 'D', brownWater: 'E' },
  larges: { bed: 0, bench: 1, stage: 2, wideStairs: 3, woodBridge: 4, wagon: 5, bunkBed: 6, stoneBridge: 7, marketStall: 8, carriage: 9, brokenCart: 10, fishingBoat: 11, pew: 12, organ: 13, crane: 14, gangplank: 15, tent: 16, coffin: 17, car: 18, airTaxi: 19, dumpster: 20, noodleStall: 21, billboard: 22, skylight: 23, locomotive: 24, railCar: 25, waterTower: 26, coveredWagon: 27, windPump: 28, trainTrack: 29, sailMast: 30, lighthouse: 31, wreck: 32, ropeBridge: 33, raft: 34, palmHut: 35, starship: 36, crashedShip: 37, moonHut: 38, moonRover: 39, landingPad: 40, bigDish: 41, bandstand: 42, chapelFront: 43, stiltHouse: 44, giantTree: 45, oxCart: 46, riverBoat: 47, pillowBed: 48 },
};

// Maps that people built are stored with these letters and numbers. A new piece gets a new one; those in use never change.
it('the letters and numbers of saved maps stay what they are', () => {
  for (const kinds of [{ ...THINGS, ...SEEN }, GROUNDS]) {
    const letters = Object.values(kinds).map((k) => k.letter);
    expect(new Set(letters).size).toBe(letters.length);
    expect(letters.join('')).not.toMatch(/[. ]/);
  }
  expect({
    things: Object.fromEntries(Object.entries(THINGS).map(([id, t]) => [id, t.letter])),
    grounds: Object.fromEntries(Object.entries(GROUNDS).map(([id, g]) => [id, g.letter])),
    larges: Object.fromEntries(LARGE_IDS.map((id) => [id, LARGES[id].number])),
  }).toMatchObject(SAVED);
});

it('nothing has a tag twice', () => {
  expect(Object.entries({ ...THINGS, ...GROUNDS }).filter(([, { tags }]) => new Set<string>(tags).size !== tags.length).map(([id]) => id)).toEqual([]);
});

it('no thing, turned any way, has the letter of another one', () => {
  const rect = { x: 0, y: 0, w: 1, h: 1 };
  const ways = THING_IDS.flatMap((thing) => [undefined, ...(canTurn(thing) ? [0, 1, 2, 3, 4, 5, 6, 7] : [])].map((turn) => ({ thing, turn })));
  const letters = ways.map(({ thing, turn }) => changeScenery(null, 1, 1, { do: 'put', thing, rect, ...(turn !== undefined && { turn }) })!.things);
  expect(new Set(letters).size).toBe(ways.length);
});

it('a map is read as it was stored, also with a letter of a newer version', () => {
  const s = changeScenery(null, 4, 2, { do: 'put', thing: 'rock', rect: { x: 1, y: 0, w: 1, h: 1 } })!;
  expect(sceneryFrom(JSON.stringify(s), 8)).toEqual(s);
  const newer = { ...s, things: `§${s.things.slice(1)}` };
  expect(sceneryFrom(JSON.stringify(newer), 8)!.things[0]).toBe('§');
  expect(sceneryFrom('{', 8)).toBeNull();
});

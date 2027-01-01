# Diorama

**A light 3D engine for tabletop maps. In the browser, on three.js.**

![Four heroes meet a troll, a skeleton, two goblins and a red dragon at a bridge in a cave](docs/pictures/fight.png)

You build a map on squares. Diorama stands it up: walls, cliffs, water, fire, and figures that walk, fight and fall. No 3D models to load: every figure and every thing in this picture is made by code.

**Built in partnership with [myrpg.com.br/tabletop](https://myrpg.com.br/tabletop)**, a virtual table for role-playing games: its 3D maps and its battle films are drawn by Diorama.

## What it does

| | |
|---|---|
| **Places** | 414 things, 56 larger pieces and 35 grounds: walls, doors, furniture, trees, wagons, bridges, animals, townsfolk; and what a temple, a harbor and its ships, a graveyard, a camp, a mine and a sewer need; and for a city of the future: neon signs, cars, an air taxi, a bar, a lab, a server room; and for the Wild West: plank houses with swing doors, a train, a mine, cactuses and red rocks; and for pirates: a ship with its masts and rigging, an island of palm trees with a wreck and a lighthouse, and a sea cave full of gold; and for the stars: a station, starships whole and crashed, a moon base with its rover, crystals, and trees that nobody has a name for; and for a small town in Brazil: a June festival round its bonfire, painted houses and a chapel, a witch's cave, stilt houses on a brown river, and the animals of the rainforest; and for a foggy city of gas light: rows of houses and a hansom cab, a haunted house, the cellar of a cult, a theater, a night fair with its carousel, and a mad laboratory. Doors and gates stand open or closed. Seven heights, from a pit of 20 feet to a cliff of 30 |
| **Ready to use** | The 217 enemies and the 70 starter heroes of Crit and Run, for seven settings, Medieval, Cyberpunk, Wild West, Buccaneering, Outer Space, Folclore and Nightmare; the 20 people and the 24 creatures of Alpha Cephei; and five maps with their zones. Thirteen places of a drowned land of fens: a village on stilts, an inn, a chapel, a maze of reeds, a flooded cloister, a crypt, a cave of crystals; sixteen of a winter land, eleven of the mountains, fourteen of an old city and twelve of a land that sleeps |
| **A picture becomes a place** | Give it the picture of a map: it guesses what stands and raises it. You can say what is flat, low or a wall |
| **Two views, one map** | The flat map and the 3D view come from the same data. What you build in one is in the other |
| **Light** | Torches, campfires and candles light what is near them. Neon signs, screens and LED street lights shine in their own color, without a flame |
| **Shadows** | With `shadows: true` figures and built things throw one, the sun is warm and the ground is rough. Leave it out for a device without a graphics card: the plain light is much faster there. `stage.cost()` tells how many milliseconds a picture takes, and `softwareOnly()` whether there is no card |
| **Figures** | 268 bodies of creatures and machines, and people with 7 heads, 6 builds and 21 outfits, from plate to a combat vest, a duster, a frock coat, a space suit, the leather of a cowhand and a dress to the floor |
| **Weapons** | 165: every weapon of the D&D 5e SRD, and those of seven settings of Crit and Run, from a sling to a railgun, a lasso, an anchor, a laser sword, an umbrella and a candlestick. The name of an attack is enough: a hero who strikes with a "Flail" holds one. The enemies of Crit and Run keep their own, unless they shoot or throw |
| **Attacks** | Each weapon moves its own way: a swing with one hand or two, a stab, a thrust, a bow, a gun, a throw, a spell. A figure stands with the first weapon of `Arms`, takes the one it strikes with, and keeps it, also when it is hit. An uploaded sprite without its own pictures for these uses its swing |
| **Bodies** | `muscle` in a `Look`, from 0 (thin) to 3 (massive). `muscleOf` in `core/physique` finds it from the race and the numbers of a sheet |
| **Colors** | One or two for each thing, larger piece, animal and townsperson, from 16: the clothes and the trim, the wood and the fittings. The rest keeps its own. What is on the map can change its colors later. A weapon takes one or two colors of any kind. **Every monster takes two**: its hide, and its mane, belly or clothes |
| **Eight sides, 11 poses** | They look where they should, and they walk, strike, cast, dodge, kneel and fall |
| **Your own art** | A sprite sheet for a hero or a monster, from eight sides in every pose if you like; a picture for a thing. A piece of your own can also be made of parts (`core/ownParts.ts`): up to 40 blocks, round bars, balls and slopes, given as data, and solid in 3D |
| **A story as a film** | Give it what happened in a fight: it plays it with its own camera, and the browser can save it as a video |
| **Third person** | A camera behind a hero, as in a game that one plays alone: it eases after them, stays out of the walls, and cuts a hole in the wall that hides them. Day, dusk, night and dark, a world round the map, and lights that go along |
| **Ready for a game** | It says which figure or square was clicked. It draws arrows, rings and areas, and gives you a camera to follow or to fly |

![A knight and a wolf, each from eight sides](docs/pictures/eight-sides.png)

![Twelve townsfolk: guard, merchant, clerk, priest, townsman, townswoman, child, farmer, blacksmith, innkeeper, noble and minstrel](docs/pictures/townsfolk.png)

![Some of the creatures: a red dragon, a troll, a minotaur, a wyvern, an ogre, an elephant, and smaller ones](docs/pictures/creatures.png)

![Six places: a temple with its organ, a ship's deck, a graveyard, a camp, a mine and a sewer](docs/pictures/places.png)

![Six places of a city: a street with cars, a night market, a neon bar, a research lab, a server room and a rooftop with an air taxi](docs/pictures/city-places.png)

![Two places of the Wild West: a street with a saloon, a clock and a covered wagon, and a station with a locomotive and two cars](docs/pictures/west-places.png)

![Two places of Buccaneering: the deck of a ship with its masts, cannons and rigging, and an island with a palm hut, a treasure, a stone head and a wreck](docs/pictures/sea-places.png)

![Four places of Outer Space: the dock of a station with a parked ship, a moon base with a rover and a landing pad, a bar, and a violet jungle with a crashed ship](docs/pictures/space-places.png)

![Four places of Folclore: a June festival with a bandstand and a bonfire, a town square with painted houses and a chapel, a witch's cave with a bed of seven pillows, and a river village with houses on stilts and a boat](docs/pictures/folclore-places.png)

![Six places of Nightmare: a foggy street with a hansom cab and sleepwalkers, a haunted house, a cellar with an organ and a huge eye in black water, an old theater, a night fair with a carousel, and a mad laboratory](docs/pictures/nightmare-places.png)

![66 of the 165 weapons, each in a hand: swords, axes, hammers, polearms, bows, a whip and a net, then a chainsaw, a plasma blade, pistols and rifles](docs/pictures/weapons.png)

## Colors to choose

![A guard, a merchant, a horse, a cat, an armchair, a chest, a wheelbarrow, a plant, a greataxe and a sword, each in its own colors and in five other pairs](docs/pictures/colors.png)

```ts
import { PARTS } from '@demarkera/diorama/core/colors';

PARTS.chest.map((part) => part?.name); // ['Wood', 'Fittings']
scenery = changeScenery(scenery, cols, rows, { do: 'put', thing: 'chest', rect, colors: { primary: 'red', secondary: 'silver' } });
// What is there already, in other colors; null gives it its own again.
scenery = changeScenery(scenery, cols, rows, { do: 'color', rect, colors: { primary: 'blue' } });
```

A monster has its colors in its `Actor`: `colors: { primary: 'red', secondary: 'white' }`. Its `Sprite` says in `parts` what they are called. The engine finds the two parts by itself: what covers most of the creature, and what covers most of the rest. Eyes, teeth, claws and what it holds keep their own colors. An uploaded picture takes none.

![Monsters, each in its own colors, in red and white, in blue and yellow, and with only the second color changed](docs/pictures/monsters.png)

A weapon has them in the look of who holds it: `{ ...look, blade: '#a82e2e', grip: '#dcb43c' }`. `weaponParts` in `stage/dye.ts` has the names of its parts.

## A cast to begin with

The enemies and the starter heroes of seven settings of **[Crit and Run](https://github.com/riboniOE/crit-and-run)** are ready to use, with their names and looks. Medieval:

![The ten starter heroes of Crit and Run](docs/pictures/heroes.png)

![The 31 enemies of Crit and Run](docs/pictures/enemies.png)

Cyberpunk:

![The ten starter heroes of Crit and Run Cyberpunk: vests, coats, visors, a robot arm and small screens](docs/pictures/city-heroes.png)

![The 31 enemies of Crit and Run Cyberpunk: drones, robots, gangers, corp guards, synths, a mech dragon and a queen of sludge](docs/pictures/city-enemies.png)

Wild West:

![The ten starter heroes of Crit and Run Wild West: wide hats, a duster, a poncho, top hats, a pitchfork, a whip and a two-man saw](docs/pictures/west-heroes.png)

![The 31 enemies of Crit and Run Wild West: jackalopes, outlaws, a skeleton cowpoke, a phantom rider, a steam bull, a walking cactus and a possessed locomotive](docs/pictures/west-enemies.png)

Buccaneering:

![The ten starter heroes of Crit and Run Buccaneering: tricorns, striped shirts, ship's wheels for shields, a musket, an oar and a frozen swordfish](docs/pictures/sea-heroes.png)

![The 31 enemies of Crit and Run Buccaneering: a thieving monkey, a giant crab, pirates, marines, an iron diver, drowned sailors, a shark pirate, a siren, a sea dragon and a kraken](docs/pictures/sea-enemies.png)

Outer Space:

![The ten starter heroes of Crit and Run Outer Space: space suits, shields of light, a gravity staff, a captain in a cap, and a grandfather in a glass helmet with a giant laser sword](docs/pictures/space-heroes.png)

![The 31 enemies of Crit and Run Outer Space: a wolf of the moon, a bear of an asteroid, raiders, a station guard, a skeleton in a glass helmet, gremlins, a singing jellyfish, a goo monster, a star dragon and an empress of slime](docs/pictures/space-enemies.png)

Folclore, the tales of Brazil:

![The ten starter heroes of Crit and Run Folclore: washboards for shields, a leather hat, a machete, a coconut on a rope, a colorful umbrella, an accordion, a canoe paddle](docs/pictures/folclore-heroes.png)

![The 31 enemies of Crit and Run Folclore: a giant ant, a spider with bananas on its back, a jaguar, poachers, a colonel in pots and pans, a dancing skeleton, the Bicho-papão, the Mapinguari, a mule with fire for a head, the Boitatá and the Cuca](docs/pictures/folclore-enemies.png)

Nightmare, an old city at night:

![The ten starter heroes of Crit and Run Nightmare: silver trays for shields, long coats, a detective in a deerstalker, a night nurse with a crowbar, a hunter with an elephant gun, a sword from a museum](docs/pictures/nightmare-heroes.png)

![The 31 enemies of Crit and Run Nightmare: a raven, an orangutan, a night watchman, a butler with a curtain pole, an empty armor, a porcelain doll, a mummy, a weeping bride, a vampire, fish people, a werewolf in a top hat, the Great One and a witch in a wall](docs/pictures/nightmare-enemies.png)

And those of **Alpha Cephei**, a science fiction game by Rafael Lopes Vivian (`stage/alphaCephei.ts`):

![The 20 people of Alpha Cephei: a belter in a glass helmet, a bodyguard, a diplomat, guards, a journalist, a mercenary with a pulse rifle, a noble with a saber, police, a scientist, crew of a ship, a thug and a trader](docs/pictures/cephei-people.png)

![The 24 creatures of Alpha Cephei: a shark with arms, a stinger on stilts, a horned star, a lizard with leaves on its back, red grass that cuts, a pale butterfly as large as a man, a head under a mushroom, a tangle of arms with teeth, and smaller ones](docs/pictures/cephei-creatures.png)

```ts
import { actorOf, readyNamed } from '@demarkera/diorama/stage/critAndRun';
import { spriteOf } from '@demarkera/diorama/stage/sprites';

const brunna = readyNamed('Brunna Oakhand')!;
const actor = actorOf(brunna, 'brunna', { x: 4, y: 3 });
const sprite = await spriteOf(actor, [], null, brunna.look, null, undefined, brunna.arms);

readyNamed('Mercenary', 'cyberpunk'); // The one with the gas mask: each setting has its own
```

And five maps to fight on, each with its zones and the places where the two sides start: arena, forest clearing, cave, tavern and old bridge. The rest is in `core/readyMaps.ts`, and the pictures are in [`maps/`](maps): the copy that a release puts in an app does not have them, so take them from there.

![The old bridge and the cave, with their zones drawn on the ground](docs/pictures/maps.png)

```ts
import { READY_MAPS, zoneOn } from '@demarkera/diorama/core/readyMaps';

const bridge = READY_MAPS.find((m) => m.id === 'bridge')!;
zoneOn(bridge.zones, { x: 11, y: 12 }); // Shallows, difficult
```

## Why it is light

- **3D models that become pictures.** A figure is built from simple shapes, photographed once from each side, and shown as a picture. You get the depth of 3D for the price of a sprite. With a graphics card the pictures have twice the dots and real light; without one they are plain and quick. `settings.photos` chooses for you: `'auto'`, `'sharp'` or `'plain'`.
- **Small.** The whole example below, three.js included, is about 290 KB to download.
- **Only what you use.** A page that shows the flat map does not load three.js.
- **One dependency:** three.js.

## Try it

```
npm install
npm run example
```

Open the address it prints. Choose a map, drag to turn, use the wheel, click something. In the built tavern, a click on a thing lets you choose its two colors.

![The example: a tavern with two heroes, a goblin and a wolf](docs/pictures/example.png)

A room with a fire takes this much:

```ts
import { flatRelief, withScenery } from '@demarkera/diorama/core/mapRelief';
import { changeScenery } from '@demarkera/diorama/core/scenery';
import { paintMap } from '@demarkera/diorama/stage/mapPicture';
import { buildStage } from '@demarkera/diorama/stage/scene';
import { camOf } from '@demarkera/diorama/stage/viewCamera';

const [cols, rows] = [10, 8];
let scenery = changeScenery(null, cols, rows, { do: 'ground', ground: 'wood', rect: { x: 0, y: 0, w: 10, h: 8 } });
scenery = changeScenery(scenery, cols, rows, { do: 'put', thing: 'timberWall', hollow: true, rect: { x: 0, y: 0, w: 10, h: 8 } });
scenery = changeScenery(scenery, cols, rows, { do: 'put', thing: 'campfire', rect: { x: 4, y: 3, w: 1, h: 1 } });

const nobody = { cast: [], beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } };
const stage = buildStage({
  recap: nobody, relief: withScenery(flatRelief(cols, rows), { cols, scenery }), scenery,
  own: {}, map: paintMap(null, { cols, rows }, 32, scenery), cols, rows, sprites: new Map(),
});
document.body.append(stage.canvas);

const now = { index: 0, part: 0, shot: { kind: 'title' as const, start: 0, seconds: 1, beat: null }, actors: [] };
const eye = { x: 5, y: 4, z: 0.5, turn: 1.9, tilt: 0.75, far: 8 };
requestAnimationFrame(function draw(ms) {
  stage.draw(now, ms / 1000, camOf(eye));
  requestAnimationFrame(draw);
});
```

`example/main.ts` has the rest: figures, a camera that turns, and clicks.

## Behind a hero

![Six of the ready places, seen from behind three heroes: a road of logs in the fen with a toad and a frog, a maze of reeds at night, a cave of crystals, a flooded cloister, an inn and a village on stilts](docs/pictures/third-person.png)

```ts
import { READY_PLACES, sceneryOf } from '@demarkera/diorama/core/readyPlaces';
import { behind, camOfRig } from '@demarkera/diorama/stage/thirdPerson';

const place = READY_PLACES.find((p) => p.id === 'fenVillage')!;
const scenery = sceneryOf(place); // For `buildStage`, as above, and there with `grid: true`.
stage.hour(place.hour);
stage.showGrid(false); // The lines are for a fight.

// Each picture: `hero` walks to the east.
const cam = camOfRig({ x: hero.x, y: hero.y, z: 1, yaw: behind(1, 0), back: 7, tilt: 28 });
stage.cutAway({ eye: { x: cam.x + Math.cos(cam.angle) * cam.far, y: cam.y + Math.sin(cam.angle) * cam.far }, foci: [hero] });
stage.draw(now, seconds, cam);
```

- `turnToward` and `eased` turn the camera slowly, and `wallBack` tells how far back it can stand.
- `stage.world` is the three.js scene, for what a game adds: `surroundings` puts land and sky round the map, `glow` has lights that go with a hero, float over a fen or burn in crystals, and `wallArt` and `chain` have things to hang up. What you add you also take away and `dispose()`.
- `cutsWith(material)` lets the hole go through a wall of your own too.
- A shield bears a cross. `emblem` in the `Arms` of `spriteOf` gives it a nail, a boss or nothing.

## Winter places and treasure that bites

![Six more of the ready places: a market town with squares that a guard watches, a cellar with a mimic and living coins, two angels at a great crystal, a skeleton with a crown of candles, a wolf of light in a ring of stones, and a duel on a long bridge](docs/pictures/winter.png)

- **Sixteen more ready places** (`WINTER_PLACES`): a walled town, shops, an inn and its cellar, a barrow of three halls, a cavern with a great crystal, winter roads, a bridge and a camp.
- **Three bodies by name**: a mimic, living coins, and the angels (deva, planetar, solar). An angel also needs its picture, `art: creatureArt(name, 'celestial')`: Angel is a person's name too.
- **A crown of candles**: `extras: ['candleCrown']` in the `Arms` of `spriteOf`.
- **A figure made of light**, for a spirit or a vision: `ofLight(sprite, [120, 200, 255])` from `stage/ofLight`.
- **Marked squares**: `{ kind: 'area', cells, color, dashes: true, eye: true }` in the marks of `stage.draw`. One edge goes round all of them; the eye says that somebody watches them.

## Mountain places, large models and the air

![Six of the mountain places: a hall with two forges and a wheel of light in its stream, a cavern with a golden crystal, a stair of black glass under a red crystal, towers on wheels between two armies, a white stone in a golden cage, and racks of lamps](docs/pictures/mountain.png)

- **Eleven more ready places** (`MOUNTAIN_PLACES`): a hall in a mountain with a smithy, a flooded mine, a cavern with a crystal as large as a house, a dark wood and its ring of stones, a stair of black glass, a tower on wheels and its three floors, a castle by a lake, a house of cells with a store of lamps, and the road north. Each is whole with ordinary things; `models` says where the larger ones below stand, and `far` what lies round it.

![The models in some of their states: a crystal that is whole, cracked, boarded up and clear, a tower lit and dark, soldiers and miners, a stone in a cage, a forge, a rack of lamps, a wheel and planks of light, a stair of glass, a harness, a chair with straps and scratches on a wall](docs/pictures/models.png)

```ts
import { modelsOn, standOn } from '@demarkera/diorama/stage/models/index';

const models = modelsOn(standOn(stage, relief));
models.set(place.models ?? []);
models.set([{ model: 'big-crystal', x: 12, y: 1, w: 4, h: 4, color: 'red', state: 'crack' }]); // Only what is new is built.
models.frame(seconds, true); // With each picture; false for who wants less motion.
```

- **Fourteen models** that move or have states, up to an army of 200 in one draw. They are no scenery: the flat map does not have them, and nobody can pick them. `core/models.ts` is the list, as data that a map can keep.

![Four far views, a fen, mountains, a wood and a lake, and three airs: a red haze, a cold mine and a white glare](docs/pictures/far.png)

- **What lies round a map**: `surroundings` ends in a fen, mountains, a wood or a lake (`far`).
- **The air**: thirteen of them in `AIRS`, from a forge to falling snow. `airOn` sets the light and the fog, and `motes` has embers, ash and snow.

![Seven bodies and two extras: a fire chimera with three heads, two and one, a rider on a white horse, a bird with too many wings, a wheel and planks that walk, bark on half a face and loose chains](docs/pictures/more-bodies.png)

- **Seven more bodies by name**: a fire chimera with three heads, two or one, a rider on a horse (the horse and the coat take the two colors), a many-winged bird, a living wheel and living planks.
- **Two extras for any person**: `barkFace`, and `looseChains` that reach forward in a strike.

## An old city, its tower and what is seen from them

![Eight of the places of an old city: a camp with the city and its tower far off, a street with a white lamp, three quays by night, a burnt quarter with houses of light, a church with a golden dome, a roof high over the city with a great lamp, the causeway to an iron tower, and a round hall with a white crystal in a cage](docs/pictures/old-city.png)

- **Fourteen more ready places** (`OLD_CITY_PLACES`): a camp on the hills before a city, its streets with a harbor, an almshouse, three quays by night, a burnt quarter, a great church and its square, the gallery and the roof of its dome, crypts in four rings, a round room with cells, the causeway, the stair and the round hall of an iron tower, a land of nothing but white, and a small harbor.

![The new models in some of their states: a church by day and lit, the foot of a tower shut and open, a crystal in a cage and the empty cage, a tower far off with a ring, a city that burns, a house as ruin, as light and whole, lamps, a ward, an iron door, bells, a chain, a heap of stones, a script, a window, a crack with eyes, wings, threads, a hole in the sky and two crowds](docs/pictures/city-models.png)

- **Nineteen more models**: `church-front`, `tower-foot`, `core-cage`, `ghost-house`, `great-lamp`, `white-lamp`, `ward-post`, `talking-door`, `swinging-bells`, `sea-chain`, `stone-heap`, `iron-crack`, `script-wall` and `slit-view` for a wall, `white-threads`, `far-wings` and `sky-hole` over a map, and `spike-tower` and `far-city`, which stand outside it, 20 to 30 squares off. The head of each file in `stage/models` says its states and its size.
- **More crowds**: `pilgrims`, `dockers`, `strikers` and `clans`, each of a few different people. All crowds can `sit`, `stand`, `cheer` and `stop`.

![Three far views, a city, a city far below and a ground without an end; five airs; a ring that leaves all grey behind it, marks on the ground, a rope and a ward between two, and two figures of ash](docs/pictures/city-far.png)

```ts
import { overAir } from '@demarkera/diorama/core/mapRelief';
import { airOn, AIRS } from '@demarkera/diorama/stage/air';

// High over a city, a square with nothing on it is air: one looks through it.
const relief = place.far === 'below' ? overAir(ground, { cols: place.cols, scenery }) : ground;

const air = airOn(stage.world);
air(AIRS.warmDusk); // At once.
air.softly(AIRS.battleDusk); // In two seconds and a half; call air.frame(seconds, moving) with each picture.
```

- **Three more far views**: `city`, its roofs and lights as from one of its streets; `below`, for a place high over a city; `none`, a ground without an end. `lamps(false)` puts out the white lamps of a far city.
- **Seventeen more airs**, thirty in all.
- **What happens on a map**: `stillRing` (a ring of light, and behind it all is grey and still), `ties` (a rope or a ward between two), `groundMarks` (squares that are lit, asleep, dark or the next), and `ofAsh(sprite)`, a figure of ash.

![Six bodies: a burnt seraph, one with a crown and a rope, a knight in linen, an iron door with teeth, a man in white gloves and one with burnt hands](docs/pictures/city-bodies.png)

- **Six more bodies by name**: a burnt seraph and a crowned one, a knight in linen, an iron door that got up, a man in white gloves and a man with burnt hands.

## A land that sleeps, a court of glass and who wakes there

![Eight of the places: a harbor under a dome of light, a village that sleeps under a pale veil, a cave by the sea with a serpent that weeps and lamps in shells, the bottom of a black lake with a hydra of lamps, a court of glass with a hole in its floor and a storm bird, halls of glass with open vaults, a ring of stones under giant trees with a pale hind, and a hill with six fires and a dragon of night](docs/pictures/sleeping-land.png)

- **Twelve more ready places** (`SLEEPING_LAND_PLACES`): a harbor under a dome of light, the room of a council, a village on market day, a cellar between roots, a cave by the sea, the bottom of a black lake, a court of glass, a long hall with white beds, halls of glass with open vaults, a round library, a ring of stones under giant trees, and a hill with six fires.

![The new models in some of their states: a dome of gold by day and by night, towers and walls of glass, white, awake and broken, a ring of splinters, a floor that is broken, heals and is whole, young crystals, open vaults, a lamp in a shell, and crowds that work, look, sleep and graze](docs/pictures/sleeping-models.png)

- **Eight more models**: `gold-dome`, `glass-tower`, `glass-wall` (with an arch or without), `broken-floor`, `open-vault` with one of nine things in it, `young-crystals`, `splinter-ring` and `shell-lamp`. The head of each file in `stage/models` says its states and its size.
- **More crowds**: `villagers`, `guards`, `children` and a `herd` of deer. They have a photo of every side, so they can `work`, turn and sleep. With `turn` in their text the older ones can too.

```ts
models.look({ x: 7, y: 9 });  // All crowds turn to this spot, each person by themselves. Null: back again.
models.sleep(true);           // They sleep on their feet, and snow lies on the guards.
```

![Two far views, a plain and towers of glass by day and by night; airs of a wood, of a place that sleeps and of the deep; a veil that opens; a thread of gold with a wound at its end, figures of shadow, whole and torn, one with a ring of teeth, one with seams of light, and grey eyes in the face of one who sleeps](docs/pictures/sleeping-far.png)

```ts
import { AIRS } from '@demarkera/diorama/stage/air';
import { stillVeil } from '@demarkera/diorama/stage/stillVeil';

const veil = stillVeil(place.cols, place.rows);
stage.world.add(veil.object);
veil.set(AIRS.quiet.veil!, { x: 0, y: 0 }, true); // All is pale but who is awake.
veil.set(0, { x: 7, y: 9 }, false);               // It opens from this spot; call veil.frame(seconds, moving) with each picture.
```

- **Two more far views**: `plain` and `towers`, of glass.
- **Ten more airs**, forty in all. Two of them, `quiet` and `quietNight`, have a veil.
- **What is done to a figure**: `ofShadow(sprite)`, a hole in the shape of somebody, whole or torn; `risen(sprite, color)`, a little taller and in a ring of teeth, for a second stage; `seamsOf(sprite, color)`, light between the plates; `greyEyes`, two points in the face of one who sleeps and looks. `repainted` is for a paint of your own.
- **One more tie**: `wound`, a thread of gold that grows from one to the other.

![Eighteen of the bodies: a pale hind, an elder half of bark, a flying book, the bearer of a stone, a serpent that weeps and one that wakes, a hydra with lamps of gold and of red, a storm bird and one of lightning, somebody with many faces and one under a crown of them, a dragon of night, one that hides and one that is torn, a reader and one in a whirl of pages, and a demon with a lamp](docs/pictures/sleeping-bodies.png)

- **Nineteen more bodies by name**: a pale hind, a bark elder, a flying book, a stone bearer, a weeping serpent and a waking one, a lamp hydra and an angry one, a storm bird and a lightning bird, a spirit of many faces and a crown of faces, a night dragon, a hiding one and a torn one, a page reader and a whirling one, a lamp demon and a demon with a broken lamp. Each has its name in Portuguese too.

## Where it comes from

Each thing, larger piece, ground, ready place and creature has a list of origins. The first is the game that it was **made for**; the others use it too, or it suits them. `general` is for every game. A plain thing has `general` first.

```ts
import { ORIGIN_NAMES, THING_ORIGINS } from '@demarkera/diorama/core/origins';
import { BODY_ORIGINS } from '@demarkera/diorama/stage/castOrigins';

ORIGIN_NAMES[THING_ORIGINS.neonSign[0]]; // 'Crit & Run: Cyberpunk'
BODY_ORIGINS['goblin-head']; // ['critrun-medieval', 'dnd5e', 'epico']
```

- It is not a licence, and it does not say that a picture comes from a book: we drew all of them.
- `stage/castOrigins.ts` has the creatures and heroes. As with the ready casts, nothing in the engine loads it: at a table it would tell your players which enemies there are.
- A new thing without an origin is an error of the type check.

Each asset also has **themes**, for a filter or a bundle: `basic`, `medieval`, `futuristic`, `pirates`, `western`, `horror` and `folklore`. The first is its bundle, the others say where it fits too: `THING_THEMES.tombstone` is `['horror', 'medieval', 'western']`. They are in `core/themes.ts`, and those of creatures and heroes in `stage/castThemes.ts`, which players must not get either. [docs/BUNDLES.md](docs/BUNDLES.md) lists every bundle; `npm run bundles` writes it again.

## The two doors

| Import | What | Needs |
|---|---|---|
| `@demarkera/diorama/core/…` | The data: what is built (`scenery`, `large`), heights (`mapRelief`), a story and its film (`story`, `recapFilm`), sprite sheets (`spriteSheet`), places to begin with (`readyPlaces`) | Nothing: a server can use it |
| `@demarkera/diorama/stage/…` | The drawing: the flat map (`mapPicture`, `sceneryArt`), the 3D stage (`scene`), figures (`sprites`, `figures/`), the cameras (`viewCamera`, `thirdPerson`) | A browser; `scene` and `figures/` need three.js |

Import the file that you need. There is no index on purpose: with one, the flat map would load three.js too. `stage/settings.ts` has what an app may change: the folder of its creature drawings, and the letters of the titles, and how sharp the figures are.

## What it leaves to you

It knows no players, no server and no rules of a game. Your app gives it a scene, with only what the viewer may see: **Diorama hides nothing.**

## Work on it

- `main` always works. Each change has a branch, `feat/…` or `fix/…`, and goes in by pull request, with a green check and a merge commit. GitHub refuses anything else.
- `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:browser`: every figure and every thing, drawn in a browser and looked at (the first time: `npx playwright install chromium`). GitHub runs them for each pull request.
- A release is a tag on `main`, such as `v0.3.0`. An app takes a release, never the work in progress. To make one: raise the version in `package.json` by pull request, then run `npm run release` on `main`. It makes the tag and opens a pull request in myRPG with the new copy. If somebody changed the copy there, it stops and names the files.
- Before each release, run the tests of the sharp photos on a PC with a graphics card: `npx playwright test -c browser/playwright.config.ts sharp`. On CI only a few things are photographed so (about 9), and no times are measured.
- To bring such a change here: start a branch at the commit in the copy's `COPY.json`, run `npm run take-back -- ../myrpg/packages/diorama`, and open a pull request. Merge it with a merge commit, not a squash: the release looks for that content in the history. A newer three.js in the copy comes back by hand: raise it in our `package.json` too.
- The letters and numbers of what is built never change: people have maps stored with them (`tests/saved-maps.test.ts`).

## Licence

[MIT](LICENSE): use the code, change it and share it, and keep the notice with it. That goes for the five maps too: we drew them. The names of Crit and Run are not part of that: they belong to its author, riboniOE.

## Good to know

- The enemies and heroes of Crit and Run are here with the permission of its author, riboniOE. Only names and looks: no rules and no numbers. The names belong to the author: ask them before you use the names in a project of your own. Nothing in the engine loads the list of names (`stage/critAndRun.ts`), so your players do not get it unless your app sends it.
- The people and creatures of Alpha Cephei are here with the permission of its author, Rafael Lopes Vivian. Only names and looks: no rules and no numbers, and no picture of the book. The names belong to the author and are not part of the MIT licence: ask them before you use the names in a project of your own.
- The names of creature drawings in `core/art.ts` are those of game-icons.net (CC BY 3.0). The drawings are not in this repo: the app has them, and credits them.

import { expect, it } from 'vitest';
import { PARTS, type Colors } from '../src/core/colors.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { changeScenery, THING_IDS, THINGS, type Thing } from '../src/core/scenery.js';
import { dyeOf } from '../src/stage/dye.js';

const rect = { x: 0, y: 0, w: 1, h: 1 };
const glowOf = (thing: Thing) => THINGS[thing].fire?.glow;
/** The light it gives in 3D, painted like this. */
const lightOf = (thing: Thing, colors: Colors) => {
  const [light] = withScenery(flatRelief(1, 1), { cols: 1, scenery: changeScenery(null, 1, 1, { do: 'put', thing, rect, colors })! }).lights;
  return light!.of ? dyeOf(light!.of, light!.colors)!.css(light!.glow!) : light!.glow;
};

it('what shines takes the color its lamp or screen is painted with, and not that of its post or case', () => {
  const changes = THING_IDS.filter(glowOf).map((thing) => {
    const names = (['primary', 'secondary'] as const).flatMap((key, i) => (lightOf(thing, { [key]: 'red' }) !== glowOf(thing) ? [PARTS[thing][i]!.name] : []));
    return [thing, names.join(' and ')];
  });
  expect(Object.fromEntries(changes)).toEqual({
    ledLight: 'Lamp', neonSign: 'Neon', lightTube: 'Light', paperLanterns: 'Paper', vending: 'Window', arcade: 'Screen', hologram: 'Light', computerDesk: 'Screens',
    wallScreen: 'Screen', djDesk: 'Lights', growthTank: 'Fluid', synthPod: 'Light line', railSignal: 'Arm and lamp', beacon: 'Lamp', cryoPod: 'Fluid', crystalSpires: 'Crystal', energyFence: 'Rays', glowShrooms: 'Large caps', helmConsole: 'Screens', monolith: 'Signs', orbLamp: 'Lamp', paperBalloon: 'Paper', parkingSign: 'Sign', reactor: 'Fire', starChart: 'Light', brainJar: 'Fluid', policeLamp: 'Lamp', ticketMachine: 'Screen',
    growShelf: '', trafficLight: '', shipLantern: '', fireflies: '', fairLights: '', footlights: '', limelight: '', sparkCoil: '', // The lamps over the plants, the green light, the flame behind glass, the small animals, the lights of a stage and a fair, and lightning stay, whatever the rest is.
  });
});

/**
 * The bundle of each creature, enemy and hero (core/themes.ts has the values).
 * As with castOrigins.ts, nothing in the engine imports this file: a list of creatures by theme tells the players which enemies there are.
 * It needs no three.js.
 */
import { THEME_OF_GAME, themesFrom, type Theme, type Themes } from '../core/themes.js';
import { BODY_ORIGINS, READY_CASTS } from './castOrigins.js';
import type { Ready } from './critAndRun.js';

const listOf = (names: string) => names.split(' ');
/** By the name of the body, as BODY_ORIGINS. Animals that each world has are basic, whichever game they were drawn for. */
export const BODY_THEMES: Readonly<Record<string, Themes | undefined>> = themesFrom(BODY_ORIGINS, {
  basic: listOf('toad frog hyena lion tiger horse deer goat elephant lizard owl scorpion raven raven-swarm vulture eagle hawk reef-shark hunter-shark giant-shark killer-whale rat wolf boar bear bat spider cobra'),
  // Of no game, but nothing that is met in every world.
  medieval: listOf('mimic coins angel fire-chimera two-headed-fire-chimera one-headed-fire-chimera horse-rider many-winged-bird living-wheel living-planks burnt-seraph crowned-burnt-seraph linen-knight iron-door white-gloves burnt-hands pale-hind bark-elder flying-book stone-bearer weeping-serpent waking-serpent lamp-hydra angry-lamp-hydra storm-bird lightning-bird many-faces crown-of-faces night-dragon hiding-night-dragon torn-night-dragon page-reader whirling-page-reader lamp-demon broken-lamp-demon'),
}, {
  horror: listOf('skeleton shambling-zombie fanged-skull ghost wraith witch-face rat bat spider owl raven raven-swarm lich vampire-spawn vampire vampire-mist night-hag green-hag face-taker gibbering-mouther cloaker many-winged-bird burnt-seraph crowned-burnt-seraph iron-door white-gloves burnt-hands weeping-serpent waking-serpent angry-lamp-hydra crown-of-faces night-dragon hiding-night-dragon torn-night-dragon page-reader whirling-page-reader lamp-demon broken-lamp-demon bark-elder'
    + ' seventh-son under-the-bed dry-bark hat-bones cutlass-bones'),
  pirates: listOf('reef-shark hunter-shark giant-shark killer-whale sahuagin merfolk merrow sea-hag aboleth plesiosaurus'),
  western: listOf('horse vulture scorpion'),
});

const THEME_OF = new Map(READY_CASTS.flatMap(([game, all]) => all.map((who) => [who, THEME_OF_GAME[game]] as const)));
/** The bundle of somebody of the ready casts. A cast is sold whole: its wolf goes with it, though the body of a wolf is basic. */
export const castTheme = (who: Ready): Theme | undefined => THEME_OF.get(who);

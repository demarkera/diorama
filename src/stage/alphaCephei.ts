/**
 * A cast that is ready to use: the people and the creatures of Alpha Cephei, a science fiction role-playing game by
 * Rafael Lopes Vivian, used with permission. Only names and looks: the numbers and the rules are the game's.
 * As with critAndRun.ts, nothing in the engine imports this file: players must not know what creatures there are.
 */
import type { Ready } from './critAndRun.js';

const all = (color: string, cast: [name: string, art: string][]): Ready[] => cast.map(([name, art]) => ({ name, color, art: `enemies/${art}` }));
/** In the order of the book. */
export const CEPHEI_PEOPLE: readonly Ready[] = all('#4a6fa8', [
  ['Belter', 'mining-helmet'], ['Bodyguard', 'sunglasses'], ['Diplomat', 'shaking-hands'], ['Entertainer', 'microphone'], ['Gang Boss', 'brass-knuckles'], ['Guard', 'guards'], ['Guard, Veteran', 'medal'],
  ['Journalist', 'photo-camera'], ['Local Guide', 'compass'], ['Mercenary Gunman', 'samus-helmet'], ['Noble', 'jewel-crown'], ['Police Detective', 'magnifying-glass'], ['Police Officer', 'police-officer-head'],
  ['Scientist', 'microscope'], ['Spacer Crew', 'plane-pilot'], ['Spacer, Ship Officer', 'star-medal'], ['Spacer, Veteran', 'monkey-wrench'], ['Technician', 'toolbox'], ['Thug', 'headband-knot'], ['Trader', 'cargo-crate'],
]);
/** From A to Z, as there. */
export const CEPHEI_CREATURES: readonly Ready[] = all('#7a4a9a', [
  ['Cliffwatch', 'evil-wings'], ['Flashfin', 'tropical-fish'], ['Fleshripper', 'eel'], ['Gloomclot', 'dripping-goo'], ['Gloweye', 'worried-eyes'], ['Gorgespike', 'sea-star'], ['Graveworm', 'earth-worm'], ['Impaler', 'insect-jaws'],
  ['Leaflurker', 'lizard-tongue'], ['Miresnare', 'interlaced-tentacles'], ['Murkjaw', 'bestial-fangs'], ['Razorgrass', 'high-grass'], ['Rotpede', 'centipede'], ['Silkwing', 'butterfly'], ['Sloughfang', 'leeching-worm'], ['Snapbeak', 'toucan'],
  ['Sporefiend', 'mushroom-gills'], ['Stranglerfish', 'needle-jaws'], ['Terrabuck', 'rhinoceros-horn'], ['Thornbear', 'thorny-vine'], ['Thornshriek', 'stegosaurus-scales'], ['Tundrabull', 'bison'], ['Tunnelmaw', 'carnivore-mouth'], ['Voidstalker', 'sharped-teeth-skull'],
]);

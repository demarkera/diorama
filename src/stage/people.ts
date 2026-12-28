/** Pixel people and beasts, drawn by hand in code: turned to the right, lit from the upper right. */
import { goesCapeless, isCityWear, isNightWear, isSeaWear, isSpaceWear, isTaleWear, isWestWear } from '../core/recapLooks.js';
import { BUILD, type Look, type Rgb } from './looks.js';
import { weaponDye } from './dye.js';
import type { Frame } from './sprites.js';

export const W = 168;
export const H = 104;

export const WEAPONS = [
  'axe', 'sword', 'greatsword', 'rapier', 'mace', 'staff', 'bow', 'crossbow', 'dagger', 'sickle', 'club', 'spear', 'halberd', 'greataxe', 'crook', 'skullStaff',
  'handaxe', 'shortsword', 'flail', 'throwingKnives', 'sling', 'handCrossbow', 'javelin', 'throwingAxe', 'longbow', 'heavyCrossbow', 'bolas', 'none',
  // The rest of the SRD, and a city of tomorrow (figures/moreArms.ts).
  'greatclub', 'lightHammer', 'warhammer', 'maul', 'morningstar', 'warPick', 'scimitar', 'glaive', 'pike', 'lance', 'trident', 'quarterstaff', 'dart', 'whip', 'blowgun', 'net',
  'switchblade', 'baton', 'machete', 'katana', 'fireAxe', 'shockSpear', 'steelPipe', 'powerFist', 'chainsaw', 'plasmaBlade', 'arcGlaive', 'monowire', 'shockHammer', 'throwingStars',
  'silencedPistol', 'magnum', 'smg', 'snareGun', 'assaultRifle', 'railCarbine', 'shotgun', 'sniperRifle', 'railgun',
  // The Wild West (figures/westArms.ts).
  'bowieKnife', 'saber', 'woodAxe', 'pitchfork', 'cane', 'brandingIron', 'twoManSaw', 'scythe', 'pickaxe', 'slingshot', 'derringer', 'repeater', 'carbine', 'longRifle', 'buffaloRifle', 'lasso', 'shovel', 'treeTrunk',
  // The sea (figures/seaArms.ts).
  'belayingPin', 'hookHand', 'guttingKnife', 'cutlass', 'boatHook', 'oar', 'fryingPan', 'anchor', 'frozenSwordfish', 'ballAndChain', 'flintlock', 'braceOfPistols', 'harpoon', 'blunderbuss', 'cannonball', 'giantSlingshot', 'musket', 'tableFork', 'ladle', 'palmTree', 'shipBell',
  // Between the stars (figures/spaceArms.ts).
  'laserKnife', 'wrench', 'hullCutter', 'clawGlove', 'laserSword', 'laserAxe', 'energySpear', 'gravityStaff', 'magnetMace', 'asteroidDrill', 'giantLaserSword', 'dockingHook', 'needleBlade', 'cometFlail', 'throwingDiscs', 'dartGun', 'pocketLaser', 'laserRifle', 'rayGun', 'plasmaRifle', 'scatterGun', 'longLaser', 'plasmaCannon', 'tangleOrbs', 'screwdriver',
  // A town full of legends (figures/taleArms.ts).
  'pocketKnife', 'rollingPin', 'caneCutter', 'fishingSpear', 'walkingStick', 'giantPestle', 'canoePaddle', 'greasyPole', 'umbrella', 'coconutRope', 'spinningTops', 'firecracker', 'bottleRocket', 'horseshoe', 'rocketTube', 'spareBone',
  // An old city at night (figures/nightArms.ts).
  'letterOpener', 'candlestick', 'cleaver', 'kitchenKnife', 'firePoker', 'museumSword', 'whalingLance', 'swordCane', 'crowbar', 'silverKnives', 'revolver', 'armyRifle', 'sawedOff', 'elephantGun', 'harpoonGun', 'curtainRope', 'bigScissors', 'curtainPole', 'watchHook',
] as const;
export type Weapon = (typeof WEAPONS)[number];
/** Where the browser has no 3D, people are drawn by hand (`drawPerson`): the newer weapons as the one that is most like them. */
const FLAT_AS: Partial<Record<Weapon, Weapon>> = {
  greatclub: 'club', lightHammer: 'handaxe', warhammer: 'mace', maul: 'mace', morningstar: 'mace', warPick: 'axe', scimitar: 'sword', glaive: 'halberd', pike: 'spear', lance: 'spear', trident: 'spear', quarterstaff: 'staff',
  dart: 'throwingKnives', whip: 'bolas', blowgun: 'handCrossbow', net: 'sling', switchblade: 'dagger', baton: 'mace', machete: 'shortsword', katana: 'sword', fireAxe: 'axe', shockSpear: 'spear', steelPipe: 'mace',
  powerFist: 'mace', chainsaw: 'greatsword', plasmaBlade: 'greatsword', arcGlaive: 'halberd', monowire: 'rapier', shockHammer: 'mace', throwingStars: 'throwingKnives', silencedPistol: 'handCrossbow', magnum: 'handCrossbow',
  smg: 'handCrossbow', snareGun: 'handCrossbow', assaultRifle: 'crossbow', railCarbine: 'crossbow', shotgun: 'crossbow', sniperRifle: 'heavyCrossbow', railgun: 'heavyCrossbow',
  bowieKnife: 'shortsword', saber: 'sword', woodAxe: 'axe', pitchfork: 'spear', cane: 'club', brandingIron: 'mace', twoManSaw: 'greatsword', scythe: 'halberd', pickaxe: 'axe', slingshot: 'handCrossbow', derringer: 'handCrossbow',
  repeater: 'crossbow', carbine: 'crossbow', longRifle: 'heavyCrossbow', buffaloRifle: 'heavyCrossbow', lasso: 'bolas', shovel: 'halberd', treeTrunk: 'club',
  belayingPin: 'club', hookHand: 'sickle', guttingKnife: 'shortsword', cutlass: 'sword', boatHook: 'spear', oar: 'staff', fryingPan: 'mace', anchor: 'greataxe', frozenSwordfish: 'greatsword', ballAndChain: 'flail', flintlock: 'handCrossbow', braceOfPistols: 'handCrossbow', harpoon: 'javelin',
  blunderbuss: 'crossbow', cannonball: 'sling', giantSlingshot: 'handCrossbow', musket: 'heavyCrossbow', tableFork: 'dagger', ladle: 'mace', palmTree: 'club', shipBell: 'staff',
  laserKnife: 'dagger', wrench: 'club', hullCutter: 'handaxe', clawGlove: 'shortsword', laserSword: 'sword', laserAxe: 'axe', energySpear: 'spear', gravityStaff: 'staff', magnetMace: 'mace', asteroidDrill: 'greataxe', giantLaserSword: 'greatsword', dockingHook: 'halberd', needleBlade: 'rapier',
  cometFlail: 'flail', throwingDiscs: 'throwingKnives', dartGun: 'handCrossbow', pocketLaser: 'handCrossbow', laserRifle: 'crossbow', rayGun: 'handCrossbow', plasmaRifle: 'crossbow', scatterGun: 'crossbow', longLaser: 'heavyCrossbow', plasmaCannon: 'heavyCrossbow', tangleOrbs: 'bolas', screwdriver: 'dagger',
  pocketKnife: 'dagger', rollingPin: 'club', caneCutter: 'sword', fishingSpear: 'spear', walkingStick: 'staff', giantPestle: 'club', canoePaddle: 'club', greasyPole: 'spear', umbrella: 'rapier', coconutRope: 'flail', spinningTops: 'sling', firecracker: 'throwingKnives', bottleRocket: 'handCrossbow', horseshoe: 'sling', rocketTube: 'crossbow', spareBone: 'club',
  letterOpener: 'dagger', candlestick: 'mace', cleaver: 'handaxe', kitchenKnife: 'shortsword', firePoker: 'mace', museumSword: 'greatsword', whalingLance: 'halberd', swordCane: 'rapier', crowbar: 'flail', silverKnives: 'throwingKnives', revolver: 'handCrossbow', armyRifle: 'crossbow', sawedOff: 'handCrossbow', elephantGun: 'heavyCrossbow', harpoonGun: 'heavyCrossbow', curtainRope: 'bolas', bigScissors: 'dagger', curtainPole: 'staff', watchHook: 'spear',
};
export const flatOf = (w: Weapon): Weapon => FLAT_AS[w] ?? w;
const AT_SHOULDER = new Set<Weapon>(['crossbow', 'heavyCrossbow', 'assaultRifle', 'railCarbine', 'shotgun', 'sniperRifle', 'railgun', 'repeater', 'carbine', 'longRifle', 'buffaloRifle', 'blunderbuss', 'musket', 'laserRifle', 'plasmaRifle', 'scatterGun', 'longLaser', 'plasmaCannon', 'armyRifle', 'elephantGun', 'harpoonGun']);
const ARM_LONG = new Set<Weapon>(['handCrossbow', 'silencedPistol', 'magnum', 'smg', 'snareGun', 'blowgun', 'slingshot', 'derringer', 'flintlock', 'braceOfPistols', 'giantSlingshot', 'dartGun', 'pocketLaser', 'rayGun', 'bottleRocket', 'rocketTube', 'revolver', 'sawedOff']);
/** In the far hand, the near one on its string. */
export const isBow = (w: Weapon) => w === 'bow' || w === 'longbow';
/** At the shoulder, with both hands. */
export const isCrossbow = (w: Weapon) => AT_SHOULDER.has(w);
/** Worn, not held: it points where the arm does. */
export const isGlove = (w: Weapon) => w === 'powerFist' || w === 'clawGlove';
/** Who shoots stands still for it; whoever throws puts their weight behind it, as with a blow. */
export const isShot = (w: Weapon) => isBow(w) || isCrossbow(w) || ARM_LONG.has(w);

/** Both hands are on it, or the other one could hold no shield beside it. */
export const NO_SHIELD: ReadonlySet<Weapon> = new Set<Weapon>(['staff', 'bow', 'longbow', 'greataxe', 'greatsword', 'halberd', 'greatclub', 'maul', 'glaive', 'pike', 'quarterstaff', 'chainsaw', 'plasmaBlade', 'arcGlaive', 'twoManSaw', 'scythe', 'shovel', 'treeTrunk', 'oar', 'anchor', 'frozenSwordfish', 'braceOfPistols', 'giantSlingshot', 'palmTree', 'shipBell', 'gravityStaff', 'asteroidDrill', 'giantLaserSword', 'dockingHook', 'giantPestle', 'canoePaddle', 'greasyPole', 'museumSword', 'whalingLance', 'curtainPole', ...AT_SHOULDER]);

export const css = ([r, g, b]: Rgb) => `rgb(${r | 0},${g | 0},${b | 0})`;
export const shade = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.max(0, by <= 1 ? v * by : v + (255 - v) * (by - 1)))) as Rgb;
export function rgbOf(hex: string): Rgb {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex) ?? /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(hex);
  return m ? (m.slice(1).map((v) => parseInt(v.length === 1 ? v + v : v, 16)) as Rgb) : [138, 143, 153];
}
export const blend = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => v + (b[i]! - v) * k) as Rgb;

export const DARK: Rgb = [26, 18, 20];
export const GOLD: Rgb = [212, 166, 74];
export const STEEL: Rgb = [170, 178, 190];
export const BONE: Rgb = [224, 216, 196];

export type Ctx = CanvasRenderingContext2D;
export const canvasOf = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
export const penOf = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true })!;

/** `by`: what each color is changed to. */
export function tools(ctx: Ctx, by: ((c: Rgb) => Rgb) | null = null) {
  const ink = (c: Rgb) => css(by ? by(c) : c);
  return {
    box(x: number, y: number, w: number, h: number, c: Rgb) {
      ctx.fillStyle = ink(c);
      ctx.fillRect(x, y, w, h);
    },
    shape(c: Rgb, ...p: number[]) {
      ctx.fillStyle = ink(c);
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i]!, p[i + 1]!);
      ctx.fill();
    },
    blob(c: Rgb, x: number, y: number, rx: number, ry: number, turn = 0, from = 0, to = 7) {
      ctx.fillStyle = ink(c);
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, turn, from, to);
      ctx.fill();
    },
  };
}

/** Hard pixels, light on the edges that face it, shade on the others, few colours, and a dark line round it all. */
export function finish(c: HTMLCanvasElement, volume = 1): HTMLCanvasElement {
  const ctx = penOf(c);
  const { width, height } = c;
  const image = ctx.getImageData(0, 0, width, height);
  const d = image.data;
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i++) solid[i] = d[i * 4 + 3]! > 120 ? 1 : 0;
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && solid[y * width + x] === 1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x;
    if (!solid[i]) {
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) d.set([16, 11, 13, 255], i * 4);
      else d[i * 4 + 3] = 0;
      continue;
    }
    let light = 1;
    if (volume) {
      if (!at(x + 2, y - 1) || !at(x + 1, y - 2)) light = 1.22;
      else if (!at(x - 2, y + 1) || !at(x - 1, y + 2)) light = 0.68;
      else if (!at(x - 4, y + 2)) light = 0.84;
      // A little grain: cloth and hide, not plastic.
      if ((x * 7 + y * 13 + ((x * y) % 5)) % 11 === 0) light *= 0.92;
      light = 1 + (light - 1) * volume;
    }
    for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.round((d[i * 4 + k]! * light) / 12) * 12);
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

/** `nock`: where a drawn bow's string is held, from the hand on the bow. */
export function drawWeapon(ctx: Ctx, held: Weapon, x: number, y: number, turn: number, nock?: Point, colors: Pick<Look, 'blade' | 'grip'> = {}) {
  const weapon = flatOf(held);
  const by = weaponDye(held === 'tangleOrbs' ? held : weapon, colors);
  const { box, shape, blob } = tools(ctx, by);
  const ink = (c: Rgb) => css(by ? by(c) : c);
  const wood: Rgb = [112, 76, 44];
  /** Where what hangs `long` under a place on the shaft is; swung forward it flies out straight. */
  const hangs = (from: number, long: number): Point => (turn > 1.4 ? [0, from - long] : [Math.sin(turn) * long, from + Math.cos(turn) * long]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  // Drawn pointing up from the hand.
  switch (weapon) {
    case 'axe':
      box(-2, -44, 4, 58, wood);
      shape([150, 158, 170], 2, -44, 13, -49, 17, -34, 13, -19, 2, -25);
      shape([232, 238, 244], 12, -48, 18, -44, 20, -34, 18, -24, 12, -20, 15, -34);
      shape([128, 136, 148], -2, -44, -12, -48, -15, -34, -12, -21, -2, -25);
      shape([206, 214, 224], -11, -47, -16, -43, -18, -34, -16, -25, -11, -22, -14, -34);
      box(-2, -40, 4, 3, GOLD); box(-2, -29, 4, 3, GOLD); box(-3, 11, 6, 4, GOLD);
      break;
    case 'sword':
      shape([198, 206, 218], -4, -8, -4, -44, 0, -51, 4, -44, 4, -8);
      shape([240, 245, 250], 0, -8, 0, -49, 4, -44, 4, -8);
      box(-1, -42, 1, 32, [140, 150, 164]);
      box(-9, -10, 18, 4, GOLD); box(-2, -6, 4, 9, [92, 58, 34]); box(-3, 2, 6, 4, GOLD);
      break;
    case 'greatsword':
      shape([198, 206, 218], -4, -14, -5, -52, 0, -62, 5, -52, 4, -14);
      shape([240, 245, 250], 0, -14, 0, -60, 5, -52, 4, -14);
      box(-1, -50, 1, 34, [140, 150, 164]);
      box(-12, -16, 24, 4, GOLD); box(-2, -12, 4, 20, [92, 58, 34]); box(-3, 7, 6, 4, GOLD);
      break;
    case 'rapier':
      shape([228, 234, 242], -1.5, -8, 0, -52, 1.5, -8);
      box(-6, -9, 12, 3, GOLD); blob(GOLD, 0, -5, 5, 4); box(-1, -4, 3, 8, [60, 42, 30]);
      break;
    case 'dagger':
      shape([228, 234, 242], -3, -6, 0, -26, 3, -6);
      box(-5, -7, 10, 3, STEEL); box(-1.5, -4, 3, 8, [60, 42, 30]);
      break;
    case 'mace':
      box(-2, -30, 4, 40, wood);
      blob([150, 158, 170], 0, -35, 9, 9); blob([214, 222, 232], 2, -38, 5, 5);
      for (const [px, py] of [[0, -46], [-10, -35], [10, -35], [-7, -43], [7, -43]] as const) box(px - 1.5, py - 1.5, 4, 4, [190, 198, 210]);
      break;
    case 'staff':
      box(-2, -46, 4, 70, wood); box(-1, -46, 1, 70, [150, 108, 66]);
      shape(GOLD, -7, -46, -5, -56, -2, -48, 2, -48, 5, -56, 7, -46, 0, -40);
      blob([110, 190, 255], 0, -54, 5, 5); blob([225, 245, 255], 1, -56, 2, 2);
      break;
    case 'sickle':
      box(-2, -16, 4, 24, wood);
      ctx.lineWidth = 5;
      ctx.strokeStyle = ink([188, 206, 214]);
      ctx.beginPath(); ctx.arc(9, -22, 12, Math.PI * 0.95, Math.PI * 1.95); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink([242, 250, 252]);
      ctx.beginPath(); ctx.arc(9, -22, 13.5, Math.PI, Math.PI * 1.9); ctx.stroke();
      break;
    case 'bow':
    case 'longbow': {
      const [round, open, tip] = weapon === 'bow' ? [27, 1.15, 24.5] : [44, 0.88, 34];
      ctx.lineWidth = 4;
      ctx.strokeStyle = ink(wood);
      ctx.beginPath(); ctx.arc(-round, 0, round, -open, open); ctx.stroke();
      if (weapon === 'longbow') box(-2, -5, 4, 10, [92, 58, 34]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#e8e8e8';
      ctx.beginPath(); ctx.moveTo(-STRING, -tip); if (nock) ctx.lineTo(...nock); ctx.lineTo(-STRING, tip); ctx.stroke();
      if (nock) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink([206, 170, 112]);
        ctx.beginPath(); ctx.moveTo(...nock); ctx.lineTo(8, 0); ctx.stroke();
        shape([226, 232, 240], 7, -3, 14, 0, 7, 3);
      }
      break;
    }
    case 'heavyCrossbow':
      box(-3.5, -34, 7, 48, wood); box(0, -34, 2, 48, [150, 108, 66]); shape(shade(wood, 0.8), -4, 4, 4, 4, 7, 18, -5, 18);
      box(-5, 0, 10, 4, STEEL);
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink([128, 136, 148]);
      ctx.beginPath(); ctx.arc(0, -37, 4, 0, 7); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = ink(STEEL);
      ctx.beginPath(); ctx.arc(0, -8, 23, -Math.PI * 0.86, -Math.PI * 0.14); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#e8e8e8';
      ctx.beginPath(); ctx.moveTo(-21, -18); ctx.lineTo(0, -6); ctx.lineTo(21, -18); ctx.stroke();
      break;
    case 'handCrossbow':
      box(-2, -17, 4, 21, wood); box(0, -17, 1.5, 21, [150, 108, 66]); shape(shade(wood, 0.8), -2, -1, 2, -1, 8, 6, 4, 8);
      ctx.lineWidth = 3;
      ctx.strokeStyle = ink(STEEL);
      ctx.beginPath(); ctx.arc(0, -5, 11, -Math.PI * 0.86, -Math.PI * 0.14); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#e8e8e8';
      ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(0, -5); ctx.lineTo(10, -10); ctx.stroke();
      break;
    case 'handaxe':
      box(-1.5, -27, 3, 37, wood);
      shape([150, 158, 170], 1.5, -27, 9, -30, 13, -19, 9, -9, 1.5, -14);
      shape([232, 238, 244], 9, -30, 13, -26, 15, -19, 13, -12, 8, -9, 11, -19);
      box(-3, -26, 5, 11, [128, 136, 148]); box(-2, 7, 5, 3, GOLD);
      break;
    case 'throwingAxe':
      shape(wood, -2, 10, -5, -8, -3, -28, 1, -28, -1, -8, 2, 10);
      shape([150, 158, 170], -1, -31, 9, -36, 15, -28, 12, -15, 5, -19, -1, -20);
      shape([232, 238, 244], 9, -36, 15, -32, 17, -26, 13, -14, 12, -25);
      shape([128, 136, 148], -3, -29, -11, -24, -3, -21);
      break;
    case 'shortsword':
      shape([198, 206, 218], -4.5, -7, -4, -27, 0, -34, 4, -27, 4.5, -7);
      shape([240, 245, 250], 0, -7, 0, -32, 4, -27, 4.5, -7);
      box(-7, -9, 14, 3, GOLD); box(-2, -6, 4, 8, [92, 58, 34]); box(-3, 1, 6, 4, GOLD);
      break;
    case 'flail': {
      const [bx, by] = hangs(-26, 15);
      box(-2, -26, 4, 36, wood); box(-3, -28, 6, 4, STEEL);
      for (const k of [0.2, 0.45, 0.7]) blob([128, 136, 148], bx * k, -26 + (by + 26) * k, 2, 2);
      for (const [px, py] of [[0, -8], [0, 8], [-8, 0], [8, 0], [-6, -6], [6, -6], [-6, 6], [6, 6]] as const) box(bx + px - 1.5, by + py - 1.5, 3, 3, [190, 198, 210]);
      blob([150, 158, 170], bx, by, 6.5, 6.5); blob([214, 222, 232], bx + 1.5, by - 2, 3, 3);
      break;
    }
    case 'throwingKnives':
      for (const lean of [-0.42, 0.42, 0]) {
        ctx.save(); ctx.rotate(lean);
        shape([228, 234, 242], -2.4, -6, -2.4, -14, 0, -23, 2.4, -14, 2.4, -6); box(-1.5, -7, 3, 9, [60, 42, 30]);
        ctx.restore();
      }
      break;
    case 'sling': {
      const [bx, by] = hangs(0, 20);
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink([150, 108, 66]);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(bx / 2 + (s * by) / 5, by / 2 - (s * bx) / 5, bx, by); ctx.stroke(); }
      blob([92, 58, 34], bx, by, 6, 5); blob([168, 164, 156], bx, by - 1, 3.5, 3.5);
      break;
    }
    case 'bolas':
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = ink(held === 'tangleOrbs' ? STEEL : [176, 140, 92]);
      for (const [s, long] of [[-0.45, 17], [0.45, 19], [0, 24]] as const) {
        const [x0, y0] = hangs(0, long);
        const [bx, by] = [x0 * Math.cos(s) - y0 * Math.sin(s), x0 * Math.sin(s) + y0 * Math.cos(s)];
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx, by); ctx.stroke();
        blob(held === 'tangleOrbs' ? [92, 214, 240] : [110, 74, 48], bx, by, 4.2, 4.2); blob(held === 'tangleOrbs' ? [214, 248, 255] : [160, 116, 78], bx + 1, by - 1, 1.8, 1.8);
      }
      break;
    case 'javelin':
      box(-1.2, -40, 2.4, 66, wood); box(0, -40, 1, 66, [150, 108, 66]);
      shape([176, 186, 198], -3, -39, 0, -54, 3, -39); shape([240, 245, 250], 0, -39, 0, -54, 3, -39);
      box(-2, 0, 4, 5, [160, 60, 50]);
      break;
    case 'crossbow':
      box(-2.5, -26, 5, 38, wood); box(0, -26, 1.5, 38, [150, 108, 66]); shape(shade(wood, 0.8), -3, 4, 3, 4, 5, 15, -4, 15);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = ink(STEEL);
      ctx.beginPath(); ctx.arc(0, -10, 17, -Math.PI * 0.86, -Math.PI * 0.14); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#e8e8e8';
      ctx.beginPath(); ctx.moveTo(-15.5, -17); ctx.lineTo(0, -9); ctx.lineTo(15.5, -17); ctx.stroke();
      break;
    case 'club':
      shape(wood, -2, 10, -3, -8, -7, -28, -5, -40, 1, -44, 7, -40, 8, -28, 3, -8, 3, 10);
      shape(shade(wood, 1.3), 2, -8, 3, -40, 7, -38, 8, -28, 3, -8);
      for (const [px, py] of [[-8, -33], [7, -35], [-7, -24], [7, -26], [0, -45]] as const) box(px - 1, py - 1, 4, 3, STEEL);
      break;
    case 'spear':
      box(-1.5, -44, 3, 70, wood); box(0, -44, 1, 70, [150, 108, 66]);
      shape([176, 186, 198], -5, -44, 0, -60, 5, -44, 0, -40); shape([240, 245, 250], 0, -42, 0, -60, 5, -44);
      box(-3, -41, 6, 3, GOLD);
      break;
    case 'halberd':
      box(-2, -48, 4, 74, wood); box(0, -48, 1, 74, [150, 108, 66]);
      shape([204, 212, 222], -3, -46, 0, -62, 3, -46);
      shape([150, 158, 170], 2, -46, 14, -52, 18, -40, 13, -28, 2, -33); shape([232, 238, 244], 13, -52, 18, -48, 20, -39, 17, -30, 12, -27, 15, -39);
      shape([150, 158, 170], -2, -44, -13, -40, -2, -36);
      break;
    case 'greataxe':
      box(-2, -44, 5, 66, wood); box(1, -44, 1, 66, [150, 108, 66]);
      for (const d of [-1, 1]) {
        shape([140, 148, 160], d * 2, -44, d * 16, -54, d * 21, -38, d * 16, -20, d * 2, -28);
        shape([228, 234, 242], d * 15, -54, d * 21, -50, d * 24, -37, d * 20, -23, d * 14, -19, d * 18, -37);
      }
      box(-3, -41, 7, 4, GOLD); box(-3, -31, 7, 4, GOLD); shape(STEEL, -3, -44, 0.5, -54, 4, -44);
      break;
    case 'crook':
      box(-2, -40, 4, 64, [96, 68, 44]); box(0, -40, 1, 64, [140, 104, 66]);
      ctx.lineWidth = 5;
      ctx.strokeStyle = ink([96, 68, 44]);
      ctx.beginPath(); ctx.arc(6, -42, 7.5, Math.PI, Math.PI * 2.55); ctx.stroke();
      box(-3, -26, 6, 3, [200, 60, 50]); shape([236, 230, 214], -3, -23, -7, -13, -1, -20); shape([90, 170, 90], 1, -23, 6, -12, 4, -23);
      break;
    case 'skullStaff':
      box(-2, -42, 4, 66, [52, 42, 46]); box(0, -42, 1, 66, [96, 80, 86]);
      shape([52, 42, 46], -2, -40, -11, -48, -9, -57, -6, -47, 2, -42); shape([52, 42, 46], 2, -40, 11, -48, 9, -57, 6, -47, -2, -42);
      blob(BONE, 0, -52, 7, 7); box(-4, -48, 8, 5, shade(BONE, 0.86)); box(-4, -53, 3, 4, [90, 240, 120]); box(2, -53, 3, 4, [90, 240, 120]); box(-2, -45, 1, 2, DARK); box(1, -45, 1, 2, DARK);
      break;
    case 'none':
      break;
  }
  ctx.restore();
}

/** A head with its neck at (0, 0), about 30 across and 34 high, in three quarters to the right. */
function drawHead(ctx: Ctx, look: Look, hurt: boolean, accent: Rgb) {
  const { box, shape, blob } = tools(ctx);
  const skin = rgbOf(look.skin);
  const [lit, dim] = [shade(skin, 1.18), shade(skin, 0.74)];
  const hair = rgbOf(look.hairColor);
  const cloth = rgbOf(look.cloth);
  const eye = (x: number, y: number) => {
    if (hurt) { box(x - 1, y + 1, 5, 1, DARK); return; }
    box(x - 1, y, 5, 4, [240, 236, 226]);
    box(x + 1, y, 2, 4, [40, 30, 34]);
    box(x - 1, y - 1, 5, 1, shade(skin, 0.45));
  };

  if (look.head === 'dragon') {
    // Horns sweep back, the snout points where they look.
    shape([88, 68, 58], -6, -26, -14, -32, -23, -42, -9, -38, 0, -29);
    shape([146, 122, 100], -7, -28, -14, -33, -20, -40, -9, -36, -2, -30);
    shape([88, 68, 58], 3, -28, -1, -36, -8, -45, 6, -39, 9, -29);
    shape([146, 122, 100], 5, -30, 1, -36, -4, -42, 5, -37);
    for (const [px, py] of [[-14, -20], [-15, -13], [-13, -6]] as const) shape(dim, px + 6, py - 4, px - 4, py - 3, px + 6, py + 4);
    blob(skin, 0, -18, 13, 13);
    shape(skin, 2, -27, 15, -22, 25, -16, 25, -9, 14, -5, 0, -5);
    shape(lit, 2, -27, 15, -22, 25, -16, 16, -17, 4, -21);
    shape(dim, 2, -9, 14, -8, 24, -8, 22, -4, 12, -1, 0, -2);
    box(9, -9, 15, 1, DARK);
    for (const px of [11, 15, 19, 22]) shape([244, 238, 220], px, -9, px + 3, -9, px + 1.5, -5);
    box(22, -16, 2, 2, DARK);
    shape(shade(skin, 0.5), 0, -24, 12, -20, 11, -17, 1, -20);
    if (hurt) box(4, -18, 6, 1, DARK);
    else { box(4, -20, 7, 4, [255, 206, 70]); box(7, -20, 2, 4, DARK); }
    for (const [px, py] of [[-6, -22], [-8, -15], [-3, -12], [-6, -8], [0, -27]] as const) box(px, py, 3, 2, dim);
    return;
  }
  if (look.head === 'skull') {
    blob([224, 216, 196], 1, -19, 13, 13); box(-2, -11, 13, 9, [206, 198, 176]);
    blob(DARK, 1, -18, 3.5, 4); blob(DARK, 10, -18, 3, 4); box(6, -12, 2, 3, DARK);
    for (const px of [0, 3, 6, 9]) box(px, -6, 1, 4, DARK);
    if (look.wears === 'hood') hood();
    return;
  }

  const long = look.hair === 'long' && look.wears !== 'hood' && look.wears !== 'mask';
  if (long) { blob(shade(hair, 0.7), -5, -14, 12, 16); box(-16, -14, 12, 17, shade(hair, 0.7)); }
  // Ears behind the cheek; an elf's or gnome's reach far back.
  if (look.head === 'elf') { shape(skin, -5, -18, -21, -25, -15, -13, -5, -10); shape(dim, -7, -17, -17, -22, -13, -14); }
  // Skull and jaw.
  blob(skin, 0, -20, 13, 13);
  shape(skin, -11, -20, 13, -20, 12, -8, 8, -2, 0, -1, -7, -6);
  shape(dim, -11, -18, -6, -18, -4, -8, 1, -2, -3, -2, -8, -7);
  box(8, -20, 4, 8, lit);
  if (look.head !== 'elf') { blob(skin, -7, -15, 3, 4); box(-8, -16, 2, 3, dim); }
  if (look.head === 'beast') { shape(skin, -12, -28, -11, -40, -2, -31); shape(skin, 4, -32, 10, -41, 12, -28); blob(lit, 11, -11, 6, 4); box(14, -14, 4, 3, DARK); }
  if (look.head === 'horned') { shape([70, 52, 50], -8, -29, -14, -40, -10, -45, -2, -31); shape([70, 52, 50], 5, -31, 8, -42, 13, -44, 11, -28); }
  // Brow, eyes, nose and mouth.
  box(0, -22, 5, 2, shade(hair, 0.8)); box(8, -22, 4, 2, shade(hair, 0.8));
  eye(1, -19); eye(8, -19);
  shape(shade(skin, 0.84), 6, -18, 9, -12, 5, -12);
  box(7, -13, 3, 2, lit);
  if (hurt) box(4, -8, 6, 4, [90, 24, 28]); else box(4, -7, 6, 2, shade(skin, 0.48));
  if (look.head === 'orc') { shape([244, 238, 220], 3, -6, 5, -11, 6, -6); shape([244, 238, 220], 9, -6, 10, -11, 12, -6); }
  if (look.beard === 'short') {
    shape(hair, -8, -14, -5, -14, -2, -9, 3, -9, 11, -9, 12, -8, 9, -1, 1, 1, -5, -3);
    if (hurt) box(4, -7, 6, 3, [90, 24, 28]); else box(4, -7, 6, 1, shade(skin, 0.5));
    shape(shade(hair, 1.12), 2, -4, 9, -4, 7, 0, 2, 0);
  }
  if (look.beard === 'long') {
    shape(hair, -9, -15, -5, -14, -1, -10, 4, -11, 12, -10, 13, -5, 10, 7, 4, 15, -2, 8, -6, -2);
    shape(shade(hair, 0.78), -6, -6, -2, -4, 2, 8, 4, 14, -2, 8, -6, -2);
    box(3, -8, 7, 1, shade(skin, 0.5));
    box(5, -4, 1, 12, shade(hair, 0.86)); box(8, -4, 1, 8, shade(hair, 0.86));
  }
  if (look.glasses) {
    ctx.strokeStyle = css([226, 190, 96]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-0.5, -20.5, 7, 7);
    ctx.strokeRect(8.5, -20.5, 6, 7);
    box(-8, -18, 8, 1, [200, 164, 80]);
  }

  // Hair, or what covers it.
  if (look.wears === 'hood' || look.wears === 'mask') hood();
  else if (look.wears === 'hat') {
    const felt = blend(cloth, [40, 62, 110], 0.6);
    if (look.hair !== 'bald') { box(-12, -23, 5, 11, hair); }
    shape(shade(felt, 0.86), -12, -25, -9, -36, -13, -39, -21, -40, -7, -42, 4, -38, 12, -26);
    shape(shade(felt, 1.12), 0, -40, 5, -37, 12, -26, 4, -27);
    blob(shade(felt, 0.7), 0, -25, 21, 5); blob(felt, 1, -26, 19, 4);
    box(-10, -31, 21, 4, GOLD);
    blob([246, 214, 110], 0, -36, 3.5, 3.5); blob(shade(felt, 0.86), 1.8, -37, 3, 3);
  } else if (look.wears === 'wideHat') {
    const felt = blend(cloth, [104, 74, 48], 0.6);
    if (look.hair !== 'bald') { box(-13, -23, 5, 12, hair); if (long) box(-15, -20, 6, 20, hair); }
    shape(shade(felt, 0.7), -23, -29, -12, -24, 14, -24, 24, -28, 14, -20, -12, -20);
    shape(felt, -12, -25, -11, -38, -4, -41, 2, -38, 8, -41, 13, -37, 13, -25); box(-12, -28, 25, 4, accent);
  } else if (look.wears === 'helmet') {
    blob(STEEL, 0, -23, 14, 13, 0, Math.PI, 7); box(-14, -24, 28, 6, STEEL);
    box(-14, -20, 7, 16, shade(STEEL, 0.75)); box(4, -23, 3, 12, shade(STEEL, 1.2));
    box(-14, -25, 28, 2, GOLD); shape([176, 44, 44], -3, -35, -16, -38, -20, -26, -10, -30);
  } else if (look.hair === 'mohawk' && look.head !== 'beast') {
    for (const [px, py, tx, ty] of [[9, -31, 13, -42], [3, -33, 4, -47], [-4, -32, -6, -46], [-9, -27, -16, -39], [-12, -20, -22, -28]] as const) shape(hair, px - 4, py + 3, px + 4, py + 1, tx, ty);
  } else if (look.hair !== 'bald' && look.head !== 'beast') {
    // Swept back, with a few loose tufts.
    shape(hair, -13, -14, -15, -24, -12, -33, -4, -37, 5, -37, 13, -32, 14, -24, 10, -27, 3, -28, -3, -26, -7, -21, -8, -14);
    shape(shade(hair, 1.25), -2, -35, 6, -35, 12, -30, 5, -31);
    shape(hair, -2, -36, 6, -40, 15, -37, 13, -30); shape(hair, 9, -34, 17, -31, 13, -26); shape(hair, -12, -30, -18, -25, -13, -18);
    shape(shade(hair, 0.7), -13, -14, -14, -22, -9, -26, -7, -21, -8, -14);
    if (long) box(-15, -20, 6, 20, hair);
  }

  if (look.wears === 'visor') { box(-13, -21, 13, 2, [52, 56, 66]); box(0, -21, 14, 6, accent); box(2, -20, 9, 1, [255, 255, 255]); }

  function hood() {
    const [out, inn] = [cloth, shade(cloth, 0.5)];
    ctx.fillStyle = css(out);
    ctx.beginPath();
    ctx.moveTo(-14, 5); ctx.lineTo(-18, -14); ctx.quadraticCurveTo(-20, -40, 1, -41); ctx.quadraticCurveTo(15, -39, 16, -24);
    ctx.lineTo(12, -27); ctx.quadraticCurveTo(4, -32, -3, -26); ctx.lineTo(-6, -14); ctx.lineTo(-3, 0); ctx.lineTo(8, 5);
    ctx.fill();
    shape(inn, 12, -27, 4, -31, -3, -26, -6, -14, -3, -2, -1, -3, -3, -14, 0, -23, 5, -27, 12, -24);
    shape(shade(out, 1.25), 0, -40, 9, -38, 15, -28, 8, -34);
    if (look.wears === 'mask') { shape(shade(cloth, 0.62), -5, -14, 13, -14, 11, -4, 4, 0, -3, -2); box(-3, -14, 16, 2, shade(cloth, 0.9)); }
  }
}

/** On a shield, and on the chest of who wears mail. */
export const EMBLEMS = ['cross', 'nail', 'boss', 'none'] as const;
export type Emblem = (typeof EMBLEMS)[number];
export const IRON_NAIL: Rgb = [34, 30, 34];

export interface Person {
  look: Look;
  /** The token's colour: cape and trim. */
  accent: Rgb;
  weapon: Weapon;
  shield: boolean;
  /** Without a word, a cross. */
  emblem?: Emblem;
  /** Drawn over the head, neck at (0, 0): a helm, a crown. */
  gear?: (ctx: Ctx, hurt: boolean) => void;
  cape?: boolean;
}

export type Point = [number, number];
/** From the hand on a bow back to its string. */
const STRING = 16;

/** Held in the front hand, towards the target; the near hand draws the string. What it does with it: how the far arm is turned (0 hangs down, below 0 is forward). */
export const bowArm = (frame: Frame): number => ({ idle: -0.55, step1: -0.8, step2: -0.35, windup: -1.62, strike: -1.62, cast: -0.6, hurt: -0.95 })[frame];
/** The near hand on the string, or just off it: from the hand on the bow, no further back than `chin`. */
export const stringHand = (frame: Frame, [x, y]: Point, chin: number): Point | null =>
  frame === 'windup' ? [Math.max(chin, x - STRING - 20), y] : frame === 'strike' ? [Math.max(chin, x - STRING - 20) - 7, y - 3] : null;

/** Long ones need both hands: to carry too, or for the blow alone (a staff is walked with in one). */
const BOTH_HANDS: Partial<Record<Weapon, readonly Frame[]>> = (() => {
  const blow = ['windup', 'strike'] as const;
  const always = ['idle', 'step1', 'step2', ...blow] as const;
  return { greataxe: always, halberd: always, greatsword: always, crossbow: always, heavyCrossbow: always, staff: blow, crook: blow, skullStaff: blow, spear: blow };
})();
/** Raised over the shoulder with both hands, it is behind the head. */
export const behindHead = (weapon: Weapon, frame: Frame): boolean => frame === 'windup' && !isCrossbow(weapon) && weapon !== 'spear' && Boolean(BOTH_HANDS[weapon]);
/** Where the far hand holds on: the place on the shaft it reaches best from `shoulder`, at a hand's width or more from the near `hand`. */
export function farGrip(weapon: Weapon, frame: Frame, hand: Point, turn: number, shoulder: Point, reach: number): Point | null {
  if (!BOTH_HANDS[weapon]?.includes(frame)) return null;
  const [up, down] = weapon === 'greatsword' ? [[], [9]] : isCrossbow(weapon) ? [[12, 9], []] : [[20, 16, 12], [12, 16]];
  const at = (along: number): Point => [hand[0] + Math.sin(turn) * along, hand[1] - Math.cos(turn) * along];
  const far = (p: Point) => Math.hypot(p[0] - shoulder[0], p[1] - shoulder[1]);
  const places = [...up, ...down.map((v) => -v)].map(at);
  return places.find((p) => far(p) <= reach) ?? places.sort((a, b) => far(a) - far(b))[0]!;
}
/** The elbow of an arm of two equal parts from `a` to `b`, hanging; and the hand, as far as it gets. */
export function elbowOf(a: Point, b: Point, part: number): { elbow: Point; hand: Point } {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const k = Math.min(1, (part * 2) / long);
  const hand: Point = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const off = Math.sqrt(Math.max(0, part ** 2 - ((long * k) / 2) ** 2));
  const [nx, ny] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
  const side = ny >= 0 ? 1 : -1;
  return { hand, elbow: [(a[0] + hand[0]) / 2 + nx * off * side, (a[1] + hand[1]) / 2 + ny * off * side] };
}

const SHORT = new Set<Weapon>(['dagger', 'sickle', 'throwingKnives', 'sling', 'bolas', 'none']);
/** How the near arm and what it holds are turned. Long things are raised less, or they would leave the picture. */
export function swingOf(weapon: Weapon, frame: Frame): { arm: number; turn: number } {
  const swing = { idle: -0.45, step1: -0.85, step2: -0.15, windup: 2.7, strike: -1.3, cast: -1.85, hurt: 0.7 };
  const arm = swing[frame];
  if (weapon === 'spear') return { arm: frame === 'windup' ? 0.8 : frame === 'strike' ? -1.45 : frame === 'cast' ? -0.9 : arm, turn: { idle: 0.45, step1: 0.6, step2: 0.5, windup: 1.45, strike: 1.55, cast: 0.1, hurt: -0.5 }[frame] };
  // Thrown from over the shoulder.
  if (weapon === 'javelin') return { arm: { ...swing, windup: 2.4, strike: -1.5, cast: -0.9 }[frame], turn: { idle: 0.45, step1: 0.6, step2: 0.5, windup: 1.3, strike: 1.6, cast: 0.1, hurt: -0.5 }[frame] };
  // At arm's length to shoot, in one hand.
  if (weapon === 'handCrossbow') return { arm: { ...swing, windup: -1.5, strike: -1.6 }[frame], turn: { idle: 1.3, step1: 1.35, step2: 1.2, windup: Math.PI / 2, strike: 1.42, cast: 0.3, hurt: 0.4 }[frame] };
  // Swung from behind the back, and carried off the shoulder: such a blade would hide the face.
  if (weapon === 'halberd' || weapon === 'greataxe' || weapon === 'greatsword') return { arm: { ...swing, idle: -0.7, step2: -0.6, windup: 2.9, cast: -0.8 }[frame], turn: { idle: 1.2, step1: 1.2, step2: 1.1, windup: -1.88, strike: 1.7, cast: 0.95, hurt: 0 }[frame] };
  if (weapon === 'club') return { arm: { ...swing, cast: -0.9 }[frame], turn: { idle: 1, step1: 1.1, step2: 0.85, windup: -1.5, strike: 1.7, cast: 0.6, hurt: -0.5 }[frame] };
  if (weapon === 'staff' || weapon === 'crook' || weapon === 'skullStaff') return { arm: { ...swing, windup: 2.9, cast: -0.8 }[frame], turn: { idle: 0.62, step1: 0.7, step2: 0.5, windup: -1.4, strike: 1.6, cast: 0.15, hurt: -0.4 }[frame] };
  // The near arm hangs free; the turn is the bow's own, in the other hand.
  if (isBow(weapon)) return { arm: { ...swing, idle: 0.15, step1: 0.6, step2: -0.5 }[frame], turn: { idle: 0.3, step1: 0.4, step2: 0.2, windup: 0, strike: 0, cast: 0.3, hurt: 0.6 }[frame] };
  // At the shoulder to shoot, and low when not.
  if (isCrossbow(weapon)) return { arm: { ...swing, idle: -0.35, step1: -0.45, step2: -0.25, windup: -1.2, strike: -1.15, cast: -0.5 }[frame], turn: { idle: 1.95, step1: 1.9, step2: 2, windup: Math.PI / 2, strike: 1.42, cast: 1.95, hurt: 0.9 }[frame] };
  const long = !SHORT.has(weapon);
  return { arm, turn: { idle: 1, step1: 1.1, step2: 0.85, windup: long ? -1.25 : -0.75, strike: 1.7, cast: long ? 1.15 : 0.15, hurt: -0.5 }[frame] };
}

export function drawPerson({ look, accent, weapon: held, shield, emblem = 'cross', gear, cape = !goesCapeless(look.outfit) }: Person, frame: Frame): HTMLCanvasElement {
  const weapon = flatOf(held);
  const c = canvasOf();
  const ctx = penOf(c);
  const { box, shape, blob } = tools(ctx);
  const cloth = rgbOf(look.cloth);
  const skin = rgbOf(look.skin);
  const { outfit } = look;
  const metal = outfit === 'plate' ? blend(cloth, STEEL, 0.25) : outfit === 'mail' ? blend(cloth, STEEL, 0.55) : cloth;
  const robe = outfit === 'robe';
  // Who shoots stands; who strikes throws themselves into it.
  const shoots = isShot(weapon);
  const lean = { idle: 0, step1: 1, step2: 1, windup: shoots ? -1 : -5, strike: shoots ? -2 : 8, cast: -1, hurt: -7 }[frame];
  const bob = frame === 'step1' || frame === 'step2' ? -1 : frame === 'strike' && !shoots ? 2 : 0;
  const cx = W / 2 - 4;
  const hip = 72;
  const top = 45 + bob;
  // The body is drawn as a human's and stretched to the build, from the ground up; head, weapon and shield keep their shape.
  const { wide, body, head } = BUILD[look.build];
  const FLOOR = 102;
  const on = (x: number, y: number): [number, number] => [cx + (x - cx) * wide, FLOOR - (FLOOR - y) * body];
  const built = () => ctx.setTransform(wide, 0, 0, body, cx - cx * wide, FLOOR - FLOOR * body);
  const plain = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
  built();

  // Cape.
  const sway = { idle: 0, step1: -7, step2: -4, windup: 2, strike: shoots ? 0 : -11, cast: -3, hurt: 5 }[frame];
  if (cape) {
    shape(shade(accent, 0.62), cx - 9 + lean, top, cx + 6 + lean, top, cx + 2, 91, cx - 8 + sway / 2, 95, cx - 20 + sway, 92, cx - 15 + sway / 2, 66);
    shape(shade(accent, 0.86), cx - 9 + lean, top, cx - 3 + lean, top, cx - 9 + sway / 2, 94, cx - 20 + sway, 92, cx - 15 + sway / 2, 66);
  }

  // Legs: a thigh, a shin and a boot each, or the skirt of a robe.
  const stance = { idle: [-7, 8], step1: [-13, 11], step2: [9, -7], windup: [-9, 8], strike: shoots ? [-9, 8] : [-15, 15], cast: [-6, 7], hurt: [-10, 5] }[frame] as [number, number];
  const trousers = outfit === 'plate' ? shade(metal, 0.8) : outfit === 'fur' ? [96, 66, 42] as Rgb : shade(cloth, 0.6);
  const leg = (from: number, foot: number, col: Rgb) => {
    const knee = (from + foot) / 2 + 2;
    shape(col, from - 5, hip - 2, from + 6, hip - 2, knee + 5, 86, knee - 4, 86);
    shape(shade(col, 0.88), knee - 4, 85, knee + 5, 85, foot + 5, 98, foot - 3, 98);
    if (outfit === 'plate') blob(shade(metal, 1.15), knee + 1, 85, 5, 4);
    shape([62, 43, 32], foot - 4, 94, foot + 6, 94, foot + 11, 99, foot + 11, 102, foot - 5, 102);
    box(foot - 4, 93, 10, 3, [92, 66, 46]);
  };
  leg(cx - 4 + lean / 2, cx + stance[0], shade(trousers, 0.72));
  leg(cx + 4 + lean / 2, cx + stance[1], trousers);
  if (robe) {
    const [l, r] = [Math.min(...stance), Math.max(...stance)];
    shape(cloth, cx - 11 + lean, 66, cx + 12 + lean, 66, cx + r + 10, 98, cx + l - 8, 98);
    shape(shade(cloth, 0.7), cx - 11 + lean, 66, cx - 5 + lean, 66, cx + l + 1, 98, cx + l - 8, 98);
    shape(shade(cloth, 0.8), cx + 1 + lean, 70, cx + 4 + lean, 70, cx + 5, 98, cx, 98);
    shape(accent, cx + l - 8, 95, cx + r + 10, 95, cx + r + 10, 98, cx + l - 8, 98);
  }

  // Both parts of an arm, hanging from the shoulder at (0, 0).
  const upper = (col: Rgb) => shape(col, -5, -3, 5, -3, 5, 11, -4, 11);
  const fore = (col: Rgb) => {
    shape(shade(col, 0.9), -4, 10, 5, 10, 4, 21, -3, 21);
    if (robe) shape(shade(col, 0.95), -4, 9, 5, 9, 8, 21, -6, 21);
    if (outfit === 'plate' || outfit === 'mail') box(-4, 13, 9, 7, shade(metal, 1.08));
    if (outfit === 'leather') box(-4, 14, 9, 6, [84, 56, 36]);
    if (outfit === 'fur') box(-5, 13, 10, 5, [140, 106, 70]);
    fist(0.5, 23);
  };
  const fist = (x: number, y: number) => blob(outfit === 'plate' ? shade(metal, 0.8) : skin, x, y, 4.5, 4.5);
  const arm = (x: number, y: number, turn: number, col: Rgb): Point => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    upper(col); fore(col);
    ctx.restore();
    return [x - Math.sin(turn) * 23, y + Math.cos(turn) * 23];
  };
  /** Bent at the elbow, to where the hand is. */
  const bent = (from: Point, elbow: Point, to: Point, col: Rgb) => {
    const along = (a: Point, b: Point, start: number, draw: () => void) => {
      ctx.save();
      ctx.translate(...a);
      ctx.rotate(Math.atan2(a[0] - b[0], b[1] - a[1]));
      ctx.scale(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 11.5);
      ctx.translate(0, -start);
      draw();
      ctx.restore();
    };
    along(from, elbow, 0, () => upper(col));
    blob(shade(col, 0.95), ...elbow, 4.6, 4.6);
    along(elbow, to, 11.5, () => fore(col));
  };

  // What the near hand holds, and how: both hands may be on it.
  const { arm: front, turn } = swingOf(weapon, frame);
  const near: Point = [cx - 7 + lean, top + 6];
  const nearHand: Point = [near[0] - Math.sin(front) * 23, near[1] + Math.cos(front) * 23];
  const far: Point = [cx + 9 + lean, top + 5];
  const sleeve = outfit === 'plate' || outfit === 'mail' ? metal : cloth;
  const off = ([x, y]: Point): Point => [cx + (x - cx) / wide, FLOOR - (FLOOR - y) / body];
  const grip = shield ? null : farGrip(weapon, frame, on(...nearHand), turn, on(...far), 23 * body);

  // The far arm, with the shield or the bow, on a long weapon, or free.
  const back = { idle: shield ? -0.55 : 0.1, step1: 0.7, step2: -0.6, windup: -1.1, strike: 0.7, cast: -2.2, hurt: 0.9 }[frame];
  const bow: Point | null = isBow(weapon) ? [far[0] - Math.sin(bowArm(frame)) * 23, far[1] + Math.cos(bowArm(frame)) * 23] : null;
  const string = bow && stringHand(frame, bow, cx + 3 + lean);
  // At rest the body is before the bow.
  const behind = bow ? !string : behindHead(weapon, frame);
  if (behind) { plain(); drawWeapon(ctx, weapon, ...on(...(bow ?? nearHand)), turn, undefined, look); built(); }
  const hand = grip ? far : arm(...far, bow ? bowArm(frame) : shield && frame !== 'cast' ? Math.min(back, -0.4) : back, shade(sleeve, 0.62));
  if (grip) { const { elbow, hand: to } = elbowOf(far, off(grip), 11.5); bent(far, elbow, to, shade(sleeve, 0.62)); }

  // Body.
  shape(metal, cx - 12 + lean, top, cx + 13 + lean, top, cx + 11 + lean * 0.7, 68, cx + 10 + lean / 2, hip + 2, cx - 9 + lean / 2, hip + 2, cx - 10 + lean * 0.7, 66);
  shape(shade(metal, 0.72), cx - 12 + lean, top, cx - 6 + lean, top, cx - 4 + lean * 0.7, hip + 2, cx - 9 + lean / 2, hip + 2);
  if (outfit === 'plate') {
    shape(shade(metal, 1.22), cx + 1 + lean, top + 4, cx + 11 + lean, top + 3, cx + 9 + lean, top + 14, cx + 2 + lean, top + 15);
    box(cx - 9 + lean, top + 16, 20, 1, shade(metal, 0.5)); box(cx - 8 + lean, top + 20, 19, 1, shade(metal, 0.5));
    shape(accent, cx - 1 + lean, top + 2, cx + 5 + lean, top + 2, cx + 5 + lean * 0.7, hip + 9, cx + 2 + lean * 0.7, hip + 13, cx - 2 + lean * 0.7, hip + 9);
  } else if (outfit === 'mail') {
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) box(cx - 9 + lean + k * 4 + (r % 2) * 2, top + 3 + r * 4, 2, 1, shade(metal, r % 2 ? 0.62 : 1.25));
    shape(accent, cx - 4 + lean, top, cx + 8 + lean, top, cx + 7 + lean * 0.7, hip + 11, cx - 4 + lean * 0.7, hip + 11);
    if (emblem === 'cross') { box(cx + 1 + lean, top + 6, 3, 13, [240, 228, 190]); box(cx - 2 + lean, top + 9, 9, 3, [240, 228, 190]); }
    if (emblem === 'nail') { box(cx - 2 + lean, top + 6, 9, 3, IRON_NAIL); box(cx + 1 + lean, top + 9, 3, 11, IRON_NAIL); }
  } else if (outfit === 'leather') {
    box(cx + 2 + lean, top + 2, 1, 24, shade(cloth, 0.5));
    for (let r = 0; r < 5; r++) box(cx - 1 + lean, top + 4 + r * 5, 7, 1, shade(cloth, 1.4));
    ctx.save(); ctx.translate(cx + lean, top + 12); ctx.rotate(0.75); box(-16, -2, 32, 4, [74, 48, 32]); ctx.restore();
    shape(accent, cx - 8 + lean, top - 2, cx + 11 + lean, top - 2, cx + 8 + lean, top + 5, cx - 5 + lean, top + 5);
  } else if (outfit === 'robe') {
    shape(shade(cloth, 1.22), cx + 4 + lean, top + 2, cx + 11 + lean, top + 2, cx + 9 + lean * 0.7, 66, cx + 5 + lean * 0.7, 66);
    shape(accent, cx - 1 + lean, top, cx + 5 + lean, top, cx + 4 + lean * 0.7, 68, cx + 1 + lean * 0.7, 68);
  } else if (isCityWear(outfit)) {
    if (outfit === 'coat') { shape(cloth, cx - 11 + lean, 66, cx + 2 + lean, 66, cx - 1, 92, cx - 15, 92); shape(accent, cx + 2 + lean, 66, cx + 5 + lean, 66, cx + 2, 92, cx - 1, 92); }
    if (outfit === 'suit') { shape([236, 236, 240], cx + 1 + lean, top, cx + 11 + lean, top, cx + 6 + lean, top + 16); shape(accent, cx + 5 + lean, top, cx + 8 + lean, top, cx + 6.5 + lean, top + 14); }
    else shape(outfit === 'vest' ? shade(cloth, 1.3) : accent, cx - 8 + lean, top - 3, cx + 11 + lean, top - 3, cx + 9 + lean, top + 4, cx - 6 + lean, top + 4);
    if (outfit === 'jacket') box(cx - 10 + lean, hip - 9, 21, 3, accent);
    if (outfit === 'vest') { for (const k of [0, 7, 14]) box(cx - 8 + lean + k, top + 13, 6, 7, shade(cloth, 0.66)); box(cx - 12 + lean, top, 5, 7, accent); }
  } else if (isWestWear(outfit)) {
    const shirt: Rgb = [226, 216, 194];
    if (outfit === 'poncho') { shape(cloth, cx - 9 + lean, top - 3, cx + 11 + lean, top - 3, cx + 19 + lean, top + 15, cx + 3 + lean, hip + 5, cx - 16 + lean, top + 15); shape(accent, cx - 14 + lean, top + 12, cx + 17 + lean, top + 12, cx + 18 + lean, top + 15, cx + 3 + lean, hip + 1, cx - 15 + lean, top + 15, cx + 3 + lean, hip - 4); }
    else shape(shirt, cx + 1 + lean, top, cx + 10 + lean, top, cx + 7 + lean, hip - 5, cx + 4 + lean, hip - 5);
    if (outfit === 'duster') { shape(cloth, cx - 11 + lean, 66, cx + 2 + lean, 66, cx - 1, 94, cx - 17, 94); shape(shade(cloth, 1.2), cx - 13 + lean, top - 2, cx + 1 + lean, top - 2, cx - 1 + lean, top + 12, cx - 15 + lean, top + 12); }
    if (outfit === 'waistcoat') for (const y of [6, 12, 18]) box(cx + 2 + lean, top + y, 2, 2, GOLD);
    shape(accent, cx - 6 + lean, top - 3, cx + 11 + lean, top - 3, cx + 7 + lean, top + 5);
  } else if (isSeaWear(outfit)) {
    const linen: Rgb = [236, 228, 208];
    if (outfit === 'sailor') {
      shape(linen, cx - 10 + lean, top, cx + 11 + lean, top, cx + 9 + lean * 0.7, hip, cx - 8 + lean * 0.7, hip);
      for (const y of [3, 10, 17]) box(cx - 9 + lean, top + y, 19, 4, cloth);
      box(cx - 9 + lean, hip - 8, 19, 4, accent); shape(accent, cx + 5 + lean, hip - 5, cx + 11 + lean, hip - 5, cx + 11 + lean, hip + 11);
    } else {
      shape(linen, cx + 1 + lean, top, cx + 10 + lean, top, cx + 7 + lean, hip - 5, cx + 4 + lean, hip - 5);
      shape(cloth, cx - 11 + lean, 66, cx + 2 + lean, 66, cx, 90, cx - 15, 90);
      shape(accent, cx + lean, top - 1, cx + 3 + lean, top - 1, cx + 5 + lean, hip - 6, cx + 2 + lean, hip - 6);
      for (const y of [5, 12, 19]) box(cx - 1 + lean, top + y, 2, 2, GOLD);
    }
  } else if (isSpaceWear(outfit)) {
    const pale: Rgb = outfit === 'flightsuit' ? [226, 212, 184] : outfit === 'spacesuit' ? STEEL : [238, 226, 180];
    if (outfit === 'spacesuit') { for (const y of [3, 11, 19]) box(cx - 11 + lean, top + y, 23, 6, shade(cloth, 1.12)); box(cx + 1 + lean, top + 9, 9, 7, [112, 118, 134]); box(cx + 3 + lean, top + 11, 2, 2, [255, 92, 80]); box(cx + 6 + lean, top + 11, 2, 2, [120, 236, 140]); }
    else shape(cloth, cx - 12 + lean, top, cx + 12 + lean, top, cx + 10 + lean * 0.7, hip, cx - 9 + lean * 0.7, hip);
    if (outfit === 'uniform') { shape(accent, cx - 17 + lean, top + 4, cx - 6 + lean, top - 3, cx + 9 + lean, top - 3, cx + 16 + lean, top + 4, cx + 2 + lean, top + 9); box(cx + 2 + lean, top + 13, 5, 5, GOLD); }
    if (outfit === 'flightsuit') box(cx + 3 + lean, top + 4, 1, 22, GOLD);
    shape(pale, cx - 6 + lean, top - 4, cx + 9 + lean, top - 4, cx + 8 + lean, top + 1, cx - 5 + lean, top + 1);
    box(cx - 9 + lean, hip - 8, 19, 3, accent);
  } else if (isNightWear(outfit)) {
    if (outfit === 'overcoat') { shape(cloth, cx - 11 + lean, 66, cx + 9 + lean, 66, cx + 11, 88, cx - 14, 88); shape(shade(cloth, 1.16), cx - 13 + lean, top - 2, cx + 12 + lean, top - 2, cx + 11 + lean, top + 9, cx - 14 + lean, top + 9); for (const y of [12, 18]) for (const x of [2, 8]) box(cx + x + lean, top + y, 2, 2, GOLD); box(cx - 9 + lean, hip - 6, 19, 3, shade(cloth, 0.62)); }
    else { shape(cloth, cx - 8 + lean, hip - 4, cx + 9 + lean, hip - 4, cx + 15, 95, cx - 18, 95); shape(accent, cx - 17, 91, cx + 14, 91, cx + 15, 95, cx - 18, 95); box(cx - 8 + lean, hip - 7, 17, 4, accent); }
    shape([240, 236, 226], cx + 1 + lean, top - 3, cx + 9 + lean, top - 3, cx + 6 + lean, top + 6);
  } else if (isTaleWear(outfit)) {
    if (outfit === 'cowhide') { shape([238, 228, 206], cx + 2 + lean, top, cx + 9 + lean, top, cx + 7 + lean, hip - 5, cx + 4 + lean, hip - 5); for (const y of [4, 10, 16]) box(cx + lean, top + y, 9, 1, shade(cloth, 1.6)); for (let k = 0; k < 5; k++) box(cx - 9 + lean + k * 4, hip - 4, 2, 6, shade(cloth, 0.7)); }
    else { for (const x of [-8, -2, 4]) box(cx + x + lean, top + 1, 2, 26, shade(accent, 1.2)); for (const y of [5, 13, 21]) box(cx - 9 + lean, top + y, 19, 2, shade(cloth, 1.5)); box(cx + 3 + lean, top + 15, 5, 5, [248, 204, 70]); }
    shape(accent, cx - 6 + lean, top - 3, cx + 11 + lean, top - 3, cx + 7 + lean, top + 5);
  } else {
    // Furs over the shoulders, a green or brown shirt beneath.
    const fur: Rgb = [150, 112, 72];
    for (let k = 0; k < 8; k++) shape(k % 2 ? fur : shade(fur, 0.8), cx - 14 + lean + k * 3.5, top - 3, cx - 8 + lean + k * 3.5, top - 3, cx - 12 + lean + k * 3.5, top + 11 + (k % 3) * 2);
  }
  box(cx - 10 + lean / 2, hip - 5, 21, 5, isCityWear(outfit) ? [46, 46, 54] : [78, 52, 34]);
  box(cx + 1 + lean / 2, hip - 5, 5, 5, isCityWear(outfit) ? STEEL : GOLD);

  if (shield) {
    const at = on(...hand);
    const [sx, sy] = [at[0] + 5, at[1] - 3];
    plain();
    shape(shade(STEEL, 0.8), sx - 12, sy - 17, sx + 13, sy - 17, sx + 13, sy + 5, sx, sy + 20, sx - 12, sy + 5);
    shape(accent, sx - 9, sy - 14, sx + 10, sy - 14, sx + 10, sy + 4, sx, sy + 16, sx - 9, sy + 4);
    if (emblem === 'cross') { box(sx - 1, sy - 12, 4, 23, [240, 228, 190]); box(sx - 7, sy - 6, 15, 4, [240, 228, 190]); }
    if (emblem === 'nail') { box(sx - 6, sy - 11, 14, 4, IRON_NAIL); box(sx - 1, sy - 7, 4, 18, IRON_NAIL); }
    if (emblem === 'boss') shape(STEEL, sx - 4, sy - 6, sx + 5, sy - 6, sx + 7, sy - 1, sx + 5, sy + 4, sx - 4, sy + 4, sx - 6, sy - 1);
    built();
  }

  // Neck and head, a little ahead of the body.
  box(cx - 3 + lean * 1.1, top - 5, 9, 8, shade(skin, 0.7));
  ctx.save();
  plain();
  ctx.translate(...on(cx + 1 + lean * 1.35, top + 1));
  ctx.scale(head, head);
  ctx.rotate({ idle: 0, step1: 0.03, step2: -0.03, windup: -0.1, strike: 0.14, cast: -0.16, hurt: -0.28 }[frame]);
  drawHead(ctx, look, frame === 'hurt', accent);
  gear?.(ctx, frame === 'hurt');
  ctx.restore();

  // The near arm, the one that does it, over everything.
  const [ax, ay] = near;
  const nearSleeve = outfit === 'fur' ? shade(cloth, 0.95) : shade(sleeve, 1.05);
  if (bow && string) {
    const [[bx, by], [sx, sy]] = [on(...bow), on(...string)];
    plain();
    drawWeapon(ctx, weapon, bx, by, turn, frame === 'windup' ? [sx - bx, sy - by] : undefined, look);
    built();
    fist(...bow);
    bent(near, [string[0] - 20, string[1] + 2], string, nearSleeve);
  } else {
    plain();
    if (!behind) drawWeapon(ctx, weapon, ...on(...nearHand), turn, undefined, look);
    if (isCrossbow(weapon) && grip) blob(shade(outfit === 'plate' ? metal : skin, 0.8), grip[0], grip[1] + 2, 4, 3.5);
    built();
    arm(ax, ay, front, nearSleeve);
  }
  if (outfit === 'plate') { blob(shade(metal, 0.7), ax, ay - 1, 9, 7); blob(shade(metal, 1.15), ax + 1, ay - 3, 7, 5); box(ax - 8, ay + 3, 16, 2, GOLD); }
  if (outfit === 'mail') blob(shade(metal, 1.1), ax, ay - 2, 7, 5);
  plain();
  return finish(c);
}

/** An animal on four legs; it rears up to strike. */
export function drawBeast(colour: Rgb, frame: Frame, kind: string): HTMLCanvasElement {
  const c = canvasOf();
  const ctx = penOf(c);
  const { box, shape, blob } = tools(ctx);
  const bear = /bear/.test(kind);
  const fur = blend(colour, [92, 62, 40], bear ? 0.62 : 0.35);
  const [lit, dim, dark] = [shade(fur, 1.16), shade(fur, 0.74), shade(fur, 0.52)];
  const maw = frame === 'strike' || frame === 'windup';
  ctx.translate((W - 100) / 2, 0);
  ctx.translate(30, 88);
  ctx.rotate({ idle: 0, step1: 0.02, step2: -0.02, windup: -0.7, strike: -0.25, cast: -0.5, hurt: 0.1 }[frame]);
  ctx.translate(-30, -88);
  const step = frame === 'step1' ? 6 : frame === 'step2' ? -6 : 0;
  const leg = (x: number, by: number, col: Rgb, reach = 0) => {
    shape(col, x - 8, 66, x + 9, 66, x + 7 + by / 2 + reach, 86, x + 6 + by + reach, 98, x - 6 + by + reach, 98, x - 6 + by / 2 + reach, 84);
    shape(shade(col, 0.85), x - 7 + by + reach, 94, x + 9 + by + reach, 94, x + 13 + by + reach, 102, x - 7 + by + reach, 102);
    for (const k of [2, 6, 10]) box(x + k + by + reach, 99, 2, 4, [232, 222, 200]);
  };
  leg(30, step, dark); leg(66, -step, dark, maw ? 10 : 0);
  // Rump, barrel, hump and shoulders.
  blob(dim, 27, 62, 19, 21);
  blob(fur, 45, 61, 30, 20);
  blob(bear ? shade(fur, 1.06) : fur, 58, 55, 20, 22);
  blob(lit, 46, 47, 26, 6, 0.06);
  blob(dim, 46, 76, 24, 6);
  if (!bear) shape(dim, 12, 52, -2, 44, 4, 60, 14, 64);
  // Tufts along the back and the belly.
  for (let k = 0; k < 9; k++) shape(k % 2 ? lit : fur, 16 + k * 6, 49 - Math.sin(k / 2.6) * 8, 26 + k * 6, 47 - Math.sin(k / 2.6) * 8, 15 + k * 6, 44 - Math.sin(k / 2.6) * 8);
  for (let k = 0; k < 7; k++) shape(dim, 26 + k * 6, 78, 33 + k * 6, 78, 27 + k * 6, 85);
  leg(22, -step, fur); leg(60, step, shade(fur, 1.04), maw ? 16 : 0);
  // Head: ears, brow, muzzle, and teeth when it means it.
  blob(dim, 70, 32, 6, 6); blob(shade(fur, 0.45), 71, 33, 3, 3);
  blob(fur, 78, 44, 15, 14);
  blob(lit, 80, 36, 10, 5);
  blob(fur, 84, 31, 5, 6); blob(shade(fur, 0.5), 85, 32, 2.5, 3);
  const muzzle = shade(fur, 1.38);
  if (maw) {
    shape(muzzle, 84, 41, 98, 42, 103, 46, 100, 50, 84, 50);
    shape([110, 24, 30], 84, 50, 99, 49, 95, 58, 85, 58);
    shape(shade(muzzle, 0.8), 84, 56, 95, 55, 93, 62, 84, 62);
    for (const x of [87, 92, 96]) { shape([248, 244, 230], x, 49, x + 3, 49, x + 1.5, 55); shape([248, 244, 230], x - 2, 58, x + 1, 58, x - 0.5, 53); }
  } else {
    shape(muzzle, 84, 42, 97, 43, 102, 47, 99, 54, 84, 55);
    box(87, 52, 12, 1, DARK);
  }
  blob(DARK, 100, 45, 4, 3);
  if (frame === 'hurt') box(81, 41, 6, 1, DARK);
  else { box(81, 39, 6, 4, maw ? [255, 170, 60] : [70, 44, 26]); box(84, 39, 2, 4, DARK); shape(dark, 78, 37, 88, 39, 88, 37, 80, 34); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return finish(c);
}

/** A little winged devil, flapping. */
export function drawImp(colour: Rgb, frame: Frame): HTMLCanvasElement {
  const c = canvasOf();
  const ctx = penOf(c);
  const { box, shape, blob } = tools(ctx);
  const skin = blend(colour, [190, 44, 40], 0.5);
  const [lit, dim] = [shade(skin, 1.2), shade(skin, 0.66)];
  const cx = W / 2;
  const lean = { idle: 0, step1: 3, step2: 3, windup: -7, strike: 10, cast: 0, hurt: -8 }[frame];
  const up = frame === 'step1' || frame === 'windup' || frame === 'cast' ? 1 : frame === 'strike' || frame === 'step2' ? -0.55 : 0.55;
  const wing = (dir: number, col: Rgb, web: Rgb) => {
    const [sx, sy] = [cx + dir * 5 + lean, 48];
    const [tx, ty] = [cx + dir * 46 + lean, 46 - up * 34];
    shape(web, sx, sy, cx + dir * 24 + lean, 38 - up * 26, tx, ty, cx + dir * 42 + lean, 62 - up * 14, cx + dir * 31 + lean, 56 - up * 6, cx + dir * 25 + lean, 70 - up * 6, cx + dir * 15 + lean, 62, sx, 66);
    ctx.strokeStyle = css(col);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(cx + dir * 24 + lean, 38 - up * 26); ctx.lineTo(tx, ty);
    ctx.moveTo(cx + dir * 24 + lean, 38 - up * 26); ctx.lineTo(cx + dir * 31 + lean, 56 - up * 6);
    ctx.moveTo(cx + dir * 24 + lean, 38 - up * 26); ctx.lineTo(cx + dir * 25 + lean, 70 - up * 6);
    ctx.stroke();
  };
  wing(-1, dim, shade(skin, 0.42));
  wing(1, skin, shade(skin, 0.52));
  // The tail with its sting; it whips forward to strike.
  ctx.strokeStyle = css(skin);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 2, 74);
  if (frame === 'strike') { ctx.bezierCurveTo(cx - 34, 92, cx - 6, 104, cx + 36, 82); ctx.stroke(); shape(DARK, cx + 32, 76, cx + 50, 78, cx + 35, 90); }
  else { ctx.bezierCurveTo(cx - 32, 80, cx - 26, 104, cx - 8, 95); ctx.stroke(); shape(DARK, cx - 12, 88, cx + 4, 93, cx - 9, 102); }
  // Legs, belly, arms.
  shape(dim, cx - 8, 70, cx, 70, cx - 1, 82, cx + 3, 90, cx - 4, 90, cx - 9, 82);
  shape(skin, cx + 1, 70, cx + 10, 70, cx + 11, 81, cx + 16, 88, cx + 8, 89, cx + 4, 81);
  blob(skin, cx + lean / 2, 60, 11, 15); blob(lit, cx + 3 + lean / 2, 62, 6, 9);
  const reach = frame === 'strike' ? 16 : frame === 'windup' ? -6 : 4;
  shape(dim, cx - 10 + lean, 52, cx - 4 + lean, 50, cx + 2 + lean + reach / 2, 66, cx - 3 + lean + reach / 2, 68);
  shape(skin, cx + 4 + lean, 50, cx + 11 + lean, 50, cx + 14 + lean + reach, 62, cx + 10 + lean + reach, 65);
  for (const k of [0, 3, 6]) box(cx + 10 + lean + reach + k, 62 - k / 3, 2, 6, [240, 230, 200]);
  // Head.
  const [hx, hy] = [cx + 2 + lean * 1.3, 36];
  shape([60, 40, 40], hx - 8, hy - 8, hx - 15, hy - 24, hx - 2, hy - 12); shape([60, 40, 40], hx + 4, hy - 11, hx + 8, hy - 27, hx + 11, hy - 8);
  shape(skin, hx - 9, hy - 3, hx - 21, hy - 10, hx - 10, hy + 5);
  blob(skin, hx, hy, 12, 11); shape(skin, hx + 2, hy + 1, hx + 14, hy + 3, hx + 9, hy + 11, hx, hy + 11); blob(lit, hx + 4, hy - 6, 6, 3);
  if (frame === 'hurt') { box(hx, hy - 1, 5, 1, DARK); box(hx + 7, hy - 1, 4, 1, DARK); } else { shape([255, 224, 80], hx - 1, hy - 4, hx + 5, hy - 1, hx, hy + 1); shape([255, 224, 80], hx + 12, hy - 4, hx + 7, hy - 1, hx + 11, hy + 1); }
  box(hx + 1, hy + 5, 10, 3, [70, 14, 18]);
  for (const k of [1, 4, 7]) shape([250, 246, 230], hx + k, hy + 5, hx + k + 3, hy + 5, hx + k + 1.5, hy + 8);
  return finish(c);
}

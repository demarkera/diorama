/** The weapons there are a model of, and which one the name of an attack means. Pure: a server may ask too. */
import type { Style } from './story.js';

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

/** Nothing in the hand: claws, teeth, fists. */
const BY_NATURE = /\b(claws?(?![ -]?glove)|bite|slam|(?<!power[ -]?)fists?|talons?|tail|horns?|gore|ho(?:of|ove)s?|sting(?:er)?|beak|tusks?|tentacles?|pincers?|touch|unarmed|punch(?:es)?|kicks?|garras?|mordida|soco)\b|^(?:nails|slap|splash)$/i;
/** The first that fits: a throwing axe before an axe. Names in English, D&D's "Crossbow, hand" too, and in Portuguese. */
const NAMED: readonly [RegExp, Weapon][] = [
  // An old city at night, before a cane, a knife, a gun and a lance.
  [/letter[ -]?opener|abridor de cartas/i, 'letterOpener'], [/candle[ -]?stick|castiçal/i, 'candlestick'], [/cleaver|cutelo/i, 'cleaver'], [/\b(big|long|kitchen) knife\b|faca de cozinha/i, 'kitchenKnife'], [/\bpoker\b|atiçador/i, 'firePoker'], [/museum sword/i, 'museumSword'], [/whaling lance/i, 'whalingLance'], [/(sword|blade) cane|\bcane sword/i, 'swordCane'],
  [/crow[ -]?bar|pé de cabra/i, 'crowbar'], [/silver knives|facas de prata/i, 'silverKnives'], [/\brevolver\b/i, 'revolver'], [/army rifle|^rifle$/i, 'armyRifle'], [/hunting rifle/i, 'longRifle'], [/pocket pistol/i, 'derringer'], [/sawed[ -]?off/i, 'sawedOff'], [/elephant gun/i, 'elephantGun'], [/harpoon gun/i, 'harpoonGun'], [/curtain rope/i, 'curtainRope'],
  [/scissors|tesoura/i, 'bigScissors'], [/curtain pole/i, 'curtainPole'], [/\blong hook\b/i, 'watchHook'],
  // A town full of legends, before a cane, a spear and a knife.
  [/pocket[ -]?knife/i, 'pocketKnife'], [/rolling[ -]?pin|rolo de massa/i, 'rollingPin'], [/cane[ -]?cutter|podão/i, 'caneCutter'], [/fishing[ -]?spear|\bfisga\b/i, 'fishingSpear'], [/walking[ -]?stick/i, 'walkingStick'], [/\bpestle\b|mão de pilão/i, 'giantPestle'], [/canoe[ -]?paddle/i, 'canoePaddle'], [/greasy[ -]?pole|pau de sebo/i, 'greasyPole'],
  [/umbrella|guarda-chuva|sombrinha/i, 'umbrella'], [/\bcoconuts?\b/i, 'coconutRope'], [/spinning[ -]?tops?/i, 'spinningTops'], [/fire[ -]?crackers?/i, 'firecracker'], [/bottle[ -]?rocket/i, 'bottleRocket'], [/horse[ -]?shoe|ferradura/i, 'horseshoe'], [/rocket[ -]?tube/i, 'rocketTube'], [/spare bone/i, 'spareBone'], [/big stick/i, 'club'],
  // Between the stars, first of all: a laser rifle before a rifle, a dart gun before a blowgun. "Laser saber" is the plasma blade.
  [/\b(laser|ray) (knife|dagger)\b/i, 'laserKnife'], [/giant laser sword/i, 'giantLaserSword'], [/laser sword/i, 'laserSword'], [/laser axe/i, 'laserAxe'], [/laser rifle/i, 'laserRifle'], [/long laser/i, 'longLaser'], [/pocket laser/i, 'pocketLaser'], [/\bray[ -]?gun\b/i, 'rayGun'],
  [/\bwrench\b|chave inglesa/i, 'wrench'], [/hull cutter/i, 'hullCutter'], [/claw glove/i, 'clawGlove'], [/energy spear/i, 'energySpear'], [/gravity staff/i, 'gravityStaff'], [/magnet mace/i, 'magnetMace'], [/asteroid drill/i, 'asteroidDrill'], [/docking hook/i, 'dockingHook'], [/needle blade/i, 'needleBlade'], [/comet flail/i, 'cometFlail'],
  [/throwing dis[ck]s?/i, 'throwingDiscs'], [/\bdart[ -]?gun\b/i, 'dartGun'], [/plasma rifle/i, 'plasmaRifle'], [/scatter[ -]?gun/i, 'scatterGun'], [/plasma cannon/i, 'plasmaCannon'], [/tangle orbs?/i, 'tangleOrbs'], [/screw[ -]?driver|chave de fenda/i, 'screwdriver'],
  // The sea, before the plain ones: a brace of pistols before a pistol, a giant slingshot before a slingshot.
  [/belaying[ -]?pin/i, 'belayingPin'], [/\bhook[ -]?hand\b|gancho/i, 'hookHand'], [/gutting[ -]?knife/i, 'guttingKnife'], [/cutlass/i, 'cutlass'], [/\bboat[ -]?hook\b/i, 'boatHook'], [/\b(oars?|paddle|remo)\b/i, 'oar'], [/\bfrying[ -]?pan\b|frigideira/i, 'fryingPan'], [/\banchor\b|âncora/i, 'anchor'],
  [/swordfish|peixe-espada/i, 'frozenSwordfish'], [/ball (and|&) chain|bola de ferro/i, 'ballAndChain'], [/brace of pistols/i, 'braceOfPistols'], [/flintlock(?!.*\b(musket|rifle|carbine)\b)/i, 'flintlock'], [/harpoon(?!.*\bgun\b)|arp[aã]o/i, 'harpoon'], [/blunderbuss|bacamarte/i, 'blunderbuss'], [/cannon[ -]?ball/i, 'cannonball'],
  [/giant sling[ -]?shot/i, 'giantSlingshot'], [/\b(musket|mosquete)\b/i, 'musket'], [/\bladle\b/i, 'ladle'], [/palm[ -]?tree/i, 'palmTree'], [/\bship'?s'? bell\b/i, 'shipBell'], [/\bdirk\b/i, 'dagger'], [/blow[ -]?pipe/i, 'blowgun'],
  // A city of tomorrow, before the plain ones: a shock spear before a spear.
  [/switchblade|canivete/i, 'switchblade'], [/\bbaton\b|cassetete/i, 'baton'], [/machete|fac[aã]o/i, 'machete'], [/katana/i, 'katana'], [/\bfire[ -]?axe\b/i, 'fireAxe'], [/shock[ -]?spear/i, 'shockSpear'], [/steel[ -]?pipe/i, 'steelPipe'],
  [/power[ -]?fist/i, 'powerFist'], [/chain[ -]?saw|motosserra/i, 'chainsaw'], [/plasma[ -]?(blade|sword)|(light|laser|energy)[ -]?sab(er|re)|sabre de luz/i, 'plasmaBlade'], [/arc[ -]glaive/i, 'arcGlaive'], [/mono[ -]?wire/i, 'monowire'], [/shock[ -]?hammer/i, 'shockHammer'],
  [/blow[ -]?gun|zarabatana/i, 'blowgun'], [/throwing[ -]stars?|shuriken/i, 'throwingStars'], [/\b(snare|net)[ -]?gun\b/i, 'snareGun'], [/silenced (pistol|handgun)/i, 'silencedPistol'], [/\b(magnum|pistols?|revolver|handgun|pistola)\b/i, 'magnum'], [/\b(smg|submachine gun|submetralhadora)\b/i, 'smg'],
  // The Wild West, before the plain ones too.
  [/\bbowie\b/i, 'bowieKnife'], [/\bsab(er|re)\b(?![ -]?tooth)/i, 'saber'], [/\bwood(cutter'?s)?[ -]?axe\b|felling axe/i, 'woodAxe'], [/pitch[ -]?fork|forcado/i, 'pitchfork'], [/\bcane\b|bengala/i, 'cane'], [/branding[ -]?iron/i, 'brandingIron'],
  [/\btwo[ -]man[ -]saw\b/i, 'twoManSaw'], [/scythe/i, 'scythe'], [/sling[ -]?shot|estilingue/i, 'slingshot'], [/derringer/i, 'derringer'], [/\brepeater\b(?!.*crossbow)(?<!crossbow.*)|repeating rifle/i, 'repeater'], [/\blong rifle\b/i, 'longRifle'], [/buffalo rifle/i, 'buffaloRifle'],
  [/\bfork\b/i, 'tableFork'], [/\blasso\b|\blariat\b/i, 'lasso'], [/\b(shovel|spade)\b/i, 'shovel'], [/tree[ -]?trunk/i, 'treeTrunk'],
  [/rail[ -]?carbine/i, 'railCarbine'], [/\bcarbine\b|carabina/i, 'carbine'], [/\brail[ -]?gun\b/i, 'railgun'], [/sniper/i, 'sniperRifle'], [/\b(rifle|fuzil|machine gun|metralhadora)\b/i, 'assaultRifle'], [/shot[ -]?gun|\b(gun|espingarda)\b/i, 'shotgun'],
  [/(?<!\b(off|main|one|two)[ -])hand[ -]?crossbow|crossbow\W+hand\b|besta de m[aã]o/i, 'handCrossbow'], [/heavy[ -]?crossbow|crossbow\W+heavy|besta pesada/i, 'heavyCrossbow'], [/crossbow|\bbesta\b/i, 'crossbow'],
  [/long[ -]?bow|arco longo/i, 'longbow'],
  [/throwing (knife|knives|daggers?)|facas? de arremesso/i, 'throwingKnives'], [/throwing[ -]?axe|machad(o|inha) de arremesso/i, 'throwingAxe'], [/(?<!\b(off|main|one|two)[ -])hand[ -]?axe|\bhatchet\b|machadinha|machado de m[aã]o/i, 'handaxe'],
  [/great[ -]?axe|machado grande/i, 'greataxe'], [/great[ -]?sword|espada grande|montante/i, 'greatsword'], [/short[ -]?sword|espada curta/i, 'shortsword'], [/halberd|alabarda/i, 'halberd'], [/glaive/i, 'glaive'], [/\bpike\b|\bpique\b/i, 'pike'],
  [/war ?-?pick|picareta de guerra/i, 'warPick'], [/pick ?-?axe|picareta/i, 'pickaxe'], [/axe|machado/i, 'axe'],
  [/javelin|azagaia/i, 'javelin'], [/trident/i, 'trident'], [/\blances?\b|lan[cç]a de montaria/i, 'lance'], [/spear|\blancer\b|\blan[cç]as?\b(?!-chamas)/i, 'spear'], [/rapier/i, 'rapier'], [/scimitar|cimitarra/i, 'scimitar'], [/sickle/i, 'sickle'],
  [/quarter ?staff|bord[aã]o/i, 'quarterstaff'], [/staff|cajado/i, 'staff'],
  [/\bflail\b|mangual/i, 'flail'], [/\b(slings?|funda)\b/i, 'sling'], [/\b(bolas|boleadeiras?)\b/i, 'bolas'], [/great ?club|clava grande/i, 'greatclub'], [/club|clava|porrete/i, 'club'],
  [/light hammer|martelo leve/i, 'lightHammer'], [/\bmaul\b|sledge[ -]?hammer|marreta|malho/i, 'maul'], [/hammer|martelo/i, 'warhammer'], [/morning ?-?star|ma[cç]a[ -]estrela|estrela da manh[aã]/i, 'morningstar'],
  [/\bdarts?\b|\bdardos?\b/i, 'dart'], [/\b(bull)?whips?\b|chicote/i, 'whip'], [/\bnet\b|\brede\b/i, 'net'],
  // The plain ones last: a server has no style to tell them by.
  [/\bmace\b|\bma[cç]a\b/i, 'mace'], [/dagger|knife|adaga|\bfaca\b/i, 'dagger'], [/short[ -]?bow|\bbow\b|\barco\b/i, 'bow'], [/sword\b|\bespada\b/i, 'sword'],
];
/** With claws, teeth or fists. */
export const byNature = (label: string) => BY_NATURE.test(label);
/** What a blow is struck with: as the app says, or else by its name. */
export const weaponOfStrike = ({ weapon, label, style }: { weapon?: Weapon; label: string; style?: Style }): Weapon => (weapon && WEAPONS.includes(weapon) ? weapon : weaponNamed(label, style));
/** The weapon an attack of this name is made with; `style` helps where the name says nothing. "none": claws, fists, or nothing that is known. */
export function weaponNamed(label: string, style?: Style): Weapon {
  if (byNature(label)) return 'none';
  return NAMED.find(([name]) => name.test(label))?.[1] ?? (style === 'blunt' ? 'mace' : style === 'arrow' ? 'bow' : style === 'slash' || style === 'pierce' ? 'sword' : 'none');
}

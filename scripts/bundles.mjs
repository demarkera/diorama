/** `npm run bundles`: writes docs/BUNDLES.md, which assets are in which bundle, from core/themes.ts and stage/castThemes.ts. A test fails when it is old. */
import { writeFileSync } from 'node:fs';

export const PAGE = 'docs/BUNDLES.md';

/** `load(file)`: a module of src, by its path there. The sources are TypeScript, so who calls has the way to read them. */
export async function bundlesText(load) {
  const { THEMES, THEME_NAMES, THING_THEMES, LARGE_THEMES, GROUND_THEMES, PLACE_THEMES, MODEL_THEMES, FAR_THEMES, AIR_THEMES, WEAPON_THEMES } = await load('core/themes.ts');
  const { THINGS, GROUNDS } = await load('core/scenery.ts');
  const { LARGES } = await load('core/large.ts');
  const { READY_MAPS } = await load('core/readyMaps.ts');
  const { READY_PLACES } = await load('core/readyPlaces.ts');
  const { BODY_THEMES, castTheme } = await load('stage/castThemes.ts');
  const { READY_CASTS } = await load('stage/castOrigins.ts');

  const places = new Map([...READY_MAPS, ...READY_PLACES].map((p) => [p.id, p.name]));
  const by = (themes, nameOf = (id) => id) => Object.entries(themes).map(([id, [bundle]]) => [nameOf(id), bundle]);
  const types = [
    ['Things', by(THING_THEMES, (id) => THINGS[id].name)], ['Larger pieces', by(LARGE_THEMES, (id) => LARGES[id].name)], ['Grounds', by(GROUND_THEMES, (id) => GROUNDS[id].name)],
    ['Maps and places', by(PLACE_THEMES, (id) => places.get(id))], ['Models', by(MODEL_THEMES)], ['Far views', by(FAR_THEMES)], ['Airs', by(AIR_THEMES)], ['Weapons', by(WEAPON_THEMES)],
    ['Bodies', by(BODY_THEMES)], ['Ready casts', READY_CASTS.flatMap(([, all]) => all.map((who) => [who.name, castTheme(who)]))],
  ];
  const namesIn = (all, theme) => all.filter(([, bundle]) => bundle === theme).map(([name]) => name);
  const row = (cells) => `| ${cells.join(' | ')} |`;
  const counts = (theme) => types.map(([, all]) => namesIn(all, theme).length);
  const withSum = (all) => [...all, all.reduce((a, b) => a + b, 0)];
  return [
    '# Bundles',
    'Made by `npm run bundles`: do not edit it by hand. Each asset is in one bundle, the first theme of its list in `src/core/themes.ts` or `src/stage/castThemes.ts`. The other themes of a list, where it fits too, are not here.',
    'The names of the ready casts belong to the authors of their games: see the licence in the [README](../README.md).',
    [row(['Bundle', ...types.map(([type]) => type), 'All']), row(['---', ...types.map(() => '---:'), '---:']),
      ...THEMES.map((t) => row([THEME_NAMES[t], ...withSum(counts(t))])), row(['All', ...withSum(types.map(([, all]) => all.length))])].join('\n'),
    ...THEMES.flatMap((t) => [`## ${THEME_NAMES[t]}`, ...types.flatMap(([type, all]) => {
      const names = namesIn(all, t);
      return names.length ? [`**${type} (${names.length}):** ${names.join(' · ')}`] : [];
    })]),
  ].join('\n\n') + '\n';
}

if (import.meta.main) {
  // One server for all of them: `castTheme` knows somebody only by the very cast that it was loaded with.
  const { createServer } = await import('vite');
  const vite = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  writeFileSync(PAGE, await bundlesText((file) => vite.ssrLoadModule(`/src/${file}`)));
  await vite.close();
}

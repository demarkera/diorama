# Diorama

A light 3D engine for tabletop maps. It runs in the browser, on three.js.

It draws a place and what happens in it: the map, what is built on it, heights, light, and figures seen from eight sides. The figures are small 3D models made by code, photographed once when the map opens, and shown as pictures. So it stays light, also on a weak computer. It says who or which square was clicked.

It knows no players, no server and no rules of a game. The app that uses it gives it a scene, with only what the viewer may see: Diorama hides nothing.

The first user is Tabletop, in myRPG.

## Try it

```
npm install
npm run example
```

Open the address it prints: a tavern with a hero, a goblin and a wolf.

## The two doors

| Import | What | Needs |
|---|---|---|
| `@demarkera/diorama/core/…` | The data: what is built (`scenery`, `large`), heights (`mapRelief`), a story and its film (`story`, `recapFilm`), sprite sheets (`spriteSheet`) | Nothing: a server can use it |
| `@demarkera/diorama/stage/…` | The drawing: the flat map (`mapPicture`, `sceneryArt`), the 3D stage (`scene`), figures (`sprites`, `figures/`), the camera (`viewCamera`) | A browser; `scene` and `figures/` need three.js |

Import the file that you need. There is no index on purpose: a page that shows only the flat map must not load three.js.

`example/main.ts` is the shortest complete use. `stage/settings.ts` has what an app may change: the folder of its creature drawings, and the letters of the titles.

## Work on it

- `main` always works. Each change has a branch, `feat/…` or `fix/…`, and goes in by pull request.
- `npm test`, `npm run typecheck`, `npm run build`. GitHub runs them for each pull request.
- A release is a tag on `main`: `v0.1.0`. An app takes a release, never the work in progress. To make one: raise the version in `package.json` by pull request, then run `npm run release` on `main`. It makes the tag and opens a pull request in myRPG with the new copy. If somebody changed the copy there, it stops and names the files.
- To bring such a change here: start a branch at the commit in the copy's `COPY.json`, run `npm run take-back -- ../myrpg/packages/diorama`, and open a pull request. Merge it with a merge commit, not a squash: the release looks for that content in the history. A newer three.js in the copy comes back by hand: raise it in our `package.json` too.
- The letters and numbers of what is built never change: people have maps stored with them (`tests/saved-maps.test.ts`).

## Good to know

- Some creatures have the looks of the monsters of Crit and Run (`stage/bestiary.ts`).
- The names of creature drawings in `core/art.ts` are those of game-icons.net (CC BY 3.0). The drawings are not in this repo: the app has them, and credits them.

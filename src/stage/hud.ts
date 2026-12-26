/** What is written over the film: titles, who does what, damage, and the heroes' faces along the bottom. */
import { tokenCells } from '../core/cells.js';
import type { Beat } from '../core/story.js';
import { endOf } from '../core/recapEntries.js';
import { LANDS, type Film, type Scene } from '../core/recapFilm.js';
import type { Stage } from './scene.js';
import type { Sprite } from './sprites.js';
import { settings } from './settings.js';

export const FILM_WIDE = 1280;
export const FILM_HIGH = 720;
const BAR = 104;
const { display: DISPLAY, body: BODY } = settings;
const GOLD = '#e8c060';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export interface Titles {
  game: string;
  /** Under the title: the map's own name may give something away. */
  under: string;
}

export function drawFilm(ctx: CanvasRenderingContext2D, { film, scene, second, stage, sprites, titles, cuts = true }: { film: Film; scene: Scene; second: number; stage: Stage; sprites: Map<string, Sprite>; titles: Titles; /** The camera jumps from shot to shot. */ cuts?: boolean }) {
  const { shot, part, actors } = scene;
  const actorOf = (id: string) => film.recap.cast.find((a) => a.id === id);
  const nameOf = (id: string | null) => (id && actorOf(id)?.name) || '';

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stage.canvas, 0, 0, FILM_WIDE, FILM_HIGH);
  // The corners go dark, as in a cellar.
  const dim = ctx.createRadialGradient(FILM_WIDE / 2, FILM_HIGH / 2, FILM_HIGH * 0.42, FILM_WIDE / 2, FILM_HIGH / 2, FILM_WIDE * 0.62);
  dim.addColorStop(0, 'rgba(0,0,0,0)');
  dim.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = dim;
  ctx.fillRect(0, 0, FILM_WIDE, FILM_HIGH);

  const write = (text: string, x: number, y: number, { size, colour = '#fff', font = BODY, weight = 700, align = 'center' as CanvasTextAlign, edge = 5, most = FILM_WIDE - 80 }: { size: number; colour?: string; font?: string; weight?: number; align?: CanvasTextAlign; edge?: number; most?: number }) => {
    let px = size;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    do ctx.font = `${weight} ${px}px ${font}`; while (ctx.measureText(text).width > most && (px -= 2) > 12);
    if (edge) {
      ctx.strokeStyle = 'rgba(8,5,5,.92)';
      ctx.lineWidth = edge;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
    return ctx.measureText(text).width;
  };

  const heroes = film.recap.cast.filter((a) => a.hero && sprites.has(a.id));
  const b = shot.beat;

  if (shot.kind === 'title') {
    const k = clamp(part * 5) * clamp((1 - part) * 8);
    ctx.globalAlpha = k;
    const band = ctx.createLinearGradient(0, 210, 0, 470);
    band.addColorStop(0, 'rgba(5,3,6,0)'); band.addColorStop(0.3, 'rgba(5,3,6,.78)'); band.addColorStop(0.7, 'rgba(5,3,6,.78)'); band.addColorStop(1, 'rgba(5,3,6,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, 210, FILM_WIDE, 260);
    write(titles.game, FILM_WIDE / 2, 318, { size: 68, font: DISPLAY, colour: GOLD, edge: 8 });
    write(titles.under, FILM_WIDE / 2, 386, { size: 30, font: DISPLAY, weight: 600 });
    ctx.globalAlpha = 1;
    return;
  }
  if (shot.kind === 'end') {
    drawEnd(ctx, film, part, sprites, write);
    return;
  }

  // Damage over the heads of who takes it.
  if (b && (b.kind === 'strike' || b.kind === 'cast') && part > LANDS) {
    const since = (part - LANDS) / (1 - LANDS);
    const up = Math.min(1, since * 3);
    const over = (id: string | null) => {
      const a = id && actors.find((q) => q.id === id);
      const size = id && actorOf(id)?.size;
      if (!a || !size) return null;
      const at = stage.onScreen(a.x + tokenCells(size) / 2, a.y + tokenCells(size) / 2, a.lying ? 1 : stage.topOf(a.id) * 0.95, tokenCells(size));
      // Out of the picture, with a camera of one's own: no number at its edge.
      if (!at || at.x < -0.1 || at.x > 1.1 || at.y < -0.1 || at.y > 1.1) return null;
      return { x: Math.min(FILM_WIDE - 120, Math.max(120, at.x * FILM_WIDE)), y: Math.min(FILM_HIGH - BAR - 90, Math.max(b.kind === 'strike' && b.crit ? 178 : 110, at.y * FILM_HIGH - 20 - up * 26)) };
    };
    ctx.globalAlpha = clamp((1 - since) * 4);
    if (b.kind === 'strike') {
      const at = over(b.target);
      if (at && b.outcome === 'hit') write(b.damage === null ? 'Hit' : String(b.damage), at.x, at.y, { size: b.crit ? 84 : 62, colour: b.crit ? '#ffd34a' : '#ff6a52', edge: 9, weight: 800 });
      if (at && (b.outcome === 'miss' || b.outcome === 'dodged')) write(b.outcome === 'miss' ? 'Miss' : 'Dodged', at.x, at.y, { size: 44, colour: '#c8ced8', edge: 8 });
    } else if (b.damage !== null) {
      const at = over(b.hurts[0]?.who ?? b.target);
      if (at) write(b.style === 'heal' ? `+${b.damage}` : String(b.damage), at.x, at.y, { size: 66, colour: b.style === 'heal' ? '#8ef0a0' : '#ff9a4a', edge: 9, weight: 800 });
    }
    ctx.globalAlpha = 1;
  }

  // What is going on, in one line, and what came of it.
  const [line, sub] = b ? caption(b, nameOf) : ['', ''];
  const y = FILM_HIGH - BAR - 44;
  if (b?.kind === 'round') {
    ctx.globalAlpha = clamp(part * 6) * clamp((1 - part) * 6);
    write(`Round ${b.round}`, FILM_WIDE / 2, 300, { size: 84, font: DISPLAY, colour: GOLD, edge: 10 });
    ctx.globalAlpha = 1;
  } else if (line) {
    const fallen = 'hurts' in b! && part > LANDS + 0.12 ? b!.hurts.filter((h) => h.down || h.dead) : [];
    const risen = 'hurts' in b! && part > LANDS + 0.12 ? b!.hurts.filter((h) => h.up) : [];
    const doer = 'who' in b! ? actorOf(b!.who) : undefined;
    const colour = doer ? lighter((actorOf(doer.by ?? '') ?? doer).color) : '#fff';
    const more = fallen.length ? `${list(fallen.map((h) => nameOf(h.who)))} ${fallen.length > 1 ? 'fall' : 'falls'}` : risen.length ? `${list(risen.map((h) => nameOf(h.who)))} ${risen.length > 1 ? 'are' : 'is'} back up` : sub;
    const width = Math.min(1100, Math.max(measure(ctx, line, 30), measure(ctx, more, 22)) + 80);
    const back = ctx.createLinearGradient(FILM_WIDE / 2 - width / 2, 0, FILM_WIDE / 2 + width / 2, 0);
    back.addColorStop(0, 'rgba(6,4,6,0)'); back.addColorStop(0.15, 'rgba(6,4,6,.72)'); back.addColorStop(0.85, 'rgba(6,4,6,.72)'); back.addColorStop(1, 'rgba(6,4,6,0)');
    ctx.fillStyle = back;
    ctx.fillRect(FILM_WIDE / 2 - width / 2, y - 26, width, more ? 66 : 48);
    write(line, FILM_WIDE / 2, y, { size: 30, colour, edge: 5, most: 1040 });
    if (more) write(more, FILM_WIDE / 2, y + 28, { size: 22, colour: fallen.length ? '#ff7a66' : risen.length ? '#8ef0a0' : '#d8d4cc', weight: 600, edge: 4, most: 1040 });
  }
  if (b?.kind === 'strike' && b.crit && b.outcome === 'hit' && part > LANDS && part < 0.92) write('Critical hit!', FILM_WIDE / 2, 72, { size: 58, font: DISPLAY, colour: '#ffd34a', edge: 9 });
  if (shot.kind === 'last-blow' && part > 0.62) {
    ctx.globalAlpha = clamp((part - 0.62) * 6);
    write('The last blow', FILM_WIDE / 2, 132, { size: 44, font: DISPLAY, colour: '#fff', edge: 8 });
    ctx.globalAlpha = 1;
  }
  const flash = shot.kind === 'last-blow' ? clamp(1 - Math.abs(part - LANDS) * 16) : 0;
  if (flash) {
    ctx.fillStyle = `rgba(255,244,220,${flash * 0.75})`;
    ctx.fillRect(0, 0, FILM_WIDE, FILM_HIGH);
  }

  drawFaces(ctx, scene, heroes, sprites, b && 'who' in b ? (actorOf(b.who)?.by ?? b.who) : null, second, film.recap.cast);
  // Cuts between far places breathe a little.
  const start = clamp(part * shot.seconds * 7);
  if (cuts && start < 1) {
    ctx.fillStyle = `rgba(0,0,0,${(1 - start) * 0.35})`;
    ctx.fillRect(0, 0, FILM_WIDE, FILM_HIGH);
  }
}

const measure = (ctx: CanvasRenderingContext2D, text: string, size: number) => {
  ctx.font = `700 ${size}px ${BODY}`;
  return ctx.measureText(text).width;
};

/** A token's colour, light enough to read on the dark. */
function lighter(hex = '#ffffff'): string {
  const v = /^#([0-9a-f]{6})$/i.exec(hex)?.[1];
  if (!v) return '#fff';
  const rgb = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
  const light = 0.299 * rgb[0]! + 0.587 * rgb[1]! + 0.114 * rgb[2]!;
  const k = light < 150 ? (150 - light) / (255 - light) : 0;
  return `rgb(${rgb.map((c) => Math.round(c + (255 - c) * k)).join(',')})`;
}

const article = (thing: string) => (/^an? /i.test(thing) ? thing : `${/^[aeiou]/i.test(thing) ? 'an' : 'a'} ${thing}`);

function caption(b: Beat, name: (id: string | null) => string): [string, string] {
  switch (b.kind) {
    case 'strike': return [`${name(b.who)}: ${b.label || 'attack'}`, [b.target && `at ${name(b.target)}`, b.outcome === 'hit' && b.part && `in the ${b.part}`].filter(Boolean).join(', ')];
    case 'cast': return [`${name(b.who)}: ${b.name}`, b.hurts.length > 1 ? `on ${list(b.hurts.map((h) => name(h.who)))}` : b.target && b.target !== b.who ? `on ${name(b.target)}` : ''];
    case 'condition': return [`${name(b.who)}: ${b.gone ? 'no longer ' : ''}${b.condition}`, ''];
    case 'enter': return [`${name(b.who)} appears`, ''];
    case 'shift': return b.back ? [name(b.into), 'back in their own shape'] : [name(b.who), `becomes ${article(/\((.+)\)$/.exec(name(b.into))?.[1] ?? 'a beast')}`];
    case 'hurt': return [list(b.hurts.map((h) => name(h.who))), b.hurts.some((h) => h.up) ? 'is back up' : b.healed ? 'feels better' : 'is hurt'];
    case 'scene': return ['Back at this place', ''];
    case 'leave': case 'move': case 'round': case 'height': return ['', ''];
  }
}

function drawFaces(ctx: CanvasRenderingContext2D, scene: Scene, heroes: Film['recap']['cast'], sprites: Map<string, Sprite>, acting: string | null, second: number, cast: Film['recap']['cast']) {
  const top = FILM_HIGH - BAR;
  const back = ctx.createLinearGradient(0, top - 8, 0, FILM_HIGH);
  back.addColorStop(0, '#3b3531'); back.addColorStop(0.06, '#6a6058'); back.addColorStop(0.1, '#2b2623'); back.addColorStop(1, '#171312');
  ctx.fillStyle = back;
  ctx.fillRect(0, top, FILM_WIDE, BAR);
  const wide = Math.min(170, (FILM_WIDE - 40) / Math.max(1, heroes.length));
  const from = (FILM_WIDE - wide * heroes.length) / 2;
  heroes.forEach((hero, i) => {
    const a = scene.actors.find((q) => q.id === hero.id);
    if (!a) return;
    const [x, y, side] = [from + i * wide + 8, top + 14, 64];
    const on = acting === hero.id;
    ctx.save();
    // In another shape they are still there.
    const here = a.here || scene.actors.some((q) => q.here && cast.find((o) => o.id === q.id)?.by === hero.id);
    ctx.globalAlpha = here ? 1 : 0.3;
    ctx.fillStyle = on ? GOLD : hero.color;
    ctx.fillRect(x - 3, y - 3, side + 6, side + 6);
    if (a.out) ctx.filter = 'grayscale(1) brightness(.45)';
    const face = sprites.get(hero.id)!.face;
    const cut = Math.min(face.width, face.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(face, (face.width - cut) / 2, 0, cut, cut, x, y, side, side);
    ctx.filter = 'none';
    if (a.pose === 'hurt' || (a.out && a.pose === 'fall')) {
      ctx.fillStyle = 'rgba(200,20,20,.45)';
      ctx.fillRect(x, y, side, side);
    }
    if (a.out) {
      ctx.strokeStyle = '#d8382c';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(x + 10, y + 10); ctx.lineTo(x + side - 10, y + side - 10); ctx.moveTo(x + side - 10, y + 10); ctx.lineTo(x + 10, y + side - 10); ctx.stroke();
    }
    // Health in quarters: what the others at the table see too.
    const health = a.health ?? 1;
    for (let q = 0; q < 4; q++) {
      ctx.fillStyle = health > q / 4 ? (health <= 0.25 ? (Math.floor(second * 3) % 2 ? '#e04434' : '#a82a20') : health <= 0.5 ? '#e0a030' : '#4caf6a') : '#0c0a0a';
      ctx.fillRect(x + side + 9, y + side - 14 - q * 16, 12, 12);
    }
    ctx.font = `600 13px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = on ? GOLD : '#cfc8be';
    ctx.fillText(fit(ctx, hero.name, wide - 14), x - 3, y + side + 14);
    ctx.restore();
  });
}

function fit(ctx: CanvasRenderingContext2D, text: string, wide: number): string {
  if (ctx.measureText(text).width <= wide) return text;
  const first = text.split(' ')[0]!;
  let t = first.length > 3 ? first : text;
  while (t.length > 2 && ctx.measureText(t).width > wide) t = t.slice(0, -1);
  return t;
}

type Write = (text: string, x: number, y: number, o: { size: number; colour?: string; font?: string; weight?: number; align?: CanvasTextAlign; edge?: number; most?: number }) => number;

function drawEnd(ctx: CanvasRenderingContext2D, film: Film, part: number, sprites: Map<string, Sprite>, write: Write) {
  const { result, cast } = film.recap;
  const k = clamp(part * 5);
  ctx.fillStyle = `rgba(5,3,6,${0.62 * k})`;
  ctx.fillRect(0, 0, FILM_WIDE, FILM_HIGH);
  ctx.globalAlpha = k;
  write(endOf(result.won), FILM_WIDE / 2, 84, { size: 72, font: DISPLAY, colour: result.won === false ? '#e06a5a' : GOLD, edge: 8 });
  const name = (id: string) => cast.find((a) => a.id === id)?.name ?? '';
  const rounds = `${result.rounds} ${result.rounds === 1 ? 'round' : 'rounds'}`;
  write(result.lastBlow ? `${rounds}. ${name(result.lastBlow.who)} felled ${name(result.lastBlow.target)} with ${result.lastBlow.label}.` : `${rounds}.`, FILM_WIDE / 2, 146, { size: 24, weight: 600, edge: 4 });

  const heroes = cast.filter((a) => a.hero && sprites.has(a.id)).sort((a, b) => (result.dealt[b.id] ?? 0) - (result.dealt[a.id] ?? 0)).slice(0, 9);
  const row = Math.min(58, 470 / Math.max(1, heroes.length));
  const left = 300;
  const most = Math.max(1, ...heroes.map((h) => result.dealt[h.id] ?? 0));
  write('Damage rolled', left + 330, 194, { size: 18, colour: '#bdb6ab', weight: 600, align: 'left', edge: 3 });
  write('Felled', left + 640, 194, { size: 18, colour: '#bdb6ab', weight: 600, edge: 3 });
  heroes.forEach((h, i) => {
    ctx.globalAlpha = clamp(part * 9 - 0.6 - i * 0.25);
    const y = 232 + i * row;
    const side = row - 10;
    ctx.fillStyle = h.color;
    ctx.fillRect(left - 3, y - side / 2 - 3, side + 6, side + 6);
    const face = sprites.get(h.id)!.face;
    const cut = Math.min(face.width, face.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(face, (face.width - cut) / 2, 0, cut, cut, left, y - side / 2, side, side);
    write(h.name, left + side + 16, y, { size: 21, align: 'left', edge: 4, most: 250 });
    const dealt = result.dealt[h.id] ?? 0;
    ctx.fillStyle = h.color;
    ctx.fillRect(left + 330, y - 10, (200 * dealt) / most, 20);
    write(String(dealt), left + 330 + (200 * dealt) / most + 10, y, { size: 21, align: 'left', edge: 4 });
    write(String(result.felled[h.id] ?? 0), left + 640, y, { size: 21, edge: 4 });
    if (result.downed.includes(h.id)) write('went down', left + 690, y, { size: 17, colour: '#ff8a76', align: 'left', weight: 600, edge: 3 });
  });
  ctx.globalAlpha = 1;
}

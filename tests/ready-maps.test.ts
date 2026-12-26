import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { READY_MAPS, zoneOn } from '../src/core/readyMaps.js';

it('each ready map has its picture, and each picture its map', () => {
  expect(readdirSync('maps').sort()).toEqual(READY_MAPS.map((m) => m.picture).sort());
});

it('every square of a ready map is in one zone: nobody stands nowhere, and no square has two answers', () => {
  for (const { name, cols, rows, zones, hero, monster } of READY_MAPS) {
    const by = Array.from({ length: cols * rows }, (_, i) => zones.filter(({ x, y, w, h }) => i % cols >= x && i % cols < x + w && Math.floor(i / cols) >= y && Math.floor(i / cols) < y + h).length);
    expect(by.filter((n) => n !== 1), name).toEqual([]);
    expect(zones.reduce((sum, z) => sum + z.w * z.h, 0), `${name}: a zone goes off the map`).toBe(cols * rows);
    expect(new Set(zones.map((z) => z.name)).size, name).toBe(zones.length);
    // They start apart: a fight begins with an approach.
    expect(zoneOn(zones, hero)!.name, name).not.toBe(zoneOn(zones, monster)!.name);
  }
});

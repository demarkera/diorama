import { describe, expect, it } from 'vitest';
import { facingOf, LOOKS, sideSeen, turnedBy, wayOf } from '../src/core/facing.js';

describe('which way somebody looks', () => {
  it('a move turns them the way it went, to the nearest of the eight', () => {
    const said = (x: number, y: number) => { const f = facingOf(x, y); return f === null ? null : LOOKS[f]; };
    // Down the map is south.
    expect([said(0, -1), said(2, -2), said(3, 0), said(1, 1), said(0, 4), said(-1, 1), said(-5, 0), said(-1, -1)]).toEqual([...LOOKS]);
    expect([said(6, -1), said(6, -4), said(-1, 5)]).toEqual(['east', 'north-east', 'south']);
    expect(said(0, 0)).toBeNull();
  });

  it('eight turns to one side come back round, and the way they look is where a step would go', () => {
    let f = 6;
    const seen = Array.from({ length: 8 }, () => LOOKS[(f = turnedBy(f, 1))]);
    expect(new Set(seen).size).toBe(8);
    expect(f).toBe(6);
    expect(LOOKS[turnedBy(0, -1)]).toBe('north-west');
    for (let i = 0; i < 8; i++) expect(facingOf(wayOf(i).x, wayOf(i).y)).toBe(i);
  });

  it('from the south, who looks south shows their front, who looks north their back, and who looks east their right side', () => {
    const south = { x: 0, y: 5 };
    // On a map y goes down: somebody who looks east has the south at their right hand.
    expect(LOOKS.map((_, f) => sideSeen(wayOf(f), south))).toEqual([4, 3, 2, 1, 0, 7, 6, 5]);
  });

  it('a figure between two sides keeps the one it shows until the camera is well past the middle', () => {
    const camera = (degrees: number) => ({ x: Math.cos((degrees * Math.PI) / 180), y: Math.sin((degrees * Math.PI) / 180) });
    const east = { x: 1, y: 0 };
    expect([sideSeen(east, camera(22)), sideSeen(east, camera(23))]).toEqual([0, 1]);
    expect([sideSeen(east, camera(26), 0), sideSeen(east, camera(19), 1)]).toEqual([0, 1]);
    expect([sideSeen(east, camera(29), 0), sideSeen(east, camera(16), 1)]).toEqual([1, 0]);
    // Also where the numbers begin again.
    expect([sideSeen(east, camera(-20), 7), sideSeen(east, camera(-26), 0), sideSeen(east, camera(-29), 0)]).toEqual([7, 0, 7]);
  });
});

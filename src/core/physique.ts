/** How strong somebody looks, from the scores of the sheet and the species. */
/** 0 thin, 1 as most people, 2 strong, 3 bulky. */
export type Muscle = 0 | 1 | 2 | 3;
export interface Scores { race?: string; /** Crit and Run. */ body?: number; /** D&D. */ str?: number; con?: number }
export function muscleOf({ race = '', body, str, con }: Scores): Muscle {
  let m = 1;
  if (body !== undefined) m = body <= 0 ? 0 : body === 1 ? 1 : body <= 3 ? 2 : 3;
  else if (str !== undefined || con !== undefined) {
    const [s, c] = [str ?? 10, con ?? 10];
    m = s >= 18 ? 3 : s >= 15 ? 2 : c <= 9 || s <= 8 ? 0 : 1;
    if (m === 2 && c >= 16) m = 3;
  }
  // An elf is thin, a strong one lean; a dwarf is broad, whatever the scores.
  if (/dwarf|duergar/i.test(race)) m = Math.max(2, m);
  else if (/elf|elves|drow|eladrin/i.test(race) && !/half/i.test(race)) m = Math.min(1, Math.max(0, m - 1));
  return m as Muscle;
}

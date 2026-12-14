import type { Format, Group } from './types.js';

export function groupCount(present: number, format: Format): number {
  if (present <= 0) return 0;
  switch (format) {
    case 'pairs':
      // con un numero dispari si fa un gruppo da 3
      return Math.max(1, Math.floor(present / 2));
    case 'fours':
      // gruppi da 4 o da 3, mai più di 4
      return Math.ceil(present / 4);
    case 'halves':
      return Math.min(2, present);
    case 'thirds':
      return Math.min(3, present);
  }
}

/** Divide i presenti nell'ordine dato, con gruppi che differiscono al più di 1. */
export function makeGroups(studentIds: string[], format: Format): Group[] {
  const count = groupCount(studentIds.length, format);
  if (!count) return [];
  const size = Math.floor(studentIds.length / count);
  const bigger = studentIds.length % count;
  let from = 0;
  return Array.from({ length: count }, (_, i) => {
    const to = from + size + (i < bigger ? 1 : 0);
    const group = { id: `g${i + 1}`, studentIds: studentIds.slice(from, to), station: i };
    from = to;
    return group;
  });
}

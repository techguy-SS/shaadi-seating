export type Family = { id: string; size: number; elder: boolean; wheelchair: boolean; avoid: string[] };
export type Table = { no: number; free: number; warmth: number; draughty: boolean; accessible: boolean; guests: Family[] };

export const makeTables = (): Table[] => Array.from({ length: 42 }, (_, i) => ({
  no: i + 1, free: 10, warmth: 42 - i, draughty: i >= 34, accessible: i % 3 === 0, guests: [],
}));

export function seat(families: Family[], tables: Table[]) {
  const unseated: string[] = [];
  const priority = (f: Family) => (f.wheelchair ? 100 : 0) + (f.elder ? 50 : 0) + f.size;
  for (const f of [...families].sort((a, b) => priority(b) - priority(a))) {
    const best = tables
      .filter(t => t.free >= f.size
        && !t.guests.some(g => f.avoid.includes(g.id) || g.avoid.includes(f.id))
        && (!f.wheelchair || t.accessible)
        && (!f.elder || !t.draughty))
      .sort((a, b) => b.warmth - a.warmth)[0];
    if (!best) { unseated.push(f.id); continue; }
    best.guests.push(f);
    best.free -= f.size;
  }
  return unseated;
}
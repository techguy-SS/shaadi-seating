import type { Table } from './seat';

export function seatRows(tables: Table[]) {
  return tables.flatMap(t => {
    let start = 1;
    return t.guests.map(g => {
      const r = { family: g, table: t.no, from: start, to: start + g.size - 1 };
      start += g.size;
      return r;
    });
  });
}

export const seatText = (r: { from: number; to: number }) =>
  r.from === r.to ? `seat ${r.from}` : `seats ${r.from}-${r.to}`;

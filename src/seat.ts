export type Family = {
  id: string;
  key: string; // lowercase name, used for matching
  size: number;
  seniors: number;
  wheelchairs: number;
  phone: string;
  avoid: string[]; // keys of families to keep at a different table
  late?: boolean;
};

export type Table = {
  no: number;
  capacity: number;
  free: number;
  warmth: number;
  draughty: boolean;
  accessible: boolean;
  reserved: boolean; // held for late arrivals
  guests: Family[];
};

export const TABLE_SEATS = 10;
const clean = (s: string) => s.trim().toLowerCase();
// each wheelchair user needs one extra seat of space
export const seatsNeeded = (f: Family) => f.size + f.wheelchairs;

export function makeTables(count = 48, lateSeats = 30): Table[] {
  const tables: Table[] = Array.from({ length: count }, (_, i) => ({
    no: i + 1,
    capacity: TABLE_SEATS,
    free: TABLE_SEATS,
    warmth: count - i, // table 1 is the warmest
    draughty: i >= count - 4, // only the 4 coldest tables are draughty
    accessible: i % 3 === 0,
    reserved: false,
    guests: [],
  }));
  // hold whole tables for late arrivals: the coldest non-draughty ones, with one accessible
  const pool = tables.filter(t => !t.draughty).sort((a, b) => a.warmth - b.warmth);
  const first = pool.find(t => t.accessible);
  const chosen = [first, ...pool.filter(t => t !== first)].slice(0, Math.ceil(lateSeats / TABLE_SEATS));
  chosen.forEach(t => { if (t) t.reserved = true; });
  return tables;
}

function canSit(f: Family, t: Table, allowReserved: boolean) {
  if (t.reserved && !allowReserved) return false;
  if (t.free < seatsNeeded(f)) return false;
  if (f.wheelchairs > 0 && !t.accessible) return false;
  if (f.seniors > 0 && t.draughty) return false;
  // keep-apart rule works in both directions
  return !t.guests.some(g => f.avoid.includes(g.key) || g.avoid.includes(f.key));
}

function place(f: Family, tables: Table[], allowReserved: boolean) {
  const options = tables.filter(t => canSit(f, t, allowReserved));
  if (!options.length) return false;
  options.sort((a, b) =>
    (f.late ? Number(b.reserved) - Number(a.reserved) : 0) ||
    b.warmth - a.warmth || // warmest table that fits
    a.free - b.free
  );
  options[0].guests.push(f);
  options[0].free -= seatsNeeded(f);
  return true;
}

const priority = (f: Family) =>
  (f.wheelchairs ? 1000 : 0) + (f.seniors ? 500 : 0) + (f.avoid.length ? 100 : 0) + seatsNeeded(f);

// returns the names of families that could not be seated
export function allocate(families: Family[], tables: Table[], late = false): string[] {
  const failed: string[] = [];
  for (const f of [...families].sort((a, b) => priority(b) - priority(a))) {
    if (!place({ ...f, late }, tables, late)) failed.push(f.id);
  }
  return failed;
}

// change a seated family's headcount, or cancel it with size 0
export function updateFamily(
  tables: Table[], key: string, size: number, seniors: number, wheelchairs: number
): 'same' | 'moved' | 'removed' | 'failed' | 'notfound' {
  const table = tables.find(t => t.guests.some(g => g.key === key));
  const old = table?.guests.find(g => g.key === key);
  if (!table || !old) return 'notfound';

  const idx = table.guests.indexOf(old);
  table.guests.splice(idx, 1); // take the family out first
  table.free += seatsNeeded(old);
  if (size === 0) return 'removed';

  const changed: Family = { ...old, size, seniors, wheelchairs };
  if (canSit(changed, table, true)) { // still fits at the same table
    table.guests.splice(idx, 0, changed);
    table.free -= seatsNeeded(changed);
    return 'same';
  }
  if (place({ ...changed, late: true }, tables, true)) return 'moved';

  table.guests.splice(idx, 0, old); // nothing fits: put them back unchanged
  table.free -= seatsNeeded(old);
  return 'failed';
}

export function stats(tables: Table[]) {
  const sum = (list: Table[], pick: (t: Table) => number) => list.reduce((s, t) => s + pick(t), 0);
  return {
    total: sum(tables, t => t.capacity),
    guests: sum(tables, t => t.guests.reduce((x, g) => x + g.size, 0)),
    free: sum(tables, t => t.free),
    reservedFree: sum(tables.filter(t => t.reserved), t => t.free),
  };
}

export function parseCsv(text: string) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  const problems: string[] = [];
  const families: Family[] = [];
  const hasHeader = /family/i.test(lines[0] ?? '');
  const rows = hasHeader ? lines.slice(1) : lines;

  rows.forEach((line, i) => {
    const rowNo = i + (hasHeader ? 2 : 1);
    const [name = '', people = '', seniors = '', wheel = '', phone = '', apart = ''] =
      line.split(',').map(s => s.trim());
    const size = Number(people);
    const sen = Number(seniors || 0);
    const wc = Number(wheel || 0);
    const digits = phone.replace(/[\s-]/g, '');
    const fullPhone = /^\d{10}$/.test(digits) ? `+91${digits}` : digits;

    if (!name) { problems.push(`Row ${rowNo}: family name is missing.`); return; }
    if (!Number.isInteger(size) || size < 1) { problems.push(`Row ${rowNo} (${name}): number of people must be 1 or more.`); return; }
    if (!Number.isInteger(sen) || !Number.isInteger(wc) || sen < 0 || wc < 0 || sen > size || wc > size) {
      problems.push(`Row ${rowNo} (${name}): seniors or wheelchair count is not valid.`); return;
    }
    if (size + wc > TABLE_SEATS) {
      problems.push(`Row ${rowNo} (${name}): too big for one table. Split it into two rows.`); return;
    }
    if (families.some(f => f.key === clean(name))) { problems.push(`Row ${rowNo}: "${name}" appears twice.`); return; }
    if (!/^\+\d{11,14}$/.test(fullPhone)) problems.push(`Row ${rowNo} (${name}): phone number looks wrong.`);

    families.push({
      id: name, key: clean(name), size, seniors: sen, wheelchairs: wc, phone: fullPhone,
      avoid: apart ? apart.split(';').map(clean).filter(Boolean) : [],
    });
  });

  const keys = new Set(families.map(f => f.key));
  families.forEach(f => f.avoid.forEach(k => {
    if (!keys.has(k)) problems.push(`${f.id}: keep-apart family "${k}" is not in the list.`);
  }));
  return { families, problems };
}
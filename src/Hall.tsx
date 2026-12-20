import type { Table } from './seat';
import { Mandap } from './ornaments';

export type Focus = { table: number; from: number; to: number };

type Props = {
  tables: Table[];
  selected?: number | null;
  onSelect?: (no: number) => void;
  focus?: Focus | null; // guest view: the guest's own seats
  plain?: boolean; // guest view: hide table details
};

const COLS = 8;
const CELL_W = 112;
const CELL_H = 122;
const SIDE = 34;
const AISLE = 44;
const TOP = 176;
const GOLD = '#c8962e';
const MAROON = '#7b1230';
const PALETTE = ['#8b1a3a', '#d9831f', '#0e6f7a', '#2f6b4f', '#3b3a8f', '#b5542f'];

const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
// cold slate -> cream -> marigold
const warmFill = (t: number) => (t < 0.5 ? mix('#d3dde9', '#f7ead4', t * 2) : mix('#f7ead4', '#f2b45a', (t - 0.5) * 2));

type Slot = { kind: 'person' | 'space' | 'empty'; color?: string; senior?: boolean };

// one slot per chair around the table: guests, wheelchair spaces, then empty chairs
function slotsOf(t: Table): Slot[] {
  const slots: Slot[] = [];
  t.guests.forEach((g, gi) => {
    const color = PALETTE[gi % PALETTE.length];
    for (let k = 0; k < g.size; k++) slots.push({ kind: 'person', color, senior: k < g.seniors });
    for (let k = 0; k < g.wheelchairs; k++) slots.push({ kind: 'space', color });
  });
  while (slots.length < t.capacity) slots.push({ kind: 'empty' });
  return slots.slice(0, t.capacity);
}

type GlyphProps = {
  t: Table; x: number; y: number; maxWarm: number; selected: boolean; dim: boolean;
  focus: Focus | null; plain: boolean; onSelect?: (no: number) => void;
};

function TableGlyph({ t, x, y, maxWarm, selected, dim, focus, plain, onSelect }: GlyphProps) {
  const slots = slotsOf(t);
  const warm = maxWarm > 1 ? (t.warmth - 1) / (maxWarm - 1) : 1;
  const fill = plain ? '#fffaf1' : warmFill(warm);
  const used = t.capacity - t.free;
  const showDetail = !plain;
  const tags = showDetail
    ? [t.accessible && 'सुगम्य', t.draughty && 'ठंडा', t.reserved && 'आरक्षित'].filter(Boolean).join(' · ')
    : '';
  const isFocus = !!focus && focus.table === t.no;
  const press = onSelect
    ? {
        role: 'button' as const,
        tabIndex: 0,
        onClick: () => onSelect(t.no),
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(t.no); }
        },
      }
    : {};

  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.38 : 1} className={onSelect ? 'tbl clickable' : 'tbl'} {...press}>
      <title>{`Table ${t.no}: ${used} of ${t.capacity} seats used`}</title>
      <rect x="-52" y="-52" width="104" height="118" rx="16" fill="transparent" />
      {showDetail && t.reserved && (
        <rect x="-50" y="-50" width="100" height="114" rx="16" fill={GOLD} fillOpacity=".09" stroke={GOLD} strokeDasharray="4 3" />
      )}
      {selected && <rect x="-51" y="-51" width="102" height="116" rx="16" fill="none" stroke={MAROON} strokeWidth="2.4" />}
      {isFocus && <circle className="pulse" r="62" fill={GOLD} fillOpacity=".16" stroke={GOLD} />}
      <circle r="21" fill={fill} stroke={showDetail && t.draughty ? '#5d6f86' : GOLD} strokeWidth="1.6"
        strokeDasharray={showDetail && t.draughty ? '3 2.5' : undefined} />
      {showDetail && t.accessible && <circle r="25.5" fill="none" stroke={GOLD} strokeWidth="1" />}
      <text y="5.5" textAnchor="middle" className="tno">{t.no}</text>

      {slots.map((s, i) => {
        const a = ((-90 + (i * 360) / t.capacity) * Math.PI) / 180;
        const sx = 38 * Math.cos(a);
        const sy = 38 * Math.sin(a);
        const mine = isFocus && !!focus && i + 1 >= focus.from && i + 1 <= focus.to;
        if (mine) {
          return (
            <g key={i}>
              <circle cx={sx} cy={sy} r="7.4" fill={MAROON} stroke={GOLD} strokeWidth="2" />
              <circle cx={sx} cy={sy} r="10.4" fill="none" stroke={GOLD} strokeWidth="1" />
            </g>
          );
        }
        if (s.kind === 'person') {
          return (
            <g key={i}>
              <circle cx={sx} cy={sy} r="6.4" fill={s.color} stroke="#fff" strokeWidth="1" />
              {s.senior && <circle cx={sx} cy={sy} r="9.2" fill="none" stroke={GOLD} strokeWidth="1.6" />}
            </g>
          );
        }
        if (s.kind === 'space') {
          return <circle key={i} cx={sx} cy={sy} r="6.4" fill="none" stroke={s.color} strokeWidth="1.6" strokeDasharray="2.5 2" />;
        }
        return (
          <circle key={i} cx={sx} cy={sy} r="6" fill="#fffaf1"
            stroke={showDetail && t.reserved ? GOLD : '#d9c7a6'} strokeWidth="1"
            strokeDasharray={showDetail && t.reserved ? '2 2' : undefined} />
        );
      })}
      {tags && <text y="62" textAnchor="middle" className="ttag">{tags}</text>}
    </g>
  );
}

export function Hall({ tables, selected = null, onSelect, focus = null, plain = false }: Props) {
  const n = tables.length;
  const rows = Math.max(1, Math.ceil(n / COLS));
  const width = SIDE * 2 + COLS * CELL_W + AISLE;
  const height = TOP + rows * CELL_H + 70;
  const cx = width / 2;
  const mandapY = 70;

  // floor positions, with a central aisle
  const spots: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const inRow = r === rows - 1 ? n - r * COLS : COLS;
    const start = (COLS - inRow) / 2;
    for (let c = 0; c < inRow; c++) {
      const d = c + start - (COLS - 1) / 2;
      spots.push({ x: cx + d * CELL_W + Math.sign(d) * (AISLE / 2), y: TOP + r * CELL_H + 40 });
    }
  }
  // warmth falls with distance from the mandap, so the warmest tables sit closest to it
  const byDistance = [...spots].sort((a, b) => Math.hypot(a.x - cx, a.y - mandapY) - Math.hypot(b.x - cx, b.y - mandapY));
  const byWarmth = [...tables].sort((a, b) => b.warmth - a.warmth);
  const maxWarm = Math.max(1, ...tables.map(t => t.warmth));

  return (
    <div className="hall-wrap">
      <svg className="hall" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Hall seating plan">
        <defs>
          <radialGradient id="heat" cx={cx} cy={mandapY} r={width * 0.62} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f2b45a" stopOpacity=".42" />
            <stop offset=".55" stopColor="#f2b45a" stopOpacity=".09" />
            <stop offset="1" stopColor="#9db4cf" stopOpacity=".16" />
          </radialGradient>
          <linearGradient id="carpet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={MAROON} stopOpacity=".5" />
            <stop offset="1" stopColor={MAROON} stopOpacity=".06" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width={width - 12} height={height - 12} rx="26" fill="url(#heat)" stroke="#ead7a4" strokeWidth="1.5" />
        <rect x={cx - (AISLE - 22) / 2} y="168" width={AISLE - 22} height={height - 168 - 96} fill="url(#carpet)" />
        <Mandap x={cx - 120} y={8} width={240} height={130} />
        <text x={cx} y="154" textAnchor="middle" className="lbl"><tspan className="hi">मंडप</tspan> · MANDAP</text>

        {byWarmth.map((t, i) => (
          <TableGlyph key={t.no} t={t} x={byDistance[i].x} y={byDistance[i].y} maxWarm={maxWarm}
            selected={selected === t.no} dim={!!focus && focus.table !== t.no} focus={focus} plain={plain} onSelect={onSelect} />
        ))}

        <path d={`M${cx - 48} ${height - 16}V${height - 52}Q${cx} ${height - 92} ${cx + 48} ${height - 52}V${height - 16}`}
          fill="none" stroke={GOLD} strokeWidth="1.6" />
        <text x={cx} y={height - 26} textAnchor="middle" className="lbl"><tspan className="hi">प्रवेश</tspan> · ENTRANCE</text>
      </svg>
    </div>
  );
}

// explains the visual language of the plan
export function HallLegend() {
  const Item = ({ children, text }: { children: React.ReactNode; text: string }) => (
    <div><svg width="30" height="30" viewBox="-15 -15 30 30" aria-hidden="true">{children}</svg><span>{text}</span></div>
  );
  return (
    <div className="legend">
      <Item text="A guest (colour = family)"><circle r="6.4" fill="#0e6f7a" stroke="#fff" /></Item>
      <Item text="Senior guest (gold halo)">
        <circle r="6.4" fill="#0e6f7a" stroke="#fff" /><circle r="9.2" fill="none" stroke={GOLD} strokeWidth="1.6" />
      </Item>
      <Item text="Space kept for a wheelchair">
        <circle r="6.4" fill="none" stroke="#0e6f7a" strokeWidth="1.6" strokeDasharray="2.5 2" />
      </Item>
      <Item text="Accessible table (double rim)">
        <circle r="8" fill="#f7ead4" stroke={GOLD} strokeWidth="1.4" /><circle r="12" fill="none" stroke={GOLD} />
      </Item>
      <Item text="Draughty table (cool, dashed)">
        <circle r="10" fill="#d3dde9" stroke="#5d6f86" strokeWidth="1.4" strokeDasharray="3 2.5" />
      </Item>
      <Item text="Held for late arrivals">
        <rect x="-11" y="-11" width="22" height="22" rx="5" fill={GOLD} fillOpacity=".1" stroke={GOLD} strokeDasharray="3 2.5" />
      </Item>
      <div><span className="heatbar" /><span><span className="hi">ठंडा</span> cold to warm <span className="hi">गर्म</span></span></div>
    </div>
  );
}

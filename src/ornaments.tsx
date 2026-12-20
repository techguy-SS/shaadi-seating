// Hand-drawn style ornaments used across the site. Pure SVG, no images.
const GOLD = '#c8962e';
const MAROON = '#7b1230';

// a leafy sprig whose leaves are placed along a curved stem
const P = [[10, 250], [40, 180], [60, 120], [120, 20]];
const bez = (t: number) => {
  const u = 1 - t;
  return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]);
};
const tangent = (t: number) => {
  const u = 1 - t;
  const d = [0, 1].map(i => 3 * u * u * (P[1][i] - P[0][i]) + 6 * u * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]));
  return (Math.atan2(d[1], d[0]) * 180) / Math.PI;
};
const LEAVES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].flatMap(t => {
  const [x, y] = bez(t);
  return [-1, 1].map(side => ({ x, y, a: tangent(t) + side * 52, s: 1.1 - t * 0.55 }));
});

function Sprig() {
  return (
    <g fill="none" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${P[0][0]} ${P[0][1]} C${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]}`} />
      {LEAVES.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`}>
          <path d="M0 0 C8 -9 24 -9 32 0 C24 9 8 9 0 0Z" />
          <path d="M3 0 L28 0" strokeWidth="0.6" />
        </g>
      ))}
      <circle cx={P[3][0]} cy={P[3][1]} r="3.4" />
      <circle cx={P[3][0]} cy={P[3][1]} r="1.1" fill={GOLD} />
    </g>
  );
}

// maroon corner with gold leaf line-art, as in the reference design
export function Corner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 300" aria-hidden="true">
      <path d="M0 0H260C175 40 95 120 0 260Z" fill={MAROON} />
      <path d="M0 0H236C158 36 88 110 0 236Z" fill="none" stroke={GOLD} strokeWidth="1" opacity=".6" />
      <g transform="translate(8 10) scale(.9) rotate(4 80 130)"><Sprig /></g>
      <g transform="translate(120 4) scale(.6) rotate(62 80 130)"><Sprig /></g>
      <g transform="translate(4 120) scale(.55) rotate(-62 80 130)"><Sprig /></g>
    </svg>
  );
}

// an Indian wedding mandap: canopy, four pillars, drapes and a marigold garland
export function Mandap({ className, x, y, width, height }: { className?: string; x?: number; y?: number; width?: number; height?: number }) {
  const scallops = Array.from({ length: 8 }, (_, i) => `Q${36 + i * 21 + 10.5} 57 ${36 + (i + 1) * 21} 44`).join(' ');
  const pillars = [50, 95, 145, 190];
  return (
    <svg className={className} x={x} y={y} width={width} height={height} viewBox="0 0 240 130" aria-hidden="true">
      <g fill="none" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="18" y="108" width="204" height="8" rx="1" />
        <rect x="8" y="116" width="224" height="6" rx="1" />
        <path d="M95 46C85 70 105 90 93 108H50C62 90 40 68 50 46Z" fill={MAROON} fillOpacity=".1" strokeWidth="1" />
        <path d="M190 46C180 70 200 90 188 108H145C157 90 135 68 145 46Z" fill={MAROON} fillOpacity=".1" strokeWidth="1" />
        {pillars.map(px => (
          <g key={px}>
            <path d={`M${px} 108V46`} strokeWidth="2.6" />
            <rect x={px - 5} y="42" width="10" height="5" rx="1" />
            <rect x={px - 5} y="104" width="10" height="4" rx="1" />
          </g>
        ))}
        <path d="M36 44L64 20H176L204 44" />
        <path d={`M36 44 ${scallops}`} />
        <ellipse cx="120" cy="13" rx="5.5" ry="6.5" />
        <circle cx="120" cy="4" r="1.8" fill={GOLD} />
        <path d="M64 20L120 8L176 20" strokeWidth="1" />
      </g>
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={36 + i * 21} cy="44" r="2.6" fill="#e8941a" />
      ))}
    </svg>
  );
}

// two interlocked rings with a small gem
export function Rings({ size = 96, color = MAROON, accent = GOLD }: { size?: number; color?: string; accent?: string }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 120 96" aria-hidden="true">
      <g fill="none" strokeWidth="3.2">
        <circle cx="46" cy="58" r="28" stroke={color} />
        <circle cx="74" cy="58" r="28" stroke={color} />
        <path d="M60 4L69 12L60 26L51 12Z" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
        <path d="M51 12H69" stroke={accent} strokeWidth="1.4" />
      </g>
    </svg>
  );
}

// a round maroon seal with a twelve-petal mandala
export function Mandala({ size = 70 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={MAROON} />
      <g fill="none" stroke="#f1d58a" strokeWidth="1.4">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="50" cy="28" rx="6" ry="15" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="11" />
        <circle cx="50" cy="50" r="38" strokeWidth=".8" />
      </g>
      <circle cx="50" cy="50" r="3.5" fill="#f1d58a" />
    </svg>
  );
}

export function Divider({ children }: { children: React.ReactNode }) {
  return <div className="divtext"><span>{children}</span></div>;
}

import type { AgpPoint } from '../lib/stats';
import { fmtThreshold, type Unit } from '../lib/units';

const W = 340, H = 180, L = 30, R = 6, T = 8, B = 22;
const YMIN = 40, YMAX = 350;

/** Perfil diario promedio (AGP): bandas 5–95 % y 25–75 %, mediana y rango objetivo. */
export function AgpChart({ points, low, high, unit, locale, label }: { points: AgpPoint[]; low: number; high: number; unit: Unit; locale: string; label: string }) {
  const x = (min: number) => L + (min / 1440) * (W - L - R);
  const y = (v: number) => T + (1 - (Math.min(YMAX, Math.max(YMIN, v)) - YMIN) / (YMAX - YMIN)) * (H - T - B);
  const band = (lo: keyof AgpPoint, hi: keyof AgpPoint) =>
    points.length
      ? `M${points.map((p) => `${x(p.minute)} ${y(p[hi])}`).join(' L')} L${[...points].reverse().map((p) => `${x(p.minute)} ${y(p[lo])}`).join(' L')} Z`
      : '';
  const median = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.minute)} ${y(p.p50)}`).join(' ');
  const yTicks = [54, low, high, 250];

  return (
    <svg className="agp" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect x={L} y={y(high)} width={W - L - R} height={y(low) - y(high)} fill="var(--accent-soft)" />
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line-strong)" strokeDasharray={v === low || v === high ? '' : '3 3'} strokeWidth={1} />
          <text x={L - 4} y={y(v) + 3} textAnchor="end" fontSize={9} fill="var(--muted)">{fmtThreshold(v, unit, locale)}</text>
        </g>
      ))}
      <path d={band('p5', 'p95')} fill="var(--accent-ink)" opacity={0.15} />
      <path d={band('p25', 'p75')} fill="var(--accent-ink)" opacity={0.3} />
      <path d={median} fill="none" stroke="var(--accent-ink)" strokeWidth={2} strokeLinejoin="round" />
      {[0, 6, 12, 18, 24].map((h) => (
        <text key={h} x={x(h * 60)} y={H - 6} fontSize={9} fill="var(--muted)" textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>
          {String(h % 24).padStart(2, '0')}:00
        </text>
      ))}
    </svg>
  );
}

import type { Reading } from '../data/types';
import { HOUR } from '../lib/time';

interface Props {
  readings: Reading[];
  from: number;
  to: number;
  low: number;
  high: number;
  label: string;
  locale: string;
}

const W = 310, H = 96, TOP = 4, PLOT = 74; // área del gráfico: y de 4 a 78
const YMIN = 40, YMAX = 300;

/** Curva del día dentro de la tarjeta oscura, con la banda del rango indicado por su médica. */
export function GlucoseChart({ readings, from, to, low, high, label, locale }: Props) {
  const x = (t: number) => ((t - from) / (to - from)) * W;
  const y = (v: number) => TOP + PLOT - ((Math.min(YMAX, Math.max(YMIN, v)) - YMIN) / (YMAX - YMIN)) * PLOT;
  const d = readings.map((r, i) => `${i ? 'L' : 'M'}${x(r.time).toFixed(1)} ${y(r.mgdl).toFixed(1)}`).join(' ');
  const last = readings[readings.length - 1];

  // Segmentos debajo del rango, en naranja.
  const lows: string[] = [];
  let cur = '';
  for (const r of readings) {
    if (r.mgdl < low) cur += `${cur ? 'L' : 'M'}${x(r.time).toFixed(1)} ${y(r.mgdl).toFixed(1)} `;
    else if (cur) { lows.push(cur); cur = ''; }
  }
  if (cur) lows.push(cur);

  const ticks = [from, from + (to - from) / 2, to].map((t) => Math.round(t / HOUR) * HOUR);
  const fmt = (t: number) => new Date(t).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect x={0} y={y(high)} width={W} height={y(low) - y(high)} fill="var(--hero-band)" rx={6} />
      {d && <path d={d} fill="none" stroke="var(--hero-accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
      {lows.map((p, i) => <path key={i} d={p} fill="none" stroke="var(--hero-warn)" strokeWidth={2.5} strokeLinecap="round" />)}
      {last && <circle cx={x(last.time)} cy={y(last.mgdl)} r={5} fill="#fff" />}
      {ticks.map((t, i) => (
        <text key={i} x={i === 0 ? 0 : i === 1 ? W / 2 : W} y={92} fill="var(--hero-muted)" fontSize={10}
          fontFamily="Inter" textAnchor={i === 0 ? 'start' : i === 1 ? 'middle' : 'end'}>{fmt(t)}</text>
      ))}
    </svg>
  );
}

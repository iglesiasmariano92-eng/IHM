import type { Reading, Targets, Trend } from '../data/types';
import { DAY, HOUR, MIN, startOfDay } from './time';

export type Status = 'veryLow' | 'low' | 'inRange' | 'high' | 'veryHigh';

export function statusOf(mgdl: number, t: Pick<Targets, 'low' | 'high' | 'veryLow' | 'veryHigh'>): Status {
  if (mgdl < t.veryLow) return 'veryLow';
  if (mgdl < t.low) return 'low';
  if (mgdl > t.veryHigh) return 'veryHigh';
  if (mgdl > t.high) return 'high';
  return 'inRange';
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0);

export function timeInRange(rs: Reading[], low: number, high: number): number {
  return Math.round(pct(rs.filter((r) => r.mgdl >= low && r.mgdl <= high).length, rs.length));
}

export function average(rs: Reading[]): number {
  if (!rs.length) return 0;
  return Math.round(rs.reduce((s, r) => s + r.mgdl, 0) / rs.length);
}

/** Coeficiente de variación (%): desvío estándar / promedio. ISPAD: ≤ 36 %. */
export function coefficientOfVariation(rs: Reading[]): number {
  if (rs.length < 2) return 0;
  const m = rs.reduce((s, r) => s + r.mgdl, 0) / rs.length;
  const sd = Math.sqrt(rs.reduce((s, r) => s + (r.mgdl - m) ** 2, 0) / (rs.length - 1));
  return Math.round((sd / m) * 1000) / 10;
}

/** HbA1c estimada (GMI, Bergenstal 2018): 3,31 + 0,02392 × promedio en mg/dL. Es orientativa. */
export function gmi(rs: Reading[]): number {
  if (!rs.length) return 0;
  const m = rs.reduce((s, r) => s + r.mgdl, 0) / rs.length;
  return Math.round((3.31 + 0.02392 * m) * 10) / 10;
}

/** % de HbA1c a mmol/mol (IFCC). */
export function a1cToMmolMol(pctA1c: number): number {
  return Math.round((pctA1c - 2.15) * 10.929);
}

export interface RangeBreakdown {
  veryLow: number; // < veryLow
  low: number; // veryLow..low
  inRange: number;
  high: number; // high..veryHigh
  veryHigh: number; // > veryHigh
}

/** Porcentajes por franja (suman ~100). */
export function rangeBreakdown(rs: Reading[], t: Targets): RangeBreakdown {
  const c = { veryLow: 0, low: 0, inRange: 0, high: 0, veryHigh: 0 };
  for (const r of rs) c[statusOf(r.mgdl, t)]++;
  const n = rs.length;
  return { veryLow: pct(c.veryLow, n), low: pct(c.low, n), inRange: pct(c.inRange, n), high: pct(c.high, n), veryHigh: pct(c.veryHigh, n) };
}

export interface LowEpisode {
  start: number;
  end: number;
  min: number;
}

/**
 * Episodios por debajo de `low`: lecturas consecutivas bajo el umbral cuentan como uno.
 * Se exige al menos 15 min seguidos (criterio habitual de CGM) para no contar ruido.
 */
export function lowEpisodeList(rs: Reading[], low: number, minDuration = 15 * MIN): LowEpisode[] {
  const out: LowEpisode[] = [];
  let cur: LowEpisode | null = null;
  for (const r of rs) {
    if (r.mgdl < low) {
      if (!cur) cur = { start: r.time, end: r.time, min: r.mgdl };
      cur.end = r.time;
      cur.min = Math.min(cur.min, r.mgdl);
    } else if (cur) {
      out.push(cur);
      cur = null;
    }
  }
  if (cur) out.push(cur);
  return out.filter((e) => e.end - e.start >= minDuration - 5 * MIN);
}

export function lowEpisodes(rs: Reading[], low: number): { count: number; minValue: number | null } {
  const eps = lowEpisodeList(rs, low);
  return { count: eps.length, minValue: eps.length ? Math.min(...eps.map((e) => e.min)) : null };
}

/** Bajas por franja horaria (madrugada, mañana, tarde, noche). */
export function lowsBySlot(rs: Reading[], low: number): Record<'night' | 'morning' | 'afternoon' | 'evening', number> {
  const out = { night: 0, morning: 0, afternoon: 0, evening: 0 };
  for (const e of lowEpisodeList(rs, low)) {
    const h = new Date(e.start).getHours();
    out[h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening']++;
  }
  return out;
}

/** Tendencia a partir de la pendiente de los últimos 15 minutos (mg/dL por minuto). */
export function trendFrom(rs: Reading[]): Trend {
  if (rs.length < 2) return 'unknown';
  const last = rs[rs.length - 1];
  const ref = [...rs].reverse().find((r) => last.time - r.time >= 14 * MIN);
  if (!ref || last.time - ref.time > 25 * MIN) return 'unknown';
  const slope = (last.mgdl - ref.mgdl) / ((last.time - ref.time) / MIN);
  if (slope >= 2) return 'risingFast';
  if (slope >= 1) return 'rising';
  if (slope <= -2) return 'fallingFast';
  if (slope <= -1) return 'falling';
  return 'steady';
}

export interface AgpPoint {
  minute: number; // minuto del día (0..1439)
  p5: number;
  p25: number;
  p50: number;
  p75: number;
  p95: number;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/** Perfil diario promedio (AGP): percentiles por franja de `bucketMin` minutos. */
export function agp(rs: Reading[], bucketMin = 30): AgpPoint[] {
  const buckets: number[][] = Array.from({ length: (24 * 60) / bucketMin }, () => []);
  for (const r of rs) {
    const m = Math.floor((r.time - startOfDay(r.time)) / MIN);
    buckets[Math.floor(m / bucketMin)]?.push(r.mgdl);
  }
  return buckets.flatMap((b, i) => {
    if (b.length < 3) return [];
    const s = [...b].sort((a, c) => a - c);
    return [{ minute: i * bucketMin + bucketMin / 2, p5: quantile(s, 0.05), p25: quantile(s, 0.25), p50: quantile(s, 0.5), p75: quantile(s, 0.75), p95: quantile(s, 0.95) }];
  });
}

/** Bajas por semana en la ventana dada. */
export function lowsPerWeek(rs: Reading[], low: number, from: number, to: number): number {
  const weeks = Math.max(1, (to - from) / (7 * DAY));
  return Math.round((lowEpisodes(rs, low).count / weeks) * 10) / 10;
}

/** Todas las lecturas por encima de `mgdl` durante al menos `hours` horas seguidas hasta la última. */
export function sustainedAbove(rs: Reading[], mgdl: number, hours: number): boolean {
  if (!rs.length) return false;
  const last = rs[rs.length - 1].time;
  const win = rs.filter((r) => r.time >= last - hours * HOUR);
  if (!win.length || last - win[0].time < hours * HOUR - 10 * MIN) return false;
  return win.every((r) => r.mgdl > mgdl);
}

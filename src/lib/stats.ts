import type { Reading, Trend } from '../data/types';
import { MIN } from './time';

export type Status = 'inRange' | 'high' | 'low';

export function statusOf(mgdl: number, low: number, high: number): Status {
  if (mgdl < low) return 'low';
  if (mgdl > high) return 'high';
  return 'inRange';
}

export function timeInRange(rs: Reading[], low: number, high: number): number {
  if (!rs.length) return 0;
  return Math.round((rs.filter((r) => r.mgdl >= low && r.mgdl <= high).length / rs.length) * 100);
}

export function average(rs: Reading[]): number {
  if (!rs.length) return 0;
  return Math.round(rs.reduce((s, r) => s + r.mgdl, 0) / rs.length);
}

/** Episodios por debajo del rango: lecturas consecutivas bajo `low` cuentan como una. */
export function lowEpisodes(rs: Reading[], low: number): { count: number; minValue: number | null } {
  let count = 0;
  let inLow = false;
  let minValue: number | null = null;
  for (const r of rs) {
    if (r.mgdl < low) {
      if (!inLow) count++;
      inLow = true;
    } else {
      inLow = false;
    }
    if (minValue === null || r.mgdl < minValue) minValue = r.mgdl;
  }
  return { count, minValue };
}

/** Tendencia a partir de la pendiente de los últimos 15 minutos (mg/dL por minuto). */
export function trendFrom(rs: Reading[]): Trend {
  if (rs.length < 2) return 'unknown';
  const last = rs[rs.length - 1];
  const ref = [...rs].reverse().find((r) => last.time - r.time >= 14 * MIN);
  if (!ref) return 'unknown';
  const slope = (last.mgdl - ref.mgdl) / ((last.time - ref.time) / MIN);
  if (slope >= 2) return 'risingFast';
  if (slope >= 1) return 'rising';
  if (slope <= -2) return 'fallingFast';
  if (slope <= -1) return 'falling';
  return 'steady';
}

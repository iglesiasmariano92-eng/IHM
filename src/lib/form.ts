import { HOUR, MIN, startOfDay } from './time';

/** "HH:MM" de un instante. */
export function toHHMM(t: number): string {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Combina un día con "HH:MM". */
export function fromHHMM(day: number, hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return startOfDay(day) + (h || 0) * HOUR + (m || 0) * MIN;
}

/** Número de un campo de texto, aceptando coma decimal. */
export function num(s: string): number {
  return parseFloat(s.replace(',', '.'));
}

/** "AAAA-MM-DD" local (no UTC) para inputs de fecha. */
export function toYMD(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fromYMD(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getTime();
}

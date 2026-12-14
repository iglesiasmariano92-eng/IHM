import type { Reading } from '../data/types';
import type { GlucoseSource } from './GlucoseSource';
import { HOUR, MIN, startOfDay } from '../lib/time';

/** Ruido determinístico para que la curva de demo sea estable entre recargas. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Subida suave tras una comida y bajada posterior (curva tipo gamma). */
function bump(tMin: number, startMin: number, peak: number, durMin: number): number {
  const x = (tMin - startMin) / durMin;
  if (x <= 0 || x > 3) return 0;
  return peak * x * Math.exp(1 - x * 2) * 2;
}

function valueAt(time: number, patientSeed: number): number {
  const day = startOfDay(time);
  const dayIdx = Math.floor(day / (24 * HOUR));
  const m = (time - day) / MIN;
  const j = noise(dayIdx * 7 + patientSeed); // variación entre días
  let v = 112 + 10 * Math.sin((m / 1440) * Math.PI * 2 - 1) + (j - 0.5) * 20;
  v += bump(m, 7.5 * 60, 55 + j * 35, 70); // desayuno
  v += bump(m, 10 * 60, 25, 50); // colación
  v -= bump(m, 10.25 * 60, 25 + j * 15, 45); // recreo
  v += bump(m, 13 * 60, 40 + j * 30, 80); // almuerzo
  v += bump(m, 17.5 * 60, 35, 60); // merienda
  v -= bump(m, 18.5 * 60, 40 + j * 25, 55); // natación
  v += bump(m, 20.5 * 60, 60, 80); // cena
  v += (noise(time / (5 * MIN) + patientSeed) - 0.5) * 6;
  return Math.round(Math.max(48, Math.min(320, v)));
}

export class DemoSource implements GlucoseSource {
  readonly id = 'demo';
  readonly label = 'Demo';

  private seed(patientId: string): number {
    return [...patientId].reduce((s, c) => s + c.charCodeAt(0), 0);
  }

  async readings(patientId: string, from: number, to: number): Promise<Reading[]> {
    const seed = this.seed(patientId);
    const step = 5 * MIN;
    const end = Math.min(to, Date.now());
    const out: Reading[] = [];
    for (let t = Math.ceil(from / step) * step; t <= end; t += step) {
      out.push({ time: t, mgdl: valueAt(t, seed) });
    }
    return out;
  }

  async latest(patientId: string): Promise<Reading | null> {
    const now = Date.now();
    const rs = await this.readings(patientId, now - 10 * MIN, now);
    return rs[rs.length - 1] ?? null;
  }
}

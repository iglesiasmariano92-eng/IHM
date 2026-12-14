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

/** Escenario de demo para probar alertas y flujos (baja, alta sostenida). */
export type DemoScenario = 'normal' | 'low' | 'high';
let scenario: DemoScenario = 'normal';
export function setDemoScenario(s: DemoScenario): void {
  scenario = s;
}

function scenarioOverride(time: number, base: number): number {
  const ago = (Date.now() - time) / MIN;
  if (scenario === 'low' && ago <= 40) {
    // Baja que viene cayendo en los últimos 40 min y llega a ~62 mg/dL en los últimos 10.
    const k = Math.min(1, (40 - ago) / 30);
    return base + (62 - base) * k;
  }
  if (scenario === 'high' && ago <= 200) {
    const k = Math.min(1, (200 - ago) / 40);
    return base + (275 - base) * k;
  }
  return base;
}

function valueAt(time: number, patientSeed: number): number {
  const day = startOfDay(time);
  const dayIdx = Math.floor(day / (24 * HOUR));
  const m = (time - day) / MIN;
  const j = noise(dayIdx * 7 + patientSeed); // variación entre días
  let v = 104 + 10 * Math.sin((m / 1440) * Math.PI * 2 - 1) + (j - 0.5) * 20;
  v += bump(m, 7.5 * 60, 40 + j * 25, 70); // desayuno
  v += bump(m, 10 * 60, 25, 50); // colación
  v -= bump(m, 10.25 * 60, 25 + j * 15, 45); // recreo
  v += bump(m, 13 * 60, 35 + j * 25, 80); // almuerzo
  v += bump(m, 17.5 * 60, 28, 60); // merienda
  v -= bump(m, 18.5 * 60, 30 + j * 22, 55); // natación
  v += bump(m, 20.5 * 60, 45, 80); // cena
  v = scenarioOverride(time, v);
  v += (noise(time / (5 * MIN) + patientSeed) - 0.5) * 6;
  return Math.round(Math.max(40, Math.min(400, v)));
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

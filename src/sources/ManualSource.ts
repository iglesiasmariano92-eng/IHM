import type { Reading } from '../data/types';
import type { GlucoseSource } from './GlucoseSource';
import { manualReadings } from '../data/store';

/** Lecturas cargadas a mano (pinchazo en el dedo). Sin sensor, ISPAD recomienda al menos 6 por día. */
export class ManualSource implements GlucoseSource {
  readonly id = 'manual';
  readonly label = 'Manual';

  async readings(patientId: string, from: number, to: number): Promise<Reading[]> {
    return manualReadings(patientId, from, to).sort((a, b) => a.time - b.time);
  }

  async latest(patientId: string): Promise<Reading | null> {
    const rs = manualReadings(patientId, 0, Date.now()).sort((a, b) => a.time - b.time);
    return rs[rs.length - 1] ?? null;
  }
}

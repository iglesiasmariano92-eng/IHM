import type { Reading } from '../data/types';

/**
 * Abstracción para cualquier origen de lecturas de glucosa.
 * Implementaciones previstas: demo (MVP), manual, Dexcom (API oficial, OAuth),
 * Apple Salud / Health Connect, Nightscout. Más adelante: Medtrum, Eversense…
 *
 * Importante: las alertas de la app no reemplazan las alarmas del sensor.
 */
export interface GlucoseSource {
  readonly id: string;
  readonly label: string;
  /** Lecturas entre `from` y `to` (epoch ms), ordenadas por hora. */
  readings(patientId: string, from: number, to: number): Promise<Reading[]>;
  /** Última lectura disponible, si hay. */
  latest(patientId: string): Promise<Reading | null>;
}

const registry = new Map<string, GlucoseSource>();

export function registerSource(src: GlucoseSource): void {
  registry.set(src.id, src);
}

export function getSource(id: string): GlucoseSource {
  const src = registry.get(id);
  if (!src) throw new Error(`GlucoseSource desconocida: ${id}`);
  return src;
}

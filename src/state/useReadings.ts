import { useEffect, useState } from 'react';
import type { Patient, Reading } from '../data/types';
import { getSource } from '../sources';
import { manualReadings, useStore } from '../data/store';
import { MIN } from '../lib/time';

/**
 * Lecturas de un paciente en una ventana: las de su fuente (sensor o demo) más las cargadas a
 * mano. Se refresca cada minuto si la ventana llega a "ahora".
 */
export function useReadings(patient: Patient, from: number, to: number): Reading[] | null {
  const [data, setData] = useState<Reading[] | null>(null);
  const [tick, setTick] = useState(0);
  const { readings: manual } = useStore();

  useEffect(() => {
    if (to < Date.now()) return;
    const id = setInterval(() => setTick((x) => x + 1), MIN);
    return () => clearInterval(id);
  }, [to]);

  useEffect(() => {
    let alive = true;
    getSource(patient.sourceId)
      .readings(patient.id, from, to)
      .then((rs) => {
        if (!alive) return;
        const extra = patient.sourceId === 'manual' ? [] : manualReadings(patient.id, from, to);
        setData(extra.length ? [...rs, ...extra].sort((a, b) => a.time - b.time) : rs);
      });
    return () => {
      alive = false;
    };
  }, [patient.id, patient.sourceId, from, to, tick, manual]);

  return data;
}

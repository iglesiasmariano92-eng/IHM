import { useEffect, useState } from 'react';
import type { Patient, Reading } from '../data/types';
import { getSource } from '../sources';
import { MIN } from '../lib/time';

/** Lecturas de un paciente en una ventana; se refresca cada minuto si la ventana llega a "ahora". */
export function useReadings(patient: Patient, from: number, to: number): Reading[] | null {
  const [data, setData] = useState<Reading[] | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (to < Date.now()) return;
    const id = setInterval(() => setTick((x) => x + 1), MIN);
    return () => clearInterval(id);
  }, [to]);

  useEffect(() => {
    let alive = true;
    getSource(patient.sourceId)
      .readings(patient.id, from, to)
      .then((rs) => alive && setData(rs));
    return () => {
      alive = false;
    };
  }, [patient.id, patient.sourceId, from, to, tick]);

  return data;
}

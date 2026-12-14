import { useMemo } from 'react';
import { useApp } from './AppContext';
import { useReadings } from './useReadings';
import { evaluateAlerts, type Alert } from '../lib/alerts';
import { planOn, useStore } from '../data/store';
import { DAY, HOUR, MIN } from '../lib/time';
import type { Reading } from '../data/types';

/** Lecturas recientes (3 h) y avisos activos del paciente elegido. */
export function useAlerts(): { alerts: Alert[]; recent: Reading[] | null } {
  const { patient, ketones, hypo, unit } = useApp();
  const { items } = useStore();
  const now = Math.floor(Date.now() / MIN) * MIN;
  const recent = useReadings(patient, now - 3 * HOUR, now);
  const alerts = useMemo(() => {
    if (!recent) return [];
    const plan = [...planOn(patient.id, now - DAY, items), ...planOn(patient.id, now, items)];
    return evaluateAlerts({ patient, readings: recent, ketones, hypo, plan, now: Date.now(), unit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recent, patient, ketones, hypo, unit, items]);
  return { alerts, recent };
}

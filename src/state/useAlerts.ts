import { useMemo } from 'react';
import { useApp } from './AppContext';
import { useReadings } from './useReadings';
import { evaluateAlerts, type Alert } from '../lib/alerts';
import { demoPlan } from '../data/demo';
import { DAY, HOUR, MIN } from '../lib/time';
import type { Reading } from '../data/types';

/** Lecturas recientes (3 h) y avisos activos del paciente elegido. */
export function useAlerts(): { alerts: Alert[]; recent: Reading[] | null } {
  const { patient, ketones, hypo, unit } = useApp();
  const now = Math.floor(Date.now() / MIN) * MIN;
  const recent = useReadings(patient, now - 3 * HOUR, now);
  const alerts = useMemo(() => {
    if (!recent) return [];
    const plan = [...demoPlan(patient.id, now - DAY), ...demoPlan(patient.id, now)];
    return evaluateAlerts({ patient, readings: recent, ketones, hypo, plan, now: Date.now(), unit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recent, patient, ketones, hypo, unit]);
  return { alerts, recent };
}

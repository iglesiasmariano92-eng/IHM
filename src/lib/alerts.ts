/**
 * Reglas de alerta (ISPAD 2022/2024; ver GLUCLY-SPEC.md, "Contenido médico").
 * Los umbrales salen del perfil del paciente (ISPAD por defecto, editables por su médica).
 * Estas alertas complementan, no reemplazan, las alarmas del sensor.
 */
import type { Activity, HypoEvent, KetoneReading, Patient, PlanItem, Reading } from '../data/types';
import { HYPO_RECHECK_MIN, KETONES } from './ispad';
import { below, type Unit } from './units';
import { sustainedAbove, trendFrom } from './stats';
import { DAY, HOUR, MIN } from './time';

export type Priority = 'urgent' | 'high' | 'medium' | 'low';
export type AlertAction = 'hypo' | 'sick' | 'callTeam' | 'emergency' | 'sensor' | 'supplies';

export type AlertId =
  | 'veryLow' | 'low' | 'hypoRecheck' | 'repeatTreatment' | 'fallingNear'
  | 'checkKetones' | 'ketonesHigh' | 'ketonesEmergency' | 'noData'
  | 'supplyDue' | 'supplyOverdue' | 'nightWatch';

export interface Alert {
  key: string;
  id: AlertId;
  priority: Priority;
  action?: AlertAction;
  /** mgdl: valor de glucosa a mostrar (se formatea en la unidad elegida); k: cetonas; n: minutos o días. */
  vars?: { mgdl?: number; k?: number; n?: number; label?: string; act?: string };
}

export interface AlertInput {
  patient: Patient;
  readings: Reading[];
  ketones: KetoneReading[];
  hypo: HypoEvent | null;
  plan: PlanItem[];
  now: number;
  unit: Unit;
}

const order: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

export function evaluateAlerts({ patient, readings, ketones, hypo, plan, now, unit }: AlertInput): Alert[] {
  const t = patient.targets;
  const out: Alert[] = [];
  const last = readings[readings.length - 1];
  // Con sistema automatizado, la bomba y el sensor ya avisan de bajas y altas: por defecto, Glucly no repite esos avisos.
  const glucoseAlerts = patient.glucoseAlerts ?? patient.therapy !== 'aid';

  // Sin datos del sensor por más de 20 min (no aplica si la familia carga las mediciones a mano).
  if (glucoseAlerts && patient.sourceId !== 'manual' && (!last || now - last.time > 20 * MIN)) {
    out.push({ key: 'noData', id: 'noData', priority: 'medium', action: 'sensor', vars: { n: last ? Math.round((now - last.time) / MIN) : 0 } });
  }

  const fresh = last && now - last.time <= 20 * MIN ? last : null;
  const lastTreatment = hypo && !hypo.resolvedAt ? hypo.treatments[hypo.treatments.length - 1] : undefined;
  const sinceTreatment = lastTreatment !== undefined ? (now - lastTreatment) / MIN : null;

  if (fresh) {
    const isLow = below(fresh.mgdl, t.low, unit);
    if (sinceTreatment !== null && sinceTreatment < HYPO_RECHECK_MIN) {
      // Ya se trató: esperar y volver a medir.
      out.push({ key: 'hypoRecheck', id: 'hypoRecheck', priority: 'high', action: 'hypo', vars: { n: Math.ceil(HYPO_RECHECK_MIN - sinceTreatment) } });
    } else if (isLow && sinceTreatment !== null) {
      out.push({ key: 'repeatTreatment', id: 'repeatTreatment', priority: 'high', action: 'hypo' });
    } else if (!glucoseAlerts) {
      // Sin avisos de glucosa: solo se sigue un tratamiento de baja que la familia ya inició.
    } else if (below(fresh.mgdl, t.veryLow, unit)) {
      out.push({ key: 'veryLow', id: 'veryLow', priority: 'urgent', action: 'hypo', vars: { mgdl: t.veryLow } });
    } else if (isLow) {
      out.push({ key: 'low', id: 'low', priority: 'high', action: 'hypo' });
    } else {
      const trend = trendFrom(readings);
      if ((trend === 'falling' || trend === 'fallingFast') && !below(fresh.mgdl, t.low, unit) && below(fresh.mgdl, 91, 'mgdl')) {
        out.push({ key: 'fallingNear', id: 'fallingNear', priority: 'medium', action: 'hypo', vars: { mgdl: fresh.mgdl } });
      }
    }
  }

  // Cetonas: la medición más reciente de las últimas 12 h.
  const k = [...ketones].filter((x) => now - x.time <= 12 * HOUR).sort((a, b) => b.time - a.time)[0];
  if (k && k.mmol >= KETONES.dka) {
    out.push({ key: 'ketonesEmergency', id: 'ketonesEmergency', priority: 'urgent', action: 'emergency', vars: { k: k.mmol } });
  } else if (k && k.mmol >= KETONES.risk) {
    out.push({ key: 'ketonesHigh', id: 'ketonesHigh', priority: 'high', action: 'callTeam', vars: { k: k.mmol } });
  }

  // Glucosa > 250 durante más de 2 h y sin cetonas medidas en ese lapso.
  const recentKetone = ketones.some((x) => now - x.time <= 2 * HOUR);
  if (!recentKetone && sustainedAbove(readings, t.veryHigh, 2)) {
    out.push({ key: 'checkKetones', id: 'checkKetones', priority: 'medium', action: 'sick', vars: { mgdl: t.veryHigh } });
  }

  // Botiquín: vencimientos y cambios dentro de 7 días.
  for (const s of patient.supplies) {
    const days = Math.ceil((s.due - now) / DAY);
    if (days < 0) out.push({ key: `supply:${s.id}`, id: 'supplyOverdue', priority: 'low', action: 'supplies', vars: { label: s.label } });
    else if (days <= 7) out.push({ key: `supply:${s.id}`, id: 'supplyDue', priority: 'low', action: 'supplies', vars: { label: s.label, n: days } });
  }

  // Noche después de mucho deporte: el riesgo de baja sigue alto hasta 24 h.
  const longEffort = plan.find(
    (p): p is Activity => p.kind === 'activity' && p.intensity !== 'low' && p.minutes >= 45 &&
      p.time + p.minutes * MIN <= now && now - p.time <= DAY
  );
  if (longEffort) out.push({ key: 'nightWatch', id: 'nightWatch', priority: 'low', vars: { act: longEffort.title } });

  return out.sort((a, b) => order[a.priority] - order[b.priority]);
}

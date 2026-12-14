/**
 * Unidades de glucosa. Los datos se guardan siempre en mg/dL y se convierten solo al mostrarlos.
 * mmol/L = mg/dL ÷ 18,016. Se redondea a enteros en mg/dL y a un decimal en mmol/L.
 * Los umbrales se definen por separado en cada unidad (70 mg/dL = 3,9 mmol/L) para que las
 * alertas no salten con valores distintos según la unidad.
 */
export type Unit = 'mgdl' | 'mmol';

export const MGDL_PER_MMOL = 18.016;

/** Equivalencias de umbrales clínicos usadas por ISPAD. */
const THRESHOLDS_MMOL: Record<number, number> = {
  54: 3.0, 70: 3.9, 80: 4.4, 90: 5.0, 126: 7.0, 140: 7.8, 144: 8.0, 180: 10.0, 200: 11.1, 250: 13.9, 270: 15.0
};

export function toUnit(mgdl: number, unit: Unit): number {
  return unit === 'mgdl' ? Math.round(mgdl) : Math.round((mgdl / MGDL_PER_MMOL) * 10) / 10;
}

/** Un umbral expresado en la unidad elegida (usa la equivalencia clínica si existe). */
export function threshold(mgdl: number, unit: Unit): number {
  if (unit === 'mgdl') return mgdl;
  return THRESHOLDS_MMOL[mgdl] ?? toUnit(mgdl, 'mmol');
}

/** Compara una lectura con un umbral en la unidad que ve la familia. */
export function below(mgdl: number, thresholdMgdl: number, unit: Unit): boolean {
  return toUnit(mgdl, unit) < threshold(thresholdMgdl, unit);
}

export function above(mgdl: number, thresholdMgdl: number, unit: Unit): boolean {
  return toUnit(mgdl, unit) > threshold(thresholdMgdl, unit);
}

export function unitLabel(unit: Unit): string {
  return unit === 'mgdl' ? 'mg/dL' : 'mmol/L';
}

export function fmtGlucose(mgdl: number, unit: Unit, locale: string): string {
  const v = toUnit(mgdl, unit);
  return unit === 'mgdl' ? String(v) : v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function fmtThreshold(mgdl: number, unit: Unit, locale: string): string {
  const v = threshold(mgdl, unit);
  return unit === 'mgdl' ? String(v) : v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

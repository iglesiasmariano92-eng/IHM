import { describe, expect, it } from 'vitest';
import { below, fmtGlucose, threshold, toUnit } from '../src/lib/units';

describe('unidades', () => {
  it('convierte a mmol/L con un decimal', () => {
    expect(toUnit(180, 'mmol')).toBe(10);
    expect(toUnit(100, 'mmol')).toBe(5.6);
    expect(toUnit(115.4, 'mgdl')).toBe(115);
  });
  it('usa las equivalencias clínicas para los umbrales', () => {
    expect(threshold(70, 'mmol')).toBe(3.9);
    expect(threshold(54, 'mmol')).toBe(3.0);
    expect(threshold(250, 'mmol')).toBe(13.9);
  });
  it('compara contra el umbral en la unidad elegida', () => {
    // 70 mg/dL = 3,89 → se muestra 3,9 y no debe contar como baja en ninguna unidad.
    expect(below(70, 70, 'mgdl')).toBe(false);
    expect(below(70, 70, 'mmol')).toBe(false);
    expect(below(69, 70, 'mgdl')).toBe(true);
    expect(below(68, 70, 'mmol')).toBe(true);
  });
  it('formatea según el idioma', () => {
    expect(fmtGlucose(100, 'mmol', 'es-AR')).toBe('5,6');
    expect(fmtGlucose(100, 'mmol', 'en-GB')).toBe('5.6');
  });
});

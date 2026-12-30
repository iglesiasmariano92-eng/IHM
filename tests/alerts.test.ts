import { describe, expect, it } from 'vitest';
import { evaluateAlerts, type AlertInput } from '../src/lib/alerts';
import { demoPatients } from '../src/data/demo';
import { exerciseAdvice } from '../src/lib/exercise';
import type { Reading } from '../src/data/types';

const MIN = 60_000;
const NOW = Date.UTC(2026, 11, 14, 15, 0);
const patient = { ...demoPatients[0], supplies: [] };
const ending = (vals: number[]): Reading[] => vals.map((mgdl, i) => ({ time: NOW - (vals.length - 1 - i) * 5 * MIN, mgdl }));
const run = (p: Partial<AlertInput>) =>
  evaluateAlerts({ patient, readings: ending([120, 120, 120, 120]), ketones: [], hypo: null, plan: [], now: NOW, unit: 'mgdl', ...p }).map((a) => a.id);

describe('reglas de alerta', () => {
  it('sin avisos con glucosa en rango', () => {
    expect(run({})).toEqual([]);
  });
  it('baja y muy baja', () => {
    expect(run({ readings: ending([90, 80, 72, 65]) })).toEqual(['low']);
    expect(run({ readings: ending([70, 60, 55, 50]) })).toEqual(['veryLow']);
  });
  it('después de tratar: esperar 15 min y, si sigue baja, repetir', () => {
    const hypo = { id: 'h', patientId: patient.id, start: NOW - 5 * MIN, mgdl: 62, treatments: [NOW - 5 * MIN] };
    expect(run({ readings: ending([70, 65, 63, 62]), hypo })).toEqual(['hypoRecheck']);
    const later = { ...hypo, treatments: [NOW - 16 * MIN] };
    expect(run({ readings: ending([70, 65, 63, 62]), hypo: later })).toEqual(['repeatTreatment']);
  });
  it('caída rápida cerca de 80', () => {
    expect(run({ readings: ending([110, 100, 92, 84]) })).toEqual(['fallingNear']);
  });
  it('cetonas', () => {
    expect(run({ ketones: [{ time: NOW - 10 * MIN, mmol: 1.6 }] })).toEqual(['ketonesHigh']);
    expect(run({ ketones: [{ time: NOW - 10 * MIN, mmol: 3.2 }] })).toEqual(['ketonesEmergency']);
    expect(run({ ketones: [{ time: NOW - 10 * MIN, mmol: 0.4 }] })).toEqual([]);
  });
  it('pide medir cetonas tras más de 2 h por encima de 250', () => {
    expect(run({ readings: ending(Array(26).fill(270)) })).toEqual(['checkKetones']);
    expect(run({ readings: ending(Array(26).fill(270)), ketones: [{ time: NOW - 30 * MIN, mmol: 0.3 }] })).toEqual([]);
  });
  it('sin datos del sensor por más de 20 min', () => {
    const old = ending([120, 120]).map((r) => ({ ...r, time: r.time - 30 * MIN }));
    expect(run({ readings: old })).toEqual(['noData']);
  });
  it('recordatorios del botiquín', () => {
    const p = { ...patient, supplies: [{ id: 'g', kind: 'glucagon' as const, label: 'Glucagón', due: NOW + 3 * 86_400_000 }] };
    expect(run({ patient: p })).toEqual(['supplyDue']);
  });
  it('ordena por prioridad', () => {
    const ids = run({ readings: ending([70, 60, 55, 50]), ketones: [{ time: NOW, mmol: 1.6 }] });
    expect(ids).toEqual(['veryLow', 'ketonesHigh']);
  });
});

describe('antes del ejercicio', () => {
  it('sigue la tabla de ISPAD', () => {
    expect(exerciseAdvice(85, null, 'mgdl')).toBe('eat');
    expect(exerciseAdvice(110, null, 'mgdl')).toBe('between');
    expect(exerciseAdvice(150, null, 'mgdl')).toBe('ideal');
    expect(exerciseAdvice(200, null, 'mgdl')).toBe('aboveIdeal');
    expect(exerciseAdvice(290, null, 'mgdl')).toBe('measureKetones');
    expect(exerciseAdvice(290, 0.3, 'mgdl')).toBe('onlyMild');
    expect(exerciseAdvice(150, 0.8, 'mgdl')).toBe('ketonesMild');
    expect(exerciseAdvice(150, 1.5, 'mgdl')).toBe('ketonesHigh');
  });
});

describe('avisos con sistema automatizado', () => {
  it('no repite los avisos de glucosa de la bomba, salvo que se activen', async () => {
    const { evaluateAlerts } = await import('../src/lib/alerts');
    const now = Date.now();
    const readings = [{ time: now - 10 * 60000, mgdl: 60 }, { time: now - 5 * 60000, mgdl: 58 }];
    const base = { ...patient, therapy: 'aid' as const };
    const ids = (p: typeof base) => evaluateAlerts({ patient: p, readings, ketones: [], hypo: null, plan: [], now, unit: 'mgdl' }).map((a) => a.id);
    expect(ids(base)).not.toContain('low');
    expect(ids({ ...base, glucoseAlerts: true })).toContain('low');
  });
});

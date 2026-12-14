/**
 * Datos de la familia, guardados en el dispositivo (IndexedDB). La primera vez se cargan los
 * pacientes y el plan de demo. Las lecturas de glucosa manuales se suman a las del sensor.
 */
import { useSyncExternalStore } from 'react';
import type { Activity, Meal, Note, Patient, PlanItem, Reading } from './types';
import { demoPatients, demoPlan } from './demo';
import { getAll, put, putMany, remove } from './db';
import { DAY, startOfDay } from '../lib/time';
import { ISPAD_TARGETS } from '../lib/ispad';

export type Item = PlanItem | Note;

export interface ManualReading extends Reading {
  id: string;
  patientId: string;
  source: 'manual';
}

interface State {
  ready: boolean;
  patients: Patient[];
  items: Item[];
  readings: ManualReading[];
}

let state: State = { ready: false, patients: [], items: [], readings: [] };
let version = 0;
const listeners = new Set<() => void>();

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  version++;
  listeners.forEach((l) => l());
}

export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Carga inicial. Si no hay nada guardado, siembra los datos de demo (de ayer a dentro de 5 días). */
export async function initStore(): Promise<void> {
  if (state.ready) return;
  let [patients, items, readings] = await Promise.all([
    getAll<Patient>('patients'), getAll<Item>('items'), getAll<ManualReading>('readings')
  ]);
  if (!patients.length) {
    patients = demoPatients;
    const today = startOfDay(Date.now());
    items = patients.flatMap((p) => Array.from({ length: 7 }, (_, i) => demoPlan(p.id, today + (i - 1) * DAY)).flat());
    await putMany('patients', patients);
    await putMany('items', items);
  }
  // Migración: la paciente de demo pasó a ser María Paz, con el rango de su médica (70–170).
  const old = patients.find((p) => p.id === 'martina' && p.name === 'Martina');
  if (old) {
    const fixed = { ...old, name: 'María Paz', targets: { ...old.targets, high: old.targets.high === 180 ? 170 : old.targets.high } };
    patients = patients.map((p) => (p === old ? fixed : p));
    await put('patients', fixed);
  }
  emit({ ready: true, patients, items, readings });
}

export function getState(): State {
  return state;
}

export function useStore(): State {
  useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => version
  );
  return state;
}

// ---- Pacientes ----

export function newPatient(name: string): Patient {
  return {
    id: uid('p'), name, age: 10, targets: { ...ISPAD_TARGETS }, carbGoal: 200, therapy: 'pens',
    hypoPlan: { fastCarbsG: 0, foods: '' },
    glucagon: { kind: 'nasal', dose: '', locations: '' },
    emergencyNumber: '112', diabetesTeamPhone: '', supplies: [],
    sourceId: 'manual', sensorLabel: ''
  };
}

export async function savePatient(p: Patient): Promise<void> {
  const exists = state.patients.some((x) => x.id === p.id);
  emit({ patients: exists ? state.patients.map((x) => (x.id === p.id ? p : x)) : [...state.patients, p] });
  await put('patients', p);
}

export async function deletePatient(id: string): Promise<void> {
  if (state.patients.length <= 1) return;
  const items = state.items.filter((i) => i.patientId === id);
  const readings = state.readings.filter((r) => r.patientId === id);
  emit({
    patients: state.patients.filter((p) => p.id !== id),
    items: state.items.filter((i) => i.patientId !== id),
    readings: state.readings.filter((r) => r.patientId !== id)
  });
  await remove('patients', id);
  await Promise.all([...items.map((i) => remove('items', i.id)), ...readings.map((r) => remove('readings', r.id))]);
}

// ---- Plan, registro y notas ----

export function itemsOn(patientId: string, day: number, items = state.items): Item[] {
  const d0 = startOfDay(day);
  return items
    .filter((i) => i.patientId === patientId && i.time >= d0 && i.time < d0 + DAY)
    .sort((a, b) => a.time - b.time);
}

export function planOn(patientId: string, day: number, items = state.items): PlanItem[] {
  return itemsOn(patientId, day, items).filter((i): i is Meal | Activity => i.kind !== 'note');
}

export async function saveItem(item: Item): Promise<void> {
  const exists = state.items.some((x) => x.id === item.id);
  emit({ items: exists ? state.items.map((x) => (x.id === item.id ? item : x)) : [...state.items, item] });
  await put('items', item);
}

export async function deleteItem(id: string): Promise<void> {
  emit({ items: state.items.filter((x) => x.id !== id) });
  await remove('items', id);
}

/** Copia las comidas y actividades de un día a otro, a la misma hora. */
export function copyDayItems(items: PlanItem[], toDay: number): PlanItem[] {
  return items.map((i) => {
    const offset = i.time - startOfDay(i.time);
    return { ...i, id: uid('i'), time: startOfDay(toDay) + offset };
  });
}

export async function copyDay(patientId: string, fromDay: number, toDay: number): Promise<void> {
  const copies = copyDayItems(planOn(patientId, fromDay), toDay);
  emit({ items: [...state.items, ...copies] });
  await putMany('items', copies);
}

// ---- Lecturas manuales (pinchazo en el dedo) ----

export function manualReadings(patientId: string, from: number, to: number): ManualReading[] {
  return state.readings.filter((r) => r.patientId === patientId && r.time >= from && r.time <= to);
}

export async function addReading(patientId: string, mgdl: number, time: number): Promise<void> {
  const r: ManualReading = { id: uid('r'), patientId, mgdl: Math.round(mgdl), time, source: 'manual' };
  emit({ readings: [...state.readings, r] });
  await put('readings', r);
}

export async function deleteReading(id: string): Promise<void> {
  emit({ readings: state.readings.filter((r) => r.id !== id) });
  await remove('readings', id);
}

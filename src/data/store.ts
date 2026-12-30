/**
 * Datos de la familia, guardados en el dispositivo (IndexedDB). La primera vez la familia elige
 * empezar con sus datos o ver la demo (pacientes y plan inventados). Las lecturas de glucosa manuales se suman a las del sensor.
 */
import { useSyncExternalStore } from 'react';
import type { Activity, Meal, Note, Patient, PlanItem, Product, Reading } from './types';
import { demoPatients, demoPlan } from './demo';
import { clear, getAll, put, putMany, remove } from './db';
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
  products: Product[];
}

let state: State = { ready: false, patients: [], items: [], readings: [], products: [] };
let version = 0;
const listeners = new Set<() => void>();

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  version++;
  listeners.forEach((l) => l());
}

export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Carga inicial. Si no hay nada guardado, la app muestra la bienvenida (ver Welcome). */
export async function initStore(): Promise<void> {
  if (state.ready) return;
  let [patients, items, readings, products] = await Promise.all([
    getAll<Patient>('patients'), getAll<Item>('items'), getAll<ManualReading>('readings'), getAll<Product>('products')
  ]);
  // Migración: si quedaron pacientes de demo de una versión anterior, se reemplazan por los actuales.
  const stale = patients.filter((p) => isDemo(p) && !demoPatients.some((d) => d.id === p.id));
  if (stale.length) {
    const ids = new Set(stale.map((p) => p.id));
    const oldItems = items.filter((i) => ids.has(i.patientId));
    patients = patients.filter((p) => !ids.has(p.id));
    items = items.filter((i) => !ids.has(i.patientId));
    await Promise.all([...stale.map((p) => remove('patients', p.id)), ...oldItems.map((i) => remove('items', i.id))]);
    state = { ...state, patients, items };
    await seedDemo();
    ({ patients, items } = state);
  }
  emit({ ready: true, patients, items, readings, products });
  // Pide al navegador que no borre los datos por falta de espacio o de uso (Safari los borra a los 7 días si no está instalada).
  navigator.storage?.persist?.().catch(() => undefined);
}

/** Carga los pacientes y el plan de demo (de ayer a dentro de 5 días). */
export async function seedDemo(): Promise<void> {
  const fresh = demoPatients.filter((d) => !state.patients.some((p) => p.id === d.id));
  const today = startOfDay(Date.now());
  const items = fresh.flatMap((p) => Array.from({ length: 7 }, (_, i) => demoPlan(p.id, today + (i - 1) * DAY)).flat());
  emit({ patients: [...state.patients, ...fresh], items: [...state.items, ...items] });
  await putMany('patients', fresh);
  await putMany('items', items);
}

export const isDemo = (p: Patient) => p.sourceId === 'demo';

/** Borra los pacientes de demo (y su plan) cuando ya hay al menos un paciente real. */
export async function removeDemoPatients(): Promise<void> {
  const demo = state.patients.filter(isDemo);
  if (demo.length === state.patients.length) return;
  for (const p of demo) await deletePatient(p.id);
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

// ---- Productos (código de barras o cargados a mano) ----

export async function saveProduct(p: Product): Promise<void> {
  const exists = state.products.some((x) => x.id === p.id);
  emit({ products: exists ? state.products.map((x) => (x.id === p.id ? p : x)) : [...state.products, p] });
  await put('products', p);
}

export async function deleteProduct(id: string): Promise<void> {
  emit({ products: state.products.filter((x) => x.id !== id) });
  await remove('products', id);
}

// ---- Copia de seguridad ----

/** Lo que se guarda en localStorage y también va en la copia (preferencias, cetonas y bajas). */
const LOCAL_KEYS = ['patient', 'theme', 'lang', 'unit', 'ketones', 'hypos'];

export interface Backup {
  app: 'glucly';
  version: 1;
  createdAt: number;
  patients: Patient[];
  items: Item[];
  readings: ManualReading[];
  products: Product[];
  local: Record<string, string>;
}

export function exportBackup(): Backup {
  const local: Record<string, string> = {};
  for (const k of LOCAL_KEYS) {
    const v = localStorage.getItem(`glucly.${k}`);
    if (v != null) local[k] = v;
  }
  const { patients, items, readings, products } = state;
  return { app: 'glucly', version: 1, createdAt: Date.now(), patients, items, readings, products, local };
}

export function parseBackup(text: string): Backup | null {
  try {
    const b = JSON.parse(text) as Partial<Backup>;
    if (b.app !== 'glucly' || !Array.isArray(b.patients) || !b.patients.length) return null;
    return {
      app: 'glucly', version: 1, createdAt: Number(b.createdAt) || 0, patients: b.patients,
      items: Array.isArray(b.items) ? b.items : [], readings: Array.isArray(b.readings) ? b.readings : [],
      products: Array.isArray(b.products) ? b.products : [], local: b.local && typeof b.local === 'object' ? b.local : {}
    };
  } catch {
    return null;
  }
}

/** Reemplaza todo lo guardado en este dispositivo por la copia. */
export async function importBackup(b: Backup): Promise<void> {
  await Promise.all((['patients', 'items', 'readings', 'products'] as const).map((s) => clear(s)));
  await putMany('patients', b.patients);
  await putMany('items', b.items);
  await putMany('readings', b.readings);
  await putMany('products', b.products);
  for (const k of LOCAL_KEYS) {
    if (b.local[k] != null) localStorage.setItem(`glucly.${k}`, String(b.local[k]));
  }
}

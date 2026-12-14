import type { Activity, Meal, Patient, PlanItem } from './types';
import { at, DAY, startOfDay } from '../lib/time';

/**
 * Datos de demostración. Los rangos y metas son ejemplos: en uso real los carga la
 * familia según lo que indica su médica.
 */
export const demoPatients: Patient[] = [
  { id: 'martina', name: 'Martina', age: 9, rangeLow: 70, rangeHigh: 180, carbGoal: 200, sourceId: 'demo', sensorLabel: 'FreeStyle Libre' },
  { id: 'tomas', name: 'Tomás', age: 14, rangeLow: 70, rangeHigh: 180, carbGoal: 240, sourceId: 'demo', sensorLabel: 'Dexcom G7' }
];

type Tpl =
  | { k: 'meal'; h: number; m: number; slot: Meal['slot']; title: string; foods: string; carbs: number }
  | { k: 'act'; h: number; m: number; title: string; minutes: number; intensity: Activity['intensity'] };

const weekday: Tpl[] = [
  { k: 'meal', h: 7, m: 30, slot: 'breakfast', title: 'Desayuno', foods: 'Leche con avena y banana', carbs: 42 },
  { k: 'meal', h: 10, m: 0, slot: 'snack', title: 'Colación en la escuela', foods: 'Manzana chica', carbs: 15 },
  { k: 'act', h: 10, m: 15, title: 'Recreo activo', minutes: 30, intensity: 'low' },
  { k: 'meal', h: 13, m: 0, slot: 'lunch', title: 'Almuerzo', foods: 'Arroz, pollo y ensalada', carbs: 48 },
  { k: 'meal', h: 17, m: 30, slot: 'afternoon', title: 'Merienda', foods: 'Yogur con frutillas', carbs: 18 },
  { k: 'act', h: 18, m: 30, title: 'Natación', minutes: 45, intensity: 'medium' },
  { k: 'meal', h: 20, m: 30, slot: 'dinner', title: 'Cena', foods: 'Fideos con verduras', carbs: 45 }
];

const weekend: Tpl[] = [
  { k: 'meal', h: 9, m: 0, slot: 'breakfast', title: 'Desayuno', foods: 'Tostadas con queso y fruta', carbs: 38 },
  { k: 'act', h: 11, m: 0, title: 'Bici en el parque', minutes: 60, intensity: 'medium' },
  { k: 'meal', h: 13, m: 30, slot: 'lunch', title: 'Almuerzo', foods: 'Milanesa con puré', carbs: 50 },
  { k: 'meal', h: 17, m: 30, slot: 'afternoon', title: 'Merienda', foods: 'Licuado de banana', carbs: 28 },
  { k: 'meal', h: 21, m: 0, slot: 'dinner', title: 'Cena', foods: 'Tarta de verduras', carbs: 40 }
];

export function demoPlan(patientId: string, day: number): PlanItem[] {
  const dow = new Date(day).getDay();
  const tpl = dow === 0 || dow === 6 ? weekend : weekday;
  const key = startOfDay(day);
  return tpl.map((x, i) => {
    const id = `${patientId}-${key}-${i}`;
    const time = at(day, x.h, x.m);
    return x.k === 'meal'
      ? { id, kind: 'meal', patientId, time, slot: x.slot, title: x.title, foods: x.foods, carbs: x.carbs }
      : { id, kind: 'activity', patientId, time, title: x.title, minutes: x.minutes, intensity: x.intensity };
  });
}

export function demoDays(count: number, from = Date.now()): number[] {
  const d0 = startOfDay(from);
  return Array.from({ length: count }, (_, i) => d0 + i * DAY);
}

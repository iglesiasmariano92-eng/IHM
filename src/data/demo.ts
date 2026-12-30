import type { Activity, Meal, Patient, PlanItem } from './types';
import { at, DAY, startOfDay } from '../lib/time';
import { ISPAD_TARGETS } from '../lib/ispad';

/**
 * Datos de demostración. Los rangos y metas son ejemplos: en uso real los carga la
 * familia según lo que indica su médica.
 */
const inDays = (n: number) => startOfDay(Date.now()) + n * DAY;

/** Tres pacientes inventados: dos chicos que dependen de sus padres y un joven de 18 años autónomo. */
export const demoPatients: Patient[] = [
  {
    id: 'demo7', name: 'Valentina', age: 7, weightKg: 23,
    targets: { ...ISPAD_TARGETS }, carbGoal: 170, therapy: 'pens',
    hypoPlan: { fastCarbsG: 7, foods: 'Jugo de naranja (70 ml) o 2 tabletas de glucosa' },
    glucagon: { kind: 'nasal', dose: '3 mg (1 dispositivo)', locations: 'Casa, escuela y mochila' },
    emergencyNumber: '107', diabetesTeamPhone: '+54 11 0000-0000',
    supplies: [
      { id: 'v1', kind: 'glucagon', label: 'Glucagón nasal (escuela)', due: inDays(5) },
      { id: 'v2', kind: 'sensor', label: 'Cambio de sensor', due: inDays(2) },
      { id: 'v3', kind: 'insulin', label: 'Lapicera abierta', due: inDays(18) }
    ],
    contacts: [
      { id: 'vc1', relation: 'Mamá', name: 'Carolina', phone: '+54 11 0000-0001' },
      { id: 'vc2', relation: 'Papá', name: 'Martín', phone: '+54 11 0000-0002' }
    ],
    sourceId: 'demo', sensorLabel: 'FreeStyle Libre'
  },
  {
    id: 'demo10', name: 'Sofía', age: 10, weightKg: 32,
    targets: { ...ISPAD_TARGETS }, carbGoal: 200, therapy: 'pens',
    hypoPlan: { fastCarbsG: 10, foods: 'Jugo de naranja (100 ml) o 3 tabletas de glucosa' },
    glucagon: { kind: 'nasal', dose: '3 mg (1 dispositivo)', locations: 'Casa, escuela y mochila' },
    emergencyNumber: '107', diabetesTeamPhone: '+54 11 0000-0000',
    supplies: [
      { id: 's1', kind: 'glucagon', label: 'Glucagón nasal (escuela)', due: inDays(40) },
      { id: 's2', kind: 'sensor', label: 'Cambio de sensor', due: inDays(6) },
      { id: 's4', kind: 'ketoneStrips', label: 'Tiras de cetonas', due: inDays(120) }
    ],
    contacts: [
      { id: 'sc1', relation: 'Mamá', name: 'Laura', phone: '+54 11 0000-0003' },
      { id: 'sc2', relation: 'Papá', name: 'Diego', phone: '+54 11 0000-0004' }
    ],
    sourceId: 'demo', sensorLabel: 'Dexcom G7'
  },
  {
    id: 'demo18', name: 'Tomás', age: 18, weightKg: 70,
    targets: { ...ISPAD_TARGETS }, carbGoal: 260, therapy: 'aid',
    hypoPlan: { fastCarbsG: 15, foods: 'Gel de glucosa o gaseosa con azúcar (150 ml)', aidFastCarbsG: 8 },
    glucagon: { kind: 'nasal', dose: '3 mg (1 dispositivo)', locations: 'Casa y mochila' },
    emergencyNumber: '107', diabetesTeamPhone: '+54 11 0000-0000',
    supplies: [
      { id: 't1', kind: 'catheter', label: 'Cambio de pod', due: inDays(1) },
      { id: 't2', kind: 'glucagon', label: 'Glucagón (mochila)', due: inDays(200) }
    ],
    contacts: [{ id: 'tc1', relation: 'Mamá', name: 'Inés', phone: '+54 11 0000-0005' }],
    sourceId: 'demo', sensorLabel: 'Dexcom G7'
  }
];

type Tpl =
  | { k: 'meal'; h: number; m: number; slot: Meal['slot']; title: string; foods: string; carbs: number }
  | { k: 'act'; h: number; m: number; title: string; minutes: number; intensity: Activity['intensity']; type: Activity['type'] };

const weekday: Tpl[] = [
  { k: 'meal', h: 7, m: 30, slot: 'breakfast', title: 'Desayuno', foods: 'Leche con avena y banana', carbs: 42 },
  { k: 'meal', h: 10, m: 0, slot: 'snack', title: 'Colación en la escuela', foods: 'Manzana chica', carbs: 15 },
  { k: 'act', h: 10, m: 15, title: 'Recreo activo', minutes: 30, intensity: 'low', type: 'mixed' },
  { k: 'meal', h: 13, m: 0, slot: 'lunch', title: 'Almuerzo', foods: 'Arroz, pollo y ensalada', carbs: 48 },
  { k: 'meal', h: 17, m: 30, slot: 'afternoon', title: 'Merienda', foods: 'Yogur con frutillas', carbs: 18 },
  { k: 'act', h: 18, m: 30, title: 'Natación', minutes: 45, intensity: 'medium', type: 'aerobic' },
  { k: 'meal', h: 20, m: 30, slot: 'dinner', title: 'Cena', foods: 'Fideos con verduras', carbs: 45 }
];

const weekend: Tpl[] = [
  { k: 'meal', h: 9, m: 0, slot: 'breakfast', title: 'Desayuno', foods: 'Tostadas con queso y fruta', carbs: 38 },
  { k: 'act', h: 11, m: 0, title: 'Bici en el parque', minutes: 60, intensity: 'medium', type: 'aerobic' },
  { k: 'meal', h: 13, m: 30, slot: 'lunch', title: 'Almuerzo', foods: 'Milanesa con puré', carbs: 50 },
  { k: 'meal', h: 17, m: 30, slot: 'afternoon', title: 'Merienda', foods: 'Licuado de banana', carbs: 28 },
  { k: 'meal', h: 21, m: 0, slot: 'dinner', title: 'Cena', foods: 'Tarta de verduras', carbs: 40 }
];

// Tomás (18): facultad, gimnasio y salidas.
const adultWeekday: Tpl[] = [
  { k: 'meal', h: 8, m: 0, slot: 'breakfast', title: 'Desayuno', foods: 'Tostadas integrales con huevo y café con leche', carbs: 45 },
  { k: 'meal', h: 13, m: 30, slot: 'lunch', title: 'Almuerzo en la facultad', foods: 'Wrap de pollo y una fruta', carbs: 60 },
  { k: 'meal', h: 17, m: 30, slot: 'afternoon', title: 'Merienda', foods: 'Yogur con granola', carbs: 30 },
  { k: 'act', h: 19, m: 0, title: 'Gimnasio (pesas)', minutes: 60, intensity: 'high', type: 'mixed' },
  { k: 'meal', h: 21, m: 0, slot: 'dinner', title: 'Cena', foods: 'Arroz con carne y verduras', carbs: 70 }
];

const adultWeekend: Tpl[] = [
  { k: 'meal', h: 11, m: 0, slot: 'breakfast', title: 'Desayuno tarde', foods: 'Medialunas y café con leche', carbs: 55 },
  { k: 'act', h: 12, m: 30, title: 'Fútbol con amigos', minutes: 90, intensity: 'high', type: 'mixed' },
  { k: 'meal', h: 15, m: 0, slot: 'lunch', title: 'Almuerzo', foods: 'Hamburguesa con papas', carbs: 80 },
  { k: 'meal', h: 22, m: 0, slot: 'dinner', title: 'Cena con amigos', foods: 'Pizza (3 porciones)', carbs: 90 }
];

export function demoPlan(patientId: string, day: number): PlanItem[] {
  const dow = new Date(day).getDay();
  const we = dow === 0 || dow === 6;
  const adult = patientId === 'demo18';
  const tpl = adult ? (we ? adultWeekend : adultWeekday) : we ? weekend : weekday;
  const key = startOfDay(day);
  return tpl.map((x, i) => {
    const id = `${patientId}-${key}-${i}`;
    const time = at(day, x.h, x.m);
    return x.k === 'meal'
      ? { id, kind: 'meal', patientId, time, slot: x.slot, title: x.title, foods: x.foods, carbs: x.carbs }
      : { id, kind: 'activity', patientId, time, title: x.title, minutes: x.minutes, intensity: x.intensity, type: x.type };
  });
}

export function demoDays(count: number, from = Date.now()): number[] {
  const d0 = startOfDay(from);
  return Array.from({ length: count }, (_, i) => d0 + i * DAY);
}

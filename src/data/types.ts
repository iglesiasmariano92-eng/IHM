/**
 * Modelo de datos de Glucly.
 * Regla de seguridad: no hay ningún campo de dosis de insulina. Los rangos y la meta
 * de hidratos los carga la familia según lo que indica su médica.
 */

export type Trend = 'risingFast' | 'rising' | 'steady' | 'falling' | 'fallingFast' | 'unknown';

export interface Patient {
  id: string;
  name: string;
  age: number;
  /** Rango objetivo indicado por su médica (mg/dL). */
  rangeLow: number;
  rangeHigh: number;
  /** Meta diaria de hidratos indicada por su médica (g). */
  carbGoal: number;
  /** Fuente de glucosa configurada (id de GlucoseSource). */
  sourceId: string;
  sensorLabel: string;
}

export interface Reading {
  time: number; // epoch ms
  mgdl: number;
  trend?: Trend;
}

export type MealSlot = 'breakfast' | 'snack' | 'lunch' | 'afternoon' | 'dinner';
export type Intensity = 'low' | 'medium' | 'high';

export interface Meal {
  id: string;
  kind: 'meal';
  patientId: string;
  time: number;
  slot: MealSlot;
  title: string;
  foods: string;
  carbs: number; // g de HC (orientativo si viene de una estimación)
  photo?: string;
}

export interface Activity {
  id: string;
  kind: 'activity';
  patientId: string;
  time: number;
  title: string;
  minutes: number;
  intensity: Intensity;
}

export interface Note {
  id: string;
  kind: 'note';
  patientId: string;
  time: number;
  text: string;
}

export type PlanItem = Meal | Activity;

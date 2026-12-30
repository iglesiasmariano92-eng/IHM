/**
 * Modelo de datos de Glucly.
 * Regla de seguridad: la app no calcula ni sugiere dosis de insulina. Solo registra lo que la
 * familia ya aplicó (InsulinDose), cargado a mano, para que los cuidadores no repitan una dosis.
 * Los rangos, la meta de hidratos, el plan para bajas y el de glucagón los carga la familia
 * según lo que indica su médica. Las lecturas se guardan siempre en mg/dL.
 */

export type Trend = 'risingFast' | 'rising' | 'steady' | 'falling' | 'fallingFast' | 'unknown';

/** Objetivos glucémicos (mg/dL y %). Por defecto, los de ISPAD; editables por su médica. */
export interface Targets {
  low: number;
  high: number;
  veryLow: number;
  veryHigh: number;
  tirGoal: number;
  tbrGoal: number;
  tbr54Goal: number;
  tarGoal: number;
  tar250Goal: number;
  cvGoal: number;
}

export type Therapy = 'pens' | 'pump' | 'aid';

/** Lo que indicó su médica para tratar una baja. La app solo lo muestra. */
export interface HypoPlan {
  fastCarbsG: number;
  foods: string;
  /** Con sistema automatizado en modo automático suele bastar menos. */
  aidFastCarbsG?: number;
}

/** Lo que indicó su médica sobre el glucagón. La app solo lo muestra. */
export interface GlucagonPlan {
  kind: 'injectable' | 'nasal';
  dose: string;
  locations: string;
}

export type SupplyKind = 'glucagon' | 'insulin' | 'sensor' | 'catheter' | 'ketoneStrips';

/** Botiquín: vencimientos y cambios pendientes. */
export interface Supply {
  id: string;
  kind: SupplyKind;
  label: string;
  /** Vencimiento o fecha del próximo cambio (epoch ms). */
  due: number;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  weightKg?: number;
  targets: Targets;
  /** Meta diaria de hidratos indicada por su médica (g). */
  carbGoal: number;
  therapy: Therapy;
  hypoPlan: HypoPlan;
  glucagon: GlucagonPlan;
  /** Número de emergencias local (112 en Europa). */
  emergencyNumber: string;
  diabetesTeamPhone: string;
  supplies: Supply[];
  /** Foto para la ficha de cuidadores (JPEG chico, data URL). */
  photo?: string;
  /** Contactos de la familia para la ficha (mamá, papá, abuela…). */
  contacts?: Contact[];
  /** Quién maneja la diabetes día a día: la familia o el propio paciente. Por defecto, desde los 16 años, el paciente. */
  selfManaged?: boolean;
  /** Avisos de glucosa de Glucly. Por defecto apagados con sistema automatizado (la bomba y el sensor ya avisan). */
  glucoseAlerts?: boolean;
  /** Fuente de glucosa configurada (id de GlucoseSource). */
  sourceId: string;
  sensorLabel: string;
}

export interface Reading {
  time: number; // epoch ms
  mgdl: number;
  trend?: Trend;
}

export interface KetoneReading {
  time: number;
  mmol: number; // cetonas en sangre, siempre en mmol/L
}

export type HypoCause = 'exercise' | 'lessFood' | 'delayedMeal' | 'night' | 'other' | 'unknown';

/** Episodio de baja registrado por la familia. */
export interface HypoEvent {
  id: string;
  patientId: string;
  start: number;
  mgdl: number;
  /** Momentos en que se dio azúcar rápido. */
  treatments: number[];
  resolvedAt?: number;
  cause?: HypoCause;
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
  /** Aeróbico (correr, nadar, bici) suele bajar la glucosa; esfuerzos cortos e intensos pueden subirla. */
  type: 'aerobic' | 'anaerobic' | 'mixed';
}

export interface Note {
  id: string;
  kind: 'note';
  patientId: string;
  time: number;
  text: string;
}

export type PlanItem = Meal | Activity;

/** Producto envasado (de Open Food Facts por código de barras) o cargado a mano. Es de la familia, no de un paciente. */
export interface Product {
  /** El código de barras, o un id propio si se cargó sin código. */
  id: string;
  barcode?: string;
  name: string;
  brand?: string;
  /** Hidratos de carbono por 100 g (o 100 ml), según la etiqueta. */
  carbs100: number;
  sugars100?: number;
  fiber100?: number;
  protein100?: number;
  fat100?: number;
  /** Porción de la etiqueta, en g o ml. */
  servingG?: number;
  servingLabel?: string;
  image?: string;
  /** off: Open Food Facts; manual: cargado a mano; plate: comida frecuente armada con varios alimentos. */
  source: 'off' | 'manual' | 'plate';
  lastUsed: number;
}

/**
 * Insulina ya aplicada, cargada a mano por quien la aplicó. La app no calcula, no sugiere y no
 * hace cuentas con estas dosis (ni insulina activa ni correcciones): solo las muestra.
 */
export interface InsulinDose {
  id: string;
  patientId: string;
  time: number;
  units: number;
  insulin: 'rapid' | 'basal';
  /** Quién la aplicó (mamá, papá, escuela, el propio paciente). */
  by?: string;
  note?: string;
}

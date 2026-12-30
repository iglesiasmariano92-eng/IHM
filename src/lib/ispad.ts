/**
 * Valores por defecto según las guías pediátricas de ISPAD 2022/2024.
 * Son editables: en uso real los ajusta la familia según lo que indica su médica.
 * Fuente: ISPAD 2022/2024 (ver GLUCLY-SPEC.md, "Contenido médico")
 */
import type { Targets } from '../data/types';

export const ISPAD_TARGETS: Targets = {
  low: 70, // < 70 mg/dL: hipoglucemia nivel 1 (alerta)
  high: 180,
  veryLow: 54, // < 54 mg/dL: hipoglucemia nivel 2 (importante)
  veryHigh: 250,
  tirGoal: 70, // > 70 % del tiempo en 70–180
  tbrGoal: 4, // < 4 % debajo de 70
  tbr54Goal: 1, // < 1 % debajo de 54
  tarGoal: 25, // < 25 % arriba de 180
  tar250Goal: 5, // < 5 % arriba de 250
  cvGoal: 36 // coeficiente de variación ≤ 36 %
};

/** Meta adicional razonable en menores de 7 años: > 50 % del tiempo entre 70 y 140. */
export const TITR = { low: 70, high: 140, goal: 50, underAge: 7 };

/** Ejercicio: valores de glucosa antes de empezar (EASD/ISPAD). */
export const EXERCISE = { eatBelow: 90, idealLow: 126, idealHigh: 180, onlyMildAbove: 270 };

/** Cetonas en sangre (mmol/L), días de enfermedad. */
export const KETONES = { mild: 0.6, risk: 1.5, dka: 3.0 };

/** Líquidos en días de enfermedad: con azúcar debajo de este valor, sin azúcar arriba. */
export const SICK_DAY_SUGARY_FLUIDS_BELOW = 250;

/** Minutos antes de volver a medir tras tratar una baja. */
export const HYPO_RECHECK_MIN = 15;

/** Métricas del sensor: ventana de evaluación. */
export const METRICS_DAYS = 14;

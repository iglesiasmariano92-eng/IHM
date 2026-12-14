import { EXERCISE, KETONES } from './ispad';
import { above, below, type Unit } from './units';

export type ExerciseAdvice = 'eat' | 'between' | 'ideal' | 'aboveIdeal' | 'measureKetones' | 'onlyMild' | 'ketonesMild' | 'ketonesHigh';

/** Qué mirar antes de empezar (tabla EASD/ISPAD). Pura para poder probarla. */
export function exerciseAdvice(mgdl: number, ketoneMmol: number | null, unit: Unit): ExerciseAdvice {
  if (ketoneMmol !== null && ketoneMmol >= KETONES.risk) return 'ketonesHigh';
  if (ketoneMmol !== null && ketoneMmol >= KETONES.mild) return 'ketonesMild';
  if (below(mgdl, EXERCISE.eatBelow, unit)) return 'eat';
  if (above(mgdl, EXERCISE.onlyMildAbove, unit)) return ketoneMmol === null ? 'measureKetones' : 'onlyMild';
  if (above(mgdl, EXERCISE.idealHigh, unit)) return 'aboveIdeal';
  if (below(mgdl, EXERCISE.idealLow, unit)) return 'between';
  return 'ideal';
}


import { describe, expect, it } from 'vitest';
import { a1cToMmolMol, coefficientOfVariation, gmi, lowEpisodes, rangeBreakdown, statusOf, sustainedAbove } from '../src/lib/stats';
import { ISPAD_TARGETS } from '../src/lib/ispad';
import type { Reading } from '../src/data/types';

const MIN = 60_000;
const series = (vals: number[], start = 0): Reading[] => vals.map((mgdl, i) => ({ time: start + i * 5 * MIN, mgdl }));

describe('estadísticas', () => {
  it('clasifica según los objetivos de ISPAD', () => {
    expect(statusOf(50, ISPAD_TARGETS)).toBe('veryLow');
    expect(statusOf(65, ISPAD_TARGETS)).toBe('low');
    expect(statusOf(70, ISPAD_TARGETS)).toBe('inRange');
    expect(statusOf(181, ISPAD_TARGETS)).toBe('high');
    expect(statusOf(251, ISPAD_TARGETS)).toBe('veryHigh');
  });
  it('reparte el tiempo por franjas', () => {
    const br = rangeBreakdown(series([50, 65, 100, 200, 300]), ISPAD_TARGETS);
    expect(br).toEqual({ veryLow: 20, low: 20, inRange: 20, high: 20, veryHigh: 20 });
  });
  it('cuenta una baja solo si dura al menos 15 min', () => {
    expect(lowEpisodes(series([100, 65, 100]), 70).count).toBe(0);
    expect(lowEpisodes(series([100, 65, 64, 62, 66, 100, 60, 61, 60, 59]), 70)).toEqual({ count: 2, minValue: 59 });
  });
  it('estima la HbA1c (GMI) y la pasa a mmol/mol', () => {
    expect(gmi(series([154, 154]))).toBe(7);
    expect(a1cToMmolMol(7)).toBe(53);
  });
  it('calcula el coeficiente de variación', () => {
    expect(coefficientOfVariation(series([100, 100, 100]))).toBe(0);
    expect(coefficientOfVariation(series([50, 150]))).toBeCloseTo(70.7, 1);
  });
  it('detecta glucosa alta sostenida', () => {
    expect(sustainedAbove(series(Array(25).fill(260)), 250, 2)).toBe(true);
    expect(sustainedAbove(series([...Array(24).fill(260), 240]), 250, 2)).toBe(false);
    expect(sustainedAbove(series(Array(10).fill(260)), 250, 2)).toBe(false);
  });
});

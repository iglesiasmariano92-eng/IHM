import { describe, expect, it } from 'vitest';
import { perServing, recipes } from '../src/content/recipes';
import { dayType, glucoseCtx, recommend } from '../src/lib/recipes';
import { demoPlan } from '../src/data/demo';

describe('recetas', () => {
  it('calcula hidratos por porción desde la tabla de alimentos', () => {
    const avena = recipes.find((r) => r.id === 'avena-banana')!;
    expect(perServing(avena).carbs).toBe(37); // 30 g avena (17,7) + 200 ml leche (9,6) + 50 g banana (10)
    const bolitas = recipes.find((r) => r.id === 'bolitas-avena-cacao')!;
    expect(perServing(bolitas).carbs).toBe(10);
  });
  it('todas tienen datos completos y hidratos razonables', () => {
    const ids = new Set<string>();
    for (const r of recipes) {
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(r.slots.length).toBeGreaterThan(0);
      const c = perServing(r).carbs;
      expect(c).toBeGreaterThanOrEqual(5);
      expect(c).toBeLessThanOrEqual(60);
    }
  });
  it('detecta el tipo de día por el plan', () => {
    const monday = new Date(2026, 11, 14).getTime();
    expect(dayType(demoPlan('x', monday))).toBe('sport'); // natación
    expect(dayType([])).toBe('rest');
    const walk = [{ id: 'a', kind: 'activity' as const, patientId: 'x', time: monday, title: 'Caminata', minutes: 30, intensity: 'low' as const, type: 'aerobic' as const }];
    expect(dayType(walk)).toBe('walk');
  });
  it('prioriza opciones con menos hidratos si la glucosa viene alta', () => {
    expect(glucoseCtx('high', false, null)).toBe('rising');
    expect(glucoseCtx('inRange', false, 30)).toBe('afterLow');
    const top = recommend(recipes, { day: 'rest', glucose: 'rising', slot: 'dinner', kids: true })[0];
    expect(top.tags).toContain('rising');
    expect(perServing(top).carbs).toBeLessThanOrEqual(25);
  });
});

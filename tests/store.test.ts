import { describe, expect, it } from 'vitest';
import { copyDayItems, itemsOn } from '../src/data/store';
import { fromHHMM, num, toHHMM, toYMD, fromYMD } from '../src/lib/form';
import type { Meal } from '../src/data/types';

const day = new Date(2026, 11, 14).getTime();
const meal = (h: number, id = 'm'): Meal => ({ id, kind: 'meal', patientId: 'p', time: fromHHMM(day, `${h}:30`), slot: 'lunch', title: 'X', foods: '', carbs: 40 });

describe('plan y formularios', () => {
  it('convierte horas y números del formulario', () => {
    expect(toHHMM(fromHHMM(day, '07:05'))).toBe('07:05');
    expect(num('5,6')).toBe(5.6);
    expect(toYMD(fromYMD('2026-03-09'))).toBe('2026-03-09');
  });
  it('copia un día a otro a la misma hora y con ids nuevos', () => {
    const next = new Date(2026, 11, 15).getTime();
    const copies = copyDayItems([meal(13)], next);
    expect(toHHMM(copies[0].time)).toBe('13:30');
    expect(itemsOn('p', next, copies)).toHaveLength(1);
    expect(copies[0].id).not.toBe('m');
  });
  it('filtra por paciente y día, ordenado por hora', () => {
    const items = [meal(20, 'a'), meal(8, 'b'), { ...meal(9, 'c'), patientId: 'q' }];
    expect(itemsOn('p', day, items).map((i) => i.id)).toEqual(['b', 'a']);
  });
});

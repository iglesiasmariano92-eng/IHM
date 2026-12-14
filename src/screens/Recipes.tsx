import { useState } from 'react';
import { useApp } from '../state/AppContext';
import type { MealSlot } from '../data/types';

/** Recetas: filtros listos; el catálogo llega en un paso posterior. */
export function Recipes() {
  const { t } = useApp();
  const [carb, setCarb] = useState<string | null>(null);
  const [slot, setSlot] = useState<MealSlot | null>(null);
  const carbKeys = ['le15', 'r15', 'r30', 'sport', 'kids'] as const;
  const slots: MealSlot[] = ['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'];

  return (
    <>
      <header className="page-title"><h1>{t.recipes.title}</h1></header>
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="chips" role="group">
          {carbKeys.map((k) => (
            <button key={k} className="chip" aria-pressed={carb === k} onClick={() => setCarb(carb === k ? null : k)}>{t.recipes.filters[k]}</button>
          ))}
        </div>
        <div className="chips" role="group">
          {slots.map((s) => (
            <button key={s} className="chip" aria-pressed={slot === s} onClick={() => setSlot(slot === s ? null : s)}>{t.recipes.slots[s]}</button>
          ))}
        </div>
        <section className="card" style={{ background: 'var(--warn-soft)', color: 'var(--warn-ink)' }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{t.recipes.ifLow}</div>
          <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.4 }}>{t.recipes.ifLowBody}</div>
        </section>
        <div className="placeholder">{t.common.soon}</div>
      </main>
    </>
  );
}

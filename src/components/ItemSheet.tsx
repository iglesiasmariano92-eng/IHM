import { useState } from 'react';
import type { Activity, Intensity, Meal, MealSlot, Note } from '../data/types';
import { deleteItem, saveItem, uid, type Item } from '../data/store';
import { useApp } from '../state/AppContext';
import { fromHHMM, num, toHHMM } from '../lib/form';
import { Sheet } from './Sheet';

type Kind = Item['kind'];

/** Alta y edición de comidas, actividades y notas del plan. */
export function ItemSheet({ day, item, onClose, kinds = ['meal', 'activity', 'note'] }: { day: number; item?: Item; onClose: () => void; kinds?: Kind[] }) {
  const { t, patient } = useApp();
  const [kind, setKind] = useState<Kind>(item?.kind ?? kinds[0]);
  const [time, setTime] = useState(toHHMM(item?.time ?? Math.max(day, Date.now())));
  const [title, setTitle] = useState(item && item.kind !== 'note' ? item.title : '');
  const [foods, setFoods] = useState(item?.kind === 'meal' ? item.foods : '');
  const [carbs, setCarbs] = useState(item?.kind === 'meal' ? String(item.carbs) : '');
  const [slot, setSlot] = useState<MealSlot>(item?.kind === 'meal' ? item.slot : 'lunch');
  const [minutes, setMinutes] = useState(item?.kind === 'activity' ? String(item.minutes) : '30');
  const [intensity, setIntensity] = useState<Intensity>(item?.kind === 'activity' ? item.intensity : 'medium');
  const [type, setType] = useState<Activity['type']>(item?.kind === 'activity' ? item.type : 'aerobic');
  const [text, setText] = useState(item?.kind === 'note' ? item.text : '');
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const save = async () => {
    const id = item?.id ?? uid('i');
    const at = fromHHMM(day, time);
    let next: Item;
    if (kind === 'meal') {
      const g = num(carbs);
      if (!title.trim() || !Number.isFinite(g) || g < 0) return setError(true);
      next = { id, kind, patientId: patient.id, time: at, slot, title: title.trim(), foods: foods.trim(), carbs: Math.round(g) } satisfies Meal;
    } else if (kind === 'activity') {
      const m = num(minutes);
      if (!title.trim() || !Number.isFinite(m) || m <= 0) return setError(true);
      next = { id, kind, patientId: patient.id, time: at, title: title.trim(), minutes: Math.round(m), intensity, type } satisfies Activity;
    } else {
      if (!text.trim()) return setError(true);
      next = { id, kind, patientId: patient.id, time: at, text: text.trim() } satisfies Note;
    }
    await saveItem(next);
    onClose();
  };

  const del = async () => {
    if (!item) return;
    if (!confirm) return setConfirm(true);
    await deleteItem(item.id);
    onClose();
  };

  const slots: MealSlot[] = ['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'];

  return (
    <Sheet title={item ? t.form.edit : t.form.add} onClose={onClose}>
      {!item && kinds.length > 1 && (
        <div className="seg">
          {kinds.map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{t.form.kinds[k]}</button>)}
        </div>
      )}
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label className="field small">
          <span>{t.form.time}</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </label>

        {kind !== 'note' && (
          <label className={`field ${error && !title.trim() ? 'bad' : ''}`}>
            <span>{t.form.title}</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.form.titlePh[kind]} />
          </label>
        )}

        {kind === 'meal' && (
          <>
            <div className="field">
              <span>{t.form.slot}</span>
              <div className="chips wrap">
                {slots.map((s) => <button type="button" key={s} className="chip" aria-pressed={slot === s} onClick={() => setSlot(s)}>{t.recipes.slots[s]}</button>)}
              </div>
            </div>
            <label className="field">
              <span>{t.form.foods}</span>
              <input value={foods} onChange={(e) => setFoods(e.target.value)} />
            </label>
            <label className={`field small ${error && !Number.isFinite(num(carbs)) ? 'bad' : ''}`}>
              <span>{t.form.carbs}</span>
              <input inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
            </label>
            <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{t.form.carbsHint}</p>
          </>
        )}

        {kind === 'activity' && (
          <>
            <label className="field small">
              <span>{t.form.minutes}</span>
              <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </label>
            <div className="field">
              <span>{t.form.intensity}</span>
              <div className="seg">
                {(['low', 'medium', 'high'] as Intensity[]).map((i) => <button type="button" key={i} aria-pressed={intensity === i} onClick={() => setIntensity(i)}>{t.intensity[i]}</button>)}
              </div>
            </div>
            <div className="field">
              <span>{t.form.type}</span>
              <div className="seg">
                {(['aerobic', 'anaerobic', 'mixed'] as Activity['type'][]).map((x) => <button type="button" key={x} aria-pressed={type === x} onClick={() => setType(x)}>{t.form.types[x]}</button>)}
              </div>
            </div>
          </>
        )}

        {kind === 'note' && (
          <label className={`field ${error && !text.trim() ? 'bad' : ''}`}>
            <span>{t.form.note}</span>
            <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.form.titlePh.note} />
          </label>
        )}

        {error && <p className="form-error" role="alert">{t.form.required}</p>}
        <button className="btn primary" type="submit">{t.form.save}</button>
        {item && (
          <button className="btn secondary" type="button" onClick={del}>{confirm ? t.form.confirmDelete : t.form.delete}</button>
        )}
      </form>
    </Sheet>
  );
}

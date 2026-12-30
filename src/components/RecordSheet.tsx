import { useState } from 'react';
import type { InsulinDose } from '../data/types';
import { addReading, deleteDose, getCaregiver, saveDose, uid } from '../data/store';
import { useApp } from '../state/AppContext';
import { fromHHMM, num, toHHMM } from '../lib/form';
import { MGDL_PER_MMOL, unitLabel } from '../lib/units';
import { Sheet } from './Sheet';
import { ItemSheet } from './ItemSheet';

const LIMITS = { mgdl: [20, 600], mmol: [1.1, 33.3] } as const;
type Mode = 'glucose' | 'insulin' | 'note';

/** Registro manual: glucosa de pinchazo, insulina ya aplicada o una nota. */
export function RecordSheet({ onClose, dose, initial = 'glucose' }: { onClose: () => void; dose?: InsulinDose; initial?: Mode }) {
  const { t, f, unit, patient } = useApp();
  const [mode, setMode] = useState<Mode>(dose ? 'insulin' : initial);
  const [value, setValue] = useState('');
  const [time, setTime] = useState(toHHMM(dose?.time ?? Date.now()));
  const [error, setError] = useState(false);
  const [units, setUnits] = useState(dose ? String(dose.units) : '');
  const [insulin, setInsulin] = useState<InsulinDose['insulin']>(dose?.insulin ?? 'rapid');
  const [by, setBy] = useState(dose?.by ?? getCaregiver());
  const [note, setNote] = useState(dose?.note ?? '');
  const [confirmDel, setConfirmDel] = useState(false);
  const [lo, hi] = LIMITS[unit];

  if (mode === 'note') return <ItemSheet day={Date.now()} kinds={['note']} onClose={onClose} />;

  const saveGlucose = async () => {
    const v = num(value);
    if (!Number.isFinite(v) || v < lo || v > hi) return setError(true);
    const mgdl = unit === 'mgdl' ? v : v * MGDL_PER_MMOL;
    const at = Math.min(fromHHMM(Date.now(), time), Date.now());
    await addReading(patient.id, mgdl, at);
    onClose();
  };

  const saveInsulin = async () => {
    const u = num(units);
    if (!Number.isFinite(u) || u < 0.5 || u > 100) return setError(true);
    const base = dose?.time ?? Date.now();
    const at = dose ? fromHHMM(base, time) : Math.min(fromHHMM(base, time), Date.now());
    await saveDose({
      id: dose?.id ?? uid('d'), patientId: dose?.patientId ?? patient.id, time: at,
      units: Math.round(u * 10) / 10, insulin, by: by.trim() || undefined, note: note.trim() || undefined
    });
    onClose();
  };

  const tabs: Mode[] = ['glucose', 'insulin', 'note'];
  return (
    <Sheet title={dose ? t.record.insulin : t.record.title} onClose={onClose}>
      {!dose && (
        <div className="seg">
          {tabs.map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => { setMode(m); setError(false); }}>{t.record[m]}</button>
          ))}
        </div>
      )}
      {mode === 'glucose' ? (
        <form className="form" onSubmit={(e) => { e.preventDefault(); saveGlucose(); }}>
          <label className={`field ${error ? 'bad' : ''}`}>
            <span>{f(t.record.value, { u: unitLabel(unit) })}</span>
            <input className="big" inputMode="decimal" autoFocus value={value} onChange={(e) => { setValue(e.target.value); setError(false); }} />
          </label>
          <label className="field small">
            <span>{t.record.time}</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{f(t.record.invalid, { lo, hi, u: unitLabel(unit) })}</p>}
          <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{t.record.manualHint}</p>
          <button className="btn primary" type="submit">{t.form.save}</button>
        </form>
      ) : (
        <form className="form" onSubmit={(e) => { e.preventDefault(); saveInsulin(); }}>
          <div className="seg">
            {(['rapid', 'basal'] as const).map((k) => (
              <button type="button" key={k} aria-pressed={insulin === k} onClick={() => setInsulin(k)}>{t.record[k]}</button>
            ))}
          </div>
          <div className="field-row">
            <label className={`field ${error ? 'bad' : ''}`}>
              <span>{t.record.units}</span>
              <input className="big" inputMode="decimal" autoFocus={!dose} value={units} onChange={(e) => { setUnits(e.target.value); setError(false); }} />
            </label>
            <label className="field small">
              <span>{t.record.time}</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>{t.record.by}</span>
            <input value={by} placeholder={t.record.byPh} onChange={(e) => setBy(e.target.value)} />
          </label>
          <label className="field">
            <span>{t.record.noteOpt}</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{t.record.unitsInvalid}</p>}
          <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{t.record.insulinHint}</p>
          <button className="btn primary" type="submit">{t.form.save}</button>
          {dose && (
            <button type="button" className="btn secondary" onClick={async () => { if (!confirmDel) return setConfirmDel(true); await deleteDose(dose.id); onClose(); }}>{confirmDel ? t.settings.confirmAgain : t.record.delete}</button>
          )}
        </form>
      )}
    </Sheet>
  );
}

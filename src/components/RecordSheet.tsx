import { useState } from 'react';
import { addReading } from '../data/store';
import { useApp } from '../state/AppContext';
import { fromHHMM, num, toHHMM } from '../lib/form';
import { MGDL_PER_MMOL, unitLabel } from '../lib/units';
import { Sheet } from './Sheet';
import { ItemSheet } from './ItemSheet';

const LIMITS = { mgdl: [20, 600], mmol: [1.1, 33.3] } as const;

/** Registro manual: glucosa de pinchazo o una nota. */
export function RecordSheet({ onClose }: { onClose: () => void }) {
  const { t, f, unit, patient } = useApp();
  const [mode, setMode] = useState<'glucose' | 'note'>('glucose');
  const [value, setValue] = useState('');
  const [time, setTime] = useState(toHHMM(Date.now()));
  const [error, setError] = useState(false);
  const [lo, hi] = LIMITS[unit];

  if (mode === 'note') return <ItemSheet day={Date.now()} kinds={['note']} onClose={onClose} />;

  const save = async () => {
    const v = num(value);
    if (!Number.isFinite(v) || v < lo || v > hi) return setError(true);
    const mgdl = unit === 'mgdl' ? v : v * MGDL_PER_MMOL;
    const at = Math.min(fromHHMM(Date.now(), time), Date.now());
    await addReading(patient.id, mgdl, at);
    onClose();
  };

  return (
    <Sheet title={t.record.title} onClose={onClose}>
      <div className="seg">
        <button aria-pressed>{t.record.glucose}</button>
        <button aria-pressed={false} onClick={() => setMode('note')}>{t.record.note}</button>
      </div>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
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
    </Sheet>
  );
}

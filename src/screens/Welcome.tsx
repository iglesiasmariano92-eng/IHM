import { useState } from 'react';
import { newPatient, savePatient, seedDemo } from '../data/store';
import { detectLang, dictionaries, langNames, locales, type Lang } from '../i18n';
import { ISPAD_TARGETS } from '../lib/ispad';
import { MGDL_PER_MMOL, threshold, toUnit, unitLabel, type Unit } from '../lib/units';
import { num } from '../lib/form';
import { AccountPanel } from '../components/AccountPanel';

const read = <T,>(k: string): T | null => {
  try {
    const v = localStorage.getItem(`glucly.${k}`);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
};
const write = (k: string, v: unknown) => localStorage.setItem(`glucly.${k}`, JSON.stringify(v));

/**
 * Primer arranque: empezar con los datos reales (nombre, edad y rango de su médica) o ver la demo.
 * Se muestra fuera de AppProvider porque todavía no hay pacientes.
 */
export function Welcome() {
  const [lang, setLang] = useState<Lang>(() => read<Lang>('lang') ?? detectLang());
  const [unit, setUnit] = useState<Unit>(() => read<Unit>('unit') ?? (lang === 'da' ? 'mmol' : 'mgdl'));
  const t = dictionaries[lang];
  const w = t.welcome;
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const show = (mgdl: number) => String(threshold(mgdl, unit)).replace('.', unit === 'mmol' && lang !== 'en' ? ',' : '.');
  const [low, setLow] = useState(show(ISPAD_TARGETS.low));
  const [high, setHigh] = useState(show(ISPAD_TARGETS.high));
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [joining, setJoining] = useState(false);

  const changeUnit = (u: Unit) => {
    const toMg = (v: string) => (unit === 'mgdl' ? num(v) : num(v) * MGDL_PER_MMOL);
    const fmtU = (mg: number) => String(toUnit(mg, u)).replace('.', u === 'mmol' && lang !== 'en' ? ',' : '.');
    if (Number.isFinite(num(low))) setLow(fmtU(toMg(low)));
    if (Number.isFinite(num(high))) setHigh(fmtU(toMg(high)));
    setUnit(u);
  };

  const fromShow = (v: string) => Math.round(unit === 'mgdl' ? num(v) : num(v) * MGDL_PER_MMOL);

  const start = async () => {
    const lo = fromShow(low);
    const hi = fromShow(high);
    const a = Math.round(num(age));
    if (!name.trim() || !(lo >= 54 && lo < hi && hi <= 250) || !(a >= 0 && a <= 120)) return setError(true);
    setBusy(true);
    write('lang', lang);
    write('unit', unit);
    const p = newPatient(name.trim());
    p.age = a;
    p.targets = { ...p.targets, low: lo, high: hi };
    write('patient', p.id);
    await savePatient(p);
    location.hash = '#/profile';
  };

  const demo = async () => {
    setBusy(true);
    write('lang', lang);
    write('unit', unit);
    await seedDemo();
    location.hash = '#/home';
  };

  return (
    <div className="app welcome">
      <main className="screen" style={{ paddingTop: 28 }}>
        <div className="seg" role="group" aria-label={t.settings.language}>
          {(Object.keys(langNames) as Lang[]).map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{langNames[l]}</button>
          ))}
        </div>
        <div className="welcome-brand" aria-hidden>glucly</div>
        <h1 className="welcome-title">{w.title}</h1>
        <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{w.body}</p>

        <form className="card form" onSubmit={(e) => { e.preventDefault(); start(); }}>
          <div className="card-title" style={{ margin: 0 }}>{w.startTitle}</div>
          <div className="field-row">
            <label className={`field ${error && !name.trim() ? 'bad' : ''}`}>
              <span>{w.name}</span>
              <input value={name} autoComplete="off" onChange={(e) => { setName(e.target.value); setError(false); }} />
            </label>
            <label className="field">
              <span>{w.age}</span>
              <input inputMode="numeric" value={age} onChange={(e) => { setAge(e.target.value); setError(false); }} />
            </label>
          </div>
          <div className="field">
            <span>{w.unit}</span>
            <div className="seg">
              {(['mgdl', 'mmol'] as Unit[]).map((u) => (
                <button type="button" key={u} aria-pressed={unit === u} onClick={() => changeUnit(u)}>{unitLabel(u)}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>{w.range} ({unitLabel(unit)})</span>
            <div className="field-row">
              <label className="field small"><span>{w.low}</span><input inputMode="decimal" value={low} onChange={(e) => { setLow(e.target.value); setError(false); }} /></label>
              <label className="field small"><span>{w.high}</span><input inputMode="decimal" value={high} onChange={(e) => { setHigh(e.target.value); setError(false); }} /></label>
            </div>
          </div>
          <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{w.rangeHint}</p>
          {error && <p className="form-error" role="alert">{t.form.required}</p>}
          <button className="btn primary" type="submit" disabled={busy}>{w.start}</button>
        </form>

        <div className="card">
          <div className="card-title">{w.joinTitle}</div>
          <p className="muted" style={{ margin: '0 0 10px' }}>{w.joinBody}</p>
          {joining ? <AccountPanel t={t} locale={locales[lang]} joinOnly /> : (
            <button className="btn secondary" style={{ width: '100%' }} onClick={() => { write('lang', lang); write('unit', unit); setJoining(true); }}>{w.join}</button>
          )}
        </div>

        <div className="card">
          <div className="card-title">{w.demoTitle}</div>
          <p className="muted" style={{ margin: '0 0 10px' }}>{w.demoBody}</p>
          <button className="btn secondary" style={{ width: '100%' }} onClick={demo} disabled={busy}>{w.demo}</button>
        </div>
        <p className="fine">{t.settings.legal}</p>
      </main>
    </div>
  );
}

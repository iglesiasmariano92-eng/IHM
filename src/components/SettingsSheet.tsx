import { useRef, useState } from 'react';
import { useApp, type ThemePref } from '../state/AppContext';
import { exportBackup, getCaregiver, importBackup, isDemo, parseBackup, removeDemoPatients, seedDemo, setCaregiver } from '../data/store';
import { langNames, type Lang } from '../i18n';
import { fmtThreshold, unitLabel, type Unit } from '../lib/units';
import { DAY } from '../lib/time';
import type { DemoScenario } from '../sources/DemoSource';
import { Sheet } from './Sheet';
import { buildIcs } from '../lib/ics';
import { saveFile } from '../lib/download';

/** Selector de paciente (como el de portfolios de Binderly), unidad, tema, idioma y botiquín. */
export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { t, f, patients, patient, setPatientId, theme, setTheme, lang, setLang, unit, setUnit, scenario, setScenario, locale } = useApp();
  const g = (v: number) => fmtThreshold(v, unit, locale);
  const tg = patient.targets;
  const [confirmDemo, setConfirmDemo] = useState(false);
  const [caregiver, setCg] = useState(getCaregiver);
  const [backupError, setBackupError] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const hasDemo = patients.some(isDemo);
  const hasReal = patients.some((p) => !isDemo(p));

  const download = () =>
    saveFile(`glucly-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(exportBackup()), 'application/json');

  const suppliesToCalendar = () =>
    saveFile('glucly-vencimientos.ics', buildIcs(patient.supplies.filter((s) => s.due > Date.now() - DAY).map((s) => ({
      uid: `${patient.id}-${s.id}-${s.due}`, start: s.due, allDay: true,
      title: f(t.settings.supplyEvent, { name: patient.name, label: s.label }), alarmBefore: 15 * 60
    }))), 'text/calendar');

  const restore = async (fl: File | undefined) => {
    if (!fl) return;
    const b = parseBackup(await fl.text());
    if (file.current) file.current.value = '';
    if (!b) return setBackupError(true);
    const date = new Date(b.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
    if (!window.confirm(f(t.settings.backupConfirm, { date }))) return;
    await importBackup(b);
    location.reload();
  };

  return (
    <Sheet title={t.settings.title} onClose={onClose}>
      <h3>{t.settings.patients}</h3>
      {patients.map((p) => (
        <button key={p.id} className="patient" aria-pressed={p.id === patient.id} onClick={() => { setPatientId(p.id); onClose(); }}>
          <span className="avatar">{p.name[0]}</span>
          <span className="grow">
            <span style={{ display: 'block', fontWeight: 600 }}>{p.name}</span>
            <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
              {f(t.settings.age, { n: p.age })} · {t.settings.therapy[p.therapy]} · {p.sensorLabel || t.settings.manual}
            </span>
          </span>
        </button>
      ))}

      <div className="btn-row">
        <a className="btn secondary" href="#/profile" onClick={onClose}>{t.profile.edit}</a>
        <a className="btn secondary" href="#/profile/new" onClick={onClose}>{t.profile.add}</a>
      </div>
      <a className="btn secondary" style={{ marginTop: 8 }} href="#/card" onClick={onClose}>{t.card.menu}</a>
      <a className="btn secondary" style={{ marginTop: 8 }} href="#/account" onClick={onClose}>{t.account.menu}</a>

      <h3>{t.settings.targets}</h3>
      <div className="card" style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
        {f(t.settings.targetsList, {
          lo: g(tg.low), hi: g(tg.high), vlo: g(tg.veryLow), vhi: g(tg.veryHigh), u: unitLabel(unit),
          tir: tg.tirGoal, tbr: tg.tbrGoal, tbr54: tg.tbr54Goal, tar: tg.tarGoal, tar250: tg.tar250Goal, cv: tg.cvGoal
        })}
        <div style={{ marginTop: 6 }}>{f(t.settings.emergency, { n: patient.emergencyNumber, team: patient.diabetesTeamPhone || '–' })}</div>
      </div>

      {patient.supplies.length > 0 && <h3>{t.settings.supplies}</h3>}
      {patient.supplies.length > 0 && <div className="card list">
        {patient.supplies.map((s) => {
          const days = Math.ceil((s.due - Date.now()) / DAY);
          return (
            <div key={s.id} className="list-row">
              <span>{s.label}</span>
              <span className={days <= 7 ? 'warn' : 'muted'}>
                {days < 0 ? t.settings.supplyOverdue : f(t.settings.supplyIn, { n: days })}
              </span>
            </div>
          );
        })}
      </div>}
      {patient.supplies.length > 0 && (
        <button className="link-btn" onClick={suppliesToCalendar}>{t.settings.suppliesCalendar}</button>
      )}

      <h3>{t.settings.caregiver}</h3>
      <label className="field">
        <input value={caregiver} placeholder={t.settings.caregiverPh} onChange={(e) => { setCg(e.target.value); setCaregiver(e.target.value); }} />
        <span style={{ fontWeight: 400, fontSize: 12 }}>{t.settings.caregiverHint}</span>
      </label>

      <h3>{t.settings.unit}</h3>
      <div className="seg">
        {(['mgdl', 'mmol'] as Unit[]).map((u) => (
          <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)}>{unitLabel(u)}</button>
        ))}
      </div>

      <h3>{t.settings.theme}</h3>
      <div className="seg">
        {(['system', 'light', 'dark'] as ThemePref[]).map((th) => (
          <button key={th} aria-pressed={theme === th} onClick={() => setTheme(th)}>{t.settings.themes[th]}</button>
        ))}
      </div>

      <h3>{t.settings.language}</h3>
      <div className="seg">
        {(Object.keys(langNames) as Lang[]).map((l) => (
          <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{langNames[l]}</button>
        ))}
      </div>

      <h3>{t.settings.backup}</h3>
      <p className="muted" style={{ margin: '0 0 8px', fontSize: 12, lineHeight: 1.45 }}>{t.settings.backupBody}</p>
      <div className="btn-row">
        <button className="btn secondary" onClick={download}>{t.settings.backupDownload}</button>
        <button className="btn secondary" onClick={() => { setBackupError(false); file.current?.click(); }}>{t.settings.backupRestore}</button>
      </div>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => restore(e.target.files?.[0])} />
      {backupError && <p className="form-error" role="alert">{t.settings.backupBad}</p>}

      {isDemo(patient) && (
        <>
          <h3>{t.settings.demo}</h3>
          <div className="seg">
            {(['normal', 'low', 'high'] as DemoScenario[]).map((s) => (
              <button key={s} aria-pressed={scenario === s} onClick={() => setScenario(s)}>{t.settings.scenarios[s]}</button>
            ))}
          </div>
        </>
      )}
      {hasDemo && hasReal && (
        <>
          <p className="muted" style={{ margin: '12px 0 8px', fontSize: 12 }}>{t.settings.removeDemoBody}</p>
          <button className="btn secondary" style={{ width: '100%' }}
            onClick={async () => { if (!confirmDemo) return setConfirmDemo(true); await removeDemoPatients(); setPatientId(patients.find((p) => !isDemo(p))!.id); onClose(); }}>
            {confirmDemo ? t.settings.confirmAgain : t.settings.removeDemo}
          </button>
        </>
      )}
      {!hasDemo && (
        <button className="btn secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => seedDemo()}>{t.settings.addDemo}</button>
      )}

      <p className="fine">{t.settings.legal}</p>
    </Sheet>
  );
}

import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { useAlerts } from '../state/useAlerts';
import { BackHeader } from '../components/BackHeader';
import { Disclaimer } from '../components/Disclaimer';
import { Icon } from '../components/Icon';
import { KETONES, SICK_DAY_SUGARY_FLUIDS_BELOW } from '../lib/ispad';
import { below, fmtThreshold, unitLabel } from '../lib/units';
import { fmtTime } from '../lib/time';

type Zone = 'normal' | 'mild' | 'risk' | 'dka';
export function ketoneZone(mmol: number): Zone {
  if (mmol >= KETONES.dka) return 'dka';
  if (mmol >= KETONES.risk) return 'risk';
  if (mmol >= KETONES.mild) return 'mild';
  return 'normal';
}

/** Días de enfermedad y cetonas (ISPAD 2022). */
export function Sick() {
  const { t, f, patient, unit, locale, ketones, addKetone } = useApp();
  const { recent } = useAlerts();
  const [input, setInput] = useState('');
  const tg = patient.targets;
  const last = recent?.[recent.length - 1];
  const latestK = [...ketones].sort((a, b) => b.time - a.time)[0];
  const zone = latestK ? ketoneZone(latestK.mmol) : null;
  const g = (v: number) => `${fmtThreshold(v, unit, locale)} ${unitLabel(unit)}`;
  const zones: Zone[] = ['normal', 'mild', 'risk', 'dka'];

  const save = () => {
    const v = parseFloat(input.replace(',', '.'));
    if (!Number.isFinite(v) || v < 0 || v > 10) return;
    addKetone(Math.round(v * 10) / 10);
    setInput('');
  };

  return (
    <>
      <BackHeader title={t.sick.title} />
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="callout warn"><div className="callout-t">{t.sick.golden}</div></div>
        <p className="body">{f(t.sick.goal, { lo: g(tg.low), hi: g(tg.high) })}</p>

        <section className="card">
          <label htmlFor="ketones" style={{ fontWeight: 600, fontSize: 14 }}>{t.sick.measure}</label>
          <div className="input-row">
            <input id="ketones" inputMode="decimal" placeholder={t.sick.measurePlaceholder} value={input}
              onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
            <button className="btn primary" onClick={save}>{t.sick.save}</button>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>
            {latestK
              ? f(t.sick.last, { v: latestK.mmol.toLocaleString(locale, { maximumFractionDigits: 1 }), time: fmtTime(latestK.time, locale) })
              : t.sick.none}
          </div>
        </section>

        <div className="zones" role="table">
          {zones.map((z) => (
            <div key={z} role="row" className={`zone zone-${z} ${zone === z ? 'current' : ''}`} aria-current={zone === z ? 'true' : undefined}>
              <div role="cell" className="zone-range">{t.sick.zones[z].range} <span className="muted">mmol/L</span></div>
              <div role="cell">
                <div className="zone-what">{t.sick.zones[z].what}</div>
                <div className="zone-todo">{t.sick.zones[z].todo}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="btn-row">
          <a className="btn secondary" href={`tel:${patient.diabetesTeamPhone.replace(/\s/g, '')}`}><Icon name="phone" size={18} style={{ marginRight: 6 }} />{t.sick.callTeam}</a>
          <a className="btn danger" href={`tel:${patient.emergencyNumber}`}><Icon name="phone" size={18} style={{ marginRight: 6 }} />{f(t.sick.callEmergency, { n: patient.emergencyNumber })}</a>
        </div>

        <section className="card">
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t.sick.fluids}</div>
          {last && (
            <p className="body">
              {below(last.mgdl, SICK_DAY_SUGARY_FLUIDS_BELOW, unit)
                ? f(t.sick.fluidsSugary, { v: g(SICK_DAY_SUGARY_FLUIDS_BELOW) })
                : f(t.sick.fluidsPlain, { v: g(SICK_DAY_SUGARY_FLUIDS_BELOW) })}
            </p>
          )}
          {patient.therapy !== 'pens' && <p className="body muted">{t.sick.pump}</p>}
        </section>

        <section className="callout warn">
          <div className="callout-t">{t.sick.dkaTitle}</div>
          <ul>{t.sick.dkaItems.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="muted-warn">{t.sick.vomitNote}</div>
        </section>

        <section className="card">
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t.sick.whenCall}</div>
          <ul className="body-list">{t.sick.whenCallItems.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section className="card">
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t.sick.kit}</div>
          <ul className="body-list">{t.sick.kitItems.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <Disclaimer />
      </main>
    </>
  );
}

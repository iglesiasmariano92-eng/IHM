import { useEffect, useState } from 'react';
import { useApp } from '../state/AppContext';
import { useAlerts } from '../state/useAlerts';
import { isSelfManaged } from '../data/store';
import { BackHeader } from '../components/BackHeader';
import { Disclaimer } from '../components/Disclaimer';
import { Icon } from '../components/Icon';
import { HYPO_RECHECK_MIN } from '../lib/ispad';
import { below, fmtGlucose, fmtThreshold, unitLabel } from '../lib/units';
import { statusOf } from '../lib/stats';
import { fmtTime, HOUR, MIN } from '../lib/time';
import { planOn, useStore } from '../data/store';
import type { HypoCause } from '../data/types';

/** "Si está baja": paso a paso con el plan que cargó la familia según su médica. */
export function Hypo() {
  const { t, f, patient, unit, locale, hypo, hypoLog, treatHypo, resolveHypo } = useApp();
  const { recent } = useAlerts();
  const { items } = useStore();
  const [clock, setClock] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const tg = patient.targets;
  const last = recent?.[recent.length - 1];
  const status = last ? statusOf(last.mgdl, tg) : null;
  const isLow = last ? below(last.mgdl, tg.low, unit) : false;
  const lastTreat = hypo?.treatments[hypo.treatments.length - 1];
  const remaining = lastTreat ? Math.max(0, lastTreat + HYPO_RECHECK_MIN * MIN - clock) : 0;
  const recheckDue = !!hypo && remaining === 0;

  const nextMeal = planOn(patient.id, clock, items).find((i) => i.kind === 'meal' && i.time > clock);
  const snackNeeded = !nextMeal || nextMeal.time - clock > HOUR;
  const lowStr = `${fmtThreshold(tg.low, unit, locale)} ${unitLabel(unit)}`;
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000).toString().padStart(2, '0');
  const causes: HypoCause[] = ['exercise', 'lessFood', 'delayedMeal', 'night', 'other', 'unknown'];

  return (
    <>
      <BackHeader title={isSelfManaged(patient) ? t.hypo.titleSelf : t.hypo.title} subtitle={t.hypo.subtitle} />
      <main className="screen" style={{ marginTop: 14 }}>
        {last && (
          <section className="hero compact">
            <div className="hero-top">
              <div className="hero-sub">{t.hypo.now} · {fmtTime(last.time, locale)}</div>
              {status && <div className={`pill ${status === 'inRange' ? '' : 'warn'}`}>{t.status[status]}</div>}
            </div>
            <div className="hero-value">
              <div className="num">{fmtGlucose(last.mgdl, unit, locale)}</div>
              <div className="unit">{unitLabel(unit)}</div>
            </div>
          </section>
        )}

        <h2 className="section-title">{t.hypo.conscious}</h2>
        <ol className="steps">
          <li>
            <strong>{f(t.hypo.step1, { g: patient.hypoPlan.fastCarbsG, foods: patient.hypoPlan.foods })}</strong>
            {patient.therapy === 'aid' && patient.hypoPlan.aidFastCarbsG && (
              <div className="muted">{f(t.hypo.step1Aid, { g: patient.hypoPlan.aidFastCarbsG })}</div>
            )}
          </li>
          <li>{f(t.hypo.step2, { v: lowStr })}</li>
          <li>{t.hypo.step3}</li>
          <li>{t.hypo.step4}</li>
        </ol>
        <p className="fine" style={{ textAlign: 'left' }}>{t.hypo.planFrom}</p>

        {!hypo && (
          <button className="btn primary" onClick={() => treatHypo(last?.mgdl ?? 0)}>
            <Icon name="check" size={20} style={{ marginRight: 8 }} />{t.hypo.gave}
          </button>
        )}

        {hypo && !recheckDue && (
          <section className="card timer" aria-live="polite">
            <Icon name="timer" size={28} />
            <div className="grow">
              <div className="muted">{t.hypo.timer}</div>
              <div className="timer-v">{mm}:{ss}</div>
            </div>
          </section>
        )}

        {hypo && recheckDue && (
          <section className="card" aria-live="polite">
            <div className="t" style={{ fontWeight: 600 }}>{t.hypo.timerDone}</div>
            {isLow ? (
              <button className="btn primary" style={{ marginTop: 10, width: '100%' }} onClick={() => treatHypo(last?.mgdl ?? 0)}>
                {t.hypo.gaveAgain}
              </button>
            ) : (
              <>
                {nextMeal && <div className="muted" style={{ marginTop: 6 }}>{f(t.hypo.nextMeal, { title: nextMeal.title, time: fmtTime(nextMeal.time, locale) })}</div>}
                <div style={{ marginTop: 4, fontSize: 14 }}>{snackNeeded ? t.hypo.snackNeeded : t.hypo.snackNotNeeded}</div>
              </>
            )}
          </section>
        )}

        {hypo && (
          <section className="card">
            <div style={{ fontWeight: 600, fontSize: 14 }}>{t.hypo.cause}</div>
            <div className="chips wrap" style={{ marginTop: 8 }}>
              {causes.map((c) => (
                <button key={c} className="chip" onClick={() => resolveHypo(c)}>{t.hypo.causes[c]}</button>
              ))}
            </div>
            <button className="btn secondary" style={{ marginTop: 10, width: '100%' }} onClick={() => resolveHypo()}>
              {t.hypo.resolved}
            </button>
          </section>
        )}

        <section className="callout warn">
          <div className="callout-t">{t.hypo.unconscious}</div>
          <ol>
            <li>{t.hypo.unc1}</li>
            <li>{t.hypo.unc2}</li>
            <li>{f(t.hypo.unc3, { kind: t.hypo.glucagonKinds[patient.glucagon.kind], dose: patient.glucagon.dose })}</li>
            <li>{f(t.hypo.unc4, { n: patient.emergencyNumber })}</li>
          </ol>
          <div className="muted-warn">{f(t.hypo.glucagonWhere, { where: patient.glucagon.locations })}</div>
          <a className="btn danger" href={`tel:${patient.emergencyNumber}`}>
            <Icon name="phone" size={18} style={{ marginRight: 8 }} />{f(t.hypo.call, { n: patient.emergencyNumber })}
          </a>
        </section>

        <section className="card">
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t.hypo.signs}</div>
          <p className="body">{t.hypo.signsBody}</p>
          <p className="body muted">{t.hypo.sensorLag}</p>
        </section>

        {hypoLog.some((h) => h.resolvedAt) && (
          <>
            <h2 className="section-title">{t.hypo.log}</h2>
            <div className="card list">
              {hypoLog.filter((h) => h.resolvedAt).slice(-5).reverse().map((h) => (
                <div key={h.id} className="list-row">
                  <span>{new Date(h.start).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })} · {fmtGlucose(h.mgdl, unit, locale)} {unitLabel(unit)}</span>
                  <span className="muted">{h.cause ? t.hypo.causes[h.cause] : ''}</span>
                </div>
              ))}
            </div>
          </>
        )}

        <Disclaimer />
      </main>
    </>
  );
}

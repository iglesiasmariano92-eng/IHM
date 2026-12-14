import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { demoDays, demoPlan } from '../data/demo';
import { fmtTime } from '../lib/time';
import { useAlerts } from '../state/useAlerts';
import { ExerciseCheck } from '../components/ExerciseCheck';

export function Plan({ initialDay }: { initialDay: number }) {
  const { t, f, patient, locale, ketones } = useApp();
  const { recent } = useAlerts();
  const days = demoDays(5);
  const [sel, setSel] = useState(Math.min(Math.max(initialDay, 0), days.length - 1));
  const items = demoPlan(patient.id, days[sel]);

  const carbs = items.reduce((s, i) => s + (i.kind === 'meal' ? i.carbs : 0), 0);
  const acts = items.filter((i) => i.kind === 'activity');
  const minutes = acts.reduce((s, i) => s + i.minutes, 0);
  const pct = Math.round((carbs / patient.carbGoal) * 100);
  const sport = acts.find((a) => a.intensity !== 'low');

  return (
    <>
      <header className="page-title">
        <h1>{t.plan.title}</h1>
        <p>{f(t.plan.subtitle, { name: patient.name })}</p>
      </header>
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="days" role="group" aria-label={t.plan.title}>
          {days.map((d, i) => {
            const date = new Date(d);
            return (
              <button key={d} className="day" aria-pressed={i === sel} onClick={() => setSel(i)}
                aria-label={date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}>
                <span>{date.toLocaleDateString(locale, { weekday: 'short' }).replace('.', '')}</span>
                {date.getDate()}
              </button>
            );
          })}
        </div>

        <section className="summary">
          <div>
            <div className="l">{t.plan.carbs}</div>
            <div className="v">{carbs} g</div>
            <div className={`bar ${pct > 100 ? 'over' : ''}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
            <div className="l" style={{ marginTop: 4 }}>{f(t.plan.goal, { g: patient.carbGoal })}</div>
          </div>
          <div className="divider" />
          <div>
            <div className="l">{t.plan.activity}</div>
            <div className="v">{minutes} {t.common.min}</div>
            <div className="l" style={{ marginTop: 6 }}>{acts.map((a) => a.title).join(' + ') || '–'}</div>
          </div>
        </section>

        {items.length ? (
          <ul className="timeline">
            {items.map((it) => {
              const food = it.kind === 'meal';
              return (
                <li key={it.id}>
                  <div className="time">{fmtTime(it.time, locale)}</div>
                  <div className="item">
                    <div className={`dot ${food ? 'food-bg' : 'move-bg'}`} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="tt">{it.title}</div>
                      <div className="ts">{it.kind === 'meal' ? it.foods : `${it.minutes} ${t.common.min} · ${t.intensityLong[it.intensity]}`}</div>
                    </div>
                    <div className={`tag ${food ? 'food-c' : 'move-c'}`}>
                      {it.kind === 'meal' ? `${it.carbs} g` : t.intensity[it.intensity]}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="placeholder">{t.plan.empty}</div>
        )}

        {sport && <ExerciseCheck activity={sport} last={recent?.[recent.length - 1]} ketones={ketones} />}

        <div className="btn-row">
          <button className="btn primary" disabled title={t.plan.comingSoon}>{t.plan.add}</button>
          <button className="btn secondary" disabled title={t.plan.comingSoon}>{t.plan.share}</button>
        </div>
        <p className="fine">{t.plan.comingSoon}</p>
      </main>
    </>
  );
}

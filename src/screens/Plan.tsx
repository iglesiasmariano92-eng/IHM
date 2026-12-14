import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { useAlerts } from '../state/useAlerts';
import { copyDay, itemsOn, useStore, type Item } from '../data/store';
import { demoDays } from '../data/demo';
import { DAY, fmtTime } from '../lib/time';
import { ExerciseCheck } from '../components/ExerciseCheck';
import { ItemSheet } from '../components/ItemSheet';
import { ShareSheet } from '../components/ShareSheet';
import type { PlanItem } from '../data/types';

export function Plan({ initialDay }: { initialDay: number }) {
  const { t, f, patient, locale, ketones } = useApp();
  const { recent } = useAlerts();
  const { items: all } = useStore();
  const days = demoDays(7);
  const [sel, setSel] = useState(Math.min(Math.max(initialDay, 0), days.length - 1));
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const [sharing, setSharing] = useState(false);
  const day = days[sel];
  const items = itemsOn(patient.id, day, all);
  const plan = items.filter((i): i is PlanItem => i.kind !== 'note');
  const prev = day - DAY;
  const prevPlan = itemsOn(patient.id, prev, all).filter((i) => i.kind !== 'note');

  const carbs = plan.reduce((s, i) => s + (i.kind === 'meal' ? i.carbs : 0), 0);
  const acts = plan.filter((i) => i.kind === 'activity');
  const minutes = acts.reduce((s, i) => s + i.minutes, 0);
  const pct = patient.carbGoal ? Math.round((carbs / patient.carbGoal) * 100) : 0;
  const sport = acts.find((a) => a.intensity !== 'low');
  const weekday = (d: number) => new Date(d).toLocaleDateString(locale, { weekday: 'long' });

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
              const note = it.kind === 'note';
              return (
                <li key={it.id}>
                  <div className="time">{fmtTime(it.time, locale)}</div>
                  <button className="item" onClick={() => setEditing(it)}>
                    <div className={`dot ${food ? 'food-bg' : note ? 'note-bg' : 'move-bg'}`} />
                    <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                      <div className="tt">{it.kind === 'note' ? t.form.kinds.note : it.title}</div>
                      <div className="ts">
                        {it.kind === 'meal' ? it.foods : it.kind === 'activity' ? `${it.minutes} ${t.common.min} · ${t.intensityLong[it.intensity]}` : it.text}
                      </div>
                    </div>
                    {it.kind !== 'note' && (
                      <div className={`tag ${food ? 'food-c' : 'move-c'}`}>
                        {it.kind === 'meal' ? `${it.carbs} g` : t.intensity[it.intensity]}
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="placeholder">
            {t.plan.empty}
            {prevPlan.length > 0 && (
              <button className="btn secondary" onClick={() => copyDay(patient.id, prev, day)}>
                {f(t.planExtra.copyFrom, { day: weekday(prev) })}
              </button>
            )}
          </div>
        )}
        {items.length > 0 && <p className="fine" style={{ margin: 0 }}>{t.planExtra.tapToEdit}</p>}

        {sport && <ExerciseCheck activity={sport} last={recent?.[recent.length - 1]} ketones={ketones} />}

        <div className="btn-row">
          <button className="btn primary" onClick={() => setEditing('new')}>{t.plan.add}</button>
          <button className="btn secondary" onClick={() => setSharing(true)} disabled={!plan.length}>{t.plan.share}</button>
        </div>
      </main>
      {editing && <ItemSheet day={day} item={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {sharing && <ShareSheet day={day} items={plan} onClose={() => setSharing(false)} />}
    </>
  );
}

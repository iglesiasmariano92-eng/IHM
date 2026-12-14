import type { Activity, KetoneReading, Reading } from '../data/types';
import { useApp } from '../state/AppContext';
import { EXERCISE } from '../lib/ispad';
import { exerciseAdvice } from '../lib/exercise';
import { fmtGlucose, fmtThreshold, unitLabel } from '../lib/units';
import { HOUR } from '../lib/time';

/** Tarjeta "Antes de <actividad>": con la glucosa actual si la actividad es hoy y pronto. */
export function ExerciseCheck({ activity, last, ketones }: { activity: Activity; last?: Reading; ketones: KetoneReading[] }) {
  const { t, f, unit, locale } = useApp();
  const g = (v: number) => `${fmtThreshold(v, unit, locale)} ${unitLabel(unit)}`;
  const soon = last && activity.time - Date.now() < 3 * HOUR && activity.time > Date.now() - HOUR;
  const k = ketones.filter((x) => Date.now() - x.time < 6 * HOUR).sort((a, b) => b.time - a.time)[0];
  const advice = soon && last ? exerciseAdvice(last.mgdl, k?.mmol ?? null, unit) : null;
  const msg = advice && {
    eat: f(t.exercise.eat, { v: g(EXERCISE.eatBelow) }),
    between: f(t.exercise.between, { lo: g(EXERCISE.eatBelow), hi: g(EXERCISE.idealLow) }),
    ideal: f(t.exercise.ideal, { lo: g(EXERCISE.idealLow), hi: g(EXERCISE.idealHigh) }),
    aboveIdeal: f(t.exercise.aboveIdeal, { lo: g(EXERCISE.idealHigh), hi: g(EXERCISE.onlyMildAbove) }),
    measureKetones: f(t.exercise.measureKetones, { v: g(EXERCISE.onlyMildAbove) }),
    onlyMild: f(t.exercise.onlyMild, { v: g(EXERCISE.onlyMildAbove) }),
    ketonesMild: f(t.exercise.ketonesMild, { v: k?.mmol.toLocaleString(locale) ?? '' }),
    ketonesHigh: f(t.exercise.ketonesHigh, { v: k?.mmol.toLocaleString(locale) ?? '' })
  }[advice];
  const warn = advice && advice !== 'ideal' && advice !== 'between' && advice !== 'aboveIdeal';

  return (
    <section className={`callout ${warn ? 'warn' : 'info'}`}>
      <div className="callout-t">{f(t.exercise.title, { act: activity.title.toLowerCase() })}</div>
      <div>{t.exercise[activity.type]}</div>
      {advice && last && (
        <div style={{ marginTop: 6 }}>
          <strong>{f(t.exercise.now, { v: `${fmtGlucose(last.mgdl, unit, locale)} ${unitLabel(unit)}` })}</strong> · {msg}
        </div>
      )}
      {!advice && <div style={{ marginTop: 6 }}>{f(t.plan.activityAlert, { act: activity.title.toLowerCase() })}</div>}
      <ul>{t.exercise.tips.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}

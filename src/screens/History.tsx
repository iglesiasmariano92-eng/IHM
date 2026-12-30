import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { useReadings } from '../state/useReadings';
import { a1cToMmolMol, agp, average, coefficientOfVariation, gmi, lowsBySlot, lowsPerWeek, rangeBreakdown, timeInRange, type RangeBreakdown } from '../lib/stats';
import { fmtGlucose, fmtThreshold, unitLabel } from '../lib/units';
import { TITR, METRICS_DAYS } from '../lib/ispad';
import { DAY, MIN, startOfDay } from '../lib/time';
import { AgpChart } from '../components/AgpChart';
import { Icon } from '../components/Icon';
import { ImportCard } from '../components/ImportCard';
import { dosesBetween, isDemo, useStore } from '../data/store';

/** Historial: métricas de ISPAD sobre 7/14/30 días, AGP y bajas por franja. */
export function History() {
  const { t, f, patient, unit, locale } = useApp();
  const [range, setRange] = useState(METRICS_DAYS);
  const now = Math.floor(Date.now() / (5 * MIN)) * 5 * MIN;
  const from = startOfDay(now) - (range - 1) * DAY;
  const rs = useReadings(patient, from, now) ?? [];
  const tg = patient.targets;
  const { doses: allDoses } = useStore();
  const doses = dosesBetween(patient.id, from, now + 1, allDoses);
  const doseDays = useMemo(() => {
    const m = new Map<number, { rapid: number; basal: number; n: number }>();
    for (const d of doses) {
      const k = startOfDay(d.time);
      const e = m.get(k) ?? { rapid: 0, basal: 0, n: 0 };
      e[d.insulin] += d.units;
      e.n++;
      m.set(k, e);
    }
    return [...m].sort((a, b) => b[0] - a[0]);
  }, [doses]);

  const m = useMemo(() => ({
    br: rangeBreakdown(rs, tg),
    avg: average(rs),
    cv: coefficientOfVariation(rs),
    gmi: gmi(rs),
    lpw: lowsPerWeek(rs, tg.low, from, now),
    slots: lowsBySlot(rs, tg.low),
    agp: agp(rs),
    titr: timeInRange(rs, TITR.low, TITR.high)
  }), [rs, tg, from, now]);

  const g = (v: number) => fmtThreshold(v, unit, locale);
  const u = unitLabel(unit);
  const rows: { k: keyof RangeBreakdown; label: string; goal: string; ok: boolean }[] = [
    { k: 'veryHigh', label: f(t.history.labels.veryHigh, { v: g(tg.veryHigh) }), goal: `<${tg.tar250Goal} %`, ok: m.br.veryHigh < tg.tar250Goal },
    { k: 'high', label: f(t.history.labels.high, { lo: g(tg.high), hi: g(tg.veryHigh) }), goal: `<${tg.tarGoal} %`, ok: m.br.high + m.br.veryHigh < tg.tarGoal },
    { k: 'inRange', label: f(t.history.labels.inRange, { lo: g(tg.low), hi: g(tg.high) }), goal: `>${tg.tirGoal} %`, ok: m.br.inRange > tg.tirGoal },
    { k: 'low', label: f(t.history.labels.low, { lo: g(tg.veryLow), hi: g(tg.low) }), goal: `<${tg.tbrGoal} %`, ok: m.br.low + m.br.veryLow < tg.tbrGoal },
    { k: 'veryLow', label: f(t.history.labels.veryLow, { v: g(tg.veryLow) }), goal: `<${tg.tbr54Goal} %`, ok: m.br.veryLow < tg.tbr54Goal }
  ];
  const dateStr = (d: number) => new Date(d).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const pct = (v: number) => `${v.toLocaleString(locale, { maximumFractionDigits: 1 })} %`;

  return (
    <>
      <header className="page-title no-print"><h1>{t.history.title}</h1><p>{patient.name}{isDemo(patient) ? ` · ${t.common.demo}` : ''}</p></header>
      <header className="print-only print-head">
        <h1>{f(t.history.printTitle, { name: patient.name })}</h1>
        <p>{f(t.history.printMeta, { from: dateStr(from), to: dateStr(now), today: dateStr(Date.now()) })}{isDemo(patient) ? ` · ${t.common.demo}` : ''}</p>
      </header>
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="seg no-print">
          {[7, 14, 30].map((n) => (
            <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>{f(t.history.days, { n })}</button>
          ))}
        </div>
        {range !== METRICS_DAYS && <p className="fine" style={{ textAlign: 'left' }}>{t.history.window}</p>}
        {!rs.length && <div className="card muted">{t.history.empty}</div>}
        {!rs.length && <ImportCard />}
        {!!rs.length && <>

        <section className="card">
          <h2 className="card-title">{t.history.ranges}</h2>
          <div className="tir">
            <div className="tir-bar" aria-hidden="true">
              {rows.map((r) => <div key={r.k} className={`seg-${r.k}`} style={{ flexGrow: Math.max(m.br[r.k], 0.4) }} />)}
            </div>
            <ul className="tir-rows">
              {rows.map((r) => (
                <li key={r.k}>
                  <span className={`sw seg-${r.k}`} aria-hidden="true" />
                  <span className="grow">{r.label}</span>
                  <strong>{pct(m.br[r.k])}</strong>
                  <span className={`goal ${r.ok ? 'ok' : 'warn'}`} title={r.ok ? t.history.met : t.history.notMet}>
                    {f(t.history.goal, { g: r.goal })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="stats two">
          <div className="stat"><div className="v">{rs.length ? fmtGlucose(m.avg, unit, locale) : '–'}</div><div className="l">{t.history.avg} {u}</div></div>
          <div className="stat report-only">
            <div className="v">{m.gmi.toLocaleString(locale)} %</div>
            <div className="l">{t.history.gmi} · {a1cToMmolMol(m.gmi)} mmol/mol</div>
          </div>
          <div className="stat report-only">
            <div className={`v ${m.cv <= tg.cvGoal ? 'ok' : 'warn'}`}>{m.cv.toLocaleString(locale)} %</div>
            <div className="l">{t.history.cv} · {f(t.history.goal, { g: `≤${tg.cvGoal} %` })}</div>
          </div>
          <div className="stat">
            <div className={`v ${m.lpw ? 'warn' : ''}`}>{m.lpw.toLocaleString(locale)}</div>
            <div className="l">{t.history.lowsWeek}</div>
          </div>
          {patient.age < TITR.underAge && (
            <div className="stat">
              <div className={`v ${m.titr > TITR.goal ? 'ok' : 'warn'}`}>{m.titr} %</div>
              <div className="l">{t.history.titr} · {t.history.titrNote}</div>
            </div>
          )}
        </div>
        <p className="fine report-only" style={{ textAlign: 'left' }}>{t.history.gmiNote}</p>
        <p className="fine no-print" style={{ textAlign: 'left', margin: 0 }}>{t.history.moreInReport}</p>

        <section className="card">
          <h2 className="card-title">{t.history.agp}</h2>
          <AgpChart points={m.agp} low={tg.low} high={tg.high} unit={unit} locale={locale} label={t.history.agp} />
          <div className="muted" style={{ fontSize: 11 }}>{t.history.agpLegend} · {u}</div>
        </section>

        <section className="card">
          <h2 className="card-title">{t.history.bySlot}</h2>
          <div className="slots">
            {(Object.keys(m.slots) as (keyof typeof m.slots)[]).map((s) => (
              <div key={s} className="slot">
                <div className={`v ${m.slots[s] ? 'warn' : ''}`}>{m.slots[s]}</div>
                <div className="l">{t.history.slots[s]}</div>
              </div>
            ))}
          </div>
        </section>

        </>}
        {doseDays.length > 0 && (
          <section className="card">
            <h2 className="card-title">{t.history.insulinTitle}</h2>
            <div className="muted" style={{ fontSize: 11, marginBottom: 4 }}>{t.history.insulinCols}</div>
            <div className="list">
              {doseDays.map(([d, e]) => (
                <div key={d} className="list-row">
                  <span>{new Date(d).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <span>{e.rapid.toLocaleString(locale)} U · {e.basal.toLocaleString(locale)} U</span>
                </div>
              ))}
            </div>
          </section>
        )}
        {!!rs.length && <ImportCard />}
        <button className="btn secondary no-print" disabled={!rs.length} onClick={() => window.print()}>
          <Icon name="book" size={18} style={{ marginRight: 6 }} />{t.history.print}
        </button>
        <p className="fine print-only">{t.settings.legal}</p>
      </main>
    </>
  );
}

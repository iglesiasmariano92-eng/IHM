import { useMemo, useState } from 'react';
import { RecordSheet } from '../components/RecordSheet';
import { useApp } from '../state/AppContext';
import { useReadings } from '../state/useReadings';
import { useAlerts } from '../state/useAlerts';
import { navigate } from '../state/router';
import { average, lowEpisodes, statusOf, timeInRange, trendFrom } from '../lib/stats';
import { fmtGlucose, fmtThreshold, unitLabel } from '../lib/units';
import { fmtTime, HOUR, MIN, startOfDay } from '../lib/time';
import { isDemo, isSelfManaged, lastDose, planOn, useStore } from '../data/store';
import type { InsulinDose } from '../data/types';
import { GlucoseChart } from '../components/GlucoseChart';
import { Icon, TrendArrow } from '../components/Icon';
import { TopBar } from '../components/TopBar';
import { AlertCard } from '../components/AlertCard';
import { PlanRow } from './PlanRow';

export function Home() {
  const { t, f, patient, locale, unit } = useApp();
  const { alerts } = useAlerts();
  const { items, doses, readOnly } = useStore();
  const [recording, setRecording] = useState<false | 'glucose' | 'insulin'>(false);
  const [editDose, setEditDose] = useState<InsulinDose | null>(null);
  const tg = patient.targets;
  // Ventana fija por minuto para que el hook no se recalcule en cada render.
  const now = Math.floor(Date.now() / MIN) * MIN;
  const dayStart = startOfDay(now);
  const from = Math.min(dayStart, now - 6 * HOUR);
  const readings = useReadings(patient, from, now);
  const today = useMemo(() => readings?.filter((r) => r.time >= dayStart) ?? [], [readings, dayStart]);

  const last = readings?.[readings.length - 1];
  const trend = readings ? trendFrom(readings) : 'unknown';
  const status = last ? statusOf(last.mgdl, tg) : null;
  const lows = lowEpisodes(today, tg.low);
  const ago = last ? Math.max(0, Math.round((Date.now() - last.time) / MIN)) : 0;
  const ok = status === 'inRange';

  const upcoming = planOn(patient.id, now, items).filter((i) => i.time > now).slice(0, 2);
  const until = (t0: number) => {
    const m = Math.round((t0 - now) / MIN);
    return m < 60 ? f(t.home.inMin, { n: m }) : f(t.home.inH, { n: Math.round(m / 60) });
  };
  const top = alerts.filter((a) => a.priority !== 'low');
  const lastRapid = lastDose(patient.id, 'rapid', doses);
  const lastBasal = lastDose(patient.id, 'basal', doses);
  const since = (t0: number) => {
    const m = Math.round((Date.now() - t0) / MIN);
    if (m < 60) return f(t.home.agoMin, { n: m });
    if (m < 24 * 60) return f(t.home.agoH, { n: Math.floor(m / 60) });
    return startOfDay(t0) === dayStart - 24 * HOUR ? t.home.yesterday : new Date(t0).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  };
  const doseLine = (d: InsulinDose) =>
    f(t.home.lastDose, { type: t.record[d.insulin], u: d.units.toLocaleString(locale), time: fmtTime(d.time, locale), by: d.by ?? '–', ago: since(d.time) });
  const recentDoses = [lastRapid, lastBasal].filter((d): d is InsulinDose => !!d && Date.now() - d.time < 36 * HOUR);

  return (
    <>
      <TopBar alerts={alerts} />
      <main className="screen" style={{ marginTop: 12 }}>
        {readOnly && <a className="callout info" href="#/account" style={{ textDecoration: 'none', color: 'inherit' }}>{t.account.readOnly}</a>}
        {top[0] && <AlertCard alert={top[0]} compact />}

        <section className="hero" aria-live="polite">
          <div className="hero-top">
            <div className="hero-sub">{[patient.name, patient.sensorLabel, isDemo(patient) ? t.common.demo : patient.sourceId === 'manual' ? t.settings.manual : ''].filter(Boolean).join(' · ')}</div>
            {status && <div className={`pill ${ok ? '' : 'warn'}`}>{t.status[status]}</div>}
          </div>
          {last ? (
            <>
              <div className="hero-value">
                <div className="num">{fmtGlucose(last.mgdl, unit, locale)}</div>
                <div className="unit">{unitLabel(unit)}</div>
                <TrendArrow trend={trend} label={t.trend[trend]} color={ok ? 'var(--hero-accent)' : 'var(--hero-warn)'} />
              </div>
              <div className="hero-meta">{f(t.home.minutesAgo, { n: ago })} · {t.trend[trend]}</div>
            </>
          ) : (
            <div className="hero-value"><div className="unit">{patient.sourceId === 'manual' ? t.home.noDataManual : t.home.noData}</div></div>
          )}
          <GlucoseChart readings={readings ?? []} from={from} to={now} low={tg.low} high={tg.high} label={t.home.todayCurve} locale={locale} />
        </section>

        <div className="stats">
          <div className="stat"><div className="v ok">{today.length ? `${timeInRange(today, tg.low, tg.high)}%` : '–'}</div><div className="l">{t.home.tir}</div></div>
          <div className="stat"><div className="v">{today.length ? fmtGlucose(average(today), unit, locale) : '–'}</div><div className="l">{t.home.avg} {unitLabel(unit)}</div></div>
          <div className="stat">
            <div className={`v ${lows.count ? 'warn' : ''}`}>{lows.count}</div>
            <div className="l">{lows.count && lows.minValue ? f(t.home.lowsNear, { v: fmtThreshold(lows.minValue, unit, locale) }) : t.home.noLows}</div>
          </div>
        </div>

        {patient.therapy !== 'aid' && (
          <section className="card dose-card" aria-live="polite">
            <div className="dose-head">
              <span className="badge-icon move"><Icon name="drop" size={18} /></span>
              <b>{t.home.lastInsulin}</b>
              <button className="btn small" onClick={() => setRecording('insulin')}>+ {t.record.insulin}</button>
            </div>
            {recentDoses.length ? recentDoses.map((d) => (
              <button key={d.id} className="dose-line" onClick={() => setEditDose(d)}>{doseLine(d)}</button>
            )) : <p className="muted" style={{ margin: 0, fontSize: 12 }}>{t.home.noDoses}</p>}
          </section>
        )}

        <nav className="quick" aria-label={t.learn.title}>
          <a href="#/hypo" className="quick-item"><span className="badge-icon food"><Icon name="candy" size={20} /></span>{isSelfManaged(patient) ? t.home.quick.hypoSelf : t.home.quick.hypo}</a>
          <a href="#/sick" className="quick-item"><span className="badge-icon food"><Icon name="drop" size={20} /></span>{t.home.quick.sick}</a>
          <a href="#/learn" className="quick-item"><span className="badge-icon move"><Icon name="book" size={20} /></span>{t.home.quick.learn}</a>
        </nav>

        <h2 className="section-title">{t.home.next}</h2>
        {upcoming.length ? (
          upcoming.map((it) => <PlanRow key={it.id} item={it} right={until(it.time)} />)
        ) : (
          <div className="card" style={{ fontSize: 13, color: 'var(--muted)' }}>{t.home.nothingNext}</div>
        )}

        <div className="btn-row">
          <button className="btn secondary" onClick={() => setRecording('glucose')}>
            <Icon name="drop" size={18} style={{ marginRight: 6 }} />{t.record.button}
          </button>
          <button className="btn primary" onClick={() => navigate('plan', { day: '1' })}>
            <Icon name="plan" size={18} style={{ marginRight: 6 }} />{t.home.planTomorrow}
          </button>
        </div>
        <p className="fine">{t.home.sensorNote}</p>
      </main>
      {recording && <RecordSheet initial={recording} onClose={() => setRecording(false)} />}
      {editDose && <RecordSheet dose={editDose} onClose={() => setEditDose(null)} />}
    </>
  );
}

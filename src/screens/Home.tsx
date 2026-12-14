import { useMemo } from 'react';
import { useApp } from '../state/AppContext';
import { useReadings } from '../state/useReadings';
import { navigate } from '../state/router';
import { average, lowEpisodes, statusOf, timeInRange, trendFrom } from '../lib/stats';
import { HOUR, MIN, startOfDay } from '../lib/time';
import { demoPlan } from '../data/demo';
import { GlucoseChart } from '../components/GlucoseChart';
import { Icon, TrendArrow } from '../components/Icon';
import { TopBar } from '../components/TopBar';
import { PlanRow } from './PlanRow';

export function Home() {
  const { t, f, patient, locale } = useApp();
  // Ventana fija por minuto para que el hook no se recalcule en cada render.
  const now = Math.floor(Date.now() / MIN) * MIN;
  const dayStart = startOfDay(now);
  const from = Math.min(dayStart, now - 6 * HOUR);
  const readings = useReadings(patient, from, now);
  const today = useMemo(() => readings?.filter((r) => r.time >= dayStart) ?? [], [readings, dayStart]);

  const last = readings?.[readings.length - 1];
  const trend = readings ? trendFrom(readings) : 'unknown';
  const status = last ? statusOf(last.mgdl, patient.rangeLow, patient.rangeHigh) : null;
  const lows = lowEpisodes(today, patient.rangeLow);
  const ago = last ? Math.max(0, Math.round((Date.now() - last.time) / MIN)) : 0;

  const upcoming = demoPlan(patient.id, now).filter((i) => i.time > now).slice(0, 2);
  const until = (t0: number) => {
    const m = Math.round((t0 - now) / MIN);
    return m < 60 ? f(t.home.inMin, { n: m }) : f(t.home.inH, { n: Math.round(m / 60) });
  };

  return (
    <>
      <TopBar />
      <main className="screen" style={{ marginTop: 12 }}>
        <section className="hero" aria-live="polite">
          <div className="hero-top">
            <div className="hero-sub">{patient.name} · {patient.sensorLabel} · {t.common.demo}</div>
            {status && <div className={`pill ${status === 'inRange' ? '' : 'warn'}`}>{t.status[status]}</div>}
          </div>
          {last ? (
            <>
              <div className="hero-value">
                <div className="num">{last.mgdl}</div>
                <div className="unit">mg/dL</div>
                <TrendArrow trend={trend} label={t.trend[trend]}
                  color={status === 'inRange' ? 'var(--hero-accent)' : 'var(--hero-warn)'} />
              </div>
              <div className="hero-meta">{f(t.home.minutesAgo, { n: ago })} · {t.trend[trend]}</div>
            </>
          ) : (
            <div className="hero-value"><div className="unit">{t.home.noData}</div></div>
          )}
          <GlucoseChart readings={readings ?? []} from={from} to={now} low={patient.rangeLow} high={patient.rangeHigh}
            label={t.home.todayCurve} locale={locale} />
        </section>

        <div className="stats">
          <div className="stat"><div className="v ok">{timeInRange(today, patient.rangeLow, patient.rangeHigh)}%</div><div className="l">{t.home.tir}</div></div>
          <div className="stat"><div className="v">{average(today) || '–'}</div><div className="l">{t.home.avg}</div></div>
          <div className="stat">
            <div className={`v ${lows.count ? 'warn' : ''}`}>{lows.count}</div>
            <div className="l">{lows.count && lows.minValue ? f(t.home.lowsNear, { v: lows.minValue }) : t.home.noLows}</div>
          </div>
        </div>

        <h2 className="section-title">{t.home.next}</h2>
        {upcoming.length ? (
          upcoming.map((it) => <PlanRow key={it.id} item={it} right={until(it.time)} />)
        ) : (
          <div className="card s" style={{ fontSize: 13, color: 'var(--muted)' }}>{t.home.nothingNext}</div>
        )}

        <button className="btn primary" onClick={() => navigate('plan', { day: '1' })}>
          <Icon name="plan" size={20} style={{ marginRight: 8 }} />{t.home.planTomorrow}
        </button>
        <p className="fine">{t.home.sensorNote}</p>
      </main>
    </>
  );
}

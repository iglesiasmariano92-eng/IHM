import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { useReadings } from '../state/useReadings';
import { average, lowEpisodes, timeInRange } from '../lib/stats';
import { DAY, MIN, startOfDay } from '../lib/time';

/** Historial: resumen de 7/14/30 días sobre los datos de demo. AGP y patrones en el paso 4. */
export function History() {
  const { t, f, patient } = useApp();
  const [range, setRange] = useState(14);
  const now = Math.floor(Date.now() / (5 * MIN)) * 5 * MIN;
  const from = startOfDay(now) - (range - 1) * DAY;
  const rs = useReadings(patient, from, now) ?? [];
  const lows = lowEpisodes(rs, patient.rangeLow);

  return (
    <>
      <header className="page-title"><h1>{t.history.title}</h1><p>{patient.name} · {t.common.demo}</p></header>
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="seg">
          {[7, 14, 30].map((n) => (
            <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>{f(t.history.days, { n })}</button>
          ))}
        </div>
        <div className="stats">
          <div className="stat"><div className="v ok">{timeInRange(rs, patient.rangeLow, patient.rangeHigh)}%</div><div className="l">{t.history.tir}</div></div>
          <div className="stat"><div className="v">{average(rs) || '–'}</div><div className="l">{t.history.avg} mg/dL</div></div>
          <div className="stat"><div className={`v ${lows.count ? 'warn' : ''}`}>{lows.count}</div><div className="l">{t.history.lows}</div></div>
        </div>
        <h2 className="section-title">{t.history.agp}</h2>
        <div className="placeholder">{t.history.comingSoon}</div>
      </main>
    </>
  );
}

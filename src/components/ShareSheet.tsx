import { useState } from 'react';
import type { PlanItem } from '../data/types';
import { useApp } from '../state/AppContext';
import { fmtTime } from '../lib/time';
import { Sheet } from './Sheet';

/** Texto del plan para la escuela (copiar o compartir). El link de solo lectura llega con las cuentas. */
export function ShareSheet({ day, items, onClose }: { day: number; items: PlanItem[]; onClose: () => void }) {
  const { t, f, patient, locale } = useApp();
  const [copied, setCopied] = useState(false);
  const dayStr = new Date(day).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const lines = [
    f(t.share.header, { name: patient.name, day: dayStr }),
    '',
    ...items.map((i) =>
      i.kind === 'meal'
        ? `${fmtTime(i.time, locale)} · ${i.title}${i.foods ? ` (${i.foods})` : ''} · ${i.carbs} ${t.common.gHC}`
        : `${fmtTime(i.time, locale)} · ${i.title} · ${i.minutes} ${t.common.min} · ${t.intensityLong[i.intensity]}`
    ),
    '',
    f(t.share.hypo, {
      g: patient.hypoPlan.fastCarbsG || '…', foods: patient.hypoPlan.foods || '…',
      glucagon: [t.hypo.glucagonKinds[patient.glucagon.kind], patient.glucagon.dose].filter(Boolean).join(', '),
      n: patient.emergencyNumber
    }),
    patient.diabetesTeamPhone ? f(t.share.contact, { team: patient.diabetesTeamPhone }) : ''
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '');
  const text = lines.join('\n').trim();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const canShare = typeof navigator.share === 'function';

  return (
    <Sheet title={t.share.title} onClose={onClose}>
      <p className="muted" style={{ margin: 0 }}>{t.share.intro}</p>
      <pre className="share-text">{text}</pre>
      <div className="btn-row">
        <button className="btn primary" onClick={copy}>{copied ? t.share.copied : t.share.copy}</button>
        {canShare && <button className="btn secondary" onClick={() => navigator.share({ text }).catch(() => undefined)}>{t.share.send}</button>}
      </div>
    </Sheet>
  );
}

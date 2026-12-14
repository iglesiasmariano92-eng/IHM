import type { PlanItem } from '../data/types';
import { useApp } from '../state/AppContext';
import { fmtTime } from '../lib/time';
import { Icon } from '../components/Icon';

/** Fila de "Próximo en el día" (Inicio). */
export function PlanRow({ item, right }: { item: PlanItem; right?: string }) {
  const { t, locale } = useApp();
  const food = item.kind === 'meal';
  return (
    <div className="card row">
      <div className={`badge-icon ${food ? 'food' : 'move'}`}><Icon name={food ? 'food' : 'move'} size={20} /></div>
      <div className="grow">
        <div className="t">{item.title} · {fmtTime(item.time, locale)}</div>
        <div className="s">
          {item.kind === 'meal'
            ? `${item.foods} · ${item.carbs} ${t.common.gHC}`
            : `${item.minutes} ${t.common.min} · ${t.intensityLong[item.intensity]}`}
        </div>
      </div>
      {right && <div className="s">{right}</div>}
    </div>
  );
}

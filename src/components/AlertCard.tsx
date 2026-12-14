import type { Alert } from '../lib/alerts';
import { useApp } from '../state/AppContext';
import { navigate } from '../state/router';
import { fmtThreshold, unitLabel } from '../lib/units';
import { Icon } from './Icon';

/** Un aviso con su acción (ver pasos, llamar, registrar cetonas). */
export function AlertCard({ alert, compact = false }: { alert: Alert; compact?: boolean }) {
  const { t, f, patient, unit, locale } = useApp();
  const v = alert.vars ?? {};
  const vars: Record<string, string | number> = {
    n: v.n ?? patient.emergencyNumber,
    label: v.label ?? '',
    act: (v.act ?? '').toLowerCase(),
    v: v.mgdl !== undefined ? `${fmtThreshold(v.mgdl, unit, locale)} ${unitLabel(unit)}`
      : v.k !== undefined ? v.k.toLocaleString(locale, { maximumFractionDigits: 1 }) : ''
  };
  const item = t.alerts.items[alert.id];

  const act = alert.action;
  const button = (() => {
    if (!act || act === 'sensor' || act === 'supplies') return null;
    if (act === 'hypo') return <button className="btn small" onClick={() => navigate('hypo')}>{t.alerts.actions.hypo}</button>;
    if (act === 'sick') return <button className="btn small" onClick={() => navigate('sick')}>{t.alerts.actions.sick}</button>;
    if (act === 'callTeam') return <a className="btn small" href={`tel:${patient.diabetesTeamPhone.replace(/\s/g, '')}`}>{t.alerts.actions.callTeam}</a>;
    return <a className="btn small" href={`tel:${patient.emergencyNumber}`}>{f(t.alerts.actions.emergency, { n: patient.emergencyNumber })}</a>;
  })();

  return (
    <div className={`alert alert-${alert.priority}`} role={alert.priority === 'urgent' ? 'alert' : undefined}>
      <Icon name={alert.priority === 'low' ? 'bell' : 'alert'} size={20} />
      <div className="grow">
        {!compact && <div className="alert-pr">{t.alerts.priority[alert.priority]}</div>}
        <div className="alert-t">{f(item.title, vars)}</div>
        <div className="alert-b">{f(item.body, vars)}</div>
      </div>
      {button}
    </div>
  );
}

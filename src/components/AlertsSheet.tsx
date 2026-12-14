import type { Alert } from '../lib/alerts';
import { useApp } from '../state/AppContext';
import { AlertCard } from './AlertCard';
import { Sheet } from './Sheet';

export function AlertsSheet({ alerts, onClose }: { alerts: Alert[]; onClose: () => void }) {
  const { t } = useApp();
  return (
    <Sheet title={t.alerts.title} onClose={onClose}>
      {alerts.length ? alerts.map((a) => <AlertCard key={a.key} alert={a} />) : <p className="muted">{t.alerts.none}</p>}
      <p className="fine">{t.alerts.sensorNote}</p>
    </Sheet>
  );
}

import { useState } from 'react';
import { useApp } from '../state/AppContext';
import type { Alert } from '../lib/alerts';
import { Icon } from './Icon';
import { SettingsSheet } from './SettingsSheet';
import { AlertsSheet } from './AlertsSheet';

export function TopBar({ alerts }: { alerts: Alert[] }) {
  const { t, patient } = useApp();
  const [open, setOpen] = useState<'settings' | 'alerts' | null>(null);
  const urgent = alerts.some((a) => a.priority === 'urgent' || a.priority === 'high');
  return (
    <>
      <header className="topbar">
        <button className="icon-btn avatar" aria-label={t.settings.title} onClick={() => setOpen('settings')}>
          {patient.name[0]}
        </button>
        <div className="brand">{t.appName}</div>
        <button className="icon-btn bell" aria-label={`${t.alerts.title} (${alerts.length})`} onClick={() => setOpen('alerts')}>
          <Icon name="bell" size={20} />
          {alerts.length > 0 && <span className={`dot-badge ${urgent ? 'urgent' : ''}`}>{alerts.length}</span>}
        </button>
      </header>
      {open === 'settings' && <SettingsSheet onClose={() => setOpen(null)} />}
      {open === 'alerts' && <AlertsSheet alerts={alerts} onClose={() => setOpen(null)} />}
    </>
  );
}

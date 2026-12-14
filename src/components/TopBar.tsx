import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { Icon } from './Icon';
import { SettingsSheet } from './SettingsSheet';

export function TopBar() {
  const { t, patient } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="topbar">
        <button className="icon-btn avatar" aria-label={t.settings.title} onClick={() => setOpen(true)}>
          {patient.name[0]}
        </button>
        <div className="brand">{t.appName}</div>
        <button className="icon-btn" aria-label={t.alerts}>
          <Icon name="bell" size={20} />
        </button>
      </header>
      {open && <SettingsSheet onClose={() => setOpen(false)} />}
    </>
  );
}

import { useEffect } from 'react';
import { useApp, type ThemePref } from '../state/AppContext';
import { langNames, type Lang } from '../i18n';
import { Icon } from './Icon';

/** Selector de paciente (como el de portfolios de Binderly), tema e idioma. */
export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { t, f, patients, patient, setPatientId, theme, setTheme, lang, setLang } = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 id="settings-title">{t.settings.title}</h2>
          <button className="icon-btn" aria-label={t.common.close} onClick={onClose}><Icon name="close" size={20} /></button>
        </div>

        <h3>{t.settings.patients}</h3>
        {patients.map((p) => (
          <button key={p.id} className="patient" aria-pressed={p.id === patient.id}
            onClick={() => { setPatientId(p.id); onClose(); }}>
            <span className="avatar">{p.name[0]}</span>
            <span className="grow">
              <span style={{ display: 'block', fontWeight: 600 }}>{p.name}</span>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                {f(t.settings.age, { n: p.age })} · {p.sensorLabel} · {f(t.settings.range, { lo: p.rangeLow, hi: p.rangeHigh })}
              </span>
            </span>
          </button>
        ))}

        <h3>{t.settings.theme}</h3>
        <div className="seg">
          {(['system', 'light', 'dark'] as ThemePref[]).map((th) => (
            <button key={th} aria-pressed={theme === th} onClick={() => setTheme(th)}>{t.settings.themes[th]}</button>
          ))}
        </div>

        <h3>{t.settings.language}</h3>
        <div className="seg">
          {(Object.keys(langNames) as Lang[]).map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{langNames[l]}</button>
          ))}
        </div>

        <p className="fine">{t.settings.legal}</p>
      </div>
    </div>
  );
}

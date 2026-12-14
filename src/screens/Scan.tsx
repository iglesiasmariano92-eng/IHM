import { useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';

/** Escanear comida: se arma en el paso 3 (Claude Haiku con visión + Open Food Facts). */
export function Scan() {
  const { t } = useApp();
  return (
    <>
      <header className="page-title"><h1>{t.scan.title}</h1><p>{t.scan.body}</p></header>
      <main className="screen" style={{ marginTop: 14 }}>
        <div className="hero" style={{ display: 'grid', placeItems: 'center', minHeight: 260 }}>
          <Icon name="scan" size={72} style={{ color: 'var(--hero-accent)' }} />
        </div>
        <button className="btn primary" disabled><Icon name="camera" size={20} style={{ marginRight: 8 }} />{t.scan.camera}</button>
        <div className="btn-row">
          <button className="btn secondary" disabled><Icon name="image" size={18} style={{ marginRight: 6 }} />{t.scan.gallery}</button>
          <button className="btn secondary" disabled><Icon name="barcode" size={18} style={{ marginRight: 6 }} />{t.scan.barcode}</button>
        </div>
        <div className="notice">{t.scan.disclaimer}</div>
        <ul className="body-list muted">
          <li>{t.scan.portions}</li>
          <li>{t.scan.fatProtein}</li>
        </ul>
        <p className="fine">{t.common.soon}</p>
      </main>
    </>
  );
}

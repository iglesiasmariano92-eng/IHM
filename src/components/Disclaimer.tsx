import { useApp } from '../state/AppContext';

/** Aviso sugerido en el contenido médico: se muestra en pantallas educativas y de ayuda. */
export function Disclaimer() {
  const { t, f, patient } = useApp();
  return <p className="disclaimer">{f(t.disclaimer, { n: patient.emergencyNumber })}</p>;
}

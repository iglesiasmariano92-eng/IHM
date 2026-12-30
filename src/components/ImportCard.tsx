import { useRef, useState } from 'react';
import { importReadings, useStore } from '../data/store';
import { parseSensorCsv, type ImportResult } from '../lib/importCsv';
import { useApp } from '../state/AppContext';

/** Importar el archivo de LibreView o Dexcom Clarity al paciente activo. */
export function ImportCard() {
  const { t, f, patient, locale, lang } = useApp();
  const { readings } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<ImportResult | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const d = (x: number) => new Date(x).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const last = readings.filter((r) => r.patientId === patient.id && r.source === 'import').reduce((m, r) => Math.max(m, r.time), 0);

  const read = async (fl?: File) => {
    if (!fl) return;
    setMsg(null);
    const r = parseSensorCsv(await fl.text(), lang === 'en' ? 'mdy' : 'dmy');
    if (file.current) file.current.value = '';
    if (!r) return setMsg({ ok: false, text: t.history.importBad });
    setFound(r);
  };

  const confirm = async () => {
    if (!found) return;
    const n = await importReadings(patient.id, found.readings);
    setFound(null);
    setMsg({ ok: true, text: f(t.history.importDone, { n }) });
  };

  return (
    <section className="card no-print">
      <h2 className="card-title">{t.history.importTitle}</h2>
      <p className="muted" style={{ margin: '0 0 6px', fontSize: 13, lineHeight: 1.45 }}>{t.history.importBody}</p>
      <p className="muted" style={{ margin: '0 0 10px', fontSize: 12, lineHeight: 1.45 }}>{t.history.importHow}</p>
      {found ? (
        <>
          <p style={{ margin: '0 0 10px', fontSize: 14 }}>
            {f(t.history.importFound, { n: found.readings.length, from: d(found.from), to: d(found.to), name: patient.name })}
          </p>
          <div className="btn-row">
            <button className="btn secondary" onClick={() => setFound(null)}>{t.common.close}</button>
            <button className="btn primary" onClick={confirm}>{t.history.importConfirm}</button>
          </div>
        </>
      ) : (
        <button className="btn secondary" style={{ width: '100%' }} onClick={() => file.current?.click()}>{t.history.importButton}</button>
      )}
      <input ref={file} type="file" accept=".csv,text/csv,text/plain" hidden onChange={(e) => read(e.target.files?.[0])} />
      {msg && <p className={msg.ok ? 'muted' : 'form-error'} role="status" style={{ marginTop: 8 }}>{msg.text}</p>}
      {last > 0 && !msg && <p className="fine" style={{ textAlign: 'left', margin: '8px 0 0' }}>{f(t.history.importLast, { d: d(last) })}</p>}
    </section>
  );
}

import { useState } from 'react';
import type { Contact, Patient, Supply, SupplyKind, Therapy } from '../data/types';
import { deletePatient, isSelfManaged, newPatient, savePatient, uid, wantsGlucoseAlerts } from '../data/store';
import { useApp } from '../state/AppContext';
import { navigate } from '../state/router';
import { ISPAD_TARGETS } from '../lib/ispad';
import { MGDL_PER_MMOL, toUnit, unitLabel } from '../lib/units';
import { fromYMD, num, toYMD } from '../lib/form';
import { DAY } from '../lib/time';
import { BackHeader } from '../components/BackHeader';

/** Campo numérico que acepta coma decimal y no pisa lo que se está escribiendo. */
function NumField({ label, value, onChange, bad }: { label: string; value: number; onChange: (n: number) => void; bad?: boolean }) {
  const [s, setS] = useState(Number.isFinite(value) ? String(value) : '');
  return (
    <label className={`field small ${bad ? 'bad' : ''}`}>
      <span>{label}</span>
      <input inputMode="decimal" value={s} onChange={(e) => { setS(e.target.value); onChange(num(e.target.value)); }} />
    </label>
  );
}

/** Achica la foto a 320 px (JPEG) para guardarla en el teléfono sin ocupar mucho. */
async function resizePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const side = Math.min(img.width, img.height);
    const c = document.createElement('canvas');
    c.width = c.height = 320;
    c.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
    return c.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Editar el perfil (o crear un paciente). Los valores médicos los carga la familia según su médica. */
export function Profile({ isNew }: { isNew: boolean }) {
  const { t, f, patient, patients, unit, setPatientId } = useApp();
  const [p, setP] = useState<Patient>(() => (isNew ? newPatient('') : structuredClone(patient)));
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const set = <K extends keyof Patient>(k: K, v: Patient[K]) => setP((x) => ({ ...x, [k]: v }));
  const u = unitLabel(unit);
  const toShow = (mgdl: number) => toUnit(mgdl, unit);
  const fromShow = (v: number) => (unit === 'mgdl' ? Math.round(v) : Math.round(v * MGDL_PER_MMOL));
  const setTarget = (k: 'low' | 'high' | 'veryLow' | 'veryHigh', v: number) => setP((x) => ({ ...x, targets: { ...x.targets, [k]: fromShow(v) } }));
  const tg = p.targets;
  const rangeOk = tg.veryLow < tg.low && tg.low < tg.high && tg.high < tg.veryHigh && [tg.veryLow, tg.low, tg.high, tg.veryHigh].every(Number.isFinite);

  const save = async () => {
    if (!p.name.trim()) return setError(t.form.required);
    if (!rangeOk) return setError(t.profile.invalidRange);
    const clean: Patient = {
      ...p, name: p.name.trim(), supplies: p.supplies.filter((s) => s.label.trim()),
      contacts: contacts.filter((c) => c.name.trim() || c.phone.trim())
    };
    await savePatient(clean);
    setPatientId(clean.id);
    navigate('home');
  };

  const del = async () => {
    if (!confirm) return setConfirm(true);
    await deletePatient(p.id);
    setPatientId(patients.find((x) => x.id !== p.id)?.id ?? '');
    navigate('home');
  };

  const contacts = p.contacts ?? [];
  const setContact = (id: string, patch: Partial<Contact>) => set('contacts', contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const self = isSelfManaged(p);
  const alertsOn = wantsGlucoseAlerts(p);
  const setSupply = (id: string, patch: Partial<Supply>) => set('supplies', p.supplies.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const supplyKinds: SupplyKind[] = ['glucagon', 'insulin', 'sensor', 'catheter', 'ketoneStrips'];

  return (
    <>
      <BackHeader title={isNew ? t.profile.newTitle : f(t.profile.title, { name: patient.name })} />
      <main className="screen" style={{ marginTop: 14 }}>
        <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <h2 className="section-title">{t.profile.basics}</h2>
          <label className={`field ${error && !p.name.trim() ? 'bad' : ''}`}>
            <span>{t.profile.name}</span>
            <input value={p.name} onChange={(e) => set('name', e.target.value)} />
          </label>
          <div className="field-row">
            <NumField label={t.profile.age} value={p.age} onChange={(n) => set('age', Math.round(n))} />
            <NumField label={t.profile.weight} value={p.weightKg ?? NaN} onChange={(n) => set('weightKg', Number.isFinite(n) ? n : undefined)} />
          </div>
          <div className="field">
            <span>{t.profile.photo}</span>
            <div className="photo-row">
              {p.photo ? <img src={p.photo} alt="" /> : <div className="care-avatar" aria-hidden>{p.name[0] ?? '?'}</div>}
              <label className="btn small">
                {t.profile.choosePhoto}
                <input type="file" accept="image/*" hidden onChange={async (e) => { const fl = e.target.files?.[0]; if (fl) set('photo', await resizePhoto(fl)); }} />
              </label>
              {p.photo && <button type="button" className="btn small" onClick={() => set('photo', undefined)}>{t.profile.removePhoto}</button>}
            </div>
          </div>
          <div className="field">
            <span>{t.profile.manages}</span>
            <div className="seg">
              <button type="button" aria-pressed={!self} onClick={() => set('selfManaged', false)}>{t.profile.managesFamily}</button>
              <button type="button" aria-pressed={self} onClick={() => set('selfManaged', true)}>{f(t.profile.managesSelf, { name: p.name || '…' })}</button>
            </div>
            <span style={{ fontWeight: 400, fontSize: 12 }}>{t.profile.managesHint}</span>
          </div>
          <div className="field">
            <span>{t.profile.therapy}</span>
            <div className="seg">
              {(['pens', 'pump', 'aid'] as Therapy[]).map((x) => <button type="button" key={x} aria-pressed={p.therapy === x} onClick={() => set('therapy', x)}>{t.settings.therapy[x]}</button>)}
            </div>
          </div>
          {!isNew && patient.sourceId === 'demo' && <div className="field">
            <span>{t.profile.source}</span>
            <div className="seg">
              {(['demo', 'manual'] as const).map((x) => <button type="button" key={x} aria-pressed={p.sourceId === x} onClick={() => set('sourceId', x)}>{t.profile.sources[x]}</button>)}
            </div>
          </div>}
          <div className="field">
            <span>{t.profile.glucoseAlerts}</span>
            <div className="seg">
              <button type="button" aria-pressed={alertsOn} onClick={() => set('glucoseAlerts', true)}>{t.profile.on}</button>
              <button type="button" aria-pressed={!alertsOn} onClick={() => set('glucoseAlerts', false)}>{t.profile.off}</button>
            </div>
            {p.therapy === 'aid' && <span style={{ fontWeight: 400, fontSize: 12 }}>{t.profile.glucoseAlertsHint}</span>}
          </div>
          <label className="field">
            <span>{t.profile.sensor}</span>
            <input value={p.sensorLabel} onChange={(e) => set('sensorLabel', e.target.value)} placeholder="FreeStyle Libre, Dexcom…" />
          </label>

          <h2 className="section-title">{t.profile.targets}</h2>
          <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{t.profile.targetsHint}</p>
          <div className="field-row" key={`r${resetKey}`}>
            <NumField label={`${t.profile.veryLow} ${u}`} value={toShow(tg.veryLow)} onChange={(n) => setTarget('veryLow', n)} bad={!rangeOk} />
            <NumField label={`${t.profile.low} ${u}`} value={toShow(tg.low)} onChange={(n) => setTarget('low', n)} bad={!rangeOk} />
          </div>
          <div className="field-row" key={`h${resetKey}`}>
            <NumField label={`${t.profile.high} ${u}`} value={toShow(tg.high)} onChange={(n) => setTarget('high', n)} bad={!rangeOk} />
            <NumField label={`${t.profile.veryHigh} ${u}`} value={toShow(tg.veryHigh)} onChange={(n) => setTarget('veryHigh', n)} bad={!rangeOk} />
          </div>
          <div className="field-row" key={`g${resetKey}`}>
            <NumField label={t.profile.tirGoal} value={tg.tirGoal} onChange={(n) => set('targets', { ...tg, tirGoal: n })} />
            <NumField label={t.profile.carbGoal} value={p.carbGoal} onChange={(n) => set('carbGoal', Math.round(n) || 0)} />
          </div>
          <button type="button" className="btn secondary" onClick={() => { set('targets', { ...ISPAD_TARGETS }); setResetKey((k) => k + 1); }}>{t.profile.resetIspad}</button>

          <h2 className="section-title">{t.profile.hypoPlan}</h2>
          <div className="field-row">
            <NumField label={t.profile.fastCarbs} value={p.hypoPlan.fastCarbsG} onChange={(n) => set('hypoPlan', { ...p.hypoPlan, fastCarbsG: n || 0 })} />
            {p.therapy === 'aid' && (
              <NumField label={t.profile.aidFastCarbs} value={p.hypoPlan.aidFastCarbsG ?? NaN} onChange={(n) => set('hypoPlan', { ...p.hypoPlan, aidFastCarbsG: Number.isFinite(n) ? n : undefined })} />
            )}
          </div>
          <label className="field">
            <span>{t.profile.foods}</span>
            <input value={p.hypoPlan.foods} onChange={(e) => set('hypoPlan', { ...p.hypoPlan, foods: e.target.value })} />
          </label>

          <h2 className="section-title">{t.profile.glucagon}</h2>
          <div className="field">
            <span>{t.profile.glucagonKind}</span>
            <div className="seg">
              {(['nasal', 'injectable'] as const).map((x) => <button type="button" key={x} aria-pressed={p.glucagon.kind === x} onClick={() => set('glucagon', { ...p.glucagon, kind: x })}>{t.hypo.glucagonKinds[x]}</button>)}
            </div>
          </div>
          <label className="field">
            <span>{t.profile.glucagonDose}</span>
            <input value={p.glucagon.dose} onChange={(e) => set('glucagon', { ...p.glucagon, dose: e.target.value })} />
          </label>
          <label className="field">
            <span>{t.profile.glucagonWhere}</span>
            <input value={p.glucagon.locations} onChange={(e) => set('glucagon', { ...p.glucagon, locations: e.target.value })} />
          </label>

          <h2 className="section-title">{t.profile.contacts}</h2>
          <div className="field-row">
            <label className="field small"><span>{t.profile.emergency}</span><input inputMode="tel" value={p.emergencyNumber} onChange={(e) => set('emergencyNumber', e.target.value)} /></label>
            <label className="field small"><span>{t.profile.team}</span><input inputMode="tel" value={p.diabetesTeamPhone} onChange={(e) => set('diabetesTeamPhone', e.target.value)} /></label>
          </div>

          <h3 className="field-sub">{t.profile.familyContacts}</h3>
          {contacts.map((c) => (
            <div key={c.id} className="card contact-edit">
              <input aria-label={t.profile.contactRelation} placeholder={t.profile.contactRelationPh} value={c.relation} onChange={(e) => setContact(c.id, { relation: e.target.value })} />
              <input aria-label={t.profile.contactName} placeholder={t.profile.contactName} value={c.name} onChange={(e) => setContact(c.id, { name: e.target.value })} />
              <input aria-label={t.profile.contactPhone} placeholder={t.profile.contactPhone} inputMode="tel" value={c.phone} onChange={(e) => setContact(c.id, { phone: e.target.value })} />
              <button type="button" className="icon-btn" aria-label={t.form.delete} onClick={() => set('contacts', contacts.filter((x) => x.id !== c.id))}>×</button>
            </div>
          ))}
          <button type="button" className="btn secondary" onClick={() => set('contacts', [...contacts, { id: uid('c'), name: '', relation: '', phone: '' }])}>{t.profile.addContact}</button>

          <h2 className="section-title">{t.profile.supplies}</h2>
          {p.supplies.map((s) => (
            <div key={s.id} className="card supply">
              <select aria-label={t.profile.supplyLabel} value={s.kind} onChange={(e) => setSupply(s.id, { kind: e.target.value as SupplyKind })}>
                {supplyKinds.map((k) => <option key={k} value={k}>{t.profile.supplyKinds[k]}</option>)}
              </select>
              <input aria-label={t.profile.supplyLabel} value={s.label} onChange={(e) => setSupply(s.id, { label: e.target.value })} />
              <label className="field small">
                <span>{t.profile.supplyDue}</span>
                <input type="date" value={toYMD(s.due)} onChange={(e) => e.target.value && setSupply(s.id, { due: fromYMD(e.target.value) })} />
              </label>
              <button type="button" className="icon-btn" aria-label={t.form.delete} onClick={() => set('supplies', p.supplies.filter((x) => x.id !== s.id))}>×</button>
            </div>
          ))}
          <button type="button" className="btn secondary" onClick={() => set('supplies', [...p.supplies, { id: uid('s'), kind: 'glucagon', label: t.profile.supplyKinds.glucagon, due: Date.now() + 180 * DAY }])}>
            {t.profile.addSupply}
          </button>

          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn primary" type="submit">{t.profile.save}</button>
          {!isNew && patients.length > 1 && (
            <button type="button" className="btn secondary" onClick={del}>{confirm ? t.profile.confirmDelete : t.profile.delete}</button>
          )}
          <p className="fine">{t.profile.noInsulin}</p>
        </form>
      </main>
    </>
  );
}

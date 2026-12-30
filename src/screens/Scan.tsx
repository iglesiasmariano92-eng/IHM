import { useEffect, useRef, useState } from 'react';
import type { MealSlot, Product } from '../data/types';
import { deleteProduct, saveItem, saveProduct, uid, useStore } from '../data/store';
import { useApp } from '../state/AppContext';
import { carbsFor, lookupBarcode, normalizeBarcode, validBarcode } from '../lib/off';
import { createDetector } from '../lib/barcode';
import { slotAt } from '../lib/recipes';
import { num } from '../lib/form';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';

export interface PlatePart {
  id: string;
  name: string;
  grams?: number;
  carbs: number;
}

const PLATE_KEY = 'glucly.plate';
const loadPlate = (): PlatePart[] => {
  try {
    return JSON.parse(sessionStorage.getItem(PLATE_KEY) ?? '[]') as PlatePart[];
  } catch {
    return [];
  }
};

type Lookup = { state: 'idle' } | { state: 'looking'; code: string } | { state: 'notFound' | 'offline'; code: string };

/**
 * Escanear comida: código de barras (Open Food Facts) y "Mis alimentos" guardados en el teléfono.
 * La foto del plato con IA llega más adelante (necesita un servidor).
 */
export function Scan() {
  const { t, lang } = useApp();
  const { products } = useStore();
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState('');
  const [lookup, setLookup] = useState<Lookup>({ state: 'idle' });
  const [open, setOpen] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [plate, setPlateState] = useState<PlatePart[]>(loadPlate);
  const setPlate = (p: PlatePart[]) => {
    setPlateState(p);
    sessionStorage.setItem(PLATE_KEY, JSON.stringify(p));
  };

  const search = async (raw: string) => {
    const c = normalizeBarcode(raw);
    if (!c) return;
    setCode(c);
    const known = products.find((p) => p.barcode === c);
    if (known) return setOpen(known);
    setLookup({ state: 'looking', code: c });
    try {
      const p = await lookupBarcode(c, lang);
      if (!p) return setLookup({ state: 'notFound', code: c });
      setLookup({ state: 'idle' });
      if (Number.isFinite(p.carbs100)) {
        await saveProduct(p);
        setOpen(p);
      } else {
        setEditing(p);
      }
    } catch {
      setLookup({ state: 'offline', code: c });
    }
  };

  const mine = [...products].sort((a, b) => b.lastUsed - a.lastUsed);
  const codeOk = !!normalizeBarcode(code);

  return (
    <>
      <header className="page-title"><h1>{t.scan.title}</h1><p>{t.scan.body}</p></header>
      <main className="screen" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={() => setScanning(true)}>
          <Icon name="barcode" size={20} style={{ marginRight: 8 }} />{t.scan.scanBarcode}
        </button>
        <form className="code-row" onSubmit={(e) => { e.preventDefault(); search(code); }}>
          <label className="field grow">
            <span>{t.scan.typeCode}</span>
            <input inputMode="numeric" autoComplete="off" placeholder="7790000000000" value={code}
              onChange={(e) => { setCode(e.target.value); setLookup({ state: 'idle' }); }} />
          </label>
          <button className="btn secondary" type="submit" disabled={!codeOk || lookup.state === 'looking'}>{t.scan.search}</button>
        </form>

        {lookup.state === 'looking' && <div className="card muted" role="status">{t.scan.looking}</div>}
        {(lookup.state === 'notFound' || lookup.state === 'offline') && (
          <div className="notice" role="alert">
            {lookup.state === 'notFound' ? t.scan.notFound : t.scan.offline}
            <div style={{ marginTop: 8 }}>
              <button className="btn small" onClick={() => setEditing({ barcode: lookup.code, id: lookup.code })}>{t.scan.addOwn}</button>
            </div>
          </div>
        )}

        <PlateCard plate={plate} setPlate={setPlate} />

        <div className="card ai-soon">
          <Icon name="camera" size={22} />
          <div><b>{t.scan.photo}</b><div className="muted">{t.scan.photoSoon}</div></div>
        </div>

        <div className="section-head">
          <h2 className="section-title">{t.scan.myFoods}</h2>
          <button className="btn small" onClick={() => setEditing({})}>+ {t.scan.addOwn}</button>
        </div>
        {mine.length ? (
          <div className="card list">
            {mine.map((p) => (
              <button key={p.id} className="list-row product-row" onClick={() => setOpen(p)}>
                <span className="grow">
                  <b>{p.name}</b>
                  {p.brand && <span className="muted"> · {p.brand}</span>}
                </span>
                <span className="muted">{p.source === 'plate' && p.servingG ? `${carbsFor(p, p.servingG)} g` : `${Math.round(p.carbs100)} g / 100 g`}</span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        ) : (
          <div className="card muted" style={{ fontSize: 13 }}>{t.scan.myFoodsEmpty}</div>
        )}

        <div className="notice">{t.scan.disclaimer}</div>
        <ul className="body-list muted">
          <li>{t.scan.portions}</li>
          <li>{t.scan.fatProtein}</li>
        </ul>
              </main>

      {scanning && (
        <ScannerSheet
          onClose={() => setScanning(false)}
          onCode={(c) => { setScanning(false); search(c); }}
        />
      )}
      {open && <ProductSheet product={open} onClose={() => setOpen(null)} onEdit={() => { setEditing(open); setOpen(null); }}
        onPlate={(part) => { setPlate([...plate, part]); setOpen(null); }} />}
      {editing && (
        <ProductForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(p) => { setEditing(null); setLookup({ state: 'idle' }); setOpen(p); }}
        />
      )}
    </>
  );
}

/** Cámara + lector. Pide dos lecturas iguales seguidas para evitar errores. */
function ScannerSheet({ onClose, onCode }: { onClose: () => void; onCode: (code: string) => void }) {
  const { t } = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let alive = true;
    let timer = 0;
    let lastHit = '';
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (!alive || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const detect = await createDetector();
        const tick = async () => {
          if (!alive || !video.current) return;
          const raw = await detect(video.current).catch(() => null);
          const c = raw ? normalizeBarcode(raw) : null;
          if (c && validBarcode(c)) {
            if (c === lastHit) {
              navigator.vibrate?.(60);
              return onCode(c);
            }
            lastHit = c;
          }
          timer = window.setTimeout(tick, 150);
        };
        tick();
      } catch {
        if (alive) setError(true);
      }
    })();
    return () => {
      alive = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [onCode]);

  return (
    <Sheet title={t.scan.scanBarcode} onClose={onClose}>
      {error ? (
        <div className="notice" role="alert">{t.scan.noCamera}</div>
      ) : (
        <div className="scanner">
          <video ref={video} playsInline muted />
          <div className="scanner-frame" aria-hidden />
          <p>{t.scan.pointCamera}</p>
        </div>
      )}
    </Sheet>
  );
}

/** Ficha del producto: hidratos por cantidad y "Agregar al plan de hoy". */
function ProductSheet({ product: p, onClose, onEdit, onPlate }: { product: Product; onClose: () => void; onEdit: () => void; onPlate: (part: PlatePart) => void }) {
  const { t, f, patient, locale } = useApp();
  const [grams, setGrams] = useState(String(p.servingG ?? 100));
  const [slot, setSlot] = useState<MealSlot>(slotAt(Date.now()));
  const [added, setAdded] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const g = num(grams);
  const carbs = carbsFor(p, g);
  const nf = (v?: number) => (v == null ? '–' : `${v.toLocaleString(locale)} g`);

  const add = async () => {
    const now = Date.now();
    await saveItem({
      id: uid('i'), kind: 'meal', patientId: patient.id, time: now, slot,
      title: p.name, foods: `${Math.round(g)} g${p.brand ? ` · ${p.brand}` : ''}`, carbs
    });
    await saveProduct({ ...p, lastUsed: now });
    setAdded(true);
  };

  return (
    <Sheet title={p.name} onClose={onClose}>
      <div className="product-head">
        {p.image && <img src={p.image} alt="" width={64} height={64} loading="lazy" />}
        <div className="grow">
          {p.brand && <div className="muted">{p.brand}</div>}
          {p.barcode && <div className="muted" style={{ fontSize: 12 }}>{f(t.scan.code, { c: p.barcode })}</div>}
          {p.servingLabel && <div className="muted" style={{ fontSize: 12 }}>{f(t.scan.serving, { s: p.servingLabel })}</div>}
        </div>
      </div>

      <div className="stats">
        <div className="stat"><div className="v">{Math.round(p.carbs100)} g</div><div className="l">{t.scan.carbsPer100}</div></div>
        <div className="stat"><div className="v">{nf(p.sugars100)}</div><div className="l">{t.scan.sugars}</div></div>
        <div className="stat"><div className="v">{nf(p.fiber100)}</div><div className="l">{t.scan.fiber}</div></div>
      </div>

      <div className="field-row">
        <label className="field">
          <span>{t.scan.portion}</span>
          <input className="big" inputMode="decimal" value={grams} onChange={(e) => { setGrams(e.target.value); setAdded(false); }} />
        </label>
        <div className="carbs-result" aria-live="polite">
          <div><b>{carbs}</b> g</div>
          <span>{f(t.scan.carbsFor, { g: Number.isFinite(g) ? Math.round(g) : 0 })}</span>
        </div>
      </div>

      <label className="field">
        <span>{t.scan.slot}</span>
        <select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)}>
          {(['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'] as MealSlot[]).map((s) => (
            <option key={s} value={s}>{t.recipes.slots[s]}</option>
          ))}
        </select>
      </label>

      <button className="btn primary" disabled={added || carbs <= 0} onClick={add}>
        {added ? <><Icon name="check" size={18} style={{ marginRight: 6 }} />{t.scan.added}</> : t.scan.addMeal}
      </button>
      <button className="btn secondary" disabled={carbs <= 0}
        onClick={async () => { await saveProduct({ ...p, lastUsed: Date.now() }); onPlate({ id: uid('pp'), name: p.name, grams: Math.round(g), carbs }); }}>
        + {t.scan.addToPlate}
      </button>
      <p className="fine">{p.source === 'off' ? t.scan.fromOff : t.scan.fromYou} {t.scan.disclaimer}</p>
      <div className="btn-row">
        <button className="btn secondary" onClick={onEdit}>{t.form.edit}</button>
        <button className="btn secondary" onClick={async () => { if (!confirmDel) return setConfirmDel(true); await deleteProduct(p.id); onClose(); }}>
          {confirmDel ? t.settings.confirmAgain : t.scan.remove}
        </button>
      </div>
    </Sheet>
  );
}

/** Cargar o corregir un alimento con los datos de la etiqueta. */
function ProductForm({ initial, onClose, onSaved }: { initial: Partial<Product>; onClose: () => void; onSaved: (p: Product) => void }) {
  const { t } = useApp();
  const str = (v?: number) => (v != null && Number.isFinite(v) ? String(v) : '');
  const [name, setName] = useState(initial.name ?? '');
  const [brand, setBrand] = useState(initial.brand ?? '');
  const [carbs, setCarbs] = useState(str(initial.carbs100));
  const [serving, setServing] = useState(str(initial.servingG));
  const [error, setError] = useState(false);

  const save = async () => {
    const c = num(carbs);
    const s = num(serving);
    if (!name.trim() || !Number.isFinite(c) || c < 0 || c > 100) return setError(true);
    const p: Product = {
      source: 'manual', ...initial,
      id: initial.id ?? uid('f'), name: name.trim(), brand: brand.trim() || undefined, carbs100: c,
      servingG: Number.isFinite(s) && s > 0 ? s : undefined, lastUsed: Date.now()
    } as Product;
    await saveProduct(p);
    onSaved(p);
  };

  return (
    <Sheet title={t.scan.addOwn} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        {initial.barcode && <p className="muted" style={{ margin: 0, fontSize: 12 }}>{t.scan.code.replace('{c}', initial.barcode)}</p>}
        {initial.source === 'off' && !Number.isFinite(initial.carbs100) && <div className="notice">{t.scan.noCarbs}</div>}
        <label className={`field ${error && !name.trim() ? 'bad' : ''}`}>
          <span>{t.scan.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoFocus={!initial.name} />
        </label>
        <label className="field">
          <span>{t.scan.brand}</span>
          <input value={brand} onChange={(e) => setBrand(e.target.value)} />
        </label>
        <div className="field-row">
          <label className={`field small ${error ? 'bad' : ''}`}>
            <span>{t.scan.carbs100}</span>
            <input inputMode="decimal" value={carbs} onChange={(e) => { setCarbs(e.target.value); setError(false); }} autoFocus={!!initial.name} />
          </label>
          <label className="field small">
            <span>{t.scan.servingG}</span>
            <input inputMode="decimal" value={serving} onChange={(e) => setServing(e.target.value)} />
          </label>
        </div>
        {error && <p className="form-error" role="alert">{t.form.required}</p>}
        <button className="btn primary" type="submit">{t.form.save}</button>
      </form>
    </Sheet>
  );
}

/** Plato en armado: varios alimentos con sus hidratos; se agrega al plan o se guarda como comida frecuente. */
function PlateCard({ plate, setPlate }: { plate: PlatePart[]; setPlate: (p: PlatePart[]) => void }) {
  const { t, patient } = useApp();
  const [name, setName] = useState('');
  const [carbs, setCarbs] = useState('');
  const [slot, setSlot] = useState<MealSlot>(slotAt(Date.now()));
  const [saving, setSaving] = useState(false);
  const [mealName, setMealName] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const total = plate.reduce((s, x) => s + x.carbs, 0);
  const grams = plate.reduce((s, x) => s + (x.grams ?? 0), 0);
  const label = plate.map((x) => (x.grams ? `${x.name} ${x.grams} g` : x.name)).join(' + ');

  const quick = () => {
    const c = num(carbs);
    if (!name.trim() || !Number.isFinite(c) || c < 0 || c > 300) return;
    setPlate([...plate, { id: uid('pp'), name: name.trim(), carbs: Math.round(c) }]);
    setName('');
    setCarbs('');
    setDone(null);
  };

  const addToPlan = async () => {
    await saveItem({ id: uid('i'), kind: 'meal', patientId: patient.id, time: Date.now(), slot, title: t.recipes.slots[slot], foods: label, carbs: total });
    setDone(t.scan.added);
    setPlate([]);
  };

  const saveMeal = async () => {
    if (!mealName.trim()) return;
    const g = grams > 0 ? grams : 100;
    await saveProduct({
      id: uid('pl'), name: mealName.trim(), carbs100: Math.round((total / g) * 1000) / 10, servingG: g,
      servingLabel: label, source: 'plate', lastUsed: Date.now()
    });
    setSaving(false);
    setMealName('');
    setDone(t.scan.plateSaved);
  };

  return (
    <section className="card plate">
      <div className="section-head">
        <h2 className="card-title" style={{ margin: 0 }}>{t.scan.plate}</h2>
        {plate.length > 0 && <button className="btn small" onClick={() => setPlate([])}>{t.scan.plateClear}</button>}
      </div>
      {!plate.length && <p className="muted" style={{ margin: '4px 0 0', fontSize: 12 }}>{t.scan.plateBody}</p>}
      {plate.map((x) => (
        <div key={x.id} className="list-row">
          <span className="grow">{x.name}{x.grams ? <span className="muted"> · {x.grams} g</span> : null}</span>
          <b>{x.carbs} g</b>
          <button className="icon-btn small" aria-label={t.scan.remove} onClick={() => setPlate(plate.filter((y) => y.id !== x.id))}><Icon name="close" size={14} /></button>
        </div>
      ))}
      <form className="plate-quick" onSubmit={(e) => { e.preventDefault(); quick(); }}>
        <input aria-label={t.scan.plateItem} placeholder={t.scan.plateItem} value={name} onChange={(e) => setName(e.target.value)} />
        <input aria-label={t.scan.plateCarbs} placeholder={t.common.gHC} inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        <button className="btn small" type="submit">{t.scan.plateAddQuick}</button>
      </form>
      {plate.length > 0 && (
        <>
          <div className="plate-total"><span>{t.scan.plateTotal}</span><b>{total} g</b></div>
          <label className="field">
            <span>{t.scan.slot}</span>
            <select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)}>
              {(['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'] as MealSlot[]).map((s) => <option key={s} value={s}>{t.recipes.slots[s]}</option>)}
            </select>
          </label>
          <button className="btn primary" onClick={addToPlan}>{t.scan.plateAdd}</button>
          {saving ? (
            <form className="plate-quick" onSubmit={(e) => { e.preventDefault(); saveMeal(); }}>
              <input autoFocus aria-label={t.scan.plateName} placeholder={t.scan.plateNamePh} value={mealName} onChange={(e) => setMealName(e.target.value)} />
              <button className="btn small" type="submit">{t.form.save}</button>
            </form>
          ) : (
            <button className="btn secondary" onClick={() => setSaving(true)}>{t.scan.plateSave}</button>
          )}
        </>
      )}
      {done && <p className="muted" role="status" style={{ margin: 0, fontSize: 12 }}>✓ {done}</p>}
    </section>
  );
}

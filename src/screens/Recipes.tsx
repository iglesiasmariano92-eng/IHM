import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { useAlerts } from '../state/useAlerts';
import { planOn, saveItem, uid, useStore } from '../data/store';
import { ingredientCarbs, perServing, recipeSources, recipes, type Recipe, type RecipeTag } from '../content/recipes';
import { foods } from '../content/foods';
import { dayType, glucoseCtx, recommend, slotAt, type DayType } from '../lib/recipes';
import { statusOf, trendFrom } from '../lib/stats';
import { DAY, MIN, fmtTime } from '../lib/time';
import { fromHHMM } from '../lib/form';
import type { MealSlot } from '../data/types';
import { Sheet } from '../components/Sheet';
import { Icon } from '../components/Icon';

const SLOT_TIME: Record<MealSlot, string> = { breakfast: '07:30', snack: '10:00', lunch: '13:00', afternoon: '17:30', dinner: '20:30' };
type CarbFilter = 'le15' | 'r15' | 'r30' | 'gt45' | null;
const inCarb = (c: number, f: CarbFilter) =>
  f === null || (f === 'le15' ? c <= 15 : f === 'r15' ? c > 15 && c <= 30 : f === 'r30' ? c > 30 && c <= 45 : c > 45);

/** Recetas con hidratos por porción, ordenadas según el día y la glucosa de hoy. */
export function Recipes() {
  const { t, f, patient, hypoLog, lang, locale } = useApp();
  const { recent } = useAlerts();
  const { items } = useStore();
  const now = Date.now();
  const todayPlan = planOn(patient.id, now, items);
  const autoDay = dayType(todayPlan);
  const [day, setDay] = useState<DayType | null>(null);
  const [slot, setSlot] = useState<MealSlot | null>(null);
  const [carb, setCarb] = useState<CarbFilter>(null);
  const [tag, setTag] = useState<RecipeTag | null>(null);
  const [open, setOpen] = useState<Recipe | null>(null);

  const last = recent?.[recent.length - 1];
  const status = last ? statusOf(last.mgdl, patient.targets) : null;
  const trend = recent ? trendFrom(recent) : 'unknown';
  const lastLow = hypoLog.filter((h) => h.resolvedAt).map((h) => h.resolvedAt!).sort((a, b) => b - a)[0];
  const gctx = glucoseCtx(status, trend === 'rising' || trend === 'risingFast', lastLow ? (now - lastLow) / MIN : null);
  const activeDay = day ?? autoDay;
  const activeSlot = slot ?? slotAt(now);
  const sport = todayPlan.find((i) => i.kind === 'activity' && i.intensity !== 'low');

  const sorted = useMemo(
    () => recommend(recipes, { day: activeDay, glucose: gctx, slot: activeSlot, kids: patient.age < 13 }),
    [activeDay, gctx, activeSlot, patient.age]
  );
  const filtered = sorted.filter((r) => (!slot || r.slots.includes(slot)) && inCarb(perServing(r).carbs, carb) && (!tag || r.tags.includes(tag)));
  const top = sorted.filter((r) => r.slots.includes(activeSlot)).slice(0, 3);

  const tips = t.recipes.dayTips[activeDay];
  const slots: MealSlot[] = ['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'];
  const tagFilters: RecipeTag[] = ['preSport', 'sportSnack', 'postSport', 'walk', 'rising', 'afterLow', 'bedtime', 'kids'];

  return (
    <>
      <header className="page-title"><h1>{t.recipes.title}</h1><p>{f(t.recipes.subtitle, { name: patient.name })}</p></header>
      <main className="screen" style={{ marginTop: 14 }}>
        <section className="card">
          <h2 className="card-title">{t.recipes.todayIs}</h2>
          <div className="seg">
            {(['sport', 'walk', 'rest'] as DayType[]).map((d) => (
              <button key={d} aria-pressed={activeDay === d} onClick={() => setDay(d)}>{t.recipes.days[d]}</button>
            ))}
          </div>
          <p className="muted" style={{ margin: '8px 0 0' }}>
            {day === null ? (sport ? f(t.recipes.autoSport, { act: sport.title.toLowerCase(), time: fmtTime(sport.time, locale) }) : t.recipes.auto) : t.recipes.manual}
          </p>
          <ul className="body-list" style={{ marginTop: 8 }}>{tips.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        {gctx && (
          <section className={`callout ${gctx === 'rising' ? 'warn' : 'info'}`}>
            <div className="callout-t">{t.recipes.glucose[gctx].title}</div>
            <div>{t.recipes.glucose[gctx].body}</div>
          </section>
        )}

        <section className="callout warn">
          <div className="callout-t">{t.recipes.ifLow}</div>
          <div>{f(t.recipes.ifLowBody, { g: patient.hypoPlan.fastCarbsG, foods: patient.hypoPlan.foods })}</div>
          <a className="btn small" href="#/hypo" style={{ alignSelf: 'flex-start', marginTop: 8 }}>{t.recipes.ifLowCta}</a>
        </section>

        <h2 className="section-title">{f(t.recipes.forNow, { slot: t.recipes.slots[activeSlot].toLowerCase() })}</h2>
        <div className="recipe-list">{top.map((r) => <RecipeCard key={r.id} r={r} onOpen={() => setOpen(r)} />)}</div>

        <h2 className="section-title">{t.recipes.all}</h2>
        <div className="chips" role="group" aria-label={t.form.slot}>
          {slots.map((s) => <button key={s} className="chip" aria-pressed={slot === s} onClick={() => setSlot(slot === s ? null : s)}>{t.recipes.slots[s]}</button>)}
        </div>
        <div className="chips" role="group" aria-label={t.common.gHC}>
          {(['le15', 'r15', 'r30', 'gt45'] as const).map((k) => (
            <button key={k} className="chip" aria-pressed={carb === k} onClick={() => setCarb(carb === k ? null : k)}>{t.recipes.filters[k]}</button>
          ))}
        </div>
        <div className="chips" role="group">
          {tagFilters.map((k) => <button key={k} className="chip" aria-pressed={tag === k} onClick={() => setTag(tag === k ? null : k)}>{t.recipes.tags[k]}</button>)}
        </div>
        <div className="recipe-list" lang="es">
          {filtered.length ? filtered.map((r) => <RecipeCard key={r.id} r={r} onOpen={() => setOpen(r)} />) : <div className="placeholder">{t.recipes.none}</div>}
        </div>

        <p className="body muted">{t.recipes.noSpecial}</p>
        {lang !== 'es' && <div className="callout info">{t.learn.onlySpanish}</div>}
        <h2 className="section-title">{t.learn.sources}</h2>
        <ul className="body-list sources">
          {recipeSources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
        </ul>
        <p className="fine">{t.recipes.disclaimer}</p>
      </main>
      {open && <RecipeSheet r={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function RecipeCard({ r, onOpen }: { r: Recipe; onOpen: () => void }) {
  const { t } = useApp();
  const n = perServing(r);
  return (
    <button className="card recipe" onClick={onOpen}>
      <div className="recipe-carbs"><strong>{n.carbs}</strong><span>{t.common.gHC}</span></div>
      <div className="grow" style={{ textAlign: 'left' }}>
        <div className="t">{r.title}</div>
        <div className="s">{r.serving} · {r.slots.map((s) => t.recipes.slots[s]).join(', ')}</div>
        <div className="mini-tags">
          <span className={`gi gi-${r.gi}`}>{t.recipes.gi[r.gi]}</span>
          {r.tags.filter((x) => x !== 'kids').slice(0, 2).map((x) => <span key={x}>{t.recipes.tags[x]}</span>)}
        </div>
      </div>
      <Icon name="chevron" size={18} />
    </button>
  );
}

function RecipeSheet({ r, onClose }: { r: Recipe; onClose: () => void }) {
  const { t, f, patient } = useApp();
  const [added, setAdded] = useState<string | null>(null);
  const n = perServing(r);
  const total = r.ingredients.reduce((s, i) => s + ingredientCarbs(i), 0);

  const add = async (offsetDays: 0 | 1) => {
    const slot = r.slots[0];
    const day = Date.now() + offsetDays * DAY;
    await saveItem({
      id: uid('i'), kind: 'meal', patientId: patient.id, time: fromHHMM(day, SLOT_TIME[slot]), slot,
      title: t.recipes.slots[slot], foods: r.title, carbs: n.carbs
    });
    setAdded(offsetDays ? t.recipes.addedTomorrow : t.recipes.addedToday);
  };

  return (
    <Sheet title={r.title} onClose={onClose}>
      <div className="stats" lang="es">
        <div className="stat"><div className="v">{n.carbs} g</div><div className="l">{f(t.recipes.perServingOf, { s: r.serving })}</div></div>
        <div className="stat"><div className="v">{n.fiber} g</div><div className="l">{t.recipes.fiber}</div></div>
        <div className="stat"><div className="v">{n.protein} g</div><div className="l">{t.recipes.protein}</div></div>
      </div>
      <p className="body" lang="es">{r.why}</p>
      {r.caution && <div className="callout warn" lang="es">{r.caution}</div>}
      <div className="table-wrap" lang="es">
        <table>
          <thead><tr><th scope="col">{t.recipes.ingredient}</th><th scope="col">{t.recipes.amount}</th><th scope="col">{t.common.gHC}</th></tr></thead>
          <tbody>
            {r.ingredients.map((i) => (
              <tr key={i.food}><th scope="row">{foods[i.food].name}</th><td>{i.measure} ({i.grams} g)</td><td>{i.food === 'aceite' ? '0' : ingredientCarbs(i).toLocaleString('es-AR')}</td></tr>
            ))}
            <tr><th scope="row">{t.recipes.total}</th><td>{f(t.recipes.servingsN, { n: r.servings })}</td><td><strong>{Math.round(total)}</strong></td></tr>
          </tbody>
        </table>
      </div>
      <ol className="steps" lang="es">{r.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="fine" style={{ textAlign: 'left', margin: 0 }}>{t.recipes.disclaimer}</p>
      {added ? <div className="callout info">{added}</div> : (
        <div className="btn-row">
          <button className="btn primary" onClick={() => add(0)}>{t.recipes.addToday}</button>
          <button className="btn secondary" onClick={() => add(1)}>{t.recipes.addTomorrow}</button>
        </div>
      )}
    </Sheet>
  );
}

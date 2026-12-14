import type { PlanItem, MealSlot } from '../data/types';
import { perServing, type Recipe, type RecipeTag } from '../content/recipes';
import type { Status } from './stats';

export type DayType = 'sport' | 'walk' | 'rest';
export type GlucoseCtx = 'rising' | 'afterLow' | null;

/** Tipo de día según el plan: deporte (actividad media/alta), caminata (actividad suave) o tranquilo. */
export function dayType(plan: PlanItem[]): DayType {
  const acts = plan.filter((i) => i.kind === 'activity');
  if (acts.some((a) => a.kind === 'activity' && a.intensity !== 'low' && a.minutes >= 20)) return 'sport';
  if (acts.length) return 'walk';
  return 'rest';
}

/** Momento del día por la hora local. */
export function slotAt(t: number): MealSlot {
  const h = new Date(t).getHours();
  if (h < 10) return 'breakfast';
  if (h < 12) return 'snack';
  if (h < 15) return 'lunch';
  if (h < 19) return 'afternoon';
  return 'dinner';
}

export function glucoseCtx(status: Status | null, rising: boolean, recentLowMin: number | null): GlucoseCtx {
  if (recentLowMin !== null && recentLowMin <= 90 && status !== 'low' && status !== 'veryLow') return 'afterLow';
  if (status === 'high' || status === 'veryHigh' || (status === 'inRange' && rising)) return 'rising';
  return null;
}

const dayTags: Record<DayType, RecipeTag[]> = {
  sport: ['preSport', 'sportSnack', 'postSport'],
  walk: ['walk'],
  rest: ['rest']
};

/** Ordena recetas para el contexto: primero las del momento y la situación de hoy. */
export function recommend(list: Recipe[], ctx: { day: DayType; glucose: GlucoseCtx; slot: MealSlot; kids: boolean }): Recipe[] {
  const score = (r: Recipe) => {
    let s = 0;
    if (r.slots.includes(ctx.slot)) s += 3;
    if (ctx.glucose && r.tags.includes(ctx.glucose)) s += 4;
    if (dayTags[ctx.day].some((t) => r.tags.includes(t))) s += 2;
    if (ctx.kids && r.tags.includes('kids')) s += 1;
    if (ctx.glucose === 'rising' && r.gi === 'high') s -= 3;
    if (ctx.day === 'rest' && r.gi === 'high') s -= 1;
    return s;
  };
  return [...list].sort((a, b) => score(b) - score(a) || perServing(a).carbs - perServing(b).carbs);
}

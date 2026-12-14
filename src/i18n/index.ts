import { es, type Dict } from './es';
import { en } from './en';
import { da } from './da';

export type Lang = 'es' | 'en' | 'da';
export const dictionaries: Record<Lang, Dict> = { es, en, da };
export const langNames: Record<Lang, string> = { es: 'Español', en: 'English', da: 'Dansk' };
export const locales: Record<Lang, string> = { es: 'es-AR', en: 'en-GB', da: 'da-DK' };

/** Reemplaza {clave} por su valor. */
export function fmt(s: string, vars: Record<string, string | number> = {}): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

export function detectLang(): Lang {
  const n = (navigator.language || 'es').slice(0, 2);
  return n === 'en' || n === 'da' ? n : 'es';
}

export type { Dict };

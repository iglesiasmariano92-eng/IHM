/**
 * Búsqueda de productos por código de barras en Open Food Facts (base abierta y gratuita,
 * https://world.openfoodfacts.org). Los datos los cargan usuarios: la app pide compararlos con la etiqueta.
 */
import type { Product } from '../data/types';

const FIELDS = [
  'code', 'product_name', 'product_name_es', 'product_name_en', 'product_name_da', 'generic_name', 'brands',
  'nutriments', 'serving_quantity', 'serving_size', 'image_front_small_url'
].join(',');

/** Deja solo los dígitos; un código válido tiene 8, 12, 13 o 14. */
export function normalizeBarcode(raw: string): string | null {
  const d = raw.replace(/\D/g, '');
  return [8, 12, 13, 14].includes(d.length) ? d : null;
}

/** Dígito verificador de EAN-8, UPC-A, EAN-13 y GTIN-14. */
export function validBarcode(code: string): boolean {
  const n = code.split('').map(Number);
  const check = n.pop()!;
  const sum = n.reverse().reduce((s, x, i) => s + x * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

const numOrUndef = (v: unknown): number | undefined => {
  const x = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(x) && x >= 0 ? Math.round(x * 10) / 10 : undefined;
};

interface OffResponse {
  status?: number;
  product?: Record<string, unknown> & { nutriments?: Record<string, unknown> };
}

/** Convierte la respuesta de la API (v2) en un producto. null si no existe. */
export function parseOff(json: OffResponse, code: string, lang = 'es'): Product | null {
  const p = json.product;
  if (json.status !== 1 || !p) return null;
  const n = p.nutriments ?? {};
  const str = (k: string) => (typeof p[k] === 'string' ? (p[k] as string).trim() : '');
  const name = str(`product_name_${lang}`) || str('product_name') || str('product_name_es') || str('product_name_en') || str('generic_name');
  const brand = str('brands').split(',')[0]?.trim() || undefined;
  return {
    id: code,
    barcode: code,
    name: name || code,
    brand,
    carbs100: numOrUndef(n.carbohydrates_100g) ?? NaN,
    sugars100: numOrUndef(n.sugars_100g),
    fiber100: numOrUndef(n.fiber_100g),
    protein100: numOrUndef(n.proteins_100g),
    fat100: numOrUndef(n.fat_100g),
    servingG: numOrUndef(p.serving_quantity),
    servingLabel: str('serving_size') || undefined,
    image: str('image_front_small_url') || undefined,
    source: 'off',
    lastUsed: Date.now()
  };
}

/** Busca el producto. Devuelve null si no está; lanza un error si no hay conexión. */
export async function lookupBarcode(code: string, lang = 'es', signal?: AbortSignal): Promise<Product | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}&lc=${lang}`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`);
  return parseOff((await res.json()) as OffResponse, code, lang);
}

/** Hidratos para una cantidad en gramos, redondeados a 1 g. */
export const carbsFor = (p: Pick<Product, 'carbs100'>, grams: number): number =>
  Number.isFinite(p.carbs100) && grams > 0 ? Math.round((p.carbs100 * grams) / 100) : 0;

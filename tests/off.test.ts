import { describe, expect, it } from 'vitest';
import { carbsFor, normalizeBarcode, parseOff, validBarcode } from '../src/lib/off';
import { parseBackup } from '../src/data/store';

describe('código de barras', () => {
  it('normaliza y valida el dígito verificador', () => {
    expect(normalizeBarcode(' 7790-580-660000 ')).toBe('7790580660000');
    expect(normalizeBarcode('123')).toBeNull();
    expect(validBarcode('4006381333931')).toBe(true); // EAN-13
    expect(validBarcode('4006381333932')).toBe(false);
    expect(validBarcode('73513537')).toBe(true); // EAN-8
    expect(validBarcode('036000291452')).toBe(true); // UPC-A
  });

  it('lee la respuesta de Open Food Facts', () => {
    const p = parseOff({
      status: 1,
      product: {
        product_name: 'Galletitas de agua', product_name_es: 'Galletitas de agua', brands: 'Marca, Otra',
        serving_quantity: '30', serving_size: '5 unidades (30 g)', image_front_small_url: 'https://x/y.jpg',
        nutriments: { carbohydrates_100g: 68.333, sugars_100g: '3,5', fiber_100g: 2.1, proteins_100g: 10 }
      }
    }, '7790000000000');
    expect(p).toMatchObject({ id: '7790000000000', name: 'Galletitas de agua', brand: 'Marca', carbs100: 68.3, sugars100: 3.5, servingG: 30, source: 'off' });
    expect(parseOff({ status: 0 }, '1')).toBeNull();
    expect(Number.isNaN(parseOff({ status: 1, product: { product_name: 'X', nutriments: {} } }, '1')!.carbs100)).toBe(true);
  });

  it('calcula hidratos por cantidad', () => {
    expect(carbsFor({ carbs100: 68.3 }, 30)).toBe(20);
    expect(carbsFor({ carbs100: NaN }, 30)).toBe(0);
  });
});

describe('copia de seguridad', () => {
  it('acepta solo copias de Glucly con pacientes', () => {
    expect(parseBackup('no es json')).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'otra', patients: [{}] }))).toBeNull();
    const b = parseBackup(JSON.stringify({ app: 'glucly', createdAt: 5, patients: [{ id: 'p' }] }));
    expect(b).toMatchObject({ createdAt: 5, items: [], readings: [], products: [], local: {} });
  });
});

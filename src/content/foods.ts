/**
 * Tabla de alimentos (por 100 g o 100 ml): hidratos disponibles (sin fibra, como en las etiquetas
 * de Argentina y la UE), fibra y proteínas. Valores típicos redondeados de USDA FoodData Central
 * y etiquetas habituales. Son orientativos: cada marca cambia; mirá la etiqueta.
 */
export interface Food {
  name: string;
  carbs: number;
  fiber: number;
  protein: number;
}

export const foods = {
  avena: { name: 'Avena arrollada', carbs: 59, fiber: 10, protein: 13 },
  leche: { name: 'Leche', carbs: 4.8, fiber: 0, protein: 3.2 },
  yogur: { name: 'Yogur natural sin azúcar', carbs: 4.7, fiber: 0, protein: 3.5 },
  banana: { name: 'Banana', carbs: 20, fiber: 2.6, protein: 1.1 },
  manzana: { name: 'Manzana', carbs: 11.4, fiber: 2.4, protein: 0.3 },
  frutillas: { name: 'Frutillas', carbs: 5.7, fiber: 2, protein: 0.7 },
  mandarina: { name: 'Mandarina', carbs: 10.6, fiber: 1.8, protein: 0.8 },
  pasas: { name: 'Pasas de uva', carbs: 75, fiber: 3.7, protein: 3 },
  panIntegral: { name: 'Pan integral', carbs: 38, fiber: 7, protein: 12 },
  panBlanco: { name: 'Pan lactal blanco', carbs: 48, fiber: 2.7, protein: 9 },
  panRallado: { name: 'Pan rallado', carbs: 72, fiber: 4.5, protein: 13 },
  tortilla: { name: 'Tortilla de trigo', carbs: 46, fiber: 3, protein: 8 },
  galletaArroz: { name: 'Galletas de arroz', carbs: 78, fiber: 3, protein: 8 },
  arroz: { name: 'Arroz blanco cocido', carbs: 28, fiber: 0.4, protein: 2.7 },
  fideos: { name: 'Fideos secos', carbs: 71, fiber: 3, protein: 13 },
  fideosIntegrales: { name: 'Fideos integrales secos', carbs: 62, fiber: 9, protein: 14 },
  papa: { name: 'Papa', carbs: 15, fiber: 2.2, protein: 2 },
  batata: { name: 'Batata', carbs: 17, fiber: 3, protein: 1.6 },
  choclo: { name: 'Choclo en granos', carbs: 19, fiber: 2.4, protein: 3.4 },
  lentejas: { name: 'Lentejas cocidas', carbs: 12, fiber: 8, protein: 9 },
  garbanzos: { name: 'Garbanzos cocidos', carbs: 19, fiber: 7.6, protein: 8.9 },
  polenta: { name: 'Polenta (harina de maíz)', carbs: 76, fiber: 3, protein: 7 },
  pochoclo: { name: 'Maíz para pochoclo', carbs: 63, fiber: 15, protein: 13 },
  huevo: { name: 'Huevo', carbs: 0.7, fiber: 0, protein: 12.6 },
  pollo: { name: 'Pollo sin piel', carbs: 0, fiber: 0, protein: 23 },
  carne: { name: 'Carne vacuna magra', carbs: 0, fiber: 0, protein: 21 },
  atun: { name: 'Atún al natural', carbs: 0, fiber: 0, protein: 25 },
  jamon: { name: 'Jamón cocido', carbs: 1, fiber: 0, protein: 18 },
  queso: { name: 'Queso cremoso', carbs: 1.5, fiber: 0, protein: 20 },
  quesoUntable: { name: 'Queso untable', carbs: 3.5, fiber: 0, protein: 8 },
  maniMantequilla: { name: 'Pasta de maní', carbs: 13, fiber: 6, protein: 25 },
  palta: { name: 'Palta', carbs: 1.8, fiber: 6.7, protein: 2 },
  zanahoria: { name: 'Zanahoria', carbs: 7, fiber: 2.8, protein: 0.9 },
  tomate: { name: 'Tomate', carbs: 2.7, fiber: 1.2, protein: 0.9 },
  lechuga: { name: 'Lechuga', carbs: 1.2, fiber: 1.3, protein: 1.4 },
  pepino: { name: 'Pepino', carbs: 3.1, fiber: 0.5, protein: 0.7 },
  zapallo: { name: 'Zapallo (calabaza)', carbs: 6, fiber: 0.5, protein: 1 },
  zapallito: { name: 'Zapallito', carbs: 2.1, fiber: 1, protein: 1.2 },
  brocoli: { name: 'Brócoli', carbs: 4, fiber: 2.6, protein: 2.8 },
  cebolla: { name: 'Cebolla', carbs: 7.6, fiber: 1.7, protein: 1.1 },
  cacao: { name: 'Cacao amargo en polvo', carbs: 20, fiber: 33, protein: 20 },
  aceite: { name: 'Aceite de oliva', carbs: 0, fiber: 0, protein: 0 }
} satisfies Record<string, Food>;

export type FoodId = keyof typeof foods;

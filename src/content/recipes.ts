/**
 * Recetas para familias con diabetes tipo 1. Los hidratos se calculan desde la tabla de
 * alimentos (content/foods.ts): son orientativos y se redondean. La app no calcula insulina.
 *
 * Criterios (ver fuentes en `recipeSources`):
 * - Comen lo mismo que una alimentación sana para cualquier chico; la clave es contar hidratos.
 * - Fibra, legumbres e integrales suben la glucosa más despacio; sumar proteína al desayuno
 *   reduce la subida (ISPAD 2022). Grasas y proteínas pueden subirla 3–5 h después.
 * - Deporte moderado o intenso: antes, comida con hidratos y algo de proteína, poca grasa; durante
 *   actividades largas suele hacer falta unos 10–15 g extra cada 30–45 min (menos en chicos
 *   chicos), según el plan del equipo; después, hidratos + proteína. Las bajas pueden aparecer
 *   hasta 12 h después.
 * - Caminar después de comer reduce la subida de la glucosa.
 */
import { foods, type FoodId } from './foods';
import type { MealSlot } from '../data/types';

export type RecipeTag = 'preSport' | 'sportSnack' | 'postSport' | 'walk' | 'rest' | 'rising' | 'afterLow' | 'bedtime' | 'kids';
export type GI = 'low' | 'medium' | 'high';

export interface Ingredient {
  food: FoodId;
  grams: number;
  /** Cómo medirlo en casa. */
  measure: string;
}

export interface Recipe {
  id: string;
  title: string;
  slots: MealSlot[];
  servings: number;
  serving: string;
  minutes: number;
  gi: GI;
  tags: RecipeTag[];
  why: string;
  ingredients: Ingredient[];
  steps: string[];
  /** Advertencia puntual (alergias, edad). */
  caution?: string;
}

export const recipes: Recipe[] = [
  {
    id: 'avena-banana',
    title: 'Avena cocida con banana y canela',
    slots: ['breakfast'], servings: 1, serving: '1 bowl', minutes: 10, gi: 'low',
    tags: ['preSport', 'kids', 'walk'],
    why: 'La avena tiene fibra y la leche suma proteína: la glucosa sube más despacio. Buena 1–2 h antes de un día con deporte.',
    ingredients: [
      { food: 'avena', grams: 30, measure: '3 cucharadas soperas colmadas' },
      { food: 'leche', grams: 200, measure: '1 taza' },
      { food: 'banana', grams: 50, measure: '½ banana' }
    ],
    steps: ['Cociná la avena con la leche 3–4 min revolviendo.', 'Serví con la banana en rodajas y canela.']
  },
  {
    id: 'tostadas-huevo-palta',
    title: 'Tostadas integrales con huevo revuelto y palta',
    slots: ['breakfast', 'dinner'], servings: 1, serving: '2 tostadas', minutes: 10, gi: 'low',
    tags: ['rest', 'rising', 'kids'],
    why: 'Desayuno con proteína y grasas saludables: ISPAD sugiere sumar proteína al desayuno para que la glucosa suba menos.',
    ingredients: [
      { food: 'panIntegral', grams: 50, measure: '2 rebanadas' },
      { food: 'huevo', grams: 50, measure: '1 huevo' },
      { food: 'palta', grams: 30, measure: '2 cucharadas' }
    ],
    steps: ['Tostá el pan.', 'Revolvé el huevo en sartén con unas gotas de aceite.', 'Untá la palta y poné el huevo arriba.']
  },
  {
    id: 'yogur-frutillas-avena',
    title: 'Yogur con frutillas y avena',
    slots: ['breakfast', 'afternoon'], servings: 1, serving: '1 compotera', minutes: 5, gi: 'low',
    tags: ['walk', 'rest', 'kids'],
    why: 'Pocos hidratos y con proteína. Las frutillas aportan sabor dulce con pocos hidratos.',
    ingredients: [
      { food: 'yogur', grams: 150, measure: '1 pote' },
      { food: 'frutillas', grams: 80, measure: '6 frutillas medianas' },
      { food: 'avena', grams: 15, measure: '1½ cucharada' }
    ],
    steps: ['Cortá las frutillas.', 'Mezclá con el yogur y espolvoreá la avena.']
  },
  {
    id: 'panqueques-banana',
    title: 'Panqueques de banana y avena',
    slots: ['breakfast', 'afternoon'], servings: 2, serving: '3 panqueques chicos', minutes: 15, gi: 'medium',
    tags: ['preSport', 'kids'],
    why: 'Sin azúcar agregada: el dulce viene de la banana. Con huevo y avena, suben más despacio que unos panqueques comunes.',
    ingredients: [
      { food: 'banana', grams: 100, measure: '1 banana' },
      { food: 'avena', grams: 40, measure: '4 cucharadas' },
      { food: 'huevo', grams: 100, measure: '2 huevos' }
    ],
    steps: ['Pisá la banana y mezclá con los huevos y la avena.', 'Cociná cucharadas de mezcla en sartén antiadherente, 2 min por lado.']
  },
  {
    id: 'licuado-banana',
    title: 'Licuado de banana',
    slots: ['breakfast', 'afternoon'], servings: 1, serving: '1 vaso grande', minutes: 3, gi: 'medium',
    tags: ['preSport', 'postSport', 'kids'],
    why: 'Hidratos fáciles de digerir y proteína de la leche: sirve antes (1 h) o después del deporte.',
    ingredients: [
      { food: 'leche', grams: 200, measure: '1 vaso' },
      { food: 'banana', grams: 100, measure: '1 banana' }
    ],
    steps: ['Licuá la leche con la banana. Sin azúcar agregada.']
  },
  {
    id: 'manzana-mani',
    title: 'Manzana con pasta de maní',
    slots: ['snack', 'afternoon'], servings: 1, serving: '1 manzana chica', minutes: 2, gi: 'low',
    tags: ['afterLow', 'sportSnack', 'kids', 'walk'],
    why: 'Unos 15 g de hidratos con proteína: sirve como colación cuando ya se recuperó de una baja y falta más de una hora para comer.',
    ingredients: [
      { food: 'manzana', grams: 130, measure: '1 manzana chica' },
      { food: 'maniMantequilla', grams: 15, measure: '1 cucharada' }
    ],
    steps: ['Cortá la manzana en gajos y untalos con la pasta de maní.'],
    caution: 'Maní: revisá alergias. No dar maní entero a menores de 4 años.'
  },
  {
    id: 'galletas-arroz-queso',
    title: 'Galletas de arroz con queso untable',
    slots: ['snack', 'afternoon'], servings: 1, serving: '2 galletas', minutes: 2, gi: 'high',
    tags: ['afterLow', 'sportSnack', 'kids'],
    why: 'Hidratos rápidos y fáciles de llevar en la mochila, con algo de proteína del queso.',
    ingredients: [
      { food: 'galletaArroz', grams: 18, measure: '2 galletas' },
      { food: 'quesoUntable', grams: 20, measure: '1 cucharada' }
    ],
    steps: ['Untá las galletas con el queso.']
  },
  {
    id: 'mandarina-queso',
    title: 'Mandarina con cubitos de queso',
    slots: ['snack'], servings: 1, serving: '1 mandarina', minutes: 2, gi: 'low',
    tags: ['afterLow', 'walk', 'kids'],
    why: 'Colación chica (unos 10 g) con proteína; práctica para el recreo.',
    ingredients: [
      { food: 'mandarina', grams: 100, measure: '1 mandarina' },
      { food: 'queso', grams: 30, measure: '3 cubitos' }
    ],
    steps: ['Pelá la mandarina y acompañá con el queso.']
  },
  {
    id: 'pasas',
    title: 'Cajita de pasas de uva',
    slots: ['snack'], servings: 1, serving: '20 g', minutes: 0, gi: 'medium',
    tags: ['sportSnack'],
    why: 'Unos 15 g de hidratos que se absorben rápido, ideal durante una actividad larga si su plan indica sumar hidratos.',
    ingredients: [{ food: 'pasas', grams: 20, measure: '1 cajita chica' }],
    steps: ['Llevala en la mochila de deporte.'],
    caution: 'No reemplaza el azúcar rápido para tratar una baja: para eso seguí el plan de su médica.'
  },
  {
    id: 'bolitas-avena-cacao',
    title: 'Bolitas de avena, banana y cacao',
    slots: ['snack', 'afternoon'], servings: 6, serving: '1 bolita', minutes: 15, gi: 'medium',
    tags: ['sportSnack', 'preSport', 'kids'],
    why: 'Unos 10 g de hidratos por bolita: fácil de ajustar según cuánto dura la actividad.',
    ingredients: [
      { food: 'avena', grams: 60, measure: '6 cucharadas' },
      { food: 'banana', grams: 100, measure: '1 banana madura' },
      { food: 'cacao', grams: 10, measure: '1 cucharada' },
      { food: 'maniMantequilla', grams: 30, measure: '2 cucharadas' }
    ],
    steps: ['Pisá la banana y mezclá todo.', 'Formá 6 bolitas iguales y enfriá 30 min en la heladera.'],
    caution: 'Maní: revisá alergias.'
  },
  {
    id: 'pochoclo',
    title: 'Pochoclo casero sin azúcar',
    slots: ['afternoon'], servings: 1, serving: '1 bowl (20 g de maíz)', minutes: 5, gi: 'medium',
    tags: ['rest', 'kids'],
    why: 'Mucho volumen y fibra con pocos hidratos: buena merienda para una tarde tranquila.',
    ingredients: [
      { food: 'pochoclo', grams: 20, measure: '2 cucharadas de maíz' },
      { food: 'aceite', grams: 5, measure: '1 cucharadita' }
    ],
    steps: ['Calentá el aceite en una olla tapada, agregá el maíz y mové hasta que deje de explotar.', 'Sal a gusto, sin azúcar.'],
    caution: 'No recomendado para menores de 4 años (riesgo de atragantamiento).'
  },
  {
    id: 'bastones-hummus',
    title: 'Bastones de zanahoria y pepino con hummus',
    slots: ['snack', 'afternoon'], servings: 1, serving: '1 plato', minutes: 10, gi: 'low',
    tags: ['rising', 'rest', 'walk'],
    why: 'Pocos hidratos, mucha fibra y proteína vegetal: buena opción si la glucosa viene alta.',
    ingredients: [
      { food: 'zanahoria', grams: 60, measure: '1 zanahoria chica' },
      { food: 'pepino', grams: 60, measure: '½ pepino' },
      { food: 'garbanzos', grams: 50, measure: '3 cucharadas (para el hummus)' },
      { food: 'aceite', grams: 5, measure: '1 cucharadita' }
    ],
    steps: ['Procesá los garbanzos con el aceite, limón y sal.', 'Cortá las verduras en bastones y mojalos en el hummus.']
  },
  {
    id: 'fideos-bolognesa',
    title: 'Fideos con salsa bolognesa',
    slots: ['lunch', 'dinner'], servings: 1, serving: '1 plato', minutes: 25, gi: 'medium',
    tags: ['preSport', 'postSport', 'kids'],
    why: 'Plato con hidratos para un día con deporte. La grasa de la carne puede hacer subir la glucosa unas horas después.',
    ingredients: [
      { food: 'fideos', grams: 60, measure: '1 taza de fideos secos' },
      { food: 'carne', grams: 80, measure: 'carne picada magra' },
      { food: 'tomate', grams: 100, measure: '½ taza de salsa' },
      { food: 'cebolla', grams: 20, measure: '¼ de cebolla' },
      { food: 'zanahoria', grams: 30, measure: '¼ de zanahoria rallada' }
    ],
    steps: ['Rehogá la cebolla y la zanahoria, sumá la carne y el tomate; cociná 15 min.', 'Herví los fideos al dente y mezclá.']
  },
  {
    id: 'arroz-pollo',
    title: 'Arroz con pollo y verduras',
    slots: ['lunch', 'dinner'], servings: 1, serving: '1 plato', minutes: 30, gi: 'medium',
    tags: ['postSport', 'preSport', 'kids'],
    why: 'Hidratos y proteína para recuperar después del deporte.',
    ingredients: [
      { food: 'arroz', grams: 150, measure: '¾ taza de arroz cocido' },
      { food: 'pollo', grams: 100, measure: '1 presa chica' },
      { food: 'zanahoria', grams: 40, measure: '½ zanahoria' },
      { food: 'brocoli', grams: 50, measure: '3 ramitos' }
    ],
    steps: ['Dorá el pollo en cubos, sumá las verduras y el arroz cocido.', 'Saltá 5 min.']
  },
  {
    id: 'milanesa-pure-zapallo',
    title: 'Milanesa de pollo al horno con puré de zapallo',
    slots: ['lunch', 'dinner'], servings: 1, serving: '1 milanesa + puré', minutes: 35, gi: 'low',
    tags: ['rest', 'rising', 'kids'],
    why: 'El puré de zapallo tiene muchos menos hidratos que el de papa: buena opción para un día tranquilo.',
    ingredients: [
      { food: 'pollo', grams: 100, measure: '1 milanesa' },
      { food: 'panRallado', grams: 15, measure: '2 cucharadas' },
      { food: 'huevo', grams: 25, measure: '½ huevo' },
      { food: 'zapallo', grams: 200, measure: '1 taza' },
      { food: 'leche', grams: 30, measure: 'un chorrito' }
    ],
    steps: ['Pasá el pollo por huevo y pan rallado; horno 20 min.', 'Herví el zapallo y pisalo con la leche.']
  },
  {
    id: 'omelette-verduras',
    title: 'Omelette de verduras con una tostada',
    slots: ['dinner', 'lunch'], servings: 1, serving: '1 omelette', minutes: 15, gi: 'low',
    tags: ['rising', 'rest'],
    why: 'Pocos hidratos y mucha proteína: si viene alta, es una cena que casi no suma glucosa.',
    ingredients: [
      { food: 'huevo', grams: 100, measure: '2 huevos' },
      { food: 'zapallito', grams: 80, measure: '½ zapallito' },
      { food: 'tomate', grams: 100, measure: '1 tomate' },
      { food: 'queso', grams: 20, measure: '1 feta' },
      { food: 'panIntegral', grams: 25, measure: '1 rebanada' }
    ],
    steps: ['Saltá el zapallito, sumá los huevos batidos y el queso.', 'Serví con el tomate y la tostada.']
  },
  {
    id: 'guiso-lentejas',
    title: 'Guiso de lentejas con calabaza y arroz',
    slots: ['lunch', 'dinner'], servings: 1, serving: '1 plato', minutes: 30, gi: 'low',
    tags: ['rest', 'walk', 'kids'],
    why: 'Las legumbres tienen mucha fibra y suben la glucosa despacio.',
    ingredients: [
      { food: 'lentejas', grams: 120, measure: '½ taza cocidas' },
      { food: 'zapallo', grams: 80, measure: '½ taza en cubos' },
      { food: 'arroz', grams: 60, measure: '¼ taza cocido' },
      { food: 'cebolla', grams: 30, measure: '¼ de cebolla' },
      { food: 'zanahoria', grams: 30, measure: '¼ de zanahoria' }
    ],
    steps: ['Rehogá cebolla y zanahoria, sumá zapallo, lentejas y caldo; cociná 15 min.', 'Agregá el arroz cocido al final.']
  },
  {
    id: 'wrap-pollo',
    title: 'Wrap de pollo y verduras',
    slots: ['lunch'], servings: 1, serving: '1 wrap', minutes: 10, gi: 'medium',
    tags: ['walk', 'kids', 'rest'],
    why: 'Fácil de llevar a la escuela. Una caminata de 10–20 min después ayuda a que la glucosa suba menos.',
    ingredients: [
      { food: 'tortilla', grams: 40, measure: '1 tortilla' },
      { food: 'pollo', grams: 60, measure: 'pollo desmenuzado' },
      { food: 'lechuga', grams: 20, measure: '2 hojas' },
      { food: 'tomate', grams: 40, measure: '3 rodajas' },
      { food: 'palta', grams: 30, measure: '2 cucharadas' }
    ],
    steps: ['Rellená la tortilla y enrollá bien apretado.']
  },
  {
    id: 'batata-carne',
    title: 'Carne con batatas al horno y ensalada',
    slots: ['lunch', 'dinner'], servings: 1, serving: '1 plato', minutes: 40, gi: 'medium',
    tags: ['postSport', 'kids'],
    why: 'Hidratos y proteína después de un día activo; la batata tiene más fibra que la papa.',
    ingredients: [
      { food: 'batata', grams: 150, measure: '1 batata chica' },
      { food: 'carne', grams: 100, measure: '1 bife chico' },
      { food: 'lechuga', grams: 50, measure: '1 puñado' },
      { food: 'tomate', grams: 50, measure: '½ tomate' }
    ],
    steps: ['Horneá la batata en gajos 30 min.', 'Cociná la carne a la plancha y serví con la ensalada.']
  },
  {
    id: 'ensalada-garbanzos',
    title: 'Ensalada de garbanzos, atún y choclo',
    slots: ['lunch'], servings: 1, serving: '1 plato', minutes: 10, gi: 'low',
    tags: ['walk', 'rest', 'rising'],
    why: 'Legumbres y proteína: sube poco y despacio. Ideal para un día con caminata.',
    ingredients: [
      { food: 'garbanzos', grams: 100, measure: '½ taza' },
      { food: 'atun', grams: 60, measure: '½ lata' },
      { food: 'tomate', grams: 80, measure: '1 tomate chico' },
      { food: 'choclo', grams: 40, measure: '3 cucharadas' },
      { food: 'aceite', grams: 5, measure: '1 cucharadita' }
    ],
    steps: ['Mezclá todo y condimentá con aceite, limón y sal.']
  },
  {
    id: 'polenta-salsa',
    title: 'Polenta cremosa con salsa y queso',
    slots: ['dinner'], servings: 1, serving: '1 plato', minutes: 15, gi: 'high',
    tags: ['postSport', 'kids'],
    why: 'Hidratos que se absorben rápido: mejor después de un día con mucha actividad que en un día tranquilo.',
    ingredients: [
      { food: 'polenta', grams: 40, measure: '4 cucharadas' },
      { food: 'leche', grams: 100, measure: '½ taza' },
      { food: 'tomate', grams: 80, measure: '⅓ taza de salsa' },
      { food: 'queso', grams: 30, measure: '1 feta gruesa' }
    ],
    steps: ['Cociná la polenta en la leche y agua 5 min.', 'Serví con la salsa caliente y el queso.']
  },
  {
    id: 'sandwich-jyq-fruta',
    title: 'Sándwich de jamón y queso con una mandarina',
    slots: ['afternoon', 'lunch'], servings: 1, serving: '1 sándwich + fruta', minutes: 5, gi: 'medium',
    tags: ['postSport', 'kids'],
    why: 'Hidratos y proteína para después de entrenar.',
    ingredients: [
      { food: 'panBlanco', grams: 50, measure: '2 rebanadas' },
      { food: 'jamon', grams: 30, measure: '2 fetas' },
      { food: 'queso', grams: 20, measure: '1 feta' },
      { food: 'mandarina', grams: 100, measure: '1 mandarina' }
    ],
    steps: ['Armá el sándwich y acompañá con la fruta.']
  },
  {
    id: 'leche-tostada-noche',
    title: 'Vaso de leche con tostada integral y queso',
    slots: ['dinner'], servings: 1, serving: '1 vaso + 1 tostada', minutes: 5, gi: 'low',
    tags: ['bedtime', 'kids'],
    why: 'Colación lenta (hidratos con proteína) para la noche de un día con mucho deporte, si su equipo indica colación antes de dormir.',
    ingredients: [
      { food: 'leche', grams: 150, measure: '¾ vaso' },
      { food: 'panIntegral', grams: 25, measure: '1 rebanada' },
      { food: 'queso', grams: 20, measure: '1 feta' }
    ],
    steps: ['Tostá el pan con el queso y acompañá con la leche.'],
    caution: 'Si la necesita o no, lo decide su equipo: no siempre hace falta y puede subir la glucosa de la noche.'
  }
];

export interface Nutrition {
  carbs: number;
  fiber: number;
  protein: number;
}

/** Nutrientes por porción, redondeados. */
export function perServing(r: Recipe): Nutrition {
  const sum = (k: keyof Nutrition) => r.ingredients.reduce((s, i) => s + (foods[i.food][k] * i.grams) / 100, 0) / r.servings;
  return { carbs: Math.round(sum('carbs')), fiber: Math.round(sum('fiber')), protein: Math.round(sum('protein')) };
}

export function ingredientCarbs(i: Ingredient): number {
  return Math.round((foods[i.food].carbs * i.grams) / 10) / 10;
}

export const recipeSources: { label: string; url: string }[] = [
  { label: 'ISPAD 2022: Manejo nutricional en niños y adolescentes con diabetes', url: 'https://ispad.org/asset/D089A57E-7EF2-4466-A07D1F62D2F47120' },
  { label: 'ISPAD 2022: Ejercicio en niños y adolescentes con diabetes', url: 'https://www.thekids.org.au/our-research/reports-and-findings/2022/december-2022/ISPAD-Clinical-Consensus-Guidelines-2022-exercise' },
  { label: 'Royal Children’s Hospital Melbourne: deporte y ejercicio', url: 'https://www.rch.org.au/diabetes/type-1-diabetes-toolkit/Sport_and_exercise' },
  { label: 'AboutKidsHealth (SickKids): diabetes y ejercicio', url: 'https://www.aboutkidshealth.ca/diabetes-and-exercise' },
  { label: 'Manohar y col. 2012: caminar después de comer en diabetes tipo 1', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3507567' },
  { label: 'Smart y col. 2013: proteínas y grasas suben la glucosa 3–5 h después', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3836096' },
  { label: 'Colaciones antes de dormir en chicos de 5–8 años (2025)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12639072' },
  { label: 'USDA FoodData Central (composición de alimentos)', url: 'https://fdc.nal.usda.gov/' }
];

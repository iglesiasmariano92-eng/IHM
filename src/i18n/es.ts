export const es = {
  appName: 'glucly',
  tabs: { home: 'Inicio', plan: 'Plan', scan: 'Escanear comida', recipes: 'Recetas', history: 'Historial' },
  status: { inRange: 'En rango', high: 'Alta', low: 'Baja' },
  trend: {
    risingFast: 'subiendo rápido', rising: 'subiendo', steady: 'estable',
    falling: 'bajando', fallingFast: 'bajando rápido', unknown: 'sin tendencia'
  },
  home: {
    minutesAgo: 'Hace {n} min',
    todayCurve: 'Curva de glucosa de hoy',
    tir: 'Tiempo en rango hoy',
    avg: 'Promedio mg/dL',
    lows: 'Bajas hoy',
    lowsNear: 'Baja cerca de {v}',
    noLows: 'Sin bajas hoy',
    next: 'Próximo en el día',
    nothingNext: 'No hay nada más en la agenda de hoy.',
    inH: 'en {n} h',
    inMin: 'en {n} min',
    planTomorrow: 'Planificar mañana',
    noData: 'Sin lecturas todavía',
    sensorNote: 'Las alertas de Glucly no reemplazan las alarmas del sensor.'
  },
  plan: {
    title: 'Plan del día',
    subtitle: 'Comidas y actividad de {name}',
    carbs: 'Hidratos del día',
    goal: 'Meta de su médica: {g} g',
    activity: 'Actividad',
    activityAlert: 'Día con {act}: te avisamos 30 min antes para mirar la glucosa y seguir lo que indicó su médica.',
    add: '+ Agregar',
    share: 'Compartir con la escuela',
    empty: 'No hay nada planificado para este día.',
    comingSoon: 'Disponible en el próximo paso.'
  },
  intensity: { low: 'Baja', medium: 'Media', high: 'Alta' },
  intensityLong: { low: 'intensidad baja', medium: 'intensidad media', high: 'intensidad alta' },
  scan: {
    title: 'Escanear comida',
    body: 'Sacá una foto del plato o escaneá el código de barras para estimar los hidratos.',
    camera: 'Usar la cámara',
    gallery: 'Elegir de la galería',
    barcode: 'Código de barras',
    disclaimer: 'Las estimaciones son orientativas. Confirmá siempre con la etiqueta y con lo que indicó su médica.'
  },
  recipes: {
    title: 'Recetas',
    filters: { le15: '≤15 g', r15: '15–30 g', r30: '30–45 g', sport: 'Antes de hacer deporte', kids: 'Para chicos' },
    slots: { breakfast: 'Desayuno', snack: 'Colación', lunch: 'Almuerzo', afternoon: 'Merienda', dinner: 'Cena' },
    ifLow: 'Si está baja',
    ifLowBody: 'Acá va lo que la familia cargue según el plan de su médica. Glucly no sugiere valores.',
    perServing: 'g HC por porción'
  },
  history: {
    title: 'Historial y patrones',
    tir: 'Tiempo en rango',
    avg: 'Promedio',
    lows: 'Bajas',
    days: '{n} días',
    agp: 'Perfil diario promedio',
    comingSoon: 'Patrones, registro y PDF para la consulta llegan en el paso 4.'
  },
  common: { gHC: 'g HC', min: 'min', demo: 'Datos de demo', soon: 'Próximamente', close: 'Cerrar' },
  settings: {
    title: 'Perfil y ajustes',
    patients: 'Pacientes',
    age: '{n} años',
    range: 'Rango {lo}–{hi} mg/dL',
    theme: 'Tema',
    themes: { system: 'Sistema', light: 'Claro', dark: 'Oscuro' },
    language: 'Idioma',
    legal: 'Glucly no calcula ni sugiere dosis de insulina. Los rangos y metas los carga la familia según lo que indica su médica.'
  },
  alerts: 'Alertas'
};

export type Dict = typeof es;

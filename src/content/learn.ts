/**
 * Módulo educativo para familias (español). Fuente: el documento de contenido ISPAD 2022/2024 resumido en GLUCLY-SPEC.md,
 * basado en ISPAD 2022/2024. Pendiente de revisión por un endocrinólogo pediátrico.
 * Las dosis de insulina no se calculan ni se sugieren: se explican conceptos.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'callout'; tone: 'warn' | 'info'; title?: string; text: string }
  | { type: 'h'; text: string };

export interface Module {
  id: string;
  title: string;
  summary: string;
  icon: 'info' | 'alert' | 'food' | 'move' | 'school' | 'chart' | 'drop';
  /** Temas para adolescentes y jóvenes que manejan su diabetes (escritos para ellos, en segunda persona). */
  teen?: boolean;
  blocks: Block[];
}

export const sources: { label: string; url: string }[] = [
  { label: 'ISPAD 2022: Hipoglucemia en niños y adolescentes (en español)', url: 'https://ispad.org/asset/056427F5-B8B2-424D-86153CD0F6A1A33F' },
  { label: 'ISPAD 2022: Manejo de días de enfermedad (en español)', url: 'https://www.ispad.org/asset/FD1E38F7-A3DC-47C5-87BC5D7A9599AE99' },
  { label: 'ISPAD 2022: Objetivos glucémicos y monitoreo', url: 'https://pmc.ncbi.nlm.nih.gov/articles/10107615/' },
  { label: 'ISPAD 2024: Actualización de objetivos glucémicos', url: 'https://karger.com/hrp/article/97/6/546/918393/International-Society-for-Pediatric-and-Adolescent' },
  { label: 'ISPAD 2022: Diabetes en preescolares', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10108244/' },
  { label: 'ISPAD 2022: Cetoacidosis diabética', url: 'https://renaissance.stonybrookmedicine.edu/system/files/Ch.11._ISPAD_Guidelines_DKA_HHS_Pediatric_Diabetes_2022-_.pdf' },
  { label: 'ISPAD 2024: Detección y estadios de la diabetes tipo 1', url: 'https://karger.com/hrp/article/97/6/529/917924/ISPAD-Clinical-Practice-Consensus-Guidelines-2024' },
  { label: 'EASD/ISPAD: Ejercicio con sensores de glucosa', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7702152' },
  { label: 'EMA: Teizeild (teplizumab)', url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/teizeild' },
  { label: 'ISPAD 2022: Diabetes en la adolescencia', url: 'https://pubmed.ncbi.nlm.nih.gov/36537530/' },
  { label: 'NHS: Diabetes tipo 1 y manejar', url: 'https://www.nhs.uk/conditions/type-1-diabetes/check-youre-safe-to-drive/' },
  { label: 'Diabetes UK: Manejar con diabetes', url: 'https://www.diabetes.org.uk/guide-to-diabetes/life-with-diabetes/driving' },
  { label: 'UCLH (NHS): Alcohol y diabetes tipo 1', url: 'https://uclh.nhs.uk/patients-and-visitors/patient-information-pages/drinking-alcohol-safely-type-1-diabetes' },
  { label: 'NDSS: Alcohol y diabetes tipo 1 para jóvenes', url: 'https://www.ndss.com.au/about-diabetes/resources/find-a-resource/alcohol-type-1-diabetes-booklet/' }
];

export const modules: Module[] = [
  {
    id: 'que-es',
    title: 'Qué es la diabetes tipo 1',
    summary: 'Una enfermedad autoinmune, no la causa el azúcar ni es culpa de nadie.',
    icon: 'info',
    blocks: [
      { type: 'p', text: 'La diabetes tipo 1 es una enfermedad autoinmune: las defensas del cuerpo destruyen las células beta del páncreas, que son las que fabrican insulina. Sin insulina, la glucosa no entra a las células y se acumula en la sangre, mientras el cuerpo se queda sin energía.' },
      { type: 'list', items: [
        'No la causa comer azúcar ni el sobrepeso, y no es culpa de los padres.',
        'No es "más fuerte" que la tipo 2: es otra enfermedad. En la tipo 2 el cuerpo produce insulina pero no la usa bien; en la tipo 1 deja de producirla.',
        'Influyen la genética y factores ambientales todavía en estudio. Tener un familiar directo con tipo 1 aumenta el riesgo.',
        'Por ahora no tiene cura: se trata con insulina de por vida.'
      ] },
      { type: 'h', text: 'Los estadios' },
      { type: 'p', text: 'Hoy se sabe que la enfermedad empieza meses o años antes de los síntomas.' },
      { type: 'table', head: ['Estadio', 'Qué pasa', 'Síntomas'], rows: [
        ['1', 'Hay 2 o más autoanticuerpos en sangre, glucosa normal', 'Ninguno'],
        ['2', 'Autoanticuerpos y glucosa algo alterada (HbA1c 5,7–6,4 %)', 'Normalmente ninguno'],
        ['3', 'Diabetes clínica: hace falta insulina', 'Aparecen (3b) o se detecta antes por análisis (3a)'],
        ['4', 'Diabetes de larga duración', 'Según el control']
      ] },
      { type: 'p', text: 'Detectarla en estadio 1 o 2 (por ejemplo, en hermanos de un chico con tipo 1) reduce mucho el riesgo de que el diagnóstico llegue con cetoacidosis.' },
      { type: 'callout', tone: 'info', text: 'En la UE está aprobado desde el 8 de enero de 2026 el teplizumab (Teizeild): retrasa el paso del estadio 2 al 3 en personas desde los 8 años. Se da en hospital, en infusión diaria durante 14 días. En el estudio principal, el tiempo medio hasta el estadio 3 fue de unos 50 meses con el fármaco frente a unos 25 con placebo. No sirve para quien ya está en estadio 3.' }
    ]
  },
  {
    id: 'sintomas',
    title: 'Síntomas en chicos',
    summary: 'Las "4 T": baño, sed, cansancio y más flaco.',
    icon: 'alert',
    blocks: [
      { type: 'p', text: 'Los síntomas suelen aparecer en pocas semanas. Las "4 T" ayudan a recordarlos: Toilet (baño), Thirsty (sed), Tired (cansancio), Thinner (más flaco).' },
      { type: 'list', items: [
        'Orina mucho, también de noche. Puede volver a mojar la cama o necesitar pañales más seguido.',
        'Sed intensa: pide agua todo el tiempo.',
        'Baja de peso aunque come igual o más.',
        'Cansancio, irritabilidad, cambios de humor o bajo rendimiento escolar.',
        'Visión borrosa, infecciones por hongos (por ejemplo, dermatitis del pañal que no mejora).'
      ] },
      { type: 'h', text: 'Según la edad' },
      { type: 'table', head: ['Edad', 'Cómo se suele presentar'], rows: [
        ['Bebés y menores de 2 años', 'Difícil de notar: pañales muy pesados, irritabilidad, no aumenta de peso. Más riesgo de llegar con cetoacidosis.'],
        ['2 a 6 años', 'Vuelve a mojar la cama, mucha sed, cansancio, berrinches.'],
        ['Escolares', 'Pide ir al baño en clase, bebe mucho, baja de peso, le cuesta concentrarse.'],
        ['Adolescentes', 'Lo mismo que en adultos; a veces se confunde con dietas o estrés.']
      ] },
      { type: 'callout', tone: 'info', text: 'Si un chico tiene sed y orina en exceso, un simple control de glucosa en el pediatra o en la farmacia puede detectar la diabetes antes de que se complique.' }
    ]
  },
  {
    id: 'cetoacidosis',
    title: 'Cetoacidosis: señales de urgencia',
    summary: 'La complicación aguda más grave. Cuándo ir a urgencias.',
    icon: 'alert',
    blocks: [
      { type: 'p', text: 'La cetoacidosis diabética (CAD) es la complicación aguda más grave y puede ser mortal. Ocurre cuando falta insulina: el cuerpo quema grasa, produce cetonas y la sangre se vuelve ácida. Puede pasar al debut o después, si se omiten dosis, falla la bomba o durante una enfermedad.' },
      { type: 'p', text: 'Criterios médicos (ISPAD 2022): glucosa mayor de 200 mg/dL (11 mmol/L), pH venoso menor de 7,3 o bicarbonato menor de 18 mmol/L, y cetonas en sangre de 3 mmol/L o más.' },
      { type: 'callout', tone: 'warn', title: 'Ir a urgencias de inmediato si aparece', text: 'Vómitos que no paran (sobre todo en chicos pequeños) · dolor de panza · respiración rápida o profunda · aliento con olor a fruta o acetona · somnolencia, confusión o cuesta despertarlo · cetonas en sangre de 3 mmol/L o más.' },
      { type: 'p', text: 'Los vómitos con dolor abdominal sin diarrea en un chico con diabetes se tratan como cetoacidosis hasta demostrar lo contrario, no como una gastroenteritis.' }
    ]
  },
  {
    id: 'diagnostico',
    title: 'Diagnóstico y análisis de seguimiento',
    summary: 'Qué análisis se hacen y cada cuánto. La luna de miel.',
    icon: 'chart',
    blocks: [
      { type: 'p', text: 'El diagnóstico se confirma con análisis de sangre. Después, el chico necesita controles regulares con su equipo.' },
      { type: 'table', head: ['Análisis', 'Para qué sirve', 'Frecuencia habitual'], rows: [
        ['Glucosa en sangre', 'Confirmar azúcar alto (≥200 mg/dL / 11,1 mmol/L con síntomas)', 'Al diagnóstico y a diario'],
        ['HbA1c (hemoglobina glicosilada)', 'Promedio de glucosa de los últimos 2–3 meses', 'Cada 3 meses'],
        ['Autoanticuerpos (GAD, IA-2, insulina, ZnT8)', 'Confirmar que es tipo 1', 'Al diagnóstico'],
        ['Cetonas en sangre', 'Detectar riesgo de cetoacidosis', 'Al diagnóstico, si está enfermo o con glucosa alta'],
        ['Tiroides y celiaquía', 'Son enfermedades autoinmunes más frecuentes en estos chicos', 'Al diagnóstico y luego periódicamente'],
        ['Presión, ojos, riñón, colesterol', 'Detectar complicaciones a tiempo', 'Según edad y años de evolución']
      ] },
      { type: 'callout', tone: 'info', title: 'Luna de miel', text: 'En las primeras semanas o meses el páncreas puede recuperar algo de producción y la insulina necesaria baja. Es normal y temporal; no significa que la diabetes se curó.' }
    ]
  },
  {
    id: 'tratamiento',
    title: 'Insulina y tecnología',
    summary: 'Basal y bolo, lapiceras, bombas y sistemas automatizados.',
    icon: 'drop',
    blocks: [
      { type: 'p', text: 'El tratamiento intenta imitar lo que hace un páncreas sano: una insulina de fondo todo el día y dosis extra con cada comida.' },
      { type: 'table', head: ['Tipo de insulina', 'Función', 'Ejemplos'], rows: [
        ['Basal (lenta)', 'Cubre las necesidades de fondo durante 24 h', 'Glargina, degludec, detemir'],
        ['Bolo (rápida)', 'Cubre las comidas y corrige glucosas altas', 'Aspart, lispro, glulisina, Fiasp']
      ] },
      { type: 'h', text: 'Formas de administrarla' },
      { type: 'list', items: [
        'Lapiceras (plumas): 1–2 inyecciones de basal al día y una de rápida en cada comida. Algunas registran la dosis por Bluetooth.',
        'Bomba de insulina: un aparato pequeño que pasa insulina rápida por un catéter bajo la piel. El catéter se cambia cada 2–3 días.',
        'Sistemas automatizados (AID o "páncreas artificial"): una bomba conectada a un sensor ajusta sola la insulina basal y las correcciones. Los padres siguen ingresando los hidratos de las comidas. Son el estándar recomendado en chicos cuando hay acceso.'
      ] },
      { type: 'h', text: 'Conceptos que conviene entender (los valores los fija su médica)' },
      { type: 'list', items: [
        'Ratio insulina/hidratos: cuántos gramos cubre 1 unidad de insulina.',
        'Factor de sensibilidad o corrección: cuánto baja la glucosa 1 unidad.',
        'Insulina activa: la que todavía está actuando de dosis previas. Ignorarla lleva a acumular dosis y causar hipoglucemias.',
        'Zonas de inyección: rotar entre abdomen, muslos, glúteos y brazos para evitar bultos de grasa (lipohipertrofia), que hacen que la insulina se absorba mal.'
      ] },
      { type: 'callout', tone: 'warn', text: 'Glucly no calcula ni sugiere dosis de insulina. Estos conceptos son para entender el plan que define su médica.' },
      { type: 'p', text: 'La insulina abierta dura unas 4 semanas a temperatura ambiente. La que no se usa va en la heladera, sin congelar.' }
    ]
  },
  {
    id: 'monitoreo',
    title: 'Monitoreo y objetivos de glucosa',
    summary: 'Más del 70 % del tiempo entre 70 y 180 mg/dL.',
    icon: 'chart',
    blocks: [
      { type: 'p', text: 'El objetivo principal es pasar más del 70 % del tiempo entre 70 y 180 mg/dL (3,9–10 mmol/L). Estos son los valores de ISPAD que Glucly usa por defecto y que su médica puede ajustar.' },
      { type: 'table', head: ['Métrica', 'Objetivo'], rows: [
        ['Tiempo en rango 70–180 mg/dL (3,9–10 mmol/L)', 'Más del 70 %'],
        ['Tiempo por debajo de 70 mg/dL (3,9 mmol/L)', 'Menos del 4 %'],
        ['Tiempo por debajo de 54 mg/dL (3,0 mmol/L)', 'Menos del 1 %'],
        ['Tiempo por encima de 180 mg/dL (10 mmol/L)', 'Menos del 25 %'],
        ['Tiempo por encima de 250 mg/dL (13,9 mmol/L)', 'Menos del 5 %'],
        ['Variabilidad (coeficiente de variación)', '36 % o menos'],
        ['Glucosa en ayunas', '70–144 mg/dL (4–8 mmol/L)'],
        ['HbA1c con sensor y sistema automatizado', '6,5 % o menos (48 mmol/mol), si se logra sin hipoglucemias'],
        ['HbA1c en otros casos', '7 % o menos (53 mmol/mol)']
      ] },
      { type: 'p', text: 'Las métricas del sensor se evalúan sobre 14 días. En menores de 7 años, otra meta razonable es más del 50 % del tiempo entre 70 y 140 mg/dL.' },
      { type: 'p', text: 'Sensores (CGM): sensores como FreeStyle Libre o Dexcom miden la glucosa del líquido intersticial cada pocos minutos. Muestran flechas de tendencia y envían alarmas y datos al teléfono de los padres. Tienen unos 5–15 minutos de retraso respecto de la sangre, así que ante síntomas que no coinciden con el valor del sensor conviene confirmar con un pinchazo en el dedo.' },
      { type: 'p', text: 'Sin sensor, ISPAD recomienda medir la glucosa capilar al menos 6 veces por día.' }
    ]
  },
  {
    id: 'hipoglucemia',
    title: 'Hipoglucemia: reconocer y tratar',
    summary: 'Niveles, señales, paso a paso y glucagón.',
    icon: 'alert',
    blocks: [
      { type: 'p', text: 'La hipoglucemia (glucosa baja) es el efecto adverso más frecuente de la insulina. Se trata con azúcar rápido por boca y se vuelve a medir a los 10–15 minutos.' },
      { type: 'table', head: ['Nivel', 'Valor', 'Qué significa'], rows: [
        ['Alerta', 'Menos de 70 mg/dL (3,9 mmol/L)', 'Tratar con azúcar rápido'],
        ['Importante', 'Menos de 54 mg/dL (3,0 mmol/L)', 'Clara y peligrosa: tratar ya'],
        ['Grave', 'Cualquier valor con confusión, convulsión o inconsciencia', 'Necesita ayuda de otra persona: glucagón']
      ] },
      { type: 'p', text: 'Cómo se nota: temblor, sudor, palidez, hambre, mareo, dolor de cabeza, cambios de humor o de conducta, llanto sin motivo, confusión. En chicos pequeños, un cambio brusco de conducta puede ser la única señal. También puede no dar síntomas.' },
      { type: 'h', text: 'Paso a paso si está consciente y puede tragar' },
      { type: 'steps', items: [
        'Dar unos 0,3 g de glucosa por kilo de peso: unos 9 g para un chico de 30 kg y 15 g para uno de más de 50 kg. Sirven tabletas o gel de glucosa, jugo o gaseosa con azúcar. La cantidad exacta la confirma su médica y la familia la carga en el perfil.',
        'Con un sistema automatizado de insulina en modo automático, suele bastar menos (5–10 g), porque el sistema ya cortó la insulina.',
        'Volver a medir a los 10–15 minutos. Si sigue por debajo de 70 mg/dL, repetir.',
        'Cuando se recupera, si falta más de una hora para la comida, dar un snack con hidratos.',
        'Registrar el episodio en la app con hora, valor y causa probable.'
      ] },
      { type: 'callout', tone: 'warn', title: 'Si está inconsciente, convulsiona o no puede tragar', text: 'No darle nada por boca. Ponerlo de costado, aplicar glucagón y llamar al número de emergencias.' },
      { type: 'table', head: ['Glucagón', 'Dosis (ISPAD 2022)'], rows: [
        ['Inyectable', '0,5 mg en menores de 25 kg; 1 mg en mayores de 25 kg'],
        ['Nasal (Baqsimi)', '3 mg, desde los 4 años']
      ] },
      { type: 'p', text: 'El glucagón debería estar siempre en casa, en la escuela y en la mochila. Glucly recuerda la fecha de vencimiento desde el botiquín.' },
      { type: 'p', text: 'Hipoglucemia nocturna: es la más temida por los padres. Las alarmas del sensor en el teléfono ayudan mucho. Aumenta el riesgo después de hacer mucho deporte en el día.' }
    ]
  },
  {
    id: 'enfermedad',
    title: 'Días de enfermedad y cetonas',
    summary: 'Nunca suspender la insulina. Cetonas, líquidos y cuándo llamar.',
    icon: 'drop',
    blocks: [
      { type: 'callout', tone: 'warn', title: 'Regla de oro', text: 'Nunca suspender la insulina por completo, aunque el chico no coma. Una infección suele subir la glucosa; una gastroenteritis puede bajarla, y aun así formar cetonas.' },
      { type: 'p', text: 'Objetivo durante la enfermedad (ISPAD 2022): glucosa entre 70 y 180 mg/dL (3,9–10 mmol/L) y cetonas en sangre por debajo de 0,6 mmol/L.' },
      { type: 'table', head: ['Cetonas en sangre', 'Situación', 'Qué hacer'], rows: [
        ['Menos de 0,6 mmol/L', 'Normal', 'Seguir controlando'],
        ['0,6 a 1,4 mmol/L', 'Cetosis leve', 'Insulina extra según el plan del médico, líquidos, medir cada 1–2 h'],
        ['1,5 a 2,9 mmol/L', 'Riesgo de cetoacidosis', 'Insulina extra según plan y llamar al equipo de diabetes'],
        ['3 mmol/L o más', 'Probable cetoacidosis', 'Urgencias']
      ] },
      { type: 'p', text: 'Líquidos: si la glucosa está por debajo de 250 mg/dL (14 mmol/L), dar líquidos con azúcar. Si está por encima, líquidos sin azúcar (agua, caldo).' },
      { type: 'p', text: 'Con bomba o sistema automatizado: si la glucosa sube sin explicación y hay cetonas, puede haber un fallo del catéter. Se pone la corrección con lapicera y se cambia el set. El sistema automatizado se pasa a modo manual hasta que se resuelva.' },
      { type: 'h', text: 'Llamar al equipo o ir a urgencias si' },
      { type: 'list', items: [
        'Vomita durante más de 2 horas, sobre todo si es pequeño.',
        'Las cetonas siguen por encima de 1,5 mmol/L pese a la insulina extra y los líquidos.',
        'La glucosa sigue subiendo pese a las dosis extra, o no se logra mantener por encima de 70 mg/dL.',
        'Aparece olor a acetona, respiración rápida, dolor de panza o somnolencia.',
        'Los padres están agotados o no saben qué hacer.'
      ] },
      { type: 'p', text: 'El botiquín de días de enfermedad debería tener: tiras de cetonas en sangre, glucosa rápida, glucagón, líquidos con y sin azúcar, termómetro y el plan escrito del médico.' }
    ]
  },
  {
    id: 'alimentacion',
    title: 'Alimentación y conteo de hidratos',
    summary: 'No hace falta una dieta especial: la clave es contar hidratos.',
    icon: 'food',
    blocks: [
      { type: 'p', text: 'Un chico con diabetes tipo 1 come lo mismo que una alimentación sana para cualquier chico: no necesita una dieta especial ni productos "para diabéticos". La clave es saber cuántos hidratos come, para ajustar la insulina.' },
      { type: 'list', items: [
        'Hidratos: son lo que más sube la glucosa (pan, pasta, arroz, papa, fruta, leche, dulces). Se cuentan en gramos o en porciones (en España y Argentina, 1 porción = 10 g).',
        'Grasas y proteínas: retrasan la subida. Una pizza o una comida muy grasosa puede subir la glucosa horas después. Con bomba se usan bolos extendidos o divididos, según el equipo.',
        'Momento de la insulina: la rápida suele funcionar mejor 10–20 minutos antes de comer. En chicos pequeños que no se sabe cuánto van a comer, a veces se pone después.',
        'Índice glucémico: los alimentos con fibra suben la glucosa más despacio que los refinados.',
        'Dulces: están permitidos con moderación si se cuentan y se cubren con insulina.'
      ] },
      { type: 'callout', tone: 'info', text: 'En Glucly: escaneo de etiquetas, fotos de platos con estimación (siempre editable), registro de comidas junto a la curva de glucosa y recetas con hidratos por porción ya calculados.' }
    ]
  },
  {
    id: 'ejercicio',
    title: 'Ejercicio',
    summary: 'Qué mirar antes de empezar y por qué vigilar la noche.',
    icon: 'move',
    blocks: [
      { type: 'p', text: 'El deporte es recomendable y forma parte del tratamiento, pero mueve la glucosa: el aeróbico (correr, nadar, bici) suele bajarla, y los esfuerzos cortos e intensos (sprints, pesas, competencias) pueden subirla.' },
      { type: 'table', head: ['Antes de empezar', 'Qué hacer'], rows: [
        ['Glucosa menor de 90 mg/dL (5 mmol/L)', 'Comer hidratos y esperar a que suba antes de empezar'],
        ['Glucosa entre 126 y 180 mg/dL (7–10 mmol/L)', 'Rango ideal para empezar'],
        ['Cetonas en sangre de 0,6 a 1,4 mmol/L', 'Resolver antes de hacer ejercicio'],
        ['Cetonas de 1,5 mmol/L o más', 'No hacer ejercicio'],
        ['Glucosa mayor de 270 mg/dL (15 mmol/L) con cetonas de 1,4 o menos', 'Solo ejercicio aeróbico suave']
      ] },
      { type: 'list', items: [
        'Tener siempre a mano glucosa rápida y el medidor.',
        'Con sistema automatizado, activar el modo ejercicio (objetivo más alto) 1–2 horas antes.',
        'Reducir el bolo de la comida previa o la basal solo según el plan del equipo.',
        'Vigilar la noche: el riesgo de hipoglucemia sigue alto hasta 24 horas después de un esfuerzo largo.'
      ] }
    ]
  },
  {
    id: 'escuela',
    title: 'Escuela, día a día y salud emocional',
    summary: 'Plan para el colegio, etapas y cuidar a la familia.',
    icon: 'school',
    blocks: [
      { type: 'p', text: 'Con buen apoyo, un chico con diabetes tipo 1 puede ir a la escuela, hacer deporte, viajar y dormir en casa de amigos. Lo que cambia es la organización de los adultos que lo rodean.' },
      { type: 'h', text: 'En la escuela' },
      { type: 'list', items: [
        'Un plan escrito para el colegio: síntomas de hipoglucemia, cómo tratarla, contactos y quién puede usar el glucagón.',
        'Permiso para comer, beber, ir al baño y usar el teléfono (para el sensor) en clase.',
        'Kit en el aula: glucosa rápida, snack, medidor, glucagón.',
        'Que los padres vean los datos del sensor en remoto. Es una de las funciones más valoradas.'
      ] },
      { type: 'h', text: 'Etapas' },
      { type: 'list', items: [
        'Bebés y preescolares: comen de forma impredecible y no avisan cuando se sienten mal. Todo depende de los adultos.',
        'Escolares: pueden empezar a reconocer síntomas y participar en el conteo.',
        'Adolescentes: los cambios hormonales suben las necesidades de insulina y hay más riesgo de saltear dosis. La autonomía se traspasa de a poco.'
      ] },
      { type: 'callout', tone: 'info', title: 'Salud emocional', text: 'Al principio es habitual que los padres sientan miedo, culpa o agotamiento. Dormir mal por las alarmas nocturnas pesa mucho. En chicos y adolescentes hay más riesgo de ansiedad, depresión y problemas con la comida, por lo que conviene pedir ayuda psicológica sin esperar a que haya una crisis. Las asociaciones de pacientes (en Dinamarca, Diabetesforeningen) ofrecen grupos y campamentos.' }
    ]
  },
  {
    id: 'manejar',
    teen: true,
    title: 'Manejar',
    summary: 'Medir antes de salir y tener azúcar a mano en el auto.',
    icon: 'alert',
    blocks: [
      { type: 'p', text: 'Una baja al volante es peligrosa para vos y para los demás. Con unos hábitos simples se puede manejar de forma segura.' },
      { type: 'steps', items: [
        'Medí la glucosa antes de manejar, aunque el viaje sea corto. Con sensor está bien, pero si marca baja confirmá con el dedo.',
        'Si estás por debajo de 90 mg/dL (5 mmol/L), comé hidratos antes de salir y esperá a que suba.',
        'Si estás por debajo de 70 mg/dL (3,9 mmol/L), no manejes: tratá la baja, volvé a medir y esperá a sentirte bien del todo.',
        'En viajes largos, medí cada 2 horas.'
      ] },
      { type: 'callout', tone: 'warn', title: 'Si tenés síntomas manejando', text: 'Pará en un lugar seguro en cuanto puedas, sacá la llave, pasate al asiento del acompañante si es posible y tratá la baja. No sigas hasta haber vuelto a medir y sentirte bien.' },
      { type: 'list', items: [
        'Dejá siempre azúcar rápido y el medidor en el auto, al alcance.',
        'Los requisitos para la licencia de conducir cambian según el país: consultalos y declará la diabetes si te lo piden.'
      ] }
    ]
  },
  {
    id: 'alcohol',
    teen: true,
    title: 'Alcohol y salidas',
    summary: 'El alcohol puede bajar la glucosa hasta el día siguiente.',
    icon: 'drop',
    blocks: [
      { type: 'p', text: 'Si sos menor de edad, no tomar es lo más seguro. Si tomás, conviene saber cómo afecta a la diabetes y hablarlo antes con tu equipo.' },
      { type: 'callout', tone: 'warn', title: 'Lo más importante', text: 'El alcohol frena la producción de glucosa del hígado. Por eso puede haber bajas de noche y hasta 12 a 24 horas después. Una baja puede confundirse con estar borracho: que tus amigos sepan la diferencia.' },
      { type: 'list', items: [
        'Comé algo con hidratos antes y mientras tomás. No tomes con el estómago vacío.',
        'Antes de dormir: medí, comé una colación aunque no tengas hambre y dejá la alarma del sensor activada.',
        'A la mañana: desayuná aunque no tengas ganas y medí temprano. Que alguien sepa cómo estás.',
        'El glucagón puede funcionar peor después de tomar mucho alcohol: ante una baja grave, llamar a emergencias igual.',
        'Llevá azúcar rápido, el medidor y algo que diga que tenés diabetes.',
        'Los cambios de insulina para una salida, solo los que indique tu equipo.'
      ] },
      { type: 'p', text: 'Mostrales a tus amigos tu ficha (Perfil → Ficha para quien lo cuide): dice qué hacer si tenés una baja.' }
    ]
  },
  {
    id: 'independencia',
    teen: true,
    title: 'Viajes, estudio y trabajo',
    summary: 'Organizarte para que la diabetes viaje con vos.',
    icon: 'school',
    blocks: [
      { type: 'h', text: 'Viajes' },
      { type: 'list', items: [
        'Llevá el doble de insumos de lo que calculás, repartidos en dos bolsos, y la insulina siempre en el equipaje de mano.',
        'Pedí a tu equipo una nota para el aeropuerto y una receta de repuesto.',
        'Con cambio de horario, preguntá antes cómo acomodar la insulina lenta.',
        'Batería externa para el teléfono: es tu sensor.'
      ] },
      { type: 'h', text: 'Facultad y trabajo' },
      { type: 'list', items: [
        'Contale a alguien de confianza qué hacer si tenés una baja.',
        'Exámenes largos: medí antes y llevá azúcar rápido y una colación.',
        'Turnos de noche o comidas a deshora: armá el plan con tu equipo.'
      ] }
    ]
  },
  {
    id: 'transicion',
    teen: true,
    title: 'Del pediatra al médico de adultos',
    summary: 'Un cambio que conviene preparar con tiempo.',
    icon: 'chart',
    blocks: [
      { type: 'p', text: 'En algún momento vas a pasar de la atención pediátrica a la de adultos. Las guías ISPAD recomiendan prepararlo con tiempo y hacerlo cuando estés listo, no solo por la edad.' },
      { type: 'h', text: 'Cosas que conviene saber hacer solo' },
      { type: 'list', items: [
        'Explicar tu tratamiento: qué insulinas usás, cuándo y el plan que te dio tu médico.',
        'Pedir turnos, recetas e insumos, y saber qué cubre tu obra social o seguro.',
        'Saber qué hacer en días de enfermedad y con cetonas.',
        'Ir a la consulta con tus datos: el informe en PDF del Historial sirve para la primera visita.'
      ] },
      { type: 'callout', tone: 'info', text: 'Está bien que tu familia siga participando. La idea es que vos decidas cuánto.' }
    ]
  },
  {
    id: 'cansancio',
    teen: true,
    title: 'Cuando la diabetes cansa',
    summary: 'Sentirse harto es común. Pedir ayuda también es parte del tratamiento.',
    icon: 'info',
    blocks: [
      { type: 'p', text: 'Contar hidratos, medir, pincharse y escuchar alarmas todos los días cansa. En la adolescencia es muy común sentir enojo, frustración o ganas de no pensar en la diabetes.' },
      { type: 'list', items: [
        'Señales: saltear mediciones o dosis, no querer mirar los datos, discusiones constantes en casa, sentirte triste o ansioso.',
        'Hablalo con alguien: tu familia, amigos o tu equipo. Muchos equipos tienen psicólogo.',
        'Pedí ayuda enseguida si estás salteando insulina para bajar de peso o si tenés pensamientos de hacerte daño.'
      ] },
      { type: 'callout', tone: 'warn', text: 'Saltear insulina lleva a cetoacidosis, que es una emergencia. Si alguna vez te pasa, no estás solo: hablalo con tu equipo.' }
    ]
  }
];

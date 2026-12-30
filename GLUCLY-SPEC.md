# Glucly: especificación para seguir en Claude Code

App (PWA, después iOS/Android con Capacitor, igual que Binderly) para padres de chicos con diabetes tipo 1 y para personas con diabetes. Sirve para ver la glucosa, entender cómo varía y planificar el día siguiente: comidas, actividad física y recetas.

## Regla de seguridad (no negociable)
- La app **no calcula ni sugiere dosis de insulina**. Las metas de hidratos, los rangos y la conducta ante bajas y altas los carga la familia **según lo que indica su médica**.
- Sí **registra la insulina ya aplicada** (unidades, hora y quién la aplicó), cargada a mano, para que los cuidadores no repitan una dosis. Con esos registros no se hacen cuentas: ni insulina activa, ni correcciones, ni sugerencias. Decisión tomada tras la simulación de un año (`docs/simulacion-un-anio.md`); conviene confirmarla con el equipo médico.
- Toda estimación (hidratos de una foto, efecto de una comida) se muestra como **orientativa** y con un aviso visible.
- Las alertas de glucosa baja o alta **no reemplazan** las alarmas del sensor (Libre/Dexcom).
- Aviso legal, política de privacidad y condiciones (son datos de salud de menores: GDPR art. 9, consentimiento del padre o la madre).

## Estilo (tomado de Binderly)
- Tarjeta principal oscura (#10201C) con el dato grande y el gráfico adentro. Fondo #F3F6F5, acento verde azulado #0E7C6B, alerta naranja #B35E12.
- Tipografía: Space Grotesk para títulos y números, Inter para el texto.
- Tabbar de 5: Inicio · Plan · [Escanear, botón central] · Recetas · Historial.
- Modo claro y oscuro, idiomas español/inglés/danés y perfil con varios pacientes (selector como el de portfolios de Binderly).

## Pantallas
1. **Inicio** (diseñada): glucosa actual con flecha de tendencia y estado (en rango / alta / baja), curva del día con la banda de rango, tiempo en rango, promedio y bajas del día, y lo próximo en la agenda (comida o actividad). Botón "Planificar mañana".
2. **Plan del día** (diseñada): selector de día, total de hidratos del día frente a la meta de su médica, minutos de actividad y una línea de tiempo de comidas (con g de HC) y actividades (con intensidad). Aviso 30 min antes de una actividad para mirar la glucosa. "+ Agregar" y "Compartir con la escuela" (PDF o link de solo lectura).
3. **Escanear comida** (falta armar): cámara o galería, y la IA (Claude Haiku con visión, como /api/identify en Binderly) identifica los alimentos y estima la porción, los g de hidratos, el azúcar, la fibra, las proteínas y las grasas. Se puede editar la porción. Muestra el "índice glucémico" orientativo y, si hay historial, cómo subió la glucosa con comidas parecidas (dato del historial, no predicción médica). Se puede agregar al plan. También tiene escáner de código de barras (Open Food Facts).
4. **Recetas** (falta armar): filtros por hidratos por porción (≤15 g, 15–30 g, 30–45 g), momento del día (desayuno, colación, almuerzo, merienda, cena), "antes de hacer deporte" y "para chicos". Una sección "Si está baja" muestra lo que haya cargado la familia según el plan de su médica, sin valores inventados por la app.
5. **Historial y patrones** (falta armar): gráficos de 7, 14 y 30 días, perfil diario promedio (AGP), tiempo en rango, bajas por franja horaria y patrones del tipo "las bajas se repiten después de natación" o "sube después del desayuno". Registro de comidas, actividades y notas. Exportar un PDF para la consulta con la médica.

## Conexión con los sensores
- **Dexcom**: tiene API oficial para desarrolladores (OAuth). Es el primer camino.
- **FreeStyle Libre**: Abbott no tiene una API pública abierta. Las opciones son leer Apple Salud / Health Connect (Libre puede escribir ahí), pedir una alianza con Abbott, o usar Nightscout (código abierto) como puente. Evitar las librerías no oficiales de LibreLinkUp en la versión que se publique, porque pueden violar los términos de uso.
- Abstracción `GlucoseSource` para sumar otros sensores (Medtrum, Eversense…).
- MVP: carga manual más datos de demo.

## Datos
Paciente (nombre, edad, rangos y meta de HC indicados por la médica), lecturas (hora, mg/dL, tendencia), comidas (hora, alimentos, g de HC, foto), actividades (tipo, duración, intensidad), notas. Al principio todo local (IndexedDB), después una cuenta con nube cifrada y la opción de compartir con un cuidador o con la escuela.

## Contenido médico (ISPAD 2022/2024)
Fuente: documento de contenido basado en ISPAD 2022/2024 (las fuentes están en la sección Aprender de la app). Pendiente de revisión por un endocrinólogo pediátrico.
- **Unidades**: todo se guarda en mg/dL; la app muestra mg/dL (Argentina) o mmol/L (Europa). Los umbrales tienen su equivalencia en cada unidad (70 = 3,9; 54 = 3,0; 180 = 10; 250 = 13,9). Cetonas siempre en mmol/L; HbA1c en % y mmol/mol.
- **Objetivos por defecto (ISPAD)**, editables por su médica: >70 % entre 70–180, <4 % debajo de 70, <1 % debajo de 54, <25 % arriba de 180, <5 % arriba de 250, CV ≤ 36 %. En menores de 7 años, además, >50 % entre 70–140. Métricas sobre 14 días.
- **Reglas de alerta** (`src/lib/alerts.ts`): <54 urgente; <70 dar azúcar y volver a medir a los 15 min; sigue baja a los 15 min → repetir; caída rápida cerca de 80; >250 más de 2 h → medir cetonas; cetonas ≥1,5 → llamar al equipo; ≥3 → urgencias; sin datos más de 20 min; glucagón/insulina por vencer y cambios de sensor o catéter; vigilar la noche tras deporte largo.
- **Si está baja**: paso a paso con la cantidad de azúcar rápido y el glucagón que cargó la familia según su médica, temporizador de 15 min, registro del episodio y causa.
- **Días de enfermedad**: nunca suspender la insulina, registro de cetonas con su zona (normal, leve, riesgo, cetoacidosis), líquidos con o sin azúcar según la glucosa, cuándo llamar y botiquín.
- **Ejercicio**: control antes de empezar (<90 comer y esperar; 126–180 ideal; cetonas 0,6–1,4 resolver antes; ≥1,5 no hacer; >270 solo suave si cetonas ≤1,4).
- **Aprender**: módulos educativos para familias con el aviso sugerido.

## Orden sugerido
1. Esqueleto de la PWA con las 5 pestañas y datos de demo
2. Plan del día y registro manual
3. Escaneo de comida con IA y código de barras
4. Historial y patrones
5. Conexión con Dexcom y con Apple Salud / Health Connect
6. Avisos legales, cuentas y tiendas

Diseño de referencia (Inicio y Plan): https://claude.ai/artifact/PN422vZ4Cw8ZDnXhKgu5em

## Novedades tras la simulación de un año

- Importar el archivo de LibreView o Dexcom Clarity (Historial → Datos del sensor).
- Registro de insulina aplicada, con "¿Quién usa este teléfono?" en Ajustes.
- Armar el plato sumando alimentos y guardarlo como comida frecuente.
- Ficha para cuidadores con foto, plan para bajas, glucagón y contactos de la familia (imprimible).
- Semana tipo: un día tipo de lunes a viernes y otro de fin de semana para completar el plan.
- Modo adolescente o adulto: temas propios en Aprender (manejar, alcohol, viajes, transición, cansancio) y textos en primera persona.
- Recordatorios en el calendario del teléfono (.ics) para el plan del día y los vencimientos del botiquín.
- Con sistema automatizado, los avisos de glucosa de Glucly vienen apagados (los dan la bomba y el sensor).
- Cuentas con código por email y familia compartida en Supabase (`supabase/schema.sql`, `src/sync/`): roles creador, cuidador y solo lectura; invitaciones de un solo uso; datos sincronizados en vivo; los de demo nunca se suben.
- Pendiente (necesita más servidor): notificaciones con la app cerrada y conexión oficial con Dexcom. FreeStyle Libre no tiene vía oficial para apps de terceros: se importa el archivo de LibreView.

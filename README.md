# Glucly

PWA para familias con chicos con diabetes tipo 1 y para personas con diabetes: ver la glucosa, entender cómo varía y planificar el día (comidas, actividad, recetas). Más adelante se empaqueta para iOS/Android con Capacitor.

> **Glucly no calcula ni sugiere dosis de insulina.** Los rangos, metas de hidratos y la conducta ante bajas y altas los carga la familia según lo que indica su médica. Las alertas de la app no reemplazan las alarmas del sensor.

La especificación completa está en [GLUCLY-SPEC.md](GLUCLY-SPEC.md).

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build + service worker
npm test           # pruebas
npm run preview
```

Stack: Vite + React 19 + TypeScript, `vite-plugin-pwa` (manifest + service worker). Sin backend por ahora.

## Probar la app

- GitHub Pages (se publica sola con cada push): https://iglesiasmariano92-eng.github.io/IHM/
  Hace falta activarlo una vez en Settings → Pages → Source: **GitHub Actions**.
- Netlify: conectar el repo; `netlify.toml` ya tiene la configuración.

En el celular, abrir el link y elegir "Agregar a pantalla de inicio" para usarla como app.

## Estructura

```
src/
  App.tsx                 router por hash (#/home, #/plan?day=1, #/hypo, #/sick, #/learn/<id>…) + tabbar
  screens/                Inicio, Plan, Escanear, Recetas, Historial, Si está baja, Enfermo/cetonas, Aprender
  content/learn.ts        módulos educativos (ISPAD), en español
  components/             TopBar, TabBar, GlucoseChart, SettingsSheet, Icon
  data/types.ts           Paciente, Lectura, Comida, Actividad, Nota
  data/demo.ts            pacientes y planes de demo
  data/store.ts           datos en IndexedDB, copia de seguridad
  lib/off.ts, barcode.ts  Open Food Facts y lector de códigos (nativo o ZXing)
  sources/                GlucoseSource (abstracción) + DemoSource
  lib/                    estadísticas (TIR/TBR/TAR, CV, GMI, AGP), unidades, objetivos ISPAD, reglas de alerta, ejercicio
tests/                    pruebas (vitest) de unidades, estadísticas, alertas y ejercicio
  i18n/                   es / en / da
  state/                  contexto (paciente, tema, idioma) y hooks
```

## Estado

- [x] **Paso 1**: esqueleto de la PWA con las 5 pestañas y datos de demo, modo claro/oscuro, ES/EN/DA y selector de pacientes.
- [x] **Contenido ISPAD**: mg/dL ↔ mmol/L, objetivos por defecto, reglas de alerta, "Si está baja", días de enfermedad y cetonas, control antes del ejercicio, métricas de 14 días con AGP y módulo "Aprender". En Ajustes hay un escenario de demo (normal, baja, alta sostenida) para probar los avisos.
- [x] **Paso 2**: plan editable (agregar, editar, borrar, copiar el día anterior), texto para la escuela, registro manual de glucosa y notas, perfil editable y nuevos pacientes. Todo se guarda en el dispositivo (IndexedDB).
- [x] **Recetas**: 23 recetas según el tipo de día (deporte, caminata, tranquilo) y cómo viene la glucosa.
- [x] **Listo para usar con datos reales**: bienvenida (empezar con sus datos o ver la demo), registro manual sin avisos de "sin sensor", borrar pacientes de demo, copia de seguridad (descargar / restaurar) e informe del historial para imprimir o guardar en PDF.
- [x] Paso 3a: código de barras (cámara o número) con Open Food Facts y "Mis alimentos" guardados en el teléfono.
- [x] **Tras la simulación de un año**: importar datos de LibreView/Dexcom Clarity, registro de insulina aplicada (sin cálculo), armar el plato, ficha para cuidadores, semana tipo, modo adolescente, recordatorios en el calendario. Ver `docs/simulacion-un-anio.md`.
- [ ] Paso 3b: foto del plato con IA (necesita un servidor y una clave de API)
- [ ] Cuentas y datos compartidos entre cuidadores, notificaciones con la app cerrada y conexión oficial con Dexcom (necesitan servidor)
- [ ] Paso 4: patrones automáticos
- [ ] Paso 5: Dexcom y Apple Salud / Health Connect
- [ ] Paso 6: avisos legales, cuentas y tiendas

## Cuentas y familia compartida (Supabase)

La app funciona sin cuenta. Con cuenta, los cuidadores de una familia comparten los datos.

1. En Supabase → **SQL Editor → New query**, pegar todo `supabase/schema.sql` y tocar **Run** (se puede repetir sin perder datos).
2. Configurar el envío de emails (SMTP propio) y que la plantilla "Magic Link" muestre `{{ .Token }}` (el código).
3. La URL del proyecto y la clave pública están en `src/sync/config.ts`.

Roles: quien crea la familia (owner), cuidadores (ven y cargan) y "solo ve" (por ejemplo, la escuela).
Los pacientes de demo nunca se suben. Si dos personas cambian lo mismo, queda el último cambio.

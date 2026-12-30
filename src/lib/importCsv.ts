/**
 * Importar lecturas del sensor desde los archivos que exportan LibreView (FreeStyle Libre) y
 * Dexcom Clarity. Es la vía oficial y sin servidor para tener los datos reales en el historial
 * y en el informe. Los nombres de columna cambian según el idioma y la unidad de la cuenta,
 * así que se buscan por patrón y no por nombre exacto.
 */
import { MGDL_PER_MMOL } from './units';

export interface ImportedReading {
  time: number;
  mgdl: number;
}

export interface ImportResult {
  format: 'libreview' | 'clarity' | 'generic';
  readings: ImportedReading[];
  unit: 'mgdl' | 'mmol';
  from: number;
  to: number;
}

/** Separa una línea respetando comillas. */
export function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === sep && !quoted) {
      out.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

const UNIT_RE = /(mg\s*\/\s*dl|mmol\s*\/\s*l)/i;
const TIME_RE = /time|tiempo|fecha|date|tidspunkt|tidsstempel|zeit|horod|hora/i;
const EVENT_RE = /event type|tipo de evento|hændelsestype|ereignistyp|type d.événement/i;
const RECORD_RE = /record type|tipo de registro|registreringstype|posttype|aufzeichnungstyp/i;
// Columnas de glucosa del sensor (no las de tiras, cetonas o tasa de cambio).
const SKIP_RE = /strip|tira|strimmel|ket|rate|tasa|velocidad|ændring|änderung/i;

/**
 * Lee una fecha y hora. order: 'dmy' o 'mdy' para fechas con día y mes ambiguos.
 * Acepta ISO (2026-12-01T08:05:00), 01-12-2026 08:05, 12/01/2026 08:05 AM, etc.
 */
export function parseStamp(s: string, order: 'dmy' | 'mdy'): number | null {
  const t = s.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(t);
  if (iso) {
    const [, y, mo, d, h, mi, se] = iso;
    return new Date(+y, +mo - 1, +d, +h, +mi, +(se ?? 0)).getTime();
  }
  const m = /^(\d{1,4})[-/.](\d{1,2})[-/.](\d{2,4})[ ,T]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([ap])?\.?\s*m?\.?/i.exec(t);
  if (!m) return null;
  let [, a, b, c, h, mi, se, ap] = m;
  let y: number, mo: number, d: number;
  if (a.length === 4) [y, mo, d] = [+a, +b, +c];
  else {
    y = c.length === 2 ? 2000 + +c : +c;
    [d, mo] = order === 'dmy' ? [+a, +b] : [+b, +a];
  }
  let hh = +h;
  if (ap) {
    const pm = ap.toLowerCase() === 'p';
    if (pm && hh < 12) hh += 12;
    if (!pm && hh === 12) hh = 0;
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || hh > 23) return null;
  return new Date(y, mo - 1, d, hh, +mi, +(se ?? 0)).getTime();
}

/** Decide si las fechas son día/mes o mes/día mirando todas las filas. */
function guessOrder(stamps: string[], fallback: 'dmy' | 'mdy'): 'dmy' | 'mdy' {
  for (const s of stamps) {
    const m = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/.exec(s.trim());
    if (!m) continue;
    if (+m[1] > 12) return 'dmy';
    if (+m[2] > 12) return 'mdy';
  }
  return fallback;
}

const toNumber = (s: string) => {
  const x = parseFloat(s.replace(',', '.'));
  return Number.isFinite(x) ? x : NaN;
};

/** Convierte el texto del archivo en lecturas (mg/dL). null si no parece un archivo de sensor. */
export function parseSensorCsv(text: string, fallbackOrder: 'dmy' | 'mdy' = 'dmy'): ImportResult | null {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return null;

  // La fila de encabezados es la primera que tiene una columna con la unidad de glucosa.
  let headerIdx = -1;
  let sep = ',';
  for (let i = 0; i < Math.min(lines.length, 30); i++) {
    for (const s of [',', ';', '\t']) {
      const cells = splitCsvLine(lines[i], s);
      if (cells.length > 3 && cells.some((c) => UNIT_RE.test(c)) && cells.some((c) => TIME_RE.test(c))) {
        headerIdx = i;
        sep = s;
        break;
      }
    }
    if (headerIdx >= 0) break;
  }
  if (headerIdx < 0) return null;

  const header = splitCsvLine(lines[headerIdx], sep);
  const timeCol = header.findIndex((h) => TIME_RE.test(h) && !UNIT_RE.test(h));
  const glucoseCols = header.map((h, i) => (UNIT_RE.test(h) && !SKIP_RE.test(h) ? i : -1)).filter((i) => i >= 0);
  if (timeCol < 0 || !glucoseCols.length) return null;
  const unit: 'mgdl' | 'mmol' = /mmol/i.test(header[glucoseCols[0]]) ? 'mmol' : 'mgdl';
  const eventCol = header.findIndex((h) => EVENT_RE.test(h));
  const recordCol = header.findIndex((h) => RECORD_RE.test(h));
  const format: ImportResult['format'] = recordCol >= 0 ? 'libreview' : eventCol >= 0 ? 'clarity' : 'generic';

  const rows = lines.slice(headerIdx + 1).map((l) => splitCsvLine(l, sep));
  const hasEgv = eventCol >= 0 && rows.some((r) => /^egv$/i.test(r[eventCol] ?? ''));
  const order = guessOrder(rows.map((r) => r[timeCol] ?? ''), fallbackOrder);

  const byMinute = new Map<number, number>();
  for (const r of rows) {
    if (hasEgv && !/^egv$/i.test(r[eventCol] ?? '')) continue;
    // LibreView: 0 = automática cada 15 min, 1 = escaneo. Otros tipos son notas, insulina, etc.
    if (recordCol >= 0 && !['0', '1'].includes((r[recordCol] ?? '').trim())) continue;
    const time = parseStamp(r[timeCol] ?? '', order);
    if (time == null) continue;
    const raw = glucoseCols.map((i) => toNumber(r[i] ?? '')).find((v) => Number.isFinite(v));
    if (raw == null) continue;
    const mgdl = Math.round(unit === 'mmol' ? raw * MGDL_PER_MMOL : raw);
    if (mgdl < 20 || mgdl > 600) continue;
    byMinute.set(Math.floor(time / 60000) * 60000, mgdl);
  }
  const readings = [...byMinute].map(([time, mgdl]) => ({ time, mgdl })).sort((a, b) => a.time - b.time);
  if (!readings.length) return null;
  return { format, readings, unit, from: readings[0].time, to: readings[readings.length - 1].time };
}

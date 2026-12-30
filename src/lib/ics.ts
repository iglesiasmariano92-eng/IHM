/**
 * Recordatorios en el calendario del teléfono (archivo .ics). Mientras la app no tenga
 * notificaciones con servidor, es la forma de que un aviso llegue con la app cerrada.
 */
export interface CalEvent {
  uid: string;
  start: number;
  /** Evento de día completo (vencimientos). */
  allDay?: boolean;
  minutes?: number;
  title: string;
  description?: string;
  /** Minutos antes del inicio para la alarma. En eventos de día completo, desde las 00:00. */
  alarmBefore?: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
const utc = (t: number) => {
  const d = new Date(t);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};
const dateOnly = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
};
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function buildIcs(events: CalEvent[], now = Date.now()): string {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Glucly//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const e of events) {
    out.push('BEGIN:VEVENT', `UID:${e.uid}@glucly`, `DTSTAMP:${utc(now)}`);
    if (e.allDay) {
      out.push(`DTSTART;VALUE=DATE:${dateOnly(e.start)}`, `DTEND;VALUE=DATE:${dateOnly(e.start + 86400000)}`);
    } else {
      out.push(`DTSTART:${utc(e.start)}`, `DTEND:${utc(e.start + (e.minutes ?? 15) * 60000)}`);
    }
    out.push(`SUMMARY:${esc(e.title)}`);
    if (e.description) out.push(`DESCRIPTION:${esc(e.description)}`);
    if (e.alarmBefore != null) {
      out.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-PT${Math.max(0, Math.round(e.alarmBefore))}M`, 'END:VALARM');
    }
    out.push('END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}

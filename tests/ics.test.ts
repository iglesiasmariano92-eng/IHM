import { describe, expect, it } from 'vitest';
import { buildIcs } from '../src/lib/ics';

describe('recordatorios .ics', () => {
  it('arma eventos con alarma y escapa el texto', () => {
    const start = Date.UTC(2027, 2, 1, 18, 30);
    const ics = buildIcs([
      { uid: 'a', start, minutes: 45, title: 'Natación, medir antes', alarmBefore: 30 },
      { uid: 'b', start, allDay: true, title: 'Vence glucagón', alarmBefore: 900 }
    ], start);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20270301T183000Z');
    expect(ics).toContain('DTEND:20270301T191500Z');
    expect(ics).toContain('SUMMARY:Natación\\, medir antes');
    expect(ics).toContain('TRIGGER:-PT30M');
    expect(ics).toContain('DTSTART;VALUE=DATE:');
    expect(ics.split('BEGIN:VEVENT')).toHaveLength(3);
  });
});

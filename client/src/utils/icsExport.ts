import type { CalendarEvent } from '../types';

/** Format a date string "YYYY-MM-DD" to ICS date format "YYYYMMDD" */
function icsDate(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

/** Format "HH:MM" to ICS datetime local "HHMMSS" */
function icsTime(timeStr: string): string {
  if (!timeStr) return '000000';
  const [h, m] = timeStr.split(':');
  return `${h.padStart(2, '0')}${m.padStart(2, '0')}00`;
}

/** Escape special characters for ICS */
function escICS(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/** Generate a UUID-like UID */
function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}@chrono`;
}

/** Fold long lines per RFC 5545 (max 75 octets per line) */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  let result = '';
  let pos = 0;
  while (pos < line.length) {
    if (pos === 0) {
      result += line.slice(0, 75);
      pos = 75;
    } else {
      result += '\r\n ' + line.slice(pos, pos + 74);
      pos += 74;
    }
  }
  return result;
}

export function generateICS(events: CalendarEvent[]): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chrono Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const ev of events) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    lines.push('BEGIN:VEVENT');
    lines.push(foldLine(`UID:${uid()}`));
    lines.push(`DTSTAMP:${stamp}`);

    if (ev.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(ev.date)}`);
      // DTEND for all-day is exclusive next day
      const d = new Date(ev.date + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const nextDay = d.toISOString().slice(0, 10).replace(/-/g, '');
      lines.push(`DTEND;VALUE=DATE:${nextDay}`);
    } else {
      lines.push(`DTSTART:${icsDate(ev.date)}T${icsTime(ev.start)}`);
      lines.push(`DTEND:${icsDate(ev.date)}T${icsTime(ev.end)}`);
    }

    lines.push(foldLine(`SUMMARY:${escICS(ev.title)}`));
    if (ev.notes) lines.push(foldLine(`DESCRIPTION:${escICS(ev.notes)}`));
    if (ev.location) lines.push(foldLine(`LOCATION:${escICS(ev.location)}`));
    lines.push(`CATEGORIES:${ev.category.toUpperCase()}`);

    // Recurrence
    if (ev.recurrence && ev.recurrence.rule !== 'none') {
      const freqMap: Record<string, string> = {
        daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY',
      };
      let rrule = `RRULE:FREQ=${freqMap[ev.recurrence.rule]}`;
      if (ev.recurrence.endDate) {
        rrule += `;UNTIL=${icsDate(ev.recurrence.endDate)}`;
      }
      lines.push(rrule);
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadICS(events: CalendarEvent[], filename = 'chrono-calendar.ics'): void {
  const content = generateICS(events);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

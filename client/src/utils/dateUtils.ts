export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
] as const;

export const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] as const;
export const DAYS_SHORT_MON = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] as const;

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(d: Date): boolean {
  return isSameDay(d, new Date());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** Returns the Sunday (or Monday if startOnMonday=true) that begins the week containing d */
export function startOfWeek(d: Date, startOnMonday = false): Date {
  const r = new Date(d);
  const day = r.getDay(); // 0=Sun .. 6=Sat
  if (startOnMonday) {
    // shift so Monday=0, Sunday=6
    const delta = (day === 0) ? 6 : day - 1;
    r.setDate(r.getDate() - delta);
  } else {
    r.setDate(r.getDate() - day);
  }
  return r;
}

export function formatTime(t: string): string {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function timeToMinutes(t: string): number {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

/** Add months to a date */
export function addMonths(d: Date, n: number): Date {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
}

/** Add years to a date */
export function addYears(d: Date, n: number): Date {
  const r = new Date(d);
  r.setFullYear(r.getFullYear() + n);
  return r;
}

/** Get day header labels for a week, respecting startOnMonday preference */
export function getWeekDayLabels(startOnMonday = false): readonly string[] {
  return startOnMonday ? DAYS_SHORT_MON : DAYS_SHORT;
}

/** Number of minutes between two HH:MM strings */
export function minutesBetween(start: string, end: string): number {
  return timeToMinutes(end) - timeToMinutes(start);
}

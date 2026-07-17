import {
  MONTHS, isSameDay, isToday, formatDate, parseDate,
} from '../utils/dateUtils';
import type { CalendarEvent, ActiveCategories } from '../types';

interface Props {
  miniMonth: Date;
  setMiniMonth: (d: Date) => void;
  current: Date;
  setCurrent: (d: Date) => void;
  events: CalendarEvent[];
  activeCategories: ActiveCategories;
  weekStartsOnMonday?: boolean;
}

export default function MiniCalendar({
  miniMonth, setMiniMonth, current, setCurrent, events, activeCategories,
  weekStartsOnMonday = false,
}: Props) {
  const d = miniMonth;
  const firstOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  const firstDayOfWeek = firstOfMonth.getDay();
  let offset = firstDayOfWeek;
  if (weekStartsOnMonday) {
    offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  }

  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const daysInPrev = new Date(d.getFullYear(), d.getMonth(), 0).getDate();

  const cells: { date: Date; other: boolean }[] = [];
  for (let i = offset - 1; i >= 0; i--)
    cells.push({ date: new Date(d.getFullYear(), d.getMonth() - 1, daysInPrev - i), other: true });
  for (let i = 1; i <= daysInMonth; i++)
    cells.push({ date: new Date(d.getFullYear(), d.getMonth(), i), other: false });
  const total = offset + daysInMonth;
  const rem = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let i = 1; i <= rem; i++)
    cells.push({ date: new Date(d.getFullYear(), d.getMonth() + 1, i), other: true });

  const dayLabels = weekStartsOnMonday
    ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
    : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="mini-calendar">
      <div className="mini-cal-header">
        <button className="mini-nav-btn" aria-label="Previous month"
          onClick={() => setMiniMonth(new Date(d.getFullYear(), d.getMonth() - 1, 1))}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <span className="mini-cal-title">{MONTHS[d.getMonth()].slice(0, 3)} {d.getFullYear()}</span>
        <button className="mini-nav-btn" aria-label="Next month"
          onClick={() => setMiniMonth(new Date(d.getFullYear(), d.getMonth() + 1, 1))}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>

      <div className="mini-cal-grid">
        {dayLabels.map(n => (
          <div key={n} className="mini-day-name">{n}</div>
        ))}
      </div>

      <div className="mini-cal-days">
        {cells.map(({ date, other }, idx) => {
          const ds = formatDate(date);
          const hasEv = events.some(e => e.date === ds && activeCategories[e.category]);
          const cls = [
            'mini-day',
            other ? 'other-month' : '',
            isToday(date) ? 'today' : '',
            isSameDay(date, current) ? 'selected' : '',
            hasEv ? 'has-event' : '',
          ].filter(Boolean).join(' ');
          return (
            <div key={idx} className={cls} onClick={() => setCurrent(parseDate(ds))}>
              {date.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );
}

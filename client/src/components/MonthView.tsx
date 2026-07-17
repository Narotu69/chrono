import { getWeekDayLabels, formatDate, isToday } from '../utils/dateUtils';
import type { CalendarEvent, ActiveCategories } from '../types';

interface Props {
  current: Date;
  events: CalendarEvent[];
  activeCategories: ActiveCategories;
  weekStartsOnMonday?: boolean;
  onDayClick: (dateStr: string) => void;
  onEventClick: (id: string, el: HTMLElement) => void;
  onMoreClick: (dateStr: string) => void;
}

const MAX_SHOW = 3;

export default function MonthView({
  current, events, activeCategories, weekStartsOnMonday = false,
  onDayClick, onEventClick, onMoreClick,
}: Props) {
  const c = current;
  const dayLabels = getWeekDayLabels(weekStartsOnMonday);

  // Compute first day of month in week
  const firstOfMonth = new Date(c.getFullYear(), c.getMonth(), 1);
  const firstDayOfWeek = firstOfMonth.getDay(); // 0=Sun..6=Sat
  // Offset: how many cells before the 1st
  let offset = firstDayOfWeek;
  if (weekStartsOnMonday) {
    offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  }

  const daysInMonth = new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate();
  const daysInPrev = new Date(c.getFullYear(), c.getMonth(), 0).getDate();

  const getEvs = (ds: string) => events.filter(e => e.date === ds && activeCategories[e.category]);

  const cells: { date: Date; other: boolean }[] = [];
  for (let i = offset - 1; i >= 0; i--)
    cells.push({ date: new Date(c.getFullYear(), c.getMonth() - 1, daysInPrev - i), other: true });
  for (let i = 1; i <= daysInMonth; i++)
    cells.push({ date: new Date(c.getFullYear(), c.getMonth(), i), other: false });
  const total = offset + daysInMonth;
  const rem = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let i = 1; i <= rem; i++)
    cells.push({ date: new Date(c.getFullYear(), c.getMonth() + 1, i), other: true });

  return (
    <div className="month-view view-enter">
      <div className="month-day-names">
        {dayLabels.map(d => <div key={d} className="month-day-name">{d}</div>)}
      </div>
      <div className="month-grid">
        {cells.map(({ date, other }, idx) => {
          const ds = formatDate(date);
          const dayEvs = getEvs(ds);
          const cls = ['month-cell', other ? 'other-month' : '', isToday(date) ? 'today' : ''].filter(Boolean).join(' ');
          return (
            <div key={idx} className={cls} onClick={() => onDayClick(ds)}>
              <div className="month-cell-header">
                <span className="day-number">{date.getDate()}</span>
              </div>
              {dayEvs.slice(0, MAX_SHOW).map(ev => (
                <div
                  key={ev._id}
                  className={`month-event cat-${ev.category}`}
                  title={ev.title}
                  onClick={e => { e.stopPropagation(); onEventClick(ev._id, e.currentTarget as HTMLElement); }}
                >
                  <div className="month-event-dot" />
                  <span>
                    {ev.allDay ? `✦ ${ev.title}` : ev.title}
                    {ev.recurrence && ev.recurrence.rule !== 'none' && ' ↻'}
                  </span>
                </div>
              ))}
              {dayEvs.length > MAX_SHOW && (
                <div className="more-events" onClick={e => { e.stopPropagation(); onMoreClick(ds); }}>
                  +{dayEvs.length - MAX_SHOW} more
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MONTHS, DAYS_SHORT, formatDate, isToday, addDays, formatTime } from '../utils/dateUtils';
import type { CalendarEvent, ActiveCategories } from '../types';

interface Props {
  current: Date;
  events: CalendarEvent[];
  activeCategories: ActiveCategories;
  onEventClick: (id: string, el: HTMLElement) => void;
}

const PAGE_DAYS = 30;

export default function AgendaView({ current, events, activeCategories, onEventClick }: Props) {
  const [daysShown, setDaysShown] = useState(PAGE_DAYS);

  const days = Array.from({ length: daysShown }, (_, i) => addDays(current, i));

  const groups = days
    .map(d => {
      const ds = formatDate(d);
      const dayEvs = events.filter(e => e.date === ds && activeCategories[e.category]);
      return dayEvs.length ? { d, ds, dayEvs } : null;
    })
    .filter(Boolean) as { d: Date; ds: string; dayEvs: CalendarEvent[] }[];

  const RECURRENCE_ICON: Record<string, string> = {
    daily: '↻', weekly: '↻', monthly: '↻', yearly: '↻',
  };

  if (!groups.length) {
    return (
      <div className="agenda-view view-enter">
        <div className="agenda-empty">
          <div className="agenda-empty-icon">📭</div>
          <div className="agenda-empty-text">No events in the next {daysShown} days</div>
          <button className="agenda-load-more" onClick={() => setDaysShown(d => d + PAGE_DAYS)}>
            Check further ahead →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="agenda-view view-enter">
      {groups.map(({ d, ds, dayEvs }) => (
        <div className="agenda-day-group" key={ds}>
          <div className="agenda-day-header">
            <div className={`agenda-day-num${isToday(d) ? ' today' : ''}`}>{d.getDate()}</div>
            <div className="agenda-day-info">
              <div className="agenda-weekday">{DAYS_SHORT[d.getDay()]}</div>
              <div className="agenda-month-year">{MONTHS[d.getMonth()].slice(0, 3)} {d.getFullYear()}</div>
            </div>
          </div>
          {dayEvs.map(ev => (
            <div
              key={ev._id}
              className={`agenda-event cat-${ev.category}`}
              onClick={e => onEventClick(ev._id, e.currentTarget as HTMLElement)}
            >
              <div className="agenda-event-accent" />
              <div className="agenda-event-body">
                <div className="agenda-event-title">
                  {ev.title}
                  {ev.recurrence && ev.recurrence.rule !== 'none' && (
                    <span className="agenda-recurrence-badge" title={`Repeats ${ev.recurrence.rule}`}>
                      {RECURRENCE_ICON[ev.recurrence.rule]}
                    </span>
                  )}
                </div>
                <div className="agenda-event-time">
                  {ev.allDay ? 'All day' : `${formatTime(ev.start)} – ${formatTime(ev.end)}`}
                </div>
                {ev.location && <div className="agenda-event-loc">📍 {ev.location}</div>}
                {ev.notes && <div className="agenda-event-notes">{ev.notes}</div>}
              </div>
              <div className={`agenda-event-tag cat-${ev.category}`}>{ev.category}</div>
            </div>
          ))}
        </div>
      ))}

      {/* Load more */}
      <div className="agenda-load-more-wrap">
        <button className="agenda-load-more" onClick={() => setDaysShown(d => d + PAGE_DAYS)}>
          Load next {PAGE_DAYS} days →
        </button>
      </div>
    </div>
  );
}

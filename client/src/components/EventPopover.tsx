import { useEffect, useRef } from 'react';
import type { CalendarEvent, PopoverState } from '../types';
import { formatTime, parseDate } from '../utils/dateUtils';

interface Props {
  popover: PopoverState;
  events: CalendarEvent[];
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const CAT_COLORS: Record<string, string> = {
  personal: '#a78bfa',
  work: '#34d399',
  health: '#fb923c',
  social: '#f472b6',
};

const RECURRENCE_LABELS: Record<string, string> = {
  daily: '↻ Daily',
  weekly: '↻ Weekly',
  monthly: '↻ Monthly',
  yearly: '↻ Yearly',
};

export default function EventPopover({ popover, events, onClose, onEdit, onDelete }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const ev = events.find(e => e._id === popover.eventId);
  const visible = !!popover.eventId && !!ev;

  // Position popover smartly within viewport
  useEffect(() => {
    if (!visible || !ref.current) return;
    const pop = ref.current;
    const W = 280;
    let left = popover.x;
    let top = popover.y;
    if (left + W > window.innerWidth - 12) left = window.innerWidth - W - 12;
    if (left < 12) left = 12;
    if (top + 220 > window.innerHeight) top = popover.y - 230;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }, [popover, visible]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    if (visible) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [visible, onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!ev) return (
    <div ref={ref} className="event-popover" style={{ left: popover.x, top: popover.y }} />
  );

  const timeText = ev.allDay
    ? 'All day'
    : `${formatTime(ev.start)} – ${formatTime(ev.end)}`;

  const dateLabel = parseDate(ev.date).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });

  const recLabel = ev.recurrence && ev.recurrence.rule !== 'none'
    ? RECURRENCE_LABELS[ev.recurrence.rule]
    : null;

  return (
    <div ref={ref} className={`event-popover${visible ? ' visible' : ''}`} id="eventPopover">
      <div className="popover-header">
        <div
          id="popoverDot"
          className="popover-dot"
          style={{ background: CAT_COLORS[ev.category], boxShadow: `0 0 8px ${CAT_COLORS[ev.category]}` }}
        />
        <span id="popoverTitle" className="popover-title">{ev.title}</span>
        <div className="popover-actions">
          <button id="popoverEdit" className="popover-action-btn" aria-label="Edit" onClick={() => { onClose(); onEdit(ev._id); }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
          </button>
          <button id="popoverDelete" className="popover-action-btn" aria-label="Delete" onClick={() => { onClose(); onDelete(ev._id); }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
          </button>
          <button id="popoverClose" className="popover-action-btn" aria-label="Close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
      </div>
      <div className="popover-body">
        <div id="popoverTime" className="popover-row">
          <span className="popover-row-icon">🗓</span>
          {dateLabel} · {timeText}
        </div>
        {ev.location && (
          <div id="popoverLocation" className="popover-row">
            <span className="popover-row-icon">📍</span>
            {ev.location}
          </div>
        )}
        {ev.notes && (
          <div id="popoverNotes" className="popover-row">
            <span className="popover-row-icon">📝</span>
            {ev.notes}
          </div>
        )}
        {recLabel && (
          <div className="popover-row">
            <span className="popover-row-icon">🔁</span>
            {recLabel}
          </div>
        )}
        <div className="popover-row" style={{ marginTop: 6 }}>
          <span className={`agenda-event-tag cat-${ev.category}`} style={{ fontSize: '0.65rem' }}>{ev.category}</span>
        </div>
      </div>
    </div>
  );
}

import { useRef, useEffect, useState, useCallback } from 'react';
import { MONTHS, DAYS_SHORT, formatDate, isToday, timeToMinutes, formatTime } from '../utils/dateUtils';
import type { CalendarEvent, ActiveCategories } from '../types';

interface Props {
  current: Date;
  events: CalendarEvent[];
  activeCategories: ActiveCategories;
  weekStartsOnMonday?: boolean;
  onSlotClick: (date: string, start: string, end: string) => void;
  onEventClick: (id: string, el: HTMLElement) => void;
  onEventDrop?: (id: string, newDate: string, newStart: string, newEnd: string) => void;
  onEventResize?: (id: string, newEnd: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const CELL_H = 72;

function layoutEvents(evs: CalendarEvent[]): Array<CalendarEvent & { col: number; cols: number }> {
  if (!evs.length) return [];
  const sorted = [...evs].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  const result: Array<CalendarEvent & { col: number; cols: number }> = [];
  const groups: Array<Array<CalendarEvent & { col: number; cols: number }>> = [];

  for (const ev of sorted) {
    const startMin = timeToMinutes(ev.start);
    const endMin = timeToMinutes(ev.end) || startMin + 60;
    let placed = false;
    for (const group of groups) {
      const overlapsGroup = group.some(g => {
        const gs = timeToMinutes(g.start);
        const ge = timeToMinutes(g.end) || gs + 60;
        return startMin < ge && endMin > gs;
      });
      if (overlapsGroup) {
        const usedCols = new Set(group.map(g => g.col));
        let col = 0;
        while (usedCols.has(col)) col++;
        const item = { ...ev, col, cols: 0 };
        group.push(item);
        result.push(item);
        placed = true;
        break;
      }
    }
    if (!placed) {
      const item = { ...ev, col: 0, cols: 0 };
      groups.push([item]);
      result.push(item);
    }
  }
  for (const group of groups) {
    const maxCol = Math.max(...group.map(g => g.col));
    group.forEach(g => (g.cols = maxCol + 1));
  }
  return result;
}

function minutesToHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(Math.min(h, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function DayView({
  current, events, activeCategories,
  onSlotClick, onEventClick, onEventDrop, onEventResize,
}: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const ds = formatDate(current);
  const today = isToday(current);

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 8 * CELL_H; }, [current]);

  const dayName = DAYS_SHORT[current.getDay()];

  const dayEvs = events.filter(e => e.date === ds && activeCategories[e.category] && !e.allDay);
  const allDayEvs = events.filter(e => e.date === ds && activeCategories[e.category] && e.allDay);
  const laid = layoutEvents(dayEvs);

  const now = new Date();
  const nowTop = ((now.getHours() * 60 + now.getMinutes()) / 60) * CELL_H;

  // ── Drag state ──────────────────────────────────────────────────────
  const [dragging, setDragging] = useState<{
    id: string; type: 'move' | 'resize';
    origStart: string; origEnd: string;
    startY: number;
    currentTop: number; currentHeight: number;
  } | null>(null);

  const [dragVisual, setDragVisual] = useState<{
    top: number; height: number; title: string; category: string;
  } | null>(null);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragging) return;
    e.preventDefault();
    const deltaY = e.clientY - dragging.startY;
    const deltaMinutes = Math.round((deltaY / CELL_H) * 60 / 15) * 15;

    if (dragging.type === 'resize') {
      const origEndMin = timeToMinutes(dragging.origEnd);
      const newEndMin = Math.min(Math.max(origEndMin + deltaMinutes, timeToMinutes(dragging.origStart) + 15), 23 * 60 + 59);
      const origStartMin = timeToMinutes(dragging.origStart);
      const newHeight = Math.max(((newEndMin - origStartMin) / 60) * CELL_H, 36);
      setDragVisual(prev => prev ? { ...prev, height: newHeight } : null);
    } else {
      const origStartMin = timeToMinutes(dragging.origStart);
      const origEndMin = timeToMinutes(dragging.origEnd) || origStartMin + 60;
      const duration = origEndMin - origStartMin;
      const newStartMin = Math.min(Math.max(origStartMin + deltaMinutes, 0), 23 * 60 - duration);
      setDragVisual(prev => prev ? { ...prev, top: (newStartMin / 60) * CELL_H } : null);
    }
  }, [dragging]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!dragging) return;
    const deltaY = e.clientY - dragging.startY;
    const deltaMinutes = Math.round((deltaY / CELL_H) * 60 / 15) * 15;

    if (dragging.type === 'resize') {
      const origEndMin = timeToMinutes(dragging.origEnd);
      const newEndMin = Math.min(Math.max(origEndMin + deltaMinutes, timeToMinutes(dragging.origStart) + 15), 23 * 60 + 59);
      if (onEventResize) onEventResize(dragging.id, minutesToHHMM(newEndMin));
    } else {
      const origStartMin = timeToMinutes(dragging.origStart);
      const origEndMin = timeToMinutes(dragging.origEnd) || origStartMin + 60;
      const duration = origEndMin - origStartMin;
      const newStartMin = Math.min(Math.max(origStartMin + deltaMinutes, 0), 23 * 60 - duration);
      const newEndMinVal = newStartMin + duration;
      if (onEventDrop) onEventDrop(dragging.id, ds, minutesToHHMM(newStartMin), minutesToHHMM(newEndMinVal));
    }

    setDragging(null);
    setDragVisual(null);
  }, [dragging, ds, onEventDrop, onEventResize]);

  useEffect(() => {
    if (dragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp]);

  return (
    <div className={`day-view view-enter${dragging ? ' dragging' : ''}`}>
      <div className="day-header">
        <div className={`day-header-date${today ? ' today' : ''}`}>{current.getDate()}</div>
        <div>
          <div className="day-header-info">
            {dayName}, {MONTHS[current.getMonth()]} {current.getFullYear()}
          </div>
          {allDayEvs.length > 0 && (
            <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {allDayEvs.map(ev => (
                <span
                  key={ev._id}
                  className={`agenda-event-tag cat-${ev.category}`}
                  style={{ cursor: 'pointer' }}
                  onClick={e => onEventClick(ev._id, e.currentTarget as HTMLElement)}
                >
                  ✦ {ev.title}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="day-body" ref={bodyRef}>
        <div className="day-time-col">
          {HOURS.map(h => (
            <div key={h} className="week-time-slot" style={{ height: CELL_H }}>
              <span className="time-label">{h === 0 ? '' : `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`}</span>
            </div>
          ))}
        </div>
        <div
          className="day-events-col"
          style={{ position: 'relative', height: HOURS.length * CELL_H }}
          onClick={e => {
            if ((e.target as HTMLElement).closest('.day-event')) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const scrollTop = bodyRef.current?.scrollTop ?? 0;
            const relY = e.clientY - rect.top + scrollTop;
            const hour = Math.floor(relY / CELL_H);
            const hh = String(hour).padStart(2, '0');
            onSlotClick(ds, `${hh}:00`, `${String(Math.min(hour + 1, 23)).padStart(2, '0')}:00`);
          }}
        >
          {HOURS.map(h => <div key={h} className="day-hour-line" style={{ top: h * CELL_H }} />)}

          {laid.map(ev => {
            const startMin = timeToMinutes(ev.start);
            const endMin = timeToMinutes(ev.end) || startMin + 60;
            const top = (startMin / 60) * CELL_H;
            const height = Math.max(((endMin - startMin) / 60) * CELL_H, 36);
            const colW = 100 / ev.cols;
            const leftPct = ev.col * colW;
            const isDraggingThis = dragging?.id === ev._id;

            return (
              <div
                key={ev._id}
                className={`day-event cat-${ev.category}${isDraggingThis ? ' event-dragging' : ''}`}
                style={{
                  top, height,
                  left: `calc(${leftPct}% + 12px)`,
                  width: `calc(${colW}% - 18px)`,
                  right: 'auto',
                  opacity: isDraggingThis ? 0.4 : 1,
                }}
                onMouseDown={e => {
                  if ((e.target as HTMLElement).closest('.resize-handle')) return;
                  e.stopPropagation();
                  setDragging({ id: ev._id, type: 'move', origStart: ev.start, origEnd: ev.end, startY: e.clientY, currentTop: top, currentHeight: height });
                  setDragVisual({ top, height, title: ev.title, category: ev.category });
                }}
                onClick={e => { e.stopPropagation(); if (!dragging) onEventClick(ev._id, e.currentTarget as HTMLElement); }}
              >
                <div className="day-event-title">{ev.title}</div>
                <div className="day-event-time">{formatTime(ev.start)} – {formatTime(ev.end)}</div>
                {ev.location && <div className="day-event-loc">📍 {ev.location}</div>}
                {onEventResize && (
                  <div
                    className="resize-handle"
                    onMouseDown={e => {
                      e.stopPropagation();
                      setDragging({ id: ev._id, type: 'resize', origStart: ev.start, origEnd: ev.end, startY: e.clientY, currentTop: top, currentHeight: height });
                      setDragVisual({ top, height, title: ev.title, category: ev.category });
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Drag ghost */}
          {dragVisual && (
            <div
              className={`day-event cat-${dragVisual.category} event-drag-ghost`}
              style={{ top: dragVisual.top, height: dragVisual.height, left: 12, right: 12, pointerEvents: 'none' }}
            >
              <div className="day-event-title">{dragVisual.title}</div>
            </div>
          )}

          {today && <div className="current-time-line" style={{ top: nowTop }} />}
        </div>
      </div>
    </div>
  );
}

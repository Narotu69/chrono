import { useRef, useEffect, useState, useMemo } from 'react';
import { getWeekDayLabels, startOfWeek, addDays, formatDate, isToday, timeToMinutes, formatTime } from '../utils/dateUtils';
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
const CELL_H = 60; // px per hour

/** Layout algorithm: compute non-overlapping columns for events */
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
      // Check if this event overlaps with any in the group
      const overlapsGroup = group.some(g => {
        const gs = timeToMinutes(g.start);
        const ge = timeToMinutes(g.end) || gs + 60;
        return startMin < ge && endMin > gs;
      });
      if (overlapsGroup) {
        // Find first free column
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

  // Second pass: set cols = max col in group + 1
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

export default function WeekView({
  current, events, activeCategories, weekStartsOnMonday = false,
  onSlotClick, onEventClick, onEventDrop, onEventResize,
}: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const start = startOfWeek(current, weekStartsOnMonday);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(start, i)), [start]);
  const dayLabels = getWeekDayLabels(weekStartsOnMonday);

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 8 * CELL_H; }, [current]);

  const now = new Date();
  const nowTop = ((now.getHours() * 60 + now.getMinutes()) / 60) * CELL_H;

  // ── Drag state ──────────────────────────────────────────────────────
  const [dragging, setDragging] = useState<{
    id: string; type: 'move' | 'resize';
    origDate: string; origStart: string; origEnd: string;
    startY: number; startX: number; colWidth: number; dayIndex: number;
    currentTop: number; currentHeight: number; currentDayIndex: number;
  } | null>(null);

  const [dragVisual, setDragVisual] = useState<{
    top: number; height: number; dayIndex: number; title: string; category: string;
  } | null>(null);

  const getTimedEvs = (ds: string) =>
    events.filter(e => e.date === ds && activeCategories[e.category] && !e.allDay);

  const getAllDayEvs = (ds: string) =>
    events.filter(e => e.date === ds && activeCategories[e.category] && e.allDay);

  const hasAnyAllDay = days.some(d => getAllDayEvs(formatDate(d)).length > 0);

  // ── Mouse handlers for drag ────────────────────────────────────────
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();

      const deltaY = e.clientY - dragging.startY;
      const deltaX = e.clientX - dragging.startX;
      const deltaMinutes = Math.round((deltaY / CELL_H) * 60 / 15) * 15; // snap 15min

      if (dragging.type === 'resize') {
        const origEndMin = timeToMinutes(dragging.origEnd);
        const newEndMin = Math.min(Math.max(origEndMin + deltaMinutes, timeToMinutes(dragging.origStart) + 15), 23 * 60 + 59);
        const origStartMin = timeToMinutes(dragging.origStart);
        const newHeight = Math.max(((newEndMin - origStartMin) / 60) * CELL_H, 20);
        setDragVisual(prev => prev ? { ...prev, height: newHeight } : null);
      } else {
        // Move
        const colsDelta = Math.round(deltaX / dragging.colWidth);
        const newDayIndex = Math.min(Math.max(dragging.dayIndex + colsDelta, 0), 6);
        const origStartMin = timeToMinutes(dragging.origStart);
        const origEndMin = timeToMinutes(dragging.origEnd) || origStartMin + 60;
        const duration = origEndMin - origStartMin;
        const newStartMin = Math.min(Math.max(origStartMin + deltaMinutes, 0), 23 * 60 - duration);
        const newTop = (newStartMin / 60) * CELL_H;
        setDragVisual(prev => prev ? { ...prev, top: newTop, dayIndex: newDayIndex } : null);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      e.preventDefault();

      const deltaY = e.clientY - dragging.startY;
      const deltaX = e.clientX - dragging.startX;
      const deltaMinutes = Math.round((deltaY / CELL_H) * 60 / 15) * 15;

      if (dragging.type === 'resize') {
        const origEndMin = timeToMinutes(dragging.origEnd);
        const newEndMin = Math.min(Math.max(origEndMin + deltaMinutes, timeToMinutes(dragging.origStart) + 15), 23 * 60 + 59);
        if (onEventResize) onEventResize(dragging.id, minutesToHHMM(newEndMin));
      } else {
        const colsDelta = Math.round(deltaX / dragging.colWidth);
        const newDayIndex = Math.min(Math.max(dragging.dayIndex + colsDelta, 0), 6);
        const newDate = formatDate(days[newDayIndex]);
        const origStartMin = timeToMinutes(dragging.origStart);
        const origEndMin = timeToMinutes(dragging.origEnd) || origStartMin + 60;
        const duration = origEndMin - origStartMin;
        const newStartMin = Math.min(Math.max(origStartMin + deltaMinutes, 0), 23 * 60 - duration);
        const newEndMinVal = newStartMin + duration;
        if (onEventDrop) onEventDrop(dragging.id, newDate, minutesToHHMM(newStartMin), minutesToHHMM(newEndMinVal));
      }

      setDragging(null);
      setDragVisual(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, days, onEventDrop, onEventResize]);

  return (
    <div className={`week-view view-enter${dragging ? ' dragging' : ''}`}>
      {/* Column headers */}
      <div className="week-header">
        <div style={{ width: 56 }} />
        {days.map((d, i) => (
          <div key={i} className={`week-header-day${isToday(d) ? ' today' : ''}`}>
            <div className="week-header-day-name">{dayLabels[i].slice(0, 3)}</div>
            <div className="week-header-day-num">{d.getDate()}</div>
          </div>
        ))}
      </div>

      {/* All-day events row */}
      {hasAnyAllDay && (
        <div className="week-allday-row">
          <div className="week-allday-label">All day</div>
          {days.map((d, i) => {
            const ds = formatDate(d);
            const allDayEvs = getAllDayEvs(ds);
            return (
              <div key={i} className={`week-allday-col${isToday(d) ? ' today' : ''}`}>
                {allDayEvs.map(ev => (
                  <div
                    key={ev._id}
                    className={`week-allday-event cat-${ev.category}`}
                    onClick={e => { e.stopPropagation(); onEventClick(ev._id, e.currentTarget as HTMLElement); }}
                    title={ev.title}
                  >
                    ✦ {ev.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Scrollable body */}
      <div className="week-body" ref={bodyRef}>
        <div className="week-time-col">
          {HOURS.map(h => (
            <div key={h} className="week-time-slot">
              <span className="time-label">{h === 0 ? '' : `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`}</span>
            </div>
          ))}
        </div>
        {days.map((d, dayIdx) => {
          const ds = formatDate(d);
          const dayEvs = getTimedEvs(ds);
          const laid = layoutEvents(dayEvs);

          return (
            <div
              key={dayIdx}
              className={`week-day-col${isToday(d) ? ' today' : ''}`}
              style={{ position: 'relative', height: HOURS.length * CELL_H }}
              onClick={e => {
                if ((e.target as HTMLElement).closest('.week-event')) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const scrollTop = bodyRef.current?.scrollTop ?? 0;
                const relY = e.clientY - rect.top + scrollTop;
                const hour = Math.floor(relY / CELL_H);
                const hh = String(hour).padStart(2, '0');
                onSlotClick(ds, `${hh}:00`, `${String(Math.min(hour + 1, 23)).padStart(2, '0')}:00`);
              }}
            >
              {HOURS.map(h => <div key={h} className="week-hour-line" style={{ top: h * CELL_H }} />)}

              {laid.map(ev => {
                const startMin = timeToMinutes(ev.start);
                const endMin = timeToMinutes(ev.end) || startMin + 60;
                const top = (startMin / 60) * CELL_H;
                const height = Math.max(((endMin - startMin) / 60) * CELL_H, 20);
                // Overlap layout
                const colW = 100 / ev.cols;
                const leftPct = ev.col * colW;
                const isDraggingThis = dragging?.id === ev._id;

                return (
                  <div
                    key={ev._id}
                    className={`week-event cat-${ev.category}${isDraggingThis ? ' event-dragging' : ''}`}
                    style={{
                      top,
                      height,
                      left: `calc(${leftPct}% + 3px)`,
                      width: `calc(${colW}% - 6px)`,
                      opacity: isDraggingThis ? 0.4 : 1,
                    }}
                    title={ev.title}
                    onMouseDown={e => {
                      if ((e.target as HTMLElement).closest('.resize-handle')) return;
                      e.stopPropagation();
                      const colEl = e.currentTarget.parentElement!;
                      const colRect = colEl.getBoundingClientRect();
                      setDragging({
                        id: ev._id, type: 'move',
                        origDate: ds, origStart: ev.start, origEnd: ev.end,
                        startY: e.clientY, startX: e.clientX,
                        colWidth: colRect.width, dayIndex: dayIdx,
                        currentTop: top, currentHeight: height, currentDayIndex: dayIdx,
                      });
                      setDragVisual({ top, height, dayIndex: dayIdx, title: ev.title, category: ev.category });
                    }}
                    onClick={e => { e.stopPropagation(); if (!dragging) onEventClick(ev._id, e.currentTarget as HTMLElement); }}
                  >
                    <div className="week-event-title">{ev.title}</div>
                    {height > 36 && (
                      <div className="week-event-time">{formatTime(ev.start)} – {formatTime(ev.end)}</div>
                    )}
                    {onEventResize && (
                      <div
                        className="resize-handle"
                        onMouseDown={e => {
                          e.stopPropagation();
                          setDragging({
                            id: ev._id, type: 'resize',
                            origDate: ds, origStart: ev.start, origEnd: ev.end,
                            startY: e.clientY, startX: e.clientX,
                            colWidth: 0, dayIndex: dayIdx,
                            currentTop: top, currentHeight: height, currentDayIndex: dayIdx,
                          });
                          setDragVisual({ top, height, dayIndex: dayIdx, title: ev.title, category: ev.category });
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {/* Drag ghost overlay */}
              {dragVisual && dragVisual.dayIndex === dayIdx && (
                <div
                  className={`week-event cat-${dragVisual.category} event-drag-ghost`}
                  style={{
                    top: dragVisual.top,
                    height: dragVisual.height,
                    left: 3, right: 3,
                    pointerEvents: 'none',
                  }}
                >
                  <div className="week-event-title">{dragVisual.title}</div>
                </div>
              )}

              {isToday(d) && <div className="current-time-line" style={{ top: nowTop }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import MonthView from './components/MonthView';
import WeekView from './components/WeekView';
import DayView from './components/DayView';
import AgendaView from './components/AgendaView';
import EventModal from './components/EventModal';
import EventPopover from './components/EventPopover';
import ReminderToast from './components/ReminderToast';
import AuthPage from './components/AuthPage';
import { useAuth } from './context/useAuth';
import { getEvents, createEvent, updateEvent, deleteEvent } from './api/events';
import { formatDate, addDays, addMonths, addYears, parseDate, startOfWeek } from './utils/dateUtils';
import type {
  CalendarEvent, EventFormData, ViewMode, Theme,
  ActiveCategories, PopoverState, ModalState,
} from './types';

// ── Default seed events ───────────────────────────────────────────
function buildSeedEvents(): EventFormData[] {
  const today = new Date();
  const tf = (d: Date) => formatDate(d);
  const tom = addDays(today, 1);
  const dat = addDays(today, 2);
  const three = addDays(today, 3);
  return [
    { title: 'Team Standup', date: tf(today), start: '09:00', end: '09:30', allDay: false, category: 'work', notes: 'Daily sync', location: 'Zoom', recurrence: { rule: 'daily', endDate: '' } },
    { title: 'Lunch with Sarah', date: tf(today), start: '12:30', end: '13:30', allDay: false, category: 'social', notes: 'Bistro on 5th Ave', location: 'Bistro on 5th Ave', recurrence: { rule: 'none', endDate: '' } },
    { title: 'Gym Session', date: tf(today), start: '18:00', end: '19:30', allDay: false, category: 'health', notes: 'Cardio + upper body', location: 'Planet Fitness', recurrence: { rule: 'weekly', endDate: '' } },
    { title: 'Product Review', date: tf(tom), start: '10:00', end: '11:30', allDay: false, category: 'work', notes: 'Q2 roadmap', location: '', recurrence: { rule: 'none', endDate: '' } },
    { title: 'Doctor Appointment', date: tf(tom), start: '14:00', end: '15:00', allDay: false, category: 'health', notes: 'Annual checkup', location: 'City Medical Center', recurrence: { rule: 'none', endDate: '' } },
    { title: 'Read — Deep Work', date: tf(dat), start: '07:00', end: '08:00', allDay: false, category: 'personal', notes: '', location: '', recurrence: { rule: 'none', endDate: '' } },
    { title: 'Birthday Party 🎉', date: tf(three), start: '', end: '', allDay: true, category: 'social', notes: "Don't forget the gift!", location: '', recurrence: { rule: 'none', endDate: '' } },
    { title: 'Sprint Planning', date: tf(three), start: '10:00', end: '12:00', allDay: false, category: 'work', notes: '', location: 'Conference Room A', recurrence: { rule: 'weekly', endDate: '' } },
  ];
}

const STORAGE_SEEDED = 'chrono-seeded-v3';

// ── Recurring event expansion ─────────────────────────────────────
/**
 * Expand a single stored event into all its occurrences within [rangeStart, rangeEnd].
 * Returns the original event (possibly date-shifted) for each occurrence.
 */
function expandEvent(ev: CalendarEvent, rangeStart: Date, rangeEnd: Date): CalendarEvent[] {
  if (!ev.recurrence || ev.recurrence.rule === 'none') {
    const evDate = parseDate(ev.date);
    if (evDate >= rangeStart && evDate <= rangeEnd) return [ev];
    return [];
  }

  const results: CalendarEvent[] = [];
  const origDate = parseDate(ev.date);
  const endDate = ev.recurrence.endDate ? parseDate(ev.recurrence.endDate) : addYears(rangeEnd, 1);
  const effectiveEnd = endDate < rangeEnd ? endDate : rangeEnd;

  let cur = new Date(origDate);
  let count = 0;
  const MAX_OCC = 500; // safety

  while (cur <= effectiveEnd && count < MAX_OCC) {
    if (cur >= rangeStart) {
      results.push({
        ...ev,
        _id: count === 0 ? ev._id : `${ev._id}-occ-${count}`,
        date: formatDate(cur),
      });
    }
    count++;
    const rule = ev.recurrence.rule;
    if (rule === 'daily') cur = addDays(cur, 1);
    else if (rule === 'weekly') cur = addDays(cur, 7);
    else if (rule === 'monthly') cur = addMonths(cur, 1);
    else if (rule === 'yearly') cur = addYears(cur, 1);
    else break;
  }

  return results;
}

function expandEvents(events: CalendarEvent[], rangeStart: Date, rangeEnd: Date): CalendarEvent[] {
  const result: CalendarEvent[] = [];
  for (const ev of events) {
    result.push(...expandEvent(ev, rangeStart, rangeEnd));
  }
  return result;
}

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();

  // ── Core state ───────────────────────────────────────────────────
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<Date>(new Date());
  const [view, setView] = useState<ViewMode>('month');
  const [miniMonth, setMiniMonth] = useState<Date>(new Date());
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem('chrono-theme') as Theme) ?? 'light'
  );
  const [weekStartsOnMonday, setWeekStartsOnMondayState] = useState<boolean>(
    () => localStorage.getItem('chrono-week-mon') === '1'
  );
  const [activeCategories, setActiveCategories] = useState<ActiveCategories>({
    personal: true, work: true, health: true, social: true,
  });
  const [searchQuery, setSearchQuery] = useState('');

  // ── Modal state ──────────────────────────────────────────────────
  const [modal, setModal] = useState<ModalState>({ open: false, editingId: null });

  // ── Popover state ─────────────────────────────────────────────────
  const [popover, setPopover] = useState<PopoverState>({ eventId: null, x: 0, y: 0 });

  // ── Theme effect ─────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light');
    localStorage.setItem('chrono-theme', theme);
  }, [theme]);

  // ── weekStartsOnMonday persistence ────────────────────────────────
  const setWeekStartsOnMonday = (v: boolean) => {
    setWeekStartsOnMondayState(v);
    localStorage.setItem('chrono-week-mon', v ? '1' : '0');
  };

  // ── Load events from MongoDB (only once user is authenticated) ────
  useEffect(() => {
    if (!user) return;
    const seededKey = `${STORAGE_SEEDED}-${user.id}`;
    (async () => {
      setLoading(true);
      try {
        let data = await getEvents();
        if (data.length === 0 && !localStorage.getItem(seededKey)) {
          localStorage.setItem(seededKey, '1');
          await Promise.all(buildSeedEvents().map(ev => createEvent(ev)));
          data = await getEvents();
        }
        setEvents(data);
      } catch (err) {
        console.warn('API error loading events', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const [prevCurrent, setPrevCurrent] = useState<Date>(current);

  // ── Sync mini-calendar month with current ─────────────────────────
  if (current.getTime() !== prevCurrent.getTime()) {
    setPrevCurrent(current);
    setMiniMonth(new Date(current.getFullYear(), current.getMonth(), 1));
  }

  // ── Navigation ────────────────────────────────────────────────────
  const navigate = useCallback((dir: -1 | 1) => {
    setCurrent(prev => {
      if (view === 'month') return new Date(prev.getFullYear(), prev.getMonth() + dir, 1);
      if (view === 'week') return addDays(prev, dir * 7);
      if (view === 'day') return addDays(prev, dir);
      return addDays(prev, dir * 14);
    });
  }, [view]);

  const goToday = useCallback(() => setCurrent(new Date()), []);

  // ── Modal helpers ─────────────────────────────────────────────────
  const openNewModal = (date?: string, start?: string, end?: string) =>
    setModal({ open: true, editingId: null, prefillDate: date, prefillStart: start, prefillEnd: end });

  const openEditModal = (id: string) => {
    // Find the base event (recurring occurrences have compound IDs like "abc-occ-2")
    const baseId = id.includes('-occ-') ? id.split('-occ-')[0] : id;
    setModal({ open: true, editingId: baseId });
  };

  const closeModal = () => setModal(m => ({ ...m, open: false, editingId: null }));

  // ── Event click → show popover ────────────────────────────────────
  const handleEventClick = (id: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setPopover({ eventId: id, x: rect.left, y: rect.bottom + 8 });
  };

  // ── CRUD ─────────────────────────────────────────────────────────
  const handleSave = async (data: EventFormData, id?: string) => {
    if (id) {
      const updated = await updateEvent(id, data);
      setEvents(prev => prev.map(e => e._id === id ? updated : e));
    } else {
      const created = await createEvent(data);
      setEvents(prev => [...prev, created]);
    }
    closeModal();
  };

  const handleDelete = async (id: string) => {
    // For recurring occurrences, extract the base ID
    const baseId = id.includes('-occ-') ? id.split('-occ-')[0] : id;
    await deleteEvent(baseId);
    setEvents(prev => prev.filter(e => e._id !== baseId));
    closeModal();
    setPopover({ eventId: null, x: 0, y: 0 });
  };

  // ── Drag-to-reschedule ────────────────────────────────────────────
  const handleEventDrop = async (id: string, newDate: string, newStart: string, newEnd: string) => {
    const baseId = id.includes('-occ-') ? id.split('-occ-')[0] : id;
    const ev = events.find(e => e._id === baseId);
    if (!ev) return;
    const updated = await updateEvent(baseId, { ...ev, date: newDate, start: newStart, end: newEnd });
    setEvents(prev => prev.map(e => e._id === baseId ? updated : e));
  };

  // ── Drag-to-resize ────────────────────────────────────────────────
  const handleEventResize = async (id: string, newEnd: string) => {
    const baseId = id.includes('-occ-') ? id.split('-occ-')[0] : id;
    const ev = events.find(e => e._id === baseId);
    if (!ev) return;
    const updated = await updateEvent(baseId, { ...ev, end: newEnd });
    setEvents(prev => prev.map(e => e._id === baseId ? updated : e));
  };

  // ── Compute visible date range for recurring event expansion ───────
  const getVisibleRange = (): [Date, Date] => {
    if (view === 'month') {
      const start = new Date(current.getFullYear(), current.getMonth() - 1, 1);
      const end = new Date(current.getFullYear(), current.getMonth() + 2, 0);
      return [start, end];
    }
    if (view === 'week') {
      const ws = startOfWeek(current, weekStartsOnMonday);
      return [addDays(ws, -1), addDays(ws, 8)];
    }
    if (view === 'day') {
      return [addDays(current, -1), addDays(current, 2)];
    }
    // agenda: 90 days
    return [current, addDays(current, 90)];
  };

  // ── Filter + expand events ────────────────────────────────────────
  const [rangeStart, rangeEnd] = getVisibleRange();
  const expandedEvents = expandEvents(events, rangeStart, rangeEnd);

  const filteredEvents = searchQuery.trim()
    ? expandedEvents.filter(e =>
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.notes && e.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (e.location && e.location.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : expandedEvents.filter(e => activeCategories[e.category]);

  const viewProps = {
    current,
    events: filteredEvents,
    activeCategories,
    weekStartsOnMonday,
    onEventClick: handleEventClick,
  };

  // ── Auth gate ─────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-void)' }}>
        <div className="loading-spinner" />
      </div>
    );
  }
  if (!user) return <AuthPage />;

  return (
    <>
      {/* Animated background */}
      <div className="bg-canvas" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-orb bg-orb-4" />
        <div className="bg-stars" />
        <div className="bg-grid" />
      </div>

      {/* App shell */}
      <div className="app-shell">
        <Sidebar
          collapsed={collapsed} setCollapsed={setCollapsed}
          miniMonth={miniMonth} setMiniMonth={setMiniMonth}
          current={current} setCurrent={setCurrent}
          events={events} activeCategories={activeCategories} setActiveCategories={setActiveCategories}
          theme={theme} setTheme={setTheme}
          weekStartsOnMonday={weekStartsOnMonday} setWeekStartsOnMonday={setWeekStartsOnMonday}
          onNewEvent={() => openNewModal(formatDate(current))}
          user={user}
          onLogout={logout}
        />

        <main className="main-content">
          <Topbar
            current={current}
            view={view}
            setView={setView}
            navigate={navigate}
            goToday={goToday}
            onNewEvent={() => openNewModal(formatDate(current))}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sidebarCollapsed={collapsed}
            setSidebarCollapsed={setCollapsed}
          />

          <div className="calendar-view">
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                <span>Loading your calendar…</span>
              </div>
            ) : (
              <>
                {view === 'month' && (
                  <MonthView
                    {...viewProps}
                    onDayClick={ds => openNewModal(ds)}
                    onMoreClick={ds => { setCurrent(parseDate(ds)); setView('day'); }}
                  />
                )}
                {view === 'week' && (
                  <WeekView
                    {...viewProps}
                    onSlotClick={(date, start, end) => openNewModal(date, start, end)}
                    onEventDrop={handleEventDrop}
                    onEventResize={handleEventResize}
                  />
                )}
                {view === 'day' && (
                  <DayView
                    {...viewProps}
                    onSlotClick={(date, start, end) => openNewModal(date, start, end)}
                    onEventDrop={handleEventDrop}
                    onEventResize={handleEventResize}
                  />
                )}
                {view === 'agenda' && (
                  <AgendaView {...viewProps} />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      <EventModal
        modalState={modal}
        events={events}
        onClose={closeModal}
        onSave={handleSave}
        onDelete={handleDelete}
      />

      {/* Popover */}
      <EventPopover
        popover={popover}
        events={filteredEvents}
        onClose={() => setPopover({ eventId: null, x: 0, y: 0 })}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />

      {/* Reminder toasts */}
      <ReminderToast events={events} />
    </>
  );
}

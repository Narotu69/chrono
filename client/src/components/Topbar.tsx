import { useState, useRef, useEffect } from 'react';
import { MONTHS, DAYS_SHORT, startOfWeek, addDays } from '../utils/dateUtils';
import type { ViewMode } from '../types';

interface Props {
  current: Date;
  view: ViewMode;
  setView: (v: ViewMode) => void;
  navigate: (dir: -1 | 1) => void;
  goToday: () => void;
  onNewEvent: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
}

const VIEWS: ViewMode[] = ['month', 'week', 'day', 'agenda'];

export default function Topbar({
  current, view, setView, navigate, goToday,
  onNewEvent, searchQuery, setSearchQuery,
  sidebarCollapsed, setSidebarCollapsed,
}: Props) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const getPeriodText = (): string => {
    if (view === 'month') return `${MONTHS[current.getMonth()]} ${current.getFullYear()}`;
    if (view === 'week') {
      const start = startOfWeek(current);
      const end = addDays(start, 6);
      if (start.getMonth() === end.getMonth())
        return `${MONTHS[start.getMonth()]} ${start.getDate()} – ${end.getDate()}, ${start.getFullYear()}`;
      return `${MONTHS[start.getMonth()].slice(0, 3)} ${start.getDate()} – ${MONTHS[end.getMonth()].slice(0, 3)} ${end.getDate()}, ${start.getFullYear()}`;
    }
    if (view === 'day')
      return `${DAYS_SHORT[current.getDay()]}, ${MONTHS[current.getMonth()]} ${current.getDate()}, ${current.getFullYear()}`;
    return 'Next 30 Days';
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'n' || e.key === 'N') onNewEvent();
      if (e.key === 't' || e.key === 'T') goToday();
      if (e.key === 'm' || e.key === 'M') setView('month');
      if (e.key === 'w' || e.key === 'W') setView('week');
      if (e.key === 'd' || e.key === 'D') setView('day');
      if (e.key === 'a' || e.key === 'A') setView('agenda');
      if (e.key === '/') { e.preventDefault(); setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onNewEvent, goToday, setView, navigate]);

  const toggleSearch = () => {
    setSearchOpen(o => {
      if (!o) setTimeout(() => searchRef.current?.focus(), 50);
      else setSearchQuery('');
      return !o;
    });
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Sidebar toggle — single source of truth */}
        <button
          className="nav-btn sidebar-toggle-topbar"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="nav-controls">
          <button id="prevBtn" className="nav-btn" onClick={() => navigate(-1)} aria-label="Previous" title="Previous (←)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <button id="todayBtn" className="today-btn" onClick={goToday} title="Go to today (T)">Today</button>
          <button id="nextBtn" className="nav-btn" onClick={() => navigate(1)} aria-label="Next" title="Next (→)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        </div>
        <h1 className="current-period">{getPeriodText()}</h1>
      </div>

      <div className="topbar-right">
        {/* Search */}
        <div className={`search-container${searchOpen ? ' open' : ''}`}>
          <button className="nav-btn search-btn" onClick={toggleSearch} aria-label="Search" title="Search events (/)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
          <input
            ref={searchRef}
            className="search-input"
            placeholder="Search events…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') { setSearchQuery(''); setSearchOpen(false); } }}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => { setSearchQuery(''); searchRef.current?.focus(); }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* New Event shortcut (topbar) */}
        <button className="topbar-new-btn" onClick={onNewEvent} title="New event (N)" aria-label="New event">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        <div className="view-switcher">
          {VIEWS.map(v => (
            <button
              key={v}
              id={`view${v.charAt(0).toUpperCase() + v.slice(1)}`}
              className={`view-btn${view === v ? ' active' : ''}`}
              onClick={() => setView(v)}
              title={`${v.charAt(0).toUpperCase() + v.slice(1)} view (${v[0].toUpperCase()})`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

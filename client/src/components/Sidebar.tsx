import React from 'react';
import MiniCalendar from './MiniCalendar';
import WorldDaysPanel from './WorldDaysPanel';
import type { CalendarEvent, ActiveCategories, Theme } from '../types';
import type { AuthUser } from '../api/auth';
import { downloadICS } from '../utils/icsExport';

const CAT_COLORS: Record<string, string> = {
  personal: '#a78bfa',
  work: '#34d399',
  health: '#fb923c',
  social: '#f472b6',
};

interface Props {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  miniMonth: Date;
  setMiniMonth: (d: Date) => void;
  current: Date;
  setCurrent: (d: Date) => void;
  events: CalendarEvent[];
  activeCategories: ActiveCategories;
  setActiveCategories: React.Dispatch<React.SetStateAction<ActiveCategories>>;
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  weekStartsOnMonday: boolean;
  setWeekStartsOnMonday: (v: boolean) => void;
  onNewEvent: () => void;
  user: AuthUser;
  onLogout: () => void;
}

export default function Sidebar({
  collapsed, setCollapsed,
  miniMonth, setMiniMonth,
  current, setCurrent,
  events, activeCategories, setActiveCategories,
  theme, setTheme,
  weekStartsOnMonday, setWeekStartsOnMonday,
  onNewEvent, user, onLogout,
}: Props) {
  const isLight = theme === 'light';

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="3" />
              <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <span className="logo-text">Chrono</span>
        </div>
        <button
          className="icon-btn sidebar-collapse-btn"
          onClick={() => setCollapsed(prev => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}>
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      {/* New Event */}
      <button id="newEventBtn" className="new-event-btn" onClick={onNewEvent}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span className="new-event-label">New Event</span>
      </button>

      {/* Scrollable body */}
      <div className="sidebar-body">
        {/* Mini Calendar */}
        <MiniCalendar
          miniMonth={miniMonth} setMiniMonth={setMiniMonth}
          current={current} setCurrent={setCurrent}
          events={events} activeCategories={activeCategories}
          weekStartsOnMonday={weekStartsOnMonday}
        />

        {/* Calendar list */}
        <div className="calendar-list">
          <div className="calendar-list-header">My Calendars</div>
          {(Object.keys(CAT_COLORS) as (keyof ActiveCategories)[]).map(cat => (
            <div className="calendar-item" key={cat}>
              <label className="cal-checkbox-label">
                <input
                  type="checkbox"
                  className="cal-checkbox"
                  checked={activeCategories[cat]}
                  onChange={() => setActiveCategories(prev => ({ ...prev, [cat]: !prev[cat] }))}
                />
                <span className="cal-dot" style={{ background: CAT_COLORS[cat], boxShadow: `0 0 6px ${CAT_COLORS[cat]}` }} />
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </label>
            </div>
          ))}
        </div>

        {/* World Days Panel */}
        <WorldDaysPanel current={current} miniMonth={miniMonth} collapsed={collapsed} />

        {/* Settings */}
        <div className="sidebar-settings">
          {/* Week start toggle */}
          <label className="sidebar-setting-row" title="Week starts on Monday">
            <span className="sidebar-setting-label">Mon week</span>
            <div
              className={`mini-toggle${weekStartsOnMonday ? ' active' : ''}`}
              onClick={() => setWeekStartsOnMonday(!weekStartsOnMonday)}
              role="checkbox"
              aria-checked={weekStartsOnMonday}
            >
              <div className="mini-toggle-thumb" />
            </div>
          </label>
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        {/* User info */}
        {!collapsed && (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-email">{user.email}</div>
            </div>
          </div>
        )}
        <div className="sidebar-footer-actions">
          <button
            className="icon-btn"
            onClick={() => setTheme(isLight ? 'dark' : 'light')}
            aria-label="Toggle theme"
            title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {isLight ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
            )}
          </button>
          {!collapsed && <span className="sidebar-footer-label">{isLight ? 'Light' : 'Dark'} Mode</span>}
          <button
            className="icon-btn export-btn"
            onClick={() => downloadICS(events)}
            aria-label="Export calendar"
            title="Export to .ics"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
          <button
            id="logoutBtn"
            className="icon-btn logout-btn"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}

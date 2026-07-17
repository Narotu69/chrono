import { useState } from 'react';
import { getWorldDaysForDate, getWorldDaysForMonth, type WorldDay, type WorldDayType } from '../data/worldDays';

interface Props {
  current: Date;       // currently selected / viewed date
  miniMonth: Date;     // month shown in mini-calendar
  collapsed: boolean;
}

const TYPE_LABELS: Record<WorldDayType, string> = {
  un: 'UN',
  international: 'Intl',
  holiday: 'Holiday',
  awareness: 'Awareness',
};

const TYPE_COLORS: Record<WorldDayType, string> = {
  un: 'var(--accent-3)',
  international: '#34d399',
  holiday: '#f472b6',
  awareness: '#fb923c',
};

export default function WorldDaysPanel({ current, miniMonth, collapsed }: Props) {
  const [view, setView] = useState<'today' | 'month'>('today');

  if (collapsed) return null;

  // ── TODAY / SELECTED DATE view ────────────────────────────
  const todayDays = getWorldDaysForDate(current);

  // ── MONTH view ───────────────────────────────────────────
  const monthDaysMap = getWorldDaysForMonth(miniMonth.getFullYear(), miniMonth.getMonth());
  const monthEntries = Array.from(monthDaysMap.entries()).sort(([a], [b]) => a - b);

  const monthName = miniMonth.toLocaleString('default', { month: 'long' });
  const dateLabel = current.toLocaleDateString('default', { month: 'short', day: 'numeric' });

  return (
    <div className="world-days-panel">
      {/* Header */}
      <div className="world-days-header">
        <div className="world-days-title">
          <span className="world-days-globe">🌍</span>
          <span>World Days</span>
        </div>
        <div className="world-days-tabs">
          <button
            className={`wd-tab${view === 'today' ? ' active' : ''}`}
            onClick={() => setView('today')}
            title={`Days for ${dateLabel}`}
          >
            Today
          </button>
          <button
            className={`wd-tab${view === 'month' ? ' active' : ''}`}
            onClick={() => setView('month')}
            title={`All days in ${monthName}`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="world-days-content">
        {view === 'today' ? (
          <>
            <div className="wd-date-label">{current.toLocaleDateString('default', { weekday: 'short', month: 'long', day: 'numeric' })}</div>
            {todayDays.length === 0 ? (
              <div className="wd-empty">No world days today</div>
            ) : (
              <div className="wd-list">
                {todayDays.map((wd, i) => (
                  <WorldDayItem key={i} day={wd} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="wd-date-label">{monthName} {miniMonth.getFullYear()} — {monthEntries.length} days</div>
            {monthEntries.length === 0 ? (
              <div className="wd-empty">No world days this month</div>
            ) : (
              <div className="wd-month-list">
                {monthEntries.map(([dayNum, days]) => {
                  const d = new Date(miniMonth.getFullYear(), miniMonth.getMonth(), dayNum);
                  const dayLabel = d.toLocaleDateString('default', { weekday: 'short', day: 'numeric' });
                  return (
                    <div key={dayNum} className="wd-month-group">
                      <div className="wd-month-day-label">{dayLabel}</div>
                      {days.map((wd, i) => (
                        <WorldDayItem key={i} day={wd} compact />
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function WorldDayItem({ day, compact }: { day: WorldDay; compact?: boolean }) {
  return (
    <div className={`wd-item${compact ? ' compact' : ''}`}>
      <span className="wd-emoji">{day.emoji}</span>
      <span className="wd-name">{day.name}</span>
      <span
        className="wd-badge"
        style={{ color: TYPE_COLORS[day.type], borderColor: TYPE_COLORS[day.type] }}
      >
        {TYPE_LABELS[day.type]}
      </span>
    </div>
  );
}

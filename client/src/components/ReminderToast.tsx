import { useState, useEffect, useCallback } from 'react';
import type { CalendarEvent } from '../types';
import { formatDate, timeToMinutes, formatTime } from '../utils/dateUtils';

interface ToastItem {
  id: string;
  title: string;
  time: string;
  minutesAway: number;
  category: string;
}

interface Props {
  events: CalendarEvent[];
}

const REMINDER_MINUTES = 10; // remind 10 min before
const DISMISSED_KEY = 'chrono-dismissed-reminders';

export default function ReminderToast({ events }: Props) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const checkReminders = useCallback(() => {
    const now = new Date();
    const todayStr = formatDate(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const dismissed: string[] = JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]');

    const upcoming: ToastItem[] = [];
    for (const ev of events) {
      if (ev.date !== todayStr || ev.allDay || !ev.start) continue;
      const startMin = timeToMinutes(ev.start);
      const diffMin = startMin - nowMinutes;
      if (diffMin > 0 && diffMin <= REMINDER_MINUTES) {
        const toastId = `${ev._id}-${ev.date}`;
        if (!dismissed.includes(toastId)) {
          upcoming.push({
            id: toastId,
            title: ev.title,
            time: ev.start,
            minutesAway: diffMin,
            category: ev.category,
          });
        }
      }
    }
    setToasts(prev => {
      // merge: keep existing (not dismissed) + add new
      const existingIds = new Set(prev.map(t => t.id));
      const toAdd = upcoming.filter(t => !existingIds.has(t.id));
      return [...prev, ...toAdd];
    });
  }, [events]);

  // Poll every minute
  useEffect(() => {
    const timeout = setTimeout(() => {
      checkReminders();
    }, 0);
    const interval = setInterval(checkReminders, 60_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [checkReminders]);

  const dismiss = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    const dismissed: string[] = JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]');
    dismissed.push(id);
    // keep only last 200 dismissed
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissed.slice(-200)));
  };

  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast toast-enter cat-toast-${toast.category}`}>
          <div className="toast-icon">🔔</div>
          <div className="toast-body">
            <div className="toast-title">{toast.title}</div>
            <div className="toast-meta">
              Starting in {toast.minutesAway} min · {formatTime(toast.time)}
            </div>
          </div>
          <button
            className="toast-dismiss"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss reminder"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Shared TypeScript types ─────────────────────

export type Category = 'personal' | 'work' | 'health' | 'social';
export type ViewMode = 'month' | 'week' | 'day' | 'agenda';
export type Theme = 'dark' | 'light';
export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Recurrence {
  rule: RecurrenceRule;
  endDate?: string; // "YYYY-MM-DD" optional end date
}

export interface CalendarEvent {
  _id: string;
  title: string;
  date: string;       // "YYYY-MM-DD"
  start: string;      // "HH:MM" or ""
  end: string;        // "HH:MM" or ""
  allDay: boolean;
  category: Category;
  notes: string;
  location?: string;
  recurrence?: Recurrence;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFormData {
  title: string;
  date: string;
  start: string;
  end: string;
  allDay: boolean;
  category: Category;
  notes: string;
  location?: string;
  recurrence?: Recurrence;
}

export interface ActiveCategories {
  personal: boolean;
  work: boolean;
  health: boolean;
  social: boolean;
}

export interface PopoverState {
  eventId: string | null;
  x: number;
  y: number;
}

export interface ModalState {
  open: boolean;
  editingId: string | null;
  prefillDate?: string;
  prefillStart?: string;
  prefillEnd?: string;
}

export interface ReminderNotification {
  eventId: string;
  title: string;
  time: string;
  minutesAway: number;
}

import React, { useState, useEffect, useRef } from 'react';
import type { CalendarEvent, EventFormData, ModalState, Category, RecurrenceRule } from '../types';
import { formatDate } from '../utils/dateUtils';

interface Props {
  modalState: ModalState;
  events: CalendarEvent[];
  onClose: () => void;
  onSave: (data: EventFormData, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const CATS: Category[] = ['personal', 'work', 'health', 'social'];
const RECURRENCE_OPTIONS: { value: RecurrenceRule; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
  { value: 'yearly', label: 'Every year' },
];

const empty = (prefillDate?: string, prefillStart?: string, prefillEnd?: string): EventFormData => ({
  title: '',
  date: prefillDate ?? formatDate(new Date()),
  start: prefillStart ?? '09:00',
  end: prefillEnd ?? '10:00',
  allDay: false,
  category: 'personal',
  notes: '',
  location: '',
  recurrence: { rule: 'none', endDate: '' },
});

export default function EventModal({ modalState, events, onClose, onSave, onDelete }: Props) {
  const { open, editingId, prefillDate, prefillStart, prefillEnd } = modalState;
  const [form, setForm] = useState<EventFormData>(empty(prefillDate, prefillStart, prefillEnd));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevEditingId, setPrevEditingId] = useState(editingId);

  if (open !== prevOpen || editingId !== prevEditingId) {
    setPrevOpen(open);
    setPrevEditingId(editingId);
    if (!open) {
      setConfirmDelete(false);
    } else {
      if (editingId) {
        const ev = events.find(e => e._id === editingId);
        if (ev) {
          setForm({
            title: ev.title,
            date: ev.date,
            start: ev.start || '09:00',
            end: ev.end || '10:00',
            allDay: ev.allDay,
            category: ev.category,
            notes: ev.notes,
            location: ev.location || '',
            recurrence: ev.recurrence ?? { rule: 'none', endDate: '' },
          });
        }
      } else {
        setForm(empty(prefillDate, prefillStart, prefillEnd));
      }
    }
  }

  useEffect(() => {
    if (open) {
      setTimeout(() => titleRef.current?.focus(), 80);
    }
  }, [open]);

  const set = <K extends keyof EventFormData>(k: K, v: EventFormData[K]) =>
    setForm(prev => ({ ...prev, [k]: v }));

  const setRecurrence = (field: 'rule' | 'endDate', value: string) =>
    setForm(prev => ({
      ...prev,
      recurrence: { ...(prev.recurrence ?? { rule: 'none', endDate: '' }), [field]: value },
    }));

  const handleSave = async () => {
    if (!form.title.trim()) { titleRef.current?.focus(); return; }
    setSaving(true);
    try { await onSave(form, editingId ?? undefined); }
    finally { setSaving(false); }
  };

  const handleDeleteClick = () => {
    if (confirmDelete) {
      if (editingId) onDelete(editingId);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSave();
  };

  const recurrenceRule = form.recurrence?.rule ?? 'none';
  const recurrenceEndDate = form.recurrence?.endDate ?? '';

  return (
    <div className={`modal-overlay${open ? ' open' : ''}`} onClick={e => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={handleKey}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">

        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title" id="modalTitle">{editingId ? 'Edit Event' : 'New Event'}</h2>
          <button className="modal-close" id="modalClose" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <input
            ref={titleRef}
            id="eventTitle"
            className="modal-input event-title-input"
            placeholder="Event title"
            maxLength={80}
            value={form.title}
            onChange={e => set('title', e.target.value)}
          />

          {/* Location */}
          <div className="modal-input-icon-wrap">
            <svg className="modal-input-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <input
              id="eventLocation"
              className="modal-input modal-input-with-icon"
              placeholder="Add location"
              maxLength={200}
              value={form.location ?? ''}
              onChange={e => set('location', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="eventDate">Date</label>
              <input id="eventDate" type="date" className="modal-input" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div className="form-group all-day-group">
              <label className="toggle-label" htmlFor="allDayToggle">
                <input id="allDayToggle" type="checkbox" checked={form.allDay} onChange={e => set('allDay', e.target.checked)} />
                <span className="toggle-switch" />
                All day
              </label>
            </div>
          </div>

          {!form.allDay && (
            <div className="form-row" id="timeRow">
              <div className="form-group">
                <label className="form-label" htmlFor="eventStart">Start</label>
                <input id="eventStart" type="time" className="modal-input" value={form.start} onChange={e => set('start', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="eventEnd">End</label>
                <input id="eventEnd" type="time" className="modal-input" value={form.end} onChange={e => set('end', e.target.value)} />
              </div>
            </div>
          )}

          {/* Recurrence */}
          <div className="form-group">
            <label className="form-label" htmlFor="eventRecurrence">Repeat</label>
            <select
              id="eventRecurrence"
              className="modal-input modal-select"
              value={recurrenceRule}
              onChange={e => setRecurrence('rule', e.target.value as RecurrenceRule)}
            >
              {RECURRENCE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {recurrenceRule !== 'none' && (
            <div className="form-group">
              <label className="form-label" htmlFor="recurrenceEnd">Repeat until (optional)</label>
              <input
                id="recurrenceEnd"
                type="date"
                className="modal-input"
                value={recurrenceEndDate}
                onChange={e => setRecurrence('endDate', e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="category-pills" id="categoryPills">
              {CATS.map(cat => (
                <button
                  key={cat}
                  type="button"
                  id={`cat${cat.charAt(0).toUpperCase() + cat.slice(1)}`}
                  className={`cat-pill${form.category === cat ? ' active' : ''}`}
                  data-cat={cat}
                  onClick={() => set('category', cat)}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eventNotes">Notes</label>
            <textarea
              id="eventNotes"
              className="modal-input modal-textarea"
              placeholder="Add notes..."
              rows={3}
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {editingId && (
            <button
              id="deleteEventBtn"
              className={`btn-danger${confirmDelete ? ' confirm' : ''}`}
              onClick={handleDeleteClick}
            >
              {confirmDelete ? 'Confirm delete?' : 'Delete'}
            </button>
          )}
          <div className="modal-footer-right">
            <button id="cancelBtn" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button id="saveEventBtn" className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

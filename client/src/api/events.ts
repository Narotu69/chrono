import type { CalendarEvent, EventFormData } from '../types';
import { authHeaders, clearToken } from './auth';

const BASE = '/api/events';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    clearToken();
    window.location.reload();
    throw new Error('Session expired. Please log in again.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API request failed');
  return data as T;
}

export async function getEvents(): Promise<CalendarEvent[]> {
  const res = await fetch(BASE, { headers: { ...JSON_HEADERS, ...authHeaders() } });
  return handleResponse<CalendarEvent[]>(res);
}

export async function createEvent(data: EventFormData): Promise<CalendarEvent> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { ...JSON_HEADERS, ...authHeaders() },
    body: JSON.stringify(data),
  });
  return handleResponse<CalendarEvent>(res);
}

export async function updateEvent(id: string, data: EventFormData): Promise<CalendarEvent> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { ...JSON_HEADERS, ...authHeaders() },
    body: JSON.stringify(data),
  });
  return handleResponse<CalendarEvent>(res);
}

export async function deleteEvent(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'DELETE',
    headers: { ...JSON_HEADERS, ...authHeaders() },
  });
  if (res.status === 401) { clearToken(); window.location.reload(); return; }
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to delete event');
  }
}

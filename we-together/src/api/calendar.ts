import { apiRequest } from './client';

export type CalendarEventTime =
  | { date: string; date_time?: never; time_zone?: never }
  | { date_time: string; date?: never; time_zone?: string };

export type EventRecurrence = { frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'; count?: number; until?: string };
export type EventReminders = { use_default: boolean; overrides?: { method: 'popup'; minutes: number }[] };

export interface CalendarApiEvent {
  id: string;
  summary: string;
  description?: string | null;
  event_type?: 'personal' | 'shared';
  created_by?: string | null;
  owner_id?: string | null;
  kind?: string | null;
  card_id?: string | null;
  version?: number | null;
  agreement?: { status: 'pending' | 'proposed' | 'confirmed' | 'declined' | 'closed'; version: number; author_id: string; partner_id: string } | null;
  location?: string | null;
  start: CalendarEventTime;
  end: CalendarEventTime;
  is_all_day?: boolean;
  recurring_event_id?: string | null;
  recurrence?: string[] | null;
  reminders?: EventReminders | null;
  attendees?: string[];
  status?: string;
  html_link?: string | null;
  updated?: string;
}

export interface CalendarEventInput {
  summary: string;
  description?: string;
  event_type?: 'personal' | 'shared';
  kind?: 'event' | 'date';
  card_id?: string;
  start: CalendarEventTime;
  end: CalendarEventTime;
  recurrence?: EventRecurrence | null;
  reminders?: EventReminders;
}

const eventsPath = '/couple/calendar/events';

export function listCalendarEvents(timeMin: Date, timeMax: Date): Promise<CalendarApiEvent[]> {
  const query = new URLSearchParams({ time_min: timeMin.toISOString(), time_max: timeMax.toISOString() });
  return apiRequest<CalendarApiEvent[]>(`${eventsPath}?${query}`);
}

export function getCalendarEvent(eventId: string): Promise<CalendarApiEvent> {
  return apiRequest<CalendarApiEvent>(`${eventsPath}/${encodeURIComponent(eventId)}`);
}

export function createCalendarEvent(event: CalendarEventInput): Promise<CalendarApiEvent> {
  return apiRequest<CalendarApiEvent>(eventsPath, { method: 'POST', body: JSON.stringify(event) });
}

export function updateCalendarEvent(eventId: string, event: Omit<Partial<CalendarEventInput>, 'card_id'> & { card_id?: string | null; version?: number }, scope?: 'series' | 'occurrence'): Promise<CalendarApiEvent> {
  const query = scope ? `?${new URLSearchParams({ scope })}` : '';
  return apiRequest<CalendarApiEvent>(`${eventsPath}/${encodeURIComponent(eventId)}${query}`, { method: 'PATCH', body: JSON.stringify(event) });
}

export function deleteCalendarEvent(eventId: string): Promise<null> {
  return apiRequest<null>(`${eventsPath}/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
}

export function respondToCalendarEvent(eventId: string, action: 'confirm' | 'decline', version: number): Promise<CalendarApiEvent> {
  return apiRequest<CalendarApiEvent>(`${eventsPath}/${encodeURIComponent(eventId)}/agreement`, {
    method: 'POST', body: JSON.stringify({ action, version }),
  });
}

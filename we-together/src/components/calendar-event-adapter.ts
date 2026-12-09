import { Temporal } from 'temporal-polyfill';
import type { CalendarApiEvent, CalendarEventInput, CalendarEventTime, EventRecurrence } from '../api/calendar';
import type { Couple } from '../api/createCloud';
import type { CalendarEvent } from './calendar-event-types';

function localDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function dateOnly(value: Date): string {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

function eventDate(value: CalendarEventTime, fallbackZone: string): Date {
  if (value.date) return localDate(value.date);
  if (!value.date_time) return new Date(NaN);
  if (/(?:Z|[+-]\d{2}:\d{2})$/i.test(value.date_time)) return new Date(value.date_time);
  const requestedZone = value.time_zone ?? fallbackZone;
  let zone = requestedZone;
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); } catch { zone = 'UTC'; }
  try {
    return new Date(Temporal.PlainDateTime.from(value.date_time).toZonedDateTime(zone).epochMilliseconds);
  } catch {
    return new Date(`${value.date_time}Z`);
  }
}

const reminderMinutes: Record<string, number> = { '10min': 10, '30min': 30, '1hour': 60, '1day': 1440, '1week': 10080 };

export function recurrenceFrequency(rules?: string[] | null): string {
  return rules?.map(rule => rule.match(/(?:^|[:;])FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)(?:;|$)/i)?.[1])
    .find(Boolean)?.toLowerCase() ?? 'none';
}

export function fromCalendarApi(event: CalendarApiEvent, couple: Couple | null): CalendarEvent {
  const allDay = Boolean(event.is_all_day || event.start.date);
  const start = eventDate(event.start, couple?.timezone ?? 'UTC');
  const end = eventDate(event.end, couple?.timezone ?? 'UTC');
  if (allDay) end.setDate(end.getDate() - 1);
  const creatorRole = couple?.members.find(member => member.id === event.created_by)?.role;
  const importantDate = event.kind === 'important_date';
  const ownerRole = couple?.members.find(member => member.id === event.owner_id)?.role;
  const isShared = event.event_type === 'shared' || event.kind === 'date';
  const agreement = event.agreement;
  const tone = importantDate
    ? ownerRole === 'creator' ? 'pink' : ownerRole === 'invitee' ? 'yellow' : 'blue'
    : isShared ? 'blue' : creatorRole === 'invitee' ? 'yellow' : 'pink';
  const override = event.reminders?.overrides?.find(item => item.method === 'popup');
  const notification = event.reminders?.use_default ? 'default' : override
    ? Object.entries(reminderMinutes).find(([, minutes]) => minutes === override.minutes)?.[0]
    : event.reminders ? 'none' : undefined;
  return {
    id: event.id,
    title: event.summary,
    description: event.description ?? undefined,
    start,
    end,
    allDay,
    tone,
    creatorRole,
    creatorId: event.created_by ?? event.owner_id ?? undefined,
    readOnly: importantDate,
    repeat: recurrenceFrequency(event.recurrence),
    recurrenceRule: event.recurrence?.[0],
    notification,
    status: agreement?.status === 'pending' ? 'pending' : agreement?.status === 'confirmed' ? 'accepted' : agreement?.status === 'declined' ? 'rejected' : undefined,
    agreementVersion: agreement?.version,
    cardId: event.card_id,
    recurringEventId: event.recurring_event_id ?? undefined,
  };
}

export function toCalendarApi(event: CalendarEvent, includeOptions = true): CalendarEventInput {
  const options = includeOptions ? {
    event_type: event.tone === 'blue' ? 'shared' as const : 'personal' as const,
    reminders: event.notification === 'none' ? { use_default: false, overrides: [] } : event.notification && reminderMinutes[event.notification]
      ? { use_default: false, overrides: [{ method: 'popup' as const, minutes: reminderMinutes[event.notification] }] }
      : { use_default: true },
    ...(event.repeat && event.repeat !== 'none' ? { recurrence: { frequency: event.repeat as EventRecurrence['frequency'] } } : {}),
  } : {};
  if (event.allDay) {
    const endExclusive = new Date(event.end.getFullYear(), event.end.getMonth(), event.end.getDate() + 1);
    return {
      summary: event.title,
      ...options,
      ...(event.description ? { description: event.description } : {}),
      start: { date: dateOnly(event.start) },
      end: { date: dateOnly(endExclusive) },
    };
  }
  return {
    summary: event.title,
    ...options,
    ...(event.description ? { description: event.description } : {}),
    start: { date_time: event.start.toISOString() },
    end: { date_time: event.end.toISOString() },
  };
}

import type { CoupleRole } from '../api/createCloud';

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  tone: 'pink' | 'blue' | 'yellow';
  description?: string;
  google?: boolean;
  repeat?: string;
  notification?: string;
  creatorRole?: CoupleRole;
  creatorId?: string;
  status?: 'pending' | 'accepted' | 'rejected';
  readOnly?: boolean;
  recurringEventId?: string;
  recurrenceRule?: string;
  agreementVersion?: number;
  cardId?: string | null;
};

import { apiRequest } from './client';

export interface AppNotification {
  id: string;
  kind: string;
  message: string;
  object_type: string | null;
  object_id: string | null;
  actor_id: string | null;
  created_at: string;
  read_at: string | null;
}

export interface NotificationPage {
  items: AppNotification[];
  next_cursor: string | null;
}

export function listNotifications(cursor?: string): Promise<NotificationPage> {
  const query = new URLSearchParams({ limit: '20' });
  if (cursor) query.set('cursor', cursor);
  return apiRequest<NotificationPage>(`/notifications?${query}`);
}

export function markNotificationRead(id: string): Promise<AppNotification> {
  return apiRequest<AppNotification>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PUT' });
}

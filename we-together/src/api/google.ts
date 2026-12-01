import { apiRequest } from "./client";

export interface GoogleConnection {
  connected: boolean;
  expires_at?: string | null;
  scope?: string | null;
}

export interface GoogleCalendar {
  access_role: string;
  id: string;
  primary: boolean;
  summary: string;
  timezone: string;
}

export function getGoogleConnection(): Promise<GoogleConnection> {
  return apiRequest<GoogleConnection>("/google/connection");
}

export function startGoogleConnection(): Promise<{ authorization_url: string }> {
  return apiRequest<{ authorization_url: string }>("/google/connect");
}

export function disconnectGoogle(): Promise<null> {
  return apiRequest<null>("/google/connection", { method: "DELETE" });
}

export function getGoogleCalendars(): Promise<GoogleCalendar[]> {
  return apiRequest<GoogleCalendar[]>("/google/calendars");
}

export function linkGoogleCalendar(calendarId: string): Promise<{ calendar_id: string; owner_id: string; summary: string }> {
  return apiRequest("/couple/calendar", {
    method: "PUT",
    body: JSON.stringify({ calendar_id: calendarId }),
  });
}

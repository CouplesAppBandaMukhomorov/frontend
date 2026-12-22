import { API_URL, ApiError, apiRequest, apiRequestBlob } from './client';

const photosPath = '/couple/wishlists/photos';
const photosPrefix = new URL(`${API_URL}${photosPath}/`).href;
const photoIdPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export function getIdeasPhotoPath(url: string): string | null {
  if (!url.startsWith(photosPrefix)) return null;
  const id = url.slice(photosPrefix.length);
  return photoIdPattern.test(id) ? `${photosPath}/${id}` : null;
}

export async function uploadIdeasPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const result = await apiRequest<{ photo_url: string }>(photosPath, { method: 'POST', body: form });
  if (typeof result?.photo_url !== 'string' || !getIdeasPhotoPath(result.photo_url)) {
    throw new ApiError(201, 'invalid_response');
  }
  return result.photo_url;
}

export function getIdeasPhoto(path: string, signal: AbortSignal): Promise<Blob> {
  return apiRequestBlob(path, signal);
}

export interface IdeasFolder {
  id: string;
  title: string;
  photo_url: string | null;
  is_private: boolean;
  is_wishlist: boolean;
  allows_activities: boolean;
  owner_id: string | null;
  preset: string | null;
}

export interface IdeasFolderInput {
  title: string;
  photo_url?: string | null;
  is_private: boolean;
  is_wishlist: boolean;
  allows_activities: boolean;
}

const foldersPath = '/couple/wishlists/folders';

export function listIdeasFolders(): Promise<IdeasFolder[]> {
  return apiRequest<IdeasFolder[]>(foldersPath);
}

export function getIdeasFolder(id: string): Promise<IdeasFolder> {
  return apiRequest<IdeasFolder>(`${foldersPath}/${encodeURIComponent(id)}`);
}

export function createIdeasFolder(input: IdeasFolderInput): Promise<IdeasFolder> {
  return apiRequest<IdeasFolder>(foldersPath, { method: 'POST', body: JSON.stringify(input) });
}

export function updateIdeasFolder(id: string, input: Partial<IdeasFolderInput>): Promise<IdeasFolder> {
  return apiRequest<IdeasFolder>(`${foldersPath}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function deleteIdeasFolder(id: string): Promise<null> {
  return apiRequest<null>(`${foldersPath}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export type IdeasPriority = 'low' | 'medium' | 'high';
export type IdeasCardStatus = 'active' | 'planned' | 'completed';
export type IdeasCardCurrency = 'RUB' | 'USD' | 'EUR' | 'KZT';

export interface IdeasCard {
  id: string;
  folder_id: string;
  title: string;
  description: string | null;
  photo_url: string | null;
  link_url: string | null;
  price_min: string | null;
  price_max: string | null;
  currency: IdeasCardCurrency;
  priority: IdeasPriority | null;
  event_ids: string[];
  author: { id: string; display_name: string };
  created_at: string;
  status: IdeasCardStatus;
  is_activity: boolean | null;
  reactions: { reaction: string; user_id: string }[];
}

export interface IdeasCardInput {
  folder_id: string;
  title: string;
  description?: string;
  link_url?: string;
  photo_url?: string | null;
  price_min?: string;
  currency?: IdeasCardCurrency;
  priority?: IdeasPriority;
  is_activity?: boolean | null;
}

const cardsPath = '/couple/wishlists/cards';

export async function listIdeasCards(folderId?: string, archived = false, q?: string): Promise<IdeasCard[]> {
  const cards: IdeasCard[] = [];
  for (let offset = 0; ; offset += 100) {
    const query = new URLSearchParams({ archived: String(archived), limit: '100', offset: String(offset) });
    if (folderId) query.set('folder_id', folderId);
    if (q) query.set('q', q);
    const page = await apiRequest<IdeasCard[]>(`${cardsPath}?${query}`);
    cards.push(...page);
    if (page.length < 100) return cards;
  }
}

export function createIdeasCard(input: IdeasCardInput): Promise<IdeasCard> {
  return apiRequest<IdeasCard>(cardsPath, { method: 'POST', body: JSON.stringify(input) });
}

export function updateIdeasCard(id: string, input: Partial<IdeasCardInput> & { status?: IdeasCardStatus }): Promise<IdeasCard> {
  return apiRequest<IdeasCard>(`${cardsPath}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function deleteIdeasCard(id: string): Promise<null> {
  return apiRequest<null>(`${cardsPath}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function getIdeasCard(id: string): Promise<IdeasCard> {
  return apiRequest<IdeasCard>(`${cardsPath}/${encodeURIComponent(id)}`);
}

export interface IdeasComment {
  id: string;
  text: string;
  author: { id: string; display_name: string };
  created_at: string;
  updated_at: string;
}

export async function listIdeasComments(cardId: string): Promise<IdeasComment[]> {
  const comments: IdeasComment[] = [];
  for (let offset = 0; ; offset += 100) {
    const query = new URLSearchParams({ limit: '100', offset: String(offset) });
    const page = await apiRequest<IdeasComment[]>(`${cardsPath}/${encodeURIComponent(cardId)}/comments?${query}`);
    comments.push(...page);
    if (page.length < 100) return comments;
  }
}

export function createIdeasComment(cardId: string, value: string): Promise<IdeasComment> {
  return apiRequest<IdeasComment>(`${cardsPath}/${encodeURIComponent(cardId)}/comments`, {
    method: 'POST', body: JSON.stringify({ text: value }),
  });
}

export function setIdeasReaction(cardId: string, reaction: string): Promise<{ reaction: string; user_id: string }> {
  return apiRequest(`${cardsPath}/${encodeURIComponent(cardId)}/reaction`, {
    method: 'PUT', body: JSON.stringify({ reaction }),
  });
}

export function removeIdeasReaction(cardId: string): Promise<null> {
  return apiRequest<null>(`${cardsPath}/${encodeURIComponent(cardId)}/reaction`, { method: 'DELETE' });
}

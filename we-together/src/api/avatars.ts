import { API_URL, ApiError, apiRequest } from './client';

const apiPrefix = `${API_URL}/`;
const uuid = '[a-f\\d]{8}(?:-[a-f\\d]{4}){3}-[a-f\\d]{12}';
const avatarPath = new RegExp(`^/(?:users/${uuid}|invitations/[a-z\\d]{8})/avatar/${uuid}$`, 'i');
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const avatarAccept = [...photoTypes, '.jpg', '.jpeg', '.png', '.webp'].join(',');

export function getAvatarPath(url: string): string | null {
  if (!url.startsWith(apiPrefix)) return null;
  const path = url.slice(API_URL.length);
  return avatarPath.test(path) ? path : null;
}

export function getAvatarFileError(file: File): 'photoFormat' | 'photoTooLarge' | null {
  if (file.type ? !photoTypes.includes(file.type) : !/\.(jpe?g|png|webp)$/i.test(file.name)) return 'photoFormat';
  return file.size > 25 * 1024 * 1024 ? 'photoTooLarge' : null;
}

export async function uploadMyAvatar(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const result = await apiRequest<{ avatar_url: string }>('/users/me/avatar', { method: 'POST', body: form });
  if (typeof result?.avatar_url !== 'string' || !getAvatarPath(result.avatar_url)) {
    throw new ApiError(201, 'invalid_response');
  }
  return result.avatar_url;
}

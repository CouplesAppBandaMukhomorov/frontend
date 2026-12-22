import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/client';
import { uploadIdeasPhoto } from '../api/ideas';

const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const ideasPhotoAccept = [...photoTypes, '.jpg', '.jpeg', '.png', '.webp'].join(',');

export function useIdeasPhotoDraft(savedUrl?: string | null) {
  const { t } = useTranslation('ideas');
  const [draft, setDraft] = useState<{ file: File; preview: string; uploadedUrl?: string } | null>();
  const [error, setError] = useState('');
  const preview = draft?.preview;

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const reset = useCallback(() => {
    setDraft(undefined);
    setError('');
  }, []);

  const select = (file: File) => {
    if (file.type ? !photoTypes.includes(file.type) : !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      setError(t('photoFormat'));
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError(t('photoTooLarge'));
      return;
    }
    setDraft({ file, preview: URL.createObjectURL(file) });
    setError('');
  };

  const remove = () => {
    setDraft(savedUrl ? null : undefined);
    setError('');
  };

  const prepare = async (): Promise<{ photo_url?: string | null } | null> => {
    setError('');
    if (draft === undefined) return {};
    if (draft === null) return { photo_url: null };
    if (draft.uploadedUrl) return { photo_url: draft.uploadedUrl };
    try {
      const uploadedUrl = await uploadIdeasPhoto(draft.file);
      setDraft({ ...draft, uploadedUrl });
      return { photo_url: uploadedUrl };
    } catch (error) {
      if (error instanceof ApiError && error.status === 413) setError(t('photoTooLarge'));
      else if (error instanceof ApiError && error.code === 'wishlist_photo_invalid') setError(t('photoInvalid'));
      else setError(t('photoUploadError'));
      return null;
    }
  };

  const handleSaveError = (error: unknown) => {
    if (!(error instanceof ApiError)) return false;
    if (error.code === 'wishlist_photo_not_found') {
      if (draft) setDraft({ ...draft, uploadedUrl: undefined });
      setError(t('photoAttachError'));
      return true;
    }
    if (error.errors?.some(item => item.loc.includes('photo_url'))) {
      setError(t('photoAttachError'));
      return true;
    }
    return false;
  };

  return { url: draft === undefined ? savedUrl : preview, error, reset, select, remove, prepare, handleSaveError };
}

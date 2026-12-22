import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getIdeasPhotoPath } from '../api/ideas';
import { getAvatarPath } from '../api/avatars';
import { apiRequestBlob } from '../api/client';

type PhotoProps = {
  url: string;
  className?: string;
  lazy?: boolean;
  fallback?: ReactNode;
};

export default function Photo(props: PhotoProps) {
  return <PhotoContent key={props.url} {...props} />;
}

function PhotoContent({ url, className, lazy, fallback = null }: PhotoProps) {
  const path = getIdeasPhotoPath(url) ?? getAvatarPath(url);
  const [src, setSrc] = useState(path ? undefined : url);
  const [failed, setFailed] = useState(false);
  const placeholder = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();
    let objectUrl: string | undefined;
    const load = async () => {
      try {
        const blob = await apiRequestBlob(path, controller.signal);
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    };

    let observer: IntersectionObserver | undefined;
    if (lazy && placeholder.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer?.disconnect();
          void load();
        }
      }, { rootMargin: '200px' });
      observer.observe(placeholder.current);
    } else {
      void load();
    }

    return () => {
      observer?.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [lazy, path]);

  if (failed) return fallback;
  if (!src) return lazy ? <span ref={placeholder} className={fallback ? undefined : className}>{fallback}</span> : fallback;
  return <img className={className} src={src} alt="" loading={lazy ? 'lazy' : undefined} onError={() => setFailed(true)} />;
}

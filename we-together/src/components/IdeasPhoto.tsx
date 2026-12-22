import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getIdeasPhoto, getIdeasPhotoPath } from '../api/ideas';

type IdeasPhotoProps = {
  url: string;
  className?: string;
  lazy?: boolean;
  fallback?: ReactNode;
};

export default function IdeasPhoto(props: IdeasPhotoProps) {
  return <Photo key={props.url} {...props} />;
}

function Photo({ url, className, lazy, fallback = null }: IdeasPhotoProps) {
  const path = getIdeasPhotoPath(url);
  const [src, setSrc] = useState(path ? undefined : url);
  const [failed, setFailed] = useState(false);
  const placeholder = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();
    let objectUrl: string | undefined;
    const load = async () => {
      try {
        const blob = await getIdeasPhoto(path, controller.signal);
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

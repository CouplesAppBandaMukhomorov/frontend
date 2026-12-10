import { useEffect, useState } from 'react';
import IdeasCards from './IdeasCards';
import IdeaDetail from './IdeaDetail';
import { backgroundPage } from '../../styles/components-styles/idea-detail.css';

export default function IdeaDetailPage() {
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 768px)').matches);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktop(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!desktop) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [desktop]);

  return <>
    {desktop && <div className={backgroundPage} inert aria-hidden="true"><IdeasCards /></div>}
    <IdeaDetail />
  </>;
}

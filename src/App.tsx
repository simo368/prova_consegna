import { useEffect, useState } from 'react';
import IntroExperience from './components/intro/IntroExperience';
import Gallery from './components/gallery/Gallery';

export default function App() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    document.title = 'D.oltre — Archivio partita';
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  return (
    <main id="top" className={`site-shell ${reducedMotion ? 'site-shell--reduced' : ''}`}>
      <IntroExperience reducedMotion={reducedMotion} />
      <Gallery overlapIntro={!reducedMotion} />
    </main>
  );
}

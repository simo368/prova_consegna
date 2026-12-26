import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Heart, X } from 'lucide-react';
import type { MatchPhoto } from '../../data/match';

type LightboxProps = {
  photos: MatchPhoto[];
  index: number;
  isFavorite: (id: string) => boolean;
  onClose: () => void;
  onMove: (direction: number) => void;
  onToggleFavorite: (id: string) => void;
  onDownload: (photo: MatchPhoto, vertical: boolean) => void;
};

export default function Lightbox({ photos, index, isFavorite, onClose, onMove, onToggleFavorite, onDownload }: LightboxProps) {
  const photo = photos[index];
  const [vertical, setVertical] = useState(false);
  const startX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setVertical(false);
  }, [photo?.id]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.classList.add('lightbox-open');
    closeButtonRef.current?.focus();
    return () => {
      document.body.classList.remove('lightbox-open');
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onMove(-1);
      if (event.key === 'ArrowRight') onMove(1);
      if (event.key === 'Tab') {
        const focusable = Array.from(document.querySelectorAll<HTMLElement>('.lightbox button, .lightbox a[href]')).filter((element) => !element.hasAttribute('disabled'));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose, onMove]);

  if (!photo) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Visualizzazione scatto ${index + 1} di ${photos.length}`}
      onClick={onClose}
      onPointerDown={(event) => { startX.current = event.clientX; }}
      onPointerUp={(event) => {
        if (startX.current === null) return;
        const difference = event.clientX - startX.current;
        if (Math.abs(difference) > 65) onMove(difference > 0 ? -1 : 1);
        startX.current = null;
      }}
    >
      <div className="lightbox-topbar" onClick={(event) => event.stopPropagation()}>
        <div className="lightbox-brand"><span className="wordmark">D<span>.</span>oltre</span><i /> <span>ARCHIVIO FOTOGRAFICO</span></div>
        <div className="lightbox-top-actions">
          <span className="lightbox-counter">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
          <button ref={closeButtonRef} className="icon-button" type="button" aria-label="Chiudi foto" onClick={onClose}><X size={20} /></button>
        </div>
      </div>

      <button className="lightbox-arrow lightbox-arrow--prev" type="button" aria-label="Foto precedente" onClick={(event) => { event.stopPropagation(); onMove(-1); }}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </button>

      <figure className="lightbox-figure" onClick={(event) => event.stopPropagation()}>
        <img key={photo.id} src={photo.src} alt={photo.alt} draggable={false} />
        <figcaption className="lightbox-caption">
          <span className="eyebrow">{photo.minute} <i /> {photo.category.toUpperCase()}</span>
          <strong>{photo.title}</strong>
        </figcaption>
      </figure>

      <button className="lightbox-arrow lightbox-arrow--next" type="button" aria-label="Foto successiva" onClick={(event) => { event.stopPropagation(); onMove(1); }}>
        <ChevronRight size={22} strokeWidth={1.5} />
      </button>

      <div className="lightbox-bottombar" onClick={(event) => event.stopPropagation()}>
        <button className={`lightbox-favorite ${isFavorite(photo.id) ? 'is-favorite' : ''}`} type="button" onClick={() => onToggleFavorite(photo.id)}>
          <Heart size={15} strokeWidth={1.6} fill={isFavorite(photo.id) ? 'currentColor' : 'none'} />
          <span>{isFavorite(photo.id) ? 'Salvato' : 'Aggiungi ai preferiti'}</span>
        </button>
        <div className="lightbox-download-options">
          <div className="format-switch" role="group" aria-label="Formato download">
            <button type="button" className={!vertical ? 'is-selected' : ''} onClick={() => setVertical(false)}>Originale</button>
            <button type="button" className={vertical ? 'is-selected' : ''} onClick={() => setVertical(true)}>9:16</button>
          </div>
          <button className="button button--light lightbox-download" type="button" onClick={() => onDownload(photo, vertical)}>
            <Download size={15} strokeWidth={1.8} /> Scarica HD
          </button>
        </div>
      </div>
    </div>
  );
}

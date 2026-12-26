import { useCallback, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { ArrowDownToLine, ArrowUpRight, Heart, Download, X } from 'lucide-react';
import { match, type MatchPhoto } from '../../data/match';
import Lightbox from './Lightbox';

type Filter = 'all' | 'moments' | 'favorites';

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

async function getPhotoBlob(photo: MatchPhoto) {
  const response = await fetch(photo.src);
  if (!response.ok) throw new Error(`Impossibile scaricare ${photo.src}`);
  return response.blob();
}

async function createVerticalImage(photo: MatchPhoto) {
  const image = new Image();
  image.src = photo.src;
  if (image.decode) await image.decode();
  else await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Immagine non disponibile'));
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas non disponibile');
  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const sourceWidth = canvas.width / scale;
  const sourceHeight = canvas.height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Esportazione non riuscita')), 'image/jpeg', 0.94);
  });
}

type GalleryProps = {
  overlapIntro?: boolean;
};

export default function Gallery({ overlapIntro = false }: GalleryProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [isZipping, setIsZipping] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  const filteredPhotos = useMemo(() => {
    if (filter === 'moments') return match.photos.filter((photo) => photo.category === 'Momenti chiave');
    if (filter === 'favorites') return match.photos.filter((photo) => favorites.has(photo.id));
    return match.photos;
  }, [filter, favorites]);

  const activeIndex = filteredPhotos.findIndex((photo) => photo.id === activePhotoId);
  const activePhoto = activeIndex >= 0 ? filteredPhotos[activeIndex] : null;
  const favoriteCount = favorites.size;

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const downloadOne = async (photo: MatchPhoto, vertical = false) => {
    try {
      const blob = vertical ? await createVerticalImage(photo) : await getPhotoBlob(photo);
      triggerDownload(blob, `${photo.id}${vertical ? '-9x16' : ''}.jpg`);
      showToast(vertical ? 'Versione verticale pronta.' : 'Scatto scaricato.');
    } catch (error) {
      console.error(error);
      showToast('Download non riuscito. Riprova.');
    }
  };

  const downloadCollection = async (photos: MatchPhoto[], name: string) => {
    if (!photos.length || isZipping) return;
    setIsZipping(true);
    showToast('Preparazione degli scatti…');
    try {
      const zip = new JSZip();
      const queue = [...photos];
      const workers = Array.from({ length: Math.min(5, queue.length) }, async () => {
        while (queue.length) {
          const photo = queue.shift();
          if (!photo) continue;
          const blob = await getPhotoBlob(photo);
          zip.file(`${photo.id}.jpg`, blob);
        }
      });
      const results = await Promise.allSettled(workers);
      const failure = results.find((result) => result.status === 'rejected');
      if (failure?.status === 'rejected') throw failure.reason;
      // JPG/WebP files are already compressed: STORE avoids wasting CPU on DEFLATE.
      const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE', streamFiles: true });
      triggerDownload(blob, `${name}.zip`);
      showToast(`${photos.length} scatti pronti in un unico archivio.`);
    } catch (error) {
      console.error(error);
      showToast('Non è stato possibile creare lo ZIP.');
    } finally {
      setIsZipping(false);
    }
  };

  const moveLightbox = useCallback((direction: number) => {
    if (!filteredPhotos.length || activeIndex < 0) return;
    const nextIndex = (activeIndex + direction + filteredPhotos.length) % filteredPhotos.length;
    setActivePhotoId(filteredPhotos[nextIndex].id);
  }, [activeIndex, filteredPhotos]);

  const openPhoto = (id: string) => setActivePhotoId(id);
  const closeLightbox = useCallback(() => setActivePhotoId(null), []);

  return (
    <section
      id="gallery"
      className={`gallery-section ${overlapIntro ? 'gallery-section--overlap' : ''}`}
      aria-label="Archivio fotografico della partita"
    >
      <header className="gallery-nav">
        <a className="gallery-nav-brand" href="#top" aria-label="D.oltre, inizio">
          <span className="wordmark">D<span>.</span>oltre</span>
          <i />
          <span className="gallery-nav-match">{match.title}</span>
        </a>
        <nav className="gallery-tabs" aria-label="Filtra gli scatti">
          <button className={filter === 'all' ? 'is-active' : ''} type="button" onClick={() => setFilter('all')}>Tutti gli scatti</button>
          <button className={filter === 'moments' ? 'is-active' : ''} type="button" onClick={() => setFilter('moments')}>Momenti chiave</button>
          <button className={filter === 'favorites' ? 'is-active' : ''} type="button" onClick={() => setFilter('favorites')}>Preferiti <span>{favoriteCount}</span></button>
        </nav>
        <button className="button button--light gallery-download-all" type="button" onClick={() => downloadCollection(match.photos, 'doltre-archivio-partita')} disabled={isZipping}>
          {isZipping ? <span className="button-spinner" /> : <ArrowDownToLine size={15} strokeWidth={1.8} />}
          <span>{isZipping ? 'Preparazione' : 'Scarica tutto'}</span>
        </button>
      </header>

      <div className="gallery-inner">
        <div className="gallery-intro">
          <div className="gallery-intro-meta">
            <span className="eyebrow">{match.competition}</span>
            <span className="meta-dot" />
            <span className="eyebrow">{match.date}</span>
            <span className="meta-dot" />
            <span className="eyebrow">{match.venue}</span>
          </div>
          <div className="gallery-intro-main">
            <div>
              <h2>La partita.<br /><span>Da vicino.</span></h2>
              <p>{match.subtitle}</p>
            </div>
            <div className="gallery-intro-side">
              <div className="match-scoreline">
                <span>{match.homeTeam}</span>
                <strong>{match.score}</strong>
                <span>{match.awayTeam}</span>
              </div>
              <div className="gallery-count"><strong>{String(filteredPhotos.length).padStart(2, '0')}</strong><span>SCATTI VISIBILI</span></div>
            </div>
          </div>
          <div className="gallery-rule"><span>SCORRI PER ESPLORARE</span><i /><span>01 — {String(filteredPhotos.length).padStart(2, '0')}</span></div>
        </div>

        {filteredPhotos.length ? (
          <div className={`photo-grid ${filteredPhotos.length < 3 ? 'photo-grid--compact' : ''}`}>
            {filteredPhotos.map((photo, index) => (
              <article className={`photo-card photo-card--${index + 1}`} key={photo.id}>
                <div className="photo-frame">
                  <button className="photo-open" type="button" data-handoff-photo={photo.id} onClick={() => openPhoto(photo.id)} aria-label={`Apri ${photo.title}`}>
                    <img src={photo.src} alt={photo.alt} loading={index < 2 ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: photo.crop ?? '50% 50%' }} />
                    <span className="photo-open-indicator"><ArrowUpRight size={18} strokeWidth={1.5} /></span>
                  </button>
                  <div className="photo-actions">
                    <button className={`photo-action ${favorites.has(photo.id) ? 'is-favorite' : ''}`} type="button" aria-label={favorites.has(photo.id) ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'} onClick={() => toggleFavorite(photo.id)}>
                      <Heart size={15} strokeWidth={1.7} fill={favorites.has(photo.id) ? 'currentColor' : 'none'} />
                    </button>
                    <button className="photo-action" type="button" aria-label="Scarica scatto" onClick={() => void downloadOne(photo)}>
                      <Download size={15} strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
                <div className="photo-caption">
                  <span className="photo-caption-index">{String(index + 1).padStart(2, '0')} <i /> {photo.minute}</span>
                  <strong>{photo.title}</strong>
                  <span className="photo-caption-category">{photo.category}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty">
            <span className="empty-mark"><Heart size={19} strokeWidth={1.4} /></span>
            <h3>Nessuno scatto salvato.</h3>
            <p>Usa il cuore sulle fotografie per raccogliere i tuoi momenti preferiti.</p>
            <button type="button" className="text-link" onClick={() => setFilter('all')}>Torna a tutti gli scatti <ArrowUpRight size={14} /></button>
          </div>
        )}

        <div className="gallery-endline">
          <span>FINE DEL RULLINO</span>
          <span className="endline-rule" />
          <span>{String(filteredPhotos.length).padStart(2, '0')} / {String(match.photos.length).padStart(2, '0')}</span>
        </div>

        <footer className="gallery-footer">
          <div className="footer-signature">
            <span className="wordmark">D<span>.</span>oltre</span>
            <span>STUDIO &amp; BEYOND</span>
          </div>
          <div className="footer-copy">
            <span>QUESTI MOMENTI RESTANO.</span>
            <span>© D.OLTRE STUDIO</span>
          </div>
          <button className="footer-download" type="button" onClick={() => void downloadCollection(match.photos.filter((photo) => favorites.has(photo.id)), 'doltre-scatti-preferiti')} disabled={favoriteCount === 0 || isZipping}>
            <Heart size={14} strokeWidth={1.5} /> Scarica i preferiti <ArrowUpRight size={13} />
          </button>
        </footer>
      </div>

      {activePhoto && activeIndex >= 0 && (
        <Lightbox
          photos={filteredPhotos}
          index={activeIndex}
          isFavorite={(id) => favorites.has(id)}
          onClose={closeLightbox}
          onMove={moveLightbox}
          onToggleFavorite={toggleFavorite}
          onDownload={(photo, vertical) => void downloadOne(photo, vertical)}
        />
      )}

      <div className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
        <span className="toast-mark" />
        {toast}
        <button type="button" aria-label="Chiudi messaggio" onClick={() => setToast('')}><X size={13} /></button>
      </div>
    </section>
  );
}

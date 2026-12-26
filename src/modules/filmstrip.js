import { PHOTOS, makeFallbackSVG } from '../data/photos.js';

/**
 * Top 10 // Pronte Subito Horizontal Drag-to-Scroll Filmstrip
 * Includes drag-distance threshold so dragging does not accidentally open Lightbox.
 */
export function initFilmstrip({ onOpenLightbox, onExportTop10 }) {
  const strip = document.getElementById('top10Strip');
  const counterEl = document.getElementById('filmstripCounter');
  const exportBtn = document.getElementById('downloadTop10Btn');
  if (!strip) return;

  const top10Photos = PHOTOS.slice(0, 10);
  strip.innerHTML = top10Photos
    .map(
      (p, idx) => `
      <article data-id="${p.id}" tabindex="0" role="button" aria-label="Apri Top 10 ${p.title}" class="top10-item">
        <div class="top10-thumb">
          <img src="${p.url}" alt="${p.title}" loading="lazy" data-fallback-label="${p.code}" />
          <span class="gallery-tape top10-index-badge">${String(idx + 1).padStart(2, '0')} / 10</span>
          <span class="top10-ready-badge">READY</span>
        </div>
        <div class="top10-caption">
          <span class="top10-title">${p.title}</span>
          <span class="text-muted">4:5</span>
        </div>
      </article>
    `
    )
    .join('');

  strip.querySelectorAll('img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        img.src = makeFallbackSVG(img.dataset.fallbackLabel);
      },
      { once: true }
    );
  });

  let isDragging = false;
  let hasDragged = false;
  let startX = 0;
  let startScrollLeft = 0;

  strip.addEventListener('mousedown', (e) => {
    isDragging = true;
    hasDragged = false;
    startX = e.pageX - strip.offsetLeft;
    startScrollLeft = strip.scrollLeft;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  strip.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.pageX - strip.offsetLeft - startX;
    if (Math.abs(dx) > 6) hasDragged = true;
    e.preventDefault();
    strip.scrollLeft = startScrollLeft - dx * 1.4;
  });

  strip.addEventListener(
    'scroll',
    () => {
      if (!counterEl) return;
      const cardWidth = window.innerWidth >= 640 ? 272 : 232;
      const idx = Math.min(10, Math.max(1, Math.round(strip.scrollLeft / cardWidth) + 1));
      counterEl.textContent = `${String(idx).padStart(2, '0')} / 10`;
    },
    { passive: true }
  );

  strip.querySelectorAll('.top10-item').forEach((card) => {
    const id = Number(card.dataset.id);
    card.addEventListener('click', () => {
      if (hasDragged) {
        hasDragged = false;
        return;
      }
      onOpenLightbox(id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpenLightbox(id);
      }
    });
  });

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (typeof onExportTop10 === 'function') onExportTop10();
    });
  }
}

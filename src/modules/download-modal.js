import { EVENT_CONFIG } from '../config/event.js';
import { getState } from '../state/store.js';
import { playShutter } from '../services/audio.js';
import { showToast } from './toast.js';

/**
 * Context-Aware Archive / Selection / Top 10 Export Modal
 */
export function initDownloadModal() {
  const modal = document.getElementById('downloadAllModal');
  const titleEl = document.getElementById('downloadModalTitle');
  const printMetaEl = document.getElementById('dlPrintMeta');
  const printSizeEl = document.getElementById('dlPrintSize');
  const socialSizeEl = document.getElementById('dlSocialSize');
  const progressWrap = document.getElementById('dlProgressWrap');
  const progressBar = document.getElementById('dlProgressBar');
  const statusText = document.getElementById('dlStatusText');
  const percentText = document.getElementById('dlPercentText');

  if (!modal) return { openModal: () => {}, closeModal: () => {} };

  let activeInterval = null;

  function resetProgress() {
    clearInterval(activeInterval);
    activeInterval = null;
    if (progressWrap) progressWrap.classList.add('is-hidden');
    if (progressBar) progressBar.style.width = '0%';
    if (statusText) statusText.textContent = 'PREPARING FILES...';
    if (percentText) percentText.textContent = '0%';
  }

  function openModal(mode = 'all') {
    resetProgress();
    const total = EVENT_CONFIG.totalFrames;
    const selectedCount = getState().favorites.size;

    if (mode === 'selected' && selectedCount > 0) {
      if (titleEl) titleEl.textContent = `SCARICA SELEZIONE (${selectedCount})`;
      if (printMetaEl) printMetaEl.textContent = `${selectedCount} JPG · 45MP · sRGB`;
      if (printSizeEl) printSizeEl.textContent = `${Math.max(18, selectedCount * 17)} MB ↓`;
      if (socialSizeEl) socialSizeEl.textContent = `${Math.max(4, selectedCount * 2)} MB ↓`;
    } else if (mode === 'top10') {
      if (titleEl) titleEl.textContent = 'SCARICA TOP 10 EXPRESS';
      if (printMetaEl) printMetaEl.textContent = '10 JPG · 45MP · sRGB';
      if (printSizeEl) printSizeEl.textContent = '172 MB ↓';
      if (socialSizeEl) socialSizeEl.textContent = '16 MB ↓';
    } else {
      if (titleEl) titleEl.textContent = 'SCARICA ARCHIVIO';
      if (printMetaEl) printMetaEl.textContent = `${total} JPG · 45MP · sRGB`;
      if (printSizeEl) printSizeEl.textContent = '2.4 GB ↓';
      if (socialSizeEl) socialSizeEl.textContent = '186 MB ↓';
    }

    modal.classList.remove('is-hidden');
  }

  function closeModal() {
    resetProgress();
    modal.classList.add('is-hidden');
  }

  document.getElementById('openDownloadAllBtn')?.addEventListener('click', () => openModal('all'));
  document.getElementById('closeDownloadModal')?.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.querySelectorAll('.start-pack-dl').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetProgress();
      if (progressWrap) progressWrap.classList.remove('is-hidden');
      playShutter();

      let pct = 0;
      activeInterval = setInterval(() => {
        pct = Math.min(100, pct + 18);
        if (progressBar) progressBar.style.width = `${pct}%`;
        if (percentText) percentText.textContent = `${pct}%`;
        if (pct >= 40 && pct < 100 && statusText) {
          statusText.textContent = 'PACKAGING ARCHIVE...';
        }
        if (pct === 100) {
          clearInterval(activeInterval);
          activeInterval = null;
          if (statusText) statusText.textContent = 'ARCHIVE READY';
          showToast('PACCHETTO PRONTO AL SALVATAGGIO');
        }
      }, 160);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('is-hidden')) {
      closeModal();
    }
  });

  return { openModal, closeModal };
}

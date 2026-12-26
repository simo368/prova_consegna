import { PHOTOS, makeFallbackSVG } from '../data/photos.js';
import {
  clearFavorites,
  getState,
  setFavoriteIds,
  setState,
  subscribe,
  toggleFavoriteId,
} from '../state/store.js';
import {
  buildSelectionShareUrl,
  copyTextToClipboard,
  readSelectedIdsFromUrl,
} from '../services/clipboard.js';
import { playTick } from '../services/audio.js';
import { showToast } from './toast.js';

/**
 * Favorites Selection Mode, Dock, Expandable Contact Sheet Review Drawer,
 * Smart Director's Console Offset & Real URL Share Sync.
 */
export function initFavorites({ onOpenExportModal }) {
  const favoritesBar = document.getElementById('favoritesBar');
  const favCountNum = document.getElementById('favCountNum');
  const favReviewDrawer = document.getElementById('favReviewDrawer');
  const favThumbStrip = document.getElementById('favThumbStrip');
  const toggleModeBtn = document.getElementById('toggleFavoritesModeBtn');
  const favModeBox = document.getElementById('favModeBox');
  const reelControlWrap = document.getElementById('reelControlWrap');

  function syncReelConsoleOffset() {
    if (!reelControlWrap || !favoritesBar) return;
    const isOpen = getState().favorites.size > 0;
    if (!isOpen) {
      reelControlWrap.style.bottom = '';
      return;
    }
    const barHeight = favoritesBar.getBoundingClientRect().height || 56;
    reelControlWrap.style.bottom = `${Math.round(barHeight + 12)}px`;
  }

  function renderFavoritesDock(state) {
    const count = state.favorites.size;
    if (favCountNum) favCountNum.textContent = String(count).padStart(2, '0');
    if (favoritesBar) favoritesBar.classList.toggle('is-open', count > 0);
    if (count === 0 && favReviewDrawer) {
      favReviewDrawer.classList.add('is-hidden');
    }

    if (favThumbStrip) {
      favThumbStrip.innerHTML = [...state.favorites]
        .map((id) => {
          const p = PHOTOS.find((item) => item.id === id);
          if (!p) return '';
          return `
            <div class="fav-thumb-card">
              <img src="${p.url}" alt="${p.title}" data-fallback-label="${p.code}" />
              <button type="button" data-rem="${id}" aria-label="Rimuovi ${p.title}" class="fav-thumb-remove">×</button>
            </div>
          `;
        })
        .join('');

      favThumbStrip.querySelectorAll('img').forEach((img) => {
        img.addEventListener(
          'error',
          () => {
            img.src = makeFallbackSVG(img.dataset.fallbackLabel);
          },
          { once: true }
        );
      });

      favThumbStrip.querySelectorAll('[data-rem]').forEach((btn) => {
        btn.addEventListener('click', () => toggleFavoriteId(Number(btn.dataset.rem)));
      });
    }

    requestAnimationFrame(syncReelConsoleOffset);
  }

  toggleModeBtn?.addEventListener('click', () => {
    const next = !getState().favoritesMode;
    setState({ favoritesMode: next });
    document.body.classList.toggle('favorites-mode', next);
    if (favModeBox) favModeBox.textContent = next ? '✓' : '□';
    toggleModeBtn.classList.toggle('is-active', next);
    toggleModeBtn.setAttribute('aria-pressed', String(next));
    playTick(200);
  });

  document.getElementById('favReviewBtn')?.addEventListener('click', () => {
    favReviewDrawer?.classList.toggle('is-hidden');
    requestAnimationFrame(syncReelConsoleOffset);
  });

  document.getElementById('closeReviewDrawerBtn')?.addEventListener('click', () => {
    favReviewDrawer?.classList.add('is-hidden');
    requestAnimationFrame(syncReelConsoleOffset);
  });

  document.getElementById('favClearBtn')?.addEventListener('click', () => {
    clearFavorites();
    playTick(140);
  });

  document.getElementById('favCopyLinkBtn')?.addEventListener('click', async () => {
    const ids = [...getState().favorites];
    const url = buildSelectionShareUrl(ids);
    await copyTextToClipboard(url);
    showToast(`LINK SELEZIONE COPIATO (${ids.length})`);
  });

  document.getElementById('favDownloadPackBtn')?.addEventListener('click', () => {
    onOpenExportModal('selected');
  });

  document.getElementById('shareGalleryBtn')?.addEventListener('click', async () => {
    const url = buildSelectionShareUrl([...getState().favorites]);
    await copyTextToClipboard(url);
    showToast('LINK GALLERIA COPIATO');
  });

  subscribe('favorites', renderFavoritesDock);
  window.addEventListener('resize', syncReelConsoleOffset, { passive: true });

  // Hydrate shared selection if ?selected=1,2,3 is present in URL
  const validIds = new Set(PHOTOS.map((p) => p.id));
  const initialSelected = readSelectedIdsFromUrl(validIds);
  if (initialSelected.length > 0) {
    setFavoriteIds(initialSelected);
  } else {
    renderFavoritesDock(getState());
  }
}

import { PHOTOS, makeFallbackSVG } from '../data/photos.js';
import { CROP_PRESETS } from '../config/event.js';
import { getState, setState, subscribe, toggleFavoriteId } from '../state/store.js';
import { playAfBeep, playShutter, playTick } from '../services/audio.js';
import { showToast } from './toast.js';

/**
 * Darkroom Viewfinder Lightbox
 * Features: AF lock-in animation, 2.2x optical loupe, draggable social crop masks,
 * rule of thirds grid, watermark overlay, keyboard & touch swipe navigation.
 */
export function initLightbox() {
  const modal = document.getElementById('lightboxModal');
  const lbImage = document.getElementById('lbImage');
  const lbStage = document.getElementById('lbImageStage');
  const lbAfBrackets = document.getElementById('lbAfBrackets');
  const lbLoupe = document.getElementById('lbLoupe');
  const lbCropOverlay = document.getElementById('lbCropOverlay');
  const lbCropFrame = document.getElementById('lbCropFrame');
  const lbCropBadge = document.getElementById('lbCropBadge');
  const lbThirdsGrid = document.getElementById('lbThirdsGrid');
  const lbWatermark = document.getElementById('lbWatermark');
  const lbTitle = document.getElementById('lbTitle');
  const lbExif = document.getElementById('lbExif');
  const lbFavToggle = document.getElementById('lbFavToggle');

  if (!modal || !lbImage || !lbStage) {
    return {
      openLightboxById: () => {},
      closeLightbox: () => {},
      applyCrop: () => {},
    };
  }

  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let activeCropW = 0;
  let activeCropH = 0;

  function resetCropOffset() {
    cropOffsetX = 0;
    cropOffsetY = 0;
    if (lbCropFrame) {
      lbCropFrame.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }

  function updateLbFavBtn() {
    const state = getState();
    const photo = PHOTOS[state.lightboxIndex];
    if (!photo || !lbFavToggle) return;
    const isFav = state.favorites.has(photo.id);
    lbFavToggle.textContent = isFav ? '[ ✓ SALVATA ]' : '[ + PREFERITI ]';
    lbFavToggle.classList.toggle('lb-btn--primary', isFav);
    lbFavToggle.classList.toggle('lb-btn--outline', !isFav);
    lbFavToggle.setAttribute('aria-pressed', String(isFav));
  }

  function layoutCropFrame(resetOffset = false) {
    if (!lbCropOverlay || !lbCropFrame || !lbCropBadge) return;
    const cropKey = getState().currentCrop;
    const preset = CROP_PRESETS[cropKey] || CROP_PRESETS.original;

    if (!preset.ratio) {
      lbCropOverlay.classList.add('is-hidden');
      activeCropW = 0;
      activeCropH = 0;
      return;
    }

    const imgRect = lbImage.getBoundingClientRect();
    if (imgRect.width <= 0 || imgRect.height <= 0) {
      lbCropOverlay.classList.remove('is-hidden');
      return;
    }

    const imgRatio = imgRect.width / imgRect.height;
    const targetRatio = preset.ratio;

    let cropW;
    let cropH;
    if (imgRatio > targetRatio) {
      // Photo is wider than target crop: maximize height, exact proportional width
      cropH = imgRect.height;
      cropW = cropH * targetRatio;
    } else {
      // Photo is taller than target crop: maximize width, exact proportional height
      cropW = imgRect.width;
      cropH = cropW / targetRatio;
    }

    activeCropW = cropW;
    activeCropH = cropH;

    lbCropOverlay.classList.remove('is-hidden');
    lbCropFrame.style.width = `${cropW.toFixed(2)}px`;
    lbCropFrame.style.height = `${cropH.toFixed(2)}px`;
    lbCropBadge.textContent = preset.target
      ? `${preset.label} · ${preset.target}`
      : preset.label;

    if (resetOffset) {
      resetCropOffset();
    } else {
      const maxX = Math.max(0, (imgRect.width - cropW) / 2);
      const maxY = Math.max(0, (imgRect.height - cropH) / 2);
      cropOffsetX = Math.max(-maxX, Math.min(maxX, cropOffsetX));
      cropOffsetY = Math.max(-maxY, Math.min(maxY, cropOffsetY));
      lbCropFrame.style.transform = `translate3d(${cropOffsetX.toFixed(2)}px, ${cropOffsetY.toFixed(2)}px, 0)`;
    }
  }

  function applyCrop(cropKey) {
    const resolvedKey = CROP_PRESETS[cropKey] ? cropKey : 'original';
    setState({ currentCrop: resolvedKey });

    document.querySelectorAll('.crop-btn').forEach((btn) => {
      const on = btn.dataset.crop === resolvedKey;
      btn.classList.toggle('lb-btn--active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    layoutCropFrame(true);
  }

  lbImage.addEventListener('load', () => {
    if (getState().lightboxOpen) {
      layoutCropFrame(false);
    }
  });

  window.addEventListener(
    'resize',
    () => {
      if (getState().lightboxOpen) {
        layoutCropFrame(false);
      }
    },
    { passive: true }
  );

  function renderLightbox() {
    const photo = PHOTOS[getState().lightboxIndex];
    if (!photo) return;

    lbImage.src = photo.url;
    lbImage.alt = photo.title;
    lbImage.onerror = () => {
      lbImage.src = makeFallbackSVG(photo.code);
    };

    if (lbTitle) lbTitle.textContent = photo.code;
    if (lbExif) lbExif.textContent = `${photo.frame} // 142 · ${photo.focal} · ${photo.ts}`;
    updateLbFavBtn();
    applyCrop(getState().currentCrop);
  }

  function triggerAfLock() {
    if (!lbAfBrackets) return;
    setTimeout(() => {
      lbAfBrackets.classList.remove('af-lock-active');
      void lbAfBrackets.offsetWidth;
      lbAfBrackets.classList.add('af-lock-active');
      playAfBeep();
    }, 80);
  }

  function openLightboxById(id) {
    const idx = PHOTOS.findIndex((p) => p.id === id);
    if (idx === -1) return;
    setState({ lightboxIndex: idx, lightboxOpen: true });
    renderLightbox();
    modal.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => layoutCropFrame(true));
    playShutter();
    triggerAfLock();
  }

  function closeLightbox() {
    setState({ lightboxOpen: false });
    modal.classList.add('is-hidden');
    document.body.style.overflow = '';
    if (lbLoupe) lbLoupe.style.display = 'none';
  }

  function stepPhoto(delta) {
    const nextIdx = (getState().lightboxIndex + delta + PHOTOS.length) % PHOTOS.length;
    setState({ lightboxIndex: nextIdx });
    renderLightbox();
    playTick(200);
  }

  // 2.2x Optical Loupe Magnifier
  lbStage.addEventListener('mousemove', (e) => {
    if (!getState().loupeActive || !lbLoupe) {
      if (lbLoupe) lbLoupe.style.display = 'none';
      return;
    }
    const imgRect = lbImage.getBoundingClientRect();
    const x = e.clientX - imgRect.left;
    const y = e.clientY - imgRect.top;
    if (x < 0 || y < 0 || x > imgRect.width || y > imgRect.height) {
      lbLoupe.style.display = 'none';
      return;
    }

    lbLoupe.style.display = 'block';
    const stageRect = lbStage.getBoundingClientRect();
    lbLoupe.style.left = `${e.clientX - stageRect.left - 84}px`;
    lbLoupe.style.top = `${e.clientY - stageRect.top - 84}px`;
    lbLoupe.style.backgroundImage = `url('${lbImage.src}')`;
    lbLoupe.style.backgroundSize = `${imgRect.width * 2.2}px ${imgRect.height * 2.2}px`;
    lbLoupe.style.backgroundPosition = `${-(x * 2.2 - 84)}px ${-(y * 2.2 - 84)}px`;
  });

  lbStage.addEventListener('mouseleave', () => {
    if (lbLoupe) lbLoupe.style.display = 'none';
  });

  // Draggable Social Crop Frame within Image Bounds
  if (lbCropFrame) {
    let draggingCrop = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let baseX = 0;
    let baseY = 0;

    lbCropFrame.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      draggingCrop = true;
      lbCropFrame.classList.add('is-dragging');
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      baseX = cropOffsetX;
      baseY = cropOffsetY;
      lbCropFrame.setPointerCapture?.(e.pointerId);
    });

    window.addEventListener('pointermove', (e) => {
      if (!draggingCrop) return;
      const imgRect = lbImage.getBoundingClientRect();
      const maxX = Math.max(0, (imgRect.width - activeCropW) / 2);
      const maxY = Math.max(0, (imgRect.height - activeCropH) / 2);

      cropOffsetX = Math.max(-maxX, Math.min(maxX, baseX + (e.clientX - dragStartX)));
      cropOffsetY = Math.max(-maxY, Math.min(maxY, baseY + (e.clientY - dragStartY)));
      lbCropFrame.style.transform = `translate3d(${cropOffsetX.toFixed(2)}px, ${cropOffsetY.toFixed(2)}px, 0)`;
    });

    window.addEventListener('pointerup', () => {
      if (draggingCrop) {
        draggingCrop = false;
        lbCropFrame.classList.remove('is-dragging');
      }
    });
  }

  // Mobile Swipe Navigation on Stage
  let touchStartX = 0;
  let touchStartY = 0;
  lbStage.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1 || e.target.closest('#lbCropFrame')) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  lbStage.addEventListener(
    'touchend',
    (e) => {
      if (!touchStartX || e.target.closest('#lbCropFrame')) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = 0;
      touchStartY = 0;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        stepPhoto(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // Close when clicking outer backdrop around the stage
  const stageWrap = modal.querySelector('.lb-stage-wrap');
  if (stageWrap) {
    stageWrap.addEventListener('click', (e) => {
      if (e.target === stageWrap) closeLightbox();
    });
  }

  // Toolbar controls
  document.getElementById('lbCloseBtn')?.addEventListener('click', closeLightbox);
  document.getElementById('lbPrevBtn')?.addEventListener('click', () => stepPhoto(-1));
  document.getElementById('lbNextBtn')?.addEventListener('click', () => stepPhoto(1));

  document.querySelectorAll('.crop-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTick(220);
      applyCrop(btn.dataset.crop);
    });
  });

  document.getElementById('lbThirdsToggle')?.addEventListener('click', () => {
    const next = !getState().thirdsActive;
    setState({ thirdsActive: next });
    lbThirdsGrid?.classList.toggle('is-hidden', !next);
    const box = document.getElementById('thirdsBox');
    if (box) box.textContent = next ? '✓' : '□';
    playTick(200);
  });

  document.getElementById('lbLoupeToggle')?.addEventListener('click', () => {
    const next = !getState().loupeActive;
    setState({ loupeActive: next });
    const box = document.getElementById('loupeBox');
    if (box) box.textContent = next ? '✓' : '□';
    if (!next && lbLoupe) lbLoupe.style.display = 'none';
    playTick(200);
  });

  document.getElementById('lbWatermarkToggle')?.addEventListener('click', () => {
    const next = !getState().watermarkActive;
    setState({ watermarkActive: next });
    lbWatermark?.classList.toggle('is-hidden', !next);
    const box = document.getElementById('wmBox');
    if (box) box.textContent = next ? '✓' : '□';
    playTick(200);
  });

  lbFavToggle?.addEventListener('click', () => {
    const photo = PHOTOS[getState().lightboxIndex];
    if (photo) toggleFavoriteId(photo.id);
  });

  document.getElementById('lbDownloadPrint')?.addEventListener('click', () => {
    const photo = PHOTOS[getState().lightboxIndex];
    if (photo) {
      playShutter();
      showToast(`EXPORT STAMPA: ${photo.frame}`);
    }
  });

  document.getElementById('lbDownloadIG')?.addEventListener('click', () => {
    const preset = CROP_PRESETS[getState().currentCrop] || CROP_PRESETS.original;
    const spec = preset.target ? `${preset.label} · ${preset.target}` : 'ORIGINALE';
    playShutter();
    showToast(`EXPORT ${spec} PRONTO`);
  });

  subscribe('favorites', updateLbFavBtn);

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (!getState().lightboxOpen) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPhoto(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepPhoto(1);
    }
  });

  return { openLightboxById, closeLightbox, applyCrop };
}

import { initFilmGrain } from './grain.js';
import { initCustomCursor } from './cursor.js';
import { buildSplitHeadline, runPreloaderAndIntro } from './preloader.js';
import { initScrollMotion } from './scroll-motion.js';
import { initGallery } from './gallery.js';
import { initFilmstrip } from './filmstrip.js';
import { initRawStudio } from './raw-studio.js';
import { initLightbox } from './lightbox.js';
import { initFavorites } from './favorites.js';
import { initDownloadModal } from './download-modal.js';
import { initDirectorConsole } from './director-console.js';
import { showToast } from './toast.js';

/**
 * Application Bootstrapper
 * Initializes all decoupled modules in deterministic order.
 */
function bootstrap() {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  buildSplitHeadline();
  initFilmGrain();

  const pointer = initCustomCursor();
  const lightbox = initLightbox();
  const downloadModal = initDownloadModal();
  const rawStudio = initRawStudio();

  initGallery({
    pointer,
    onOpenLightbox: lightbox.openLightboxById,
  });

  initFilmstrip({
    onOpenLightbox: lightbox.openLightboxById,
    onExportTop10: () => {
      showToast('PACK TOP 10 SOCIAL IG AVVIATO');
      downloadModal.openModal('top10');
    },
  });

  initFavorites({
    onOpenExportModal: downloadModal.openModal,
  });

  initDirectorConsole({
    openLightboxById: lightbox.openLightboxById,
    closeLightbox: lightbox.closeLightbox,
    applyCrop: lightbox.applyCrop,
  });

  initScrollMotion({
    pointer,
    onAutoSweepTick: rawStudio.updateSliderPosition,
  });

  runPreloaderAndIntro();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}

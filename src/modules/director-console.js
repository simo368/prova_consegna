import { BRAND_CONFIG } from '../config/brand.js';
import { EVENT_CONFIG } from '../config/event.js';
import { getState, setState } from '../state/store.js';
import { ensureAudio, playShutter, playSubImpact } from '../services/audio.js';
import { runPreloaderAndIntro, runScoreboard } from './preloader.js';
import { showToast } from './toast.js';

/**
 * Director's [ REEL MODE ] Console
 * Controls: Stacco "Loro vs Noi" (responsive dynamic cursor targeting),
 * 16s Auto-Showcase choreography, Replay Intro, SFX, 9:16 Safe Zone, Live Brand Editor.
 */
export function initDirectorConsole({ openLightboxById, closeLightbox, applyCrop }) {
  const wrap = document.getElementById('reelControlWrap');
  const panel = document.getElementById('reelExpandedPanel');
  const toggleBtn = document.getElementById('reelToggleBtn');
  const soundStatus = document.getElementById('soundStatus');
  const guideStatus = document.getElementById('guideStatus');
  const guide9x16 = document.getElementById('guide9x16');
  const brandInput = document.getElementById('brandInput');
  const loroVsNoiOverlay = document.getElementById('loroVsNoiOverlay');
  const shutterFlash = document.getElementById('shutterFlash');
  const fakeCursorSvg = document.getElementById('fakeCursorSvg');
  const fakeTargetRow = document.getElementById('fakeTargetRow');
  const showcaseEndFrame = document.getElementById('showcaseEndFrame');
  const heroSection = document.getElementById('heroSection');

  let staccoTimer = null;
  let staccoHighlightTimer = null;
  let showcaseTimers = [];

  function syncBrandName(rawName) {
    const brand = rawName.trim() || BRAND_CONFIG.defaultName;
    setState({ brandName: brand });
    document.querySelectorAll('.brand-text').forEach((el) => {
      el.textContent = brand;
    });
    document.title = BRAND_CONFIG.titleTemplate(brand, EVENT_CONFIG.shortTitle);
  }

  function setPanelOpen(open) {
    panel?.classList.toggle('is-hidden', !open);
    wrap?.classList.toggle('is-panel-open', open);
    toggleBtn?.setAttribute('aria-expanded', String(open));
  }

  toggleBtn?.addEventListener('click', () => {
    const willOpen = panel?.classList.contains('is-hidden');
    setPanelOpen(Boolean(willOpen));
  });

  // Reveal Reel Mode smoothly only when pointer approaches bottom-left corner
  if (wrap && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener(
      'mousemove',
      (e) => {
        const nearCorner = e.clientX < 185 && window.innerHeight - e.clientY < 130;
        const isOpen = wrap.classList.contains('is-panel-open');
        wrap.classList.toggle('is-revealed', nearCorner || isOpen);
      },
      { passive: true }
    );
    document.addEventListener('mouseleave', () => {
      if (!wrap.classList.contains('is-panel-open')) {
        wrap.classList.remove('is-revealed');
      }
    });
  }

  document.getElementById('reelSoundBtn')?.addEventListener('click', () => {
    const next = !getState().soundEnabled;
    setState({ soundEnabled: next });
    if (next) {
      ensureAudio();
      playShutter();
    }
    if (soundStatus) soundStatus.textContent = next ? 'ON' : 'OFF';
  });

  document.getElementById('reelGuideBtn')?.addEventListener('click', () => {
    const next = !getState().guide9x16Active;
    setState({ guide9x16Active: next });
    guide9x16?.classList.toggle('is-hidden', !next);
    if (guideStatus) guideStatus.textContent = next ? 'ON' : 'OFF';
  });

  brandInput?.addEventListener('input', (e) => {
    syncBrandName(e.target.value);
  });

  document.getElementById('reelReplayBtn')?.addEventListener('click', () => {
    setPanelOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    runPreloaderAndIntro();
  });

  // Stacco "LORO VS NOI" with dynamic cursor targeting for all viewport sizes
  function triggerStacco() {
    setPanelOpen(false);
    if (!loroVsNoiOverlay) return;

    loroVsNoiOverlay.classList.remove('is-hidden');
    fakeTargetRow?.classList.remove('is-highlighted');

    if (fakeCursorSvg && fakeTargetRow) {
      fakeCursorSvg.style.transition = 'none';
      fakeCursorSvg.style.left = '25%';
      fakeCursorSvg.style.top = '75%';
      fakeCursorSvg.style.transform = 'translate3d(0px, 0px, 0)';
      void fakeCursorSvg.offsetWidth;

      const cursorRect = fakeCursorSvg.getBoundingClientRect();
      const targetRect = fakeTargetRow.getBoundingClientRect();
      const dx = targetRect.left + Math.min(180, targetRect.width * 0.4) - cursorRect.left;
      const dy = targetRect.top + targetRect.height / 2 - cursorRect.top;

      fakeCursorSvg.style.transition = 'transform 1.25s cubic-bezier(0.42, 0.05, 0.58, 0.95)';
      fakeCursorSvg.style.transform = `translate3d(${Math.round(dx)}px, ${Math.round(dy)}px, 0)`;
    }

    clearTimeout(staccoHighlightTimer);
    staccoHighlightTimer = setTimeout(() => {
      fakeTargetRow?.classList.add('is-highlighted');
    }, 1300);

    clearTimeout(staccoTimer);
    staccoTimer = setTimeout(endStacco, 2900);
  }

  function endStacco() {
    clearTimeout(staccoTimer);
    clearTimeout(staccoHighlightTimer);
    playShutter();
    playSubImpact();

    if (shutterFlash) {
      shutterFlash.classList.remove('shutter-flash-active');
      void shutterFlash.offsetWidth;
      shutterFlash.classList.add('shutter-flash-active');
    }

    setTimeout(() => {
      loroVsNoiOverlay?.classList.add('is-hidden');
      if (fakeCursorSvg) fakeCursorSvg.style.transform = '';
      fakeTargetRow?.classList.remove('is-highlighted');
      window.scrollTo({ top: 0, behavior: 'instant' });

      if (heroSection) {
        heroSection.classList.remove('intro-active');
        void heroSection.offsetWidth;
        heroSection.classList.add('intro-active');
      }
      runScoreboard();
    }, 120);
  }

  document.getElementById('reelStaccoBtn')?.addEventListener('click', triggerStacco);
  document.getElementById('skipStaccoBtn')?.addEventListener('click', endStacco);

  // Hands-Free 16s Auto-Showcase (REC)
  function stopAutoShowcase() {
    setState({ autoShowcaseRunning: false, autoSweepActive: false });
    showcaseTimers.forEach((t) => clearTimeout(t));
    showcaseTimers = [];
    showcaseEndFrame?.classList.add('is-hidden');
  }

  document.getElementById('closeEndFrameBtn')?.addEventListener('click', stopAutoShowcase);

  document.getElementById('reelAutoShowcaseBtn')?.addEventListener('click', () => {
    stopAutoShowcase();
    setState({ autoShowcaseRunning: true });
    setPanelOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    showToast('AUTO-SHOWCASE AVVIATO (ESC PER FERMARE)');

    showcaseTimers.push(setTimeout(() => runPreloaderAndIntro(), 100));
    showcaseTimers.push(setTimeout(() => window.scrollTo({ top: 520, behavior: 'smooth' }), 4200));
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'grid' }), 6600));
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'index' }), 8600));
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'editorial' }), 10600));
    showcaseTimers.push(
      setTimeout(() => {
        document.getElementById('rawCompareSection')?.scrollIntoView({ behavior: 'smooth' });
        setState({ autoSweepActive: true });
      }, 12000)
    );
    showcaseTimers.push(
      setTimeout(() => {
        setState({ autoSweepActive: false });
        openLightboxById(1);
      }, 15200)
    );
    showcaseTimers.push(setTimeout(() => applyCrop('4x5'), 16400));
    showcaseTimers.push(setTimeout(() => applyCrop('9x16'), 17600));
    showcaseTimers.push(
      setTimeout(() => {
        closeLightbox();
        showcaseEndFrame?.classList.remove('is-hidden');
        playSubImpact();
      }, 19000)
    );
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (getState().autoShowcaseRunning) stopAutoShowcase();
      if (getState().lightboxOpen) closeLightbox();
      if (loroVsNoiOverlay && !loroVsNoiOverlay.classList.contains('is-hidden')) {
        endStacco();
      }
    }
  });
}

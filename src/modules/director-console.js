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
  let showcaseRaf = null;

  function triggerShutterFlash() {
    if (!shutterFlash) return;
    shutterFlash.classList.remove('shutter-flash-active');
    void shutterFlash.offsetWidth;
    shutterFlash.classList.add('shutter-flash-active');
  }

  function easeInOutCinema(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function getStickyOffset() {
    const header = document.querySelector('.site-header');
    const controls = document.querySelector('.controls-sticky');
    const headerH = header ? header.getBoundingClientRect().height : 48;
    const controlsH = controls ? controls.getBoundingClientRect().height : 0;
    return Math.round(headerH + controlsH + 8);
  }

  function smoothCameraScroll(targetY, durationMs = 700) {
    if (showcaseRaf) cancelAnimationFrame(showcaseRaf);
    const startY = window.scrollY;
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = Math.max(0, Math.min(maxY, targetY));
    const startTime = performance.now();

    function step(now) {
      if (!getState().autoShowcaseRunning) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      const y = startY + (clampedTarget - startY) * easeInOutCinema(t);
      window.scrollTo({ top: y, behavior: 'instant' });
      if (t < 1) {
        showcaseRaf = requestAnimationFrame(step);
      } else {
        showcaseRaf = null;
      }
    }
    showcaseRaf = requestAnimationFrame(step);
  }

  function frameElement(selector, { durationMs = 720, align = 'top', extraPad = 0 } = {}) {
    const el = document.querySelector(selector);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const stickyOffset = getStickyOffset();
    const availableH = window.innerHeight - stickyOffset;
    let targetY;

    if (align === 'center' && rect.height < availableH) {
      // Perfectly frame shorter sections dead-center in the visible area below sticky bars
      targetY = rect.top + window.scrollY - stickyOffset - (availableH - rect.height) / 2;
    } else {
      targetY = rect.top + window.scrollY - stickyOffset + extraPad;
    }
    smoothCameraScroll(targetY, durationMs);
  }

  function panHorizontalStrip(stripEl, targetLeft, durationMs = 950) {
    if (!stripEl) return;
    const startX = stripEl.scrollLeft;
    const maxX = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
    const goal = Math.max(0, Math.min(maxX, targetLeft));
    const startTime = performance.now();

    function tick(now) {
      if (!getState().autoShowcaseRunning) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      stripEl.scrollLeft = startX + (goal - startX) * easeInOutCinema(t);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setThirdsOverlay(on) {
    setState({ thirdsActive: on });
    document.getElementById('lbThirdsGrid')?.classList.toggle('is-hidden', !on);
    const box = document.getElementById('thirdsBox');
    if (box) box.textContent = on ? '✓' : '□';
  }

  function clickGradePreset(gradeId) {
    const btn = document.querySelector(`.grade-btn[data-grade="${gradeId}"]`);
    if (btn) btn.click();
  }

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

  // Fast, Cinema-Calibrated 12s Auto-Showcase (keeps the signature closing End Frame intact)
  function stopAutoShowcase() {
    setState({ autoShowcaseRunning: false, autoSweepActive: false });
    if (showcaseRaf) {
      cancelAnimationFrame(showcaseRaf);
      showcaseRaf = null;
    }
    showcaseTimers.forEach((t) => clearTimeout(t));
    showcaseTimers = [];
    showcaseEndFrame?.classList.add('is-hidden');
  }

  document.getElementById('closeEndFrameBtn')?.addEventListener('click', stopAutoShowcase);

  document.getElementById('reelAutoShowcaseBtn')?.addEventListener('click', () => {
    stopAutoShowcase();
    setState({ autoShowcaseRunning: true, activeFilter: 'all', activeChapter: 'all', activeView: 'editorial' });
    setPanelOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    showToast('REC · AUTO-SHOWCASE (ESC PER FERMARE)', 1400);

    // 1. Snappy aperture opening straight into Hero & Scoreboard
    showcaseTimers.push(setTimeout(() => runPreloaderAndIntro({ fast: true }), 60));

    // 2. Smooth camera glide precisely framed on Gallery (Editorial Hero Grid)
    showcaseTimers.push(
      setTimeout(() => frameElement('#gallerySection', { durationMs: 750, align: 'top', extraPad: -8 }), 1950)
    );

    // 3. Rapid-fire view switcher cuts (Editorial -> Grid -> Index -> Editorial)
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'grid' }), 3150));
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'index' }), 4050));
    showcaseTimers.push(setTimeout(() => setState({ activeView: 'editorial' }), 4900));

    // 4. Frame Top 10 Filmstrip cleanly & glide horizontally across cards
    showcaseTimers.push(
      setTimeout(() => {
        frameElement('.top10-section', { durationMs: 720, align: 'center' });
      }, 5450)
    );
    showcaseTimers.push(
      setTimeout(() => {
        const strip = document.getElementById('top10Strip');
        if (strip) panHorizontalStrip(strip, Math.min(680, strip.scrollWidth * 0.48), 950);
      }, 5800)
    );

    // 5. Frame RAW VS FINAL studio dead-center with live sweep + grade switching
    showcaseTimers.push(
      setTimeout(() => {
        frameElement('#rawCompareSection', { durationMs: 760, align: 'center' });
        setState({ autoSweepActive: true });
      }, 7000)
    );
    showcaseTimers.push(setTimeout(() => clickGradePreset('grade-noir'), 7950));
    showcaseTimers.push(setTimeout(() => clickGradePreset('grade-punch'), 8600));
    showcaseTimers.push(setTimeout(() => clickGradePreset('grade-cinema'), 9150));

    // 6. Shutter flash into Lightbox Darkroom with AF lock + exact social crop morphs
    showcaseTimers.push(
      setTimeout(() => {
        setState({ autoSweepActive: false });
        triggerShutterFlash();
        openLightboxById(1);
        setThirdsOverlay(true);
        applyCrop('original');
      }, 9500)
    );
    showcaseTimers.push(setTimeout(() => applyCrop('4x5'), 10150));
    showcaseTimers.push(setTimeout(() => applyCrop('1x1'), 10750));
    showcaseTimers.push(setTimeout(() => applyCrop('9x16'), 11300));

    // 7. Signature final drop into "THIS IS HOW WE DELIVER." (kept untouched!)
    showcaseTimers.push(
      setTimeout(() => {
        triggerShutterFlash();
        setTimeout(() => {
          closeLightbox();
          setThirdsOverlay(false);
          applyCrop('original');
          showcaseEndFrame?.classList.remove('is-hidden');
          playSubImpact();
        }, 90);
      }, 12000)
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

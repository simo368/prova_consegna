import { EVENT_CONFIG } from '../config/event.js';
import { getState } from '../state/store.js';

/**
 * Unified 60fps Motion Loop with Damped Smooth Scroll Telemetry:
 * - Viewfinder cursor spring & Index preview tilt
 * - Scroll-velocity marquee with smooth skew damping
 * - Vertical-only Hero depth parallax (zero horizontal overlap)
 * - Header hairline progress bar & sleek sticky scrolled state
 * - Right-edge camera ruler synced to smoothed scroll position
 * - Scroll-triggered cinematic section & filmstrip reveals
 */
export function initScrollMotion({ pointer, onAutoSweepTick }) {
  const customCursor = document.getElementById('customCursor');
  const indexPreview = document.getElementById('indexPreview');
  const marqueeTrack = document.getElementById('marqueeTrack');
  const heroHeadline = document.getElementById('heroHeadline');
  const heroMetaCol = document.querySelector('.hero-meta-col');
  const controlsSticky = document.querySelector('.controls-sticky');
  const headerScrollProgress = document.getElementById('headerScrollProgress');
  const rulerTicks = document.getElementById('rulerTicks');
  const rulerIndicator = document.getElementById('rulerIndicator');
  const rulerLiveCounter = document.getElementById('rulerLiveCounter');
  const rulerPct = document.getElementById('rulerPct');
  const rulerSectionLabel = document.getElementById('rulerSectionLabel');
  const heroFrameBadge = document.getElementById('heroFrameBadge');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build 28 vertical ruler ticks once
  if (rulerTicks && rulerTicks.querySelectorAll('.ruler-tick').length === 0) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 28; i++) {
      const tick = document.createElement('span');
      tick.className = i % 7 === 0 ? 'ruler-tick ruler-tick--major' : 'ruler-tick';
      frag.appendChild(tick);
    }
    rulerTicks.appendChild(frag);
  }

  // Smooth anchor scrolling with sticky offset clearance
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      if (targetId === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 64;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Scroll-triggered section & filmstrip reveals
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.section-reveal').forEach((el) => revealObserver.observe(el));

  const top10Items = document.querySelectorAll('.top10-item');
  if (top10Items.length > 0) {
    const stripObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            top10Items.forEach((item, idx) => {
              item.style.setProperty('--strip-delay', `${idx * 90}ms`);
              item.classList.add('is-revealed');
            });
            stripObserver.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );
    const stripContainer = document.getElementById('top10Strip');
    if (stripContainer) stripObserver.observe(stripContainer);
  }

  // Smoothed state variables
  let smoothY = window.scrollY;
  let marqueePos = 0;
  let lastSmoothY = window.scrollY;
  let scrollVel = 0;
  let smoothSkew = 0;
  let marqueeDir = -1;
  let sweepDir = 1;
  let lastSectionCheckY = -999;

  function applyScrollVisuals(currentY) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, currentY / maxScroll));

    // Header scroll progress hairline
    if (headerScrollProgress) {
      headerScrollProgress.style.transform = `scaleX(${progress})`;
    }

    // Sticky bar sleek state once scrolled past hero top
    if (controlsSticky) {
      controlsSticky.classList.toggle('is-scrolled', currentY > 240);
    }

    // Vertical-only hero parallax (never shifts right into metadata!)
    if (!reducedMotion && heroHeadline) {
      if (currentY < 900) {
        const ratio = Math.min(1, currentY / 600);
        const driftY = currentY * 0.16;
        const scale = 1 - ratio * 0.05;
        const opacity = 1 - ratio * 0.35;
        heroHeadline.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        heroHeadline.style.opacity = opacity.toFixed(3);
      } else {
        heroHeadline.style.transform = '';
        heroHeadline.style.opacity = '';
      }
    }

    if (!reducedMotion && heroMetaCol) {
      if (currentY < 900) {
        const ratio = Math.min(1, currentY / 560);
        const metaDriftY = currentY * 0.09;
        heroMetaCol.style.transform = `translate3d(0, ${metaDriftY.toFixed(2)}px, 0)`;
        heroMetaCol.style.opacity = (1 - ratio * 0.45).toFixed(3);
      } else {
        heroMetaCol.style.transform = '';
        heroMetaCol.style.opacity = '';
      }
    }

    // Right-edge camera ruler readout
    const totalFrames = EVENT_CONFIG.totalFrames;
    const frameNum = Math.min(
      totalFrames,
      Math.max(1, Math.round(1 + progress * (totalFrames - 1)))
    );
    const padded = String(frameNum).padStart(3, '0');

    if (rulerLiveCounter) rulerLiveCounter.textContent = `FR.${padded}`;
    if (heroFrameBadge) heroFrameBadge.textContent = `FR.${padded} // ${totalFrames}`;
    if (rulerPct) rulerPct.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
    if (rulerIndicator && rulerTicks) {
      const travel = Math.max(0, rulerTicks.clientHeight - 20);
      rulerIndicator.style.transform = `translateY(${(progress * travel).toFixed(2)}px)`;
    }

    // Active section label (throttled by delta)
    if (rulerSectionLabel && Math.abs(currentY - lastSectionCheckY) > 12) {
      lastSectionCheckY = currentY;
      if (currentY < 220) {
        rulerSectionLabel.textContent = 'HERO';
      } else {
        document.querySelectorAll('section[data-section]').forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= 120) {
            rulerSectionLabel.textContent = sec.dataset.section;
          }
        });
      }
    }
  }

  function rafLoop() {
    if (!document.hidden) {
      // Smoothly interpolate scrollY for silky parallax, ruler & marquee response
      const targetY = window.scrollY;
      smoothY += (targetY - smoothY) * (reducedMotion ? 1 : 0.1);
      if (Math.abs(targetY - smoothY) < 0.08) smoothY = targetY;

      applyScrollVisuals(smoothY);

      if (pointer.enabled && customCursor) {
        pointer.velX = pointer.mouseX - pointer.prevMouseX;
        pointer.prevMouseX = pointer.mouseX;
        pointer.curX += (pointer.mouseX - pointer.curX) * 0.16;
        pointer.curY += (pointer.mouseY - pointer.curY) * 0.16;
        customCursor.style.transform = `translate3d(${pointer.curX}px, ${pointer.curY}px, 0)`;

        if (indexPreview) {
          pointer.idxCurX += (pointer.mouseX + 18 - pointer.idxCurX) * 0.12;
          pointer.idxCurY += (pointer.mouseY - 10 - pointer.idxCurY) * 0.12;
          const tilt = Math.max(-7, Math.min(7, pointer.velX * 0.35));
          indexPreview.style.transform = `translate3d(${pointer.idxCurX}px, ${pointer.idxCurY}px, 0) rotate(${tilt}deg)`;
        }
      }

      if (marqueeTrack) {
        const deltaY = smoothY - lastSmoothY;
        lastSmoothY = smoothY;
        if (Math.abs(deltaY) > 0.25) {
          marqueeDir = deltaY > 0 ? -1 : 1;
        }
        scrollVel += (Math.min(20, Math.abs(deltaY) * 1.4) - scrollVel) * 0.08;
        const speed = reducedMotion ? 0.25 : 0.48 + scrollVel * 0.14;
        marqueePos += speed * marqueeDir;

        const thirdWidth = marqueeTrack.scrollWidth / 3;
        if (thirdWidth > 0) {
          if (marqueePos <= -thirdWidth) marqueePos += thirdWidth;
          if (marqueePos >= 0) marqueePos -= thirdWidth;
        }
        const targetSkew = Math.max(-2.8, Math.min(2.8, deltaY * 0.2));
        smoothSkew += (targetSkew - smoothSkew) * 0.1;
        marqueeTrack.style.transform = `translate3d(${marqueePos.toFixed(2)}px, 0, 0) skewX(${smoothSkew.toFixed(2)}deg)`;
      }

      const state = getState();
      if (state.autoSweepActive && typeof onAutoSweepTick === 'function') {
        const sweepSpeed = state.autoShowcaseRunning ? 0.58 : 0.28;
        let nextPct = state.comparePercent + sweepDir * sweepSpeed;
        if (nextPct >= 92) {
          nextPct = 92;
          sweepDir = -1;
        } else if (nextPct <= 8) {
          nextPct = 8;
          sweepDir = 1;
        }
        onAutoSweepTick(nextPct);
      }
    }

    requestAnimationFrame(rafLoop);
  }

  applyScrollVisuals(smoothY);
  requestAnimationFrame(rafLoop);

  window.addEventListener('studio:scroll-reset', () => {
    smoothY = 0;
    lastSmoothY = 0;
    scrollVel = 0;
    smoothSkew = 0;
    lastSectionCheckY = -999;
    applyScrollVisuals(0);
  });
}

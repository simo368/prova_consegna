import { EVENT_CONFIG } from '../config/event.js';
import { playShutter, playSubImpact, playTick } from '../services/audio.js';

/**
 * Split-Letter Headline Builder, Fallback-Safe Auto-Fit,
 * Cinematic Aperture Shutter Preloader & Split-Flap Scoreboard
 */
let preloaderInterval = null;
let preloaderTimers = [];
let scoreboardTimers = [];

function clearTimers(list) {
  list.forEach((id) => clearTimeout(id));
  list.length = 0;
}

export function fitHeroHeadline() {
  const heroHeadline = document.getElementById('heroHeadline');
  const col = heroHeadline?.closest('.hero-headline-col');
  if (!heroHeadline || !col) return;

  // Reset inline override to measure CSS container-relative baseline first
  heroHeadline.style.fontSize = '';
  const availableWidth = col.clientWidth;
  const contentWidth = heroHeadline.scrollWidth;

  if (availableWidth > 0 && contentWidth > availableWidth) {
    const computedPx = parseFloat(getComputedStyle(heroHeadline).fontSize);
    const ratio = (availableWidth - 2) / contentWidth;
    heroHeadline.style.fontSize = `${Math.max(28, computedPx * ratio)}px`;
  }
}

export function buildSplitHeadline(text = EVENT_CONFIG.headline) {
  const heroHeadline = document.getElementById('heroHeadline');
  if (!heroHeadline) return;

  heroHeadline.innerHTML = text
    .split('')
    .map(
      (ch, idx) => `
        <span class="split-char-mask">
          <span class="split-char" style="animation-delay:${(idx * 0.075).toFixed(3)}s">${ch}</span>
        </span>
      `
    )
    .join('');

  fitHeroHeadline();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroHeadline).catch(() => {});
  }
  window.addEventListener('resize', fitHeroHeadline, { passive: true });
}

function flipDigit(el, value) {
  if (!el) return;
  el.classList.remove('flap-flip');
  void el.offsetWidth;
  el.textContent = String(value);
  el.classList.add('flap-flip');
  playTick(140);
}

export function runScoreboard(fast = false) {
  clearTimers(scoreboardTimers);
  const homeEl = document.getElementById('scoreHome');
  const awayEl = document.getElementById('scoreAway');
  if (!homeEl || !awayEl) return;

  homeEl.textContent = '0';
  awayEl.textContent = '0';

  EVENT_CONFIG.scoreboardSequence.forEach((step) => {
    const targetEl = step.side === 'home' ? homeEl : awayEl;
    const delay = fast ? Math.round(step.delayMs * 0.42) : step.delayMs;
    scoreboardTimers.push(setTimeout(() => flipDigit(targetEl, step.value), delay));
  });
}

export function runPreloaderAndIntro({ fast = false } = {}) {
  clearInterval(preloaderInterval);
  clearTimers(preloaderTimers);

  const preloader = document.getElementById('preloader');
  const heroSection = document.getElementById('heroSection');
  const header = document.querySelector('header');
  const counterEl = document.getElementById('preloadFrameCounter');
  const barEl = document.getElementById('preloadBar');
  const total = EVENT_CONFIG.totalFrames;

  if (!preloader || !heroSection || !counterEl || !barEl) return;

  // Always start the opening shutter reveal cleanly at the very top of the page
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  window.dispatchEvent(new CustomEvent('studio:scroll-reset'));

  preloader.classList.remove('is-done', 'is-opening');
  heroSection.classList.remove('intro-active');
  if (header) header.classList.remove('intro-active');
  counterEl.textContent = `001 / ${total}`;
  barEl.style.width = '0%';

  let frame = 1;
  const tickMs = fast ? 24 : 42;
  const holdMs = fast ? 90 : 280;
  const heroDelayMs = fast ? 80 : 240;
  const doneMs = fast ? 760 : 1320;

  preloaderInterval = setInterval(() => {
    // Slightly eased increment for a more deliberate calibration feel
    const remaining = total - frame;
    const step = fast
      ? Math.max(12, Math.min(26, Math.ceil(remaining * 0.25)))
      : Math.max(2, Math.min(7, Math.ceil(remaining * 0.08)));
    frame += step;

    if (frame >= total) {
      frame = total;
      clearInterval(preloaderInterval);
      counterEl.textContent = `${total} / ${total}`;
      barEl.style.width = '100%';
      playShutter();
      playSubImpact();

      // Hold briefly at 142/142 before parting shutter blades
      preloaderTimers.push(
        setTimeout(() => {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
          window.dispatchEvent(new CustomEvent('studio:scroll-reset'));
          preloader.classList.add('is-opening');
          if (header) header.classList.add('intro-active');

          // Start hero split-letter rise right as blades open wide
          preloaderTimers.push(
            setTimeout(() => {
              fitHeroHeadline();
              heroSection.classList.add('intro-active');
              runScoreboard(fast);
            }, heroDelayMs)
          );

          preloaderTimers.push(
            setTimeout(() => {
              preloader.classList.add('is-done');
              document.body.style.overflow = '';
            }, doneMs)
          );
        }, holdMs)
      );
    } else {
      counterEl.textContent = `${String(frame).padStart(3, '0')} / ${total}`;
      barEl.style.width = `${Math.round((frame / total) * 100)}%`;
    }
  }, tickMs);
}

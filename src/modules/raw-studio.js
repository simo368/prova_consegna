import { EVENT_CONFIG } from '../config/event.js';
import { makeFallbackSVG } from '../data/photos.js';
import { getState, setState, subscribe } from '../state/store.js';
import { playTick } from '../services/audio.js';

/**
 * RAW VS FINAL Color Grading Studio + Live RGB Histogram
 * Supports pointer drag, keyboard slider control (Arrow/Home/End), grade presets, and auto-sweep.
 */
export function initRawStudio() {
  const container = document.getElementById('compareContainer');
  const rawImg = document.getElementById('compareRawImg');
  const finalImg = document.getElementById('compareFinalImg');
  const finalWrap = document.getElementById('compareFinalWrap');
  const handle = document.getElementById('compareHandle');
  const histoCanvas = document.getElementById('histogramCanvas');
  const histoPct = document.getElementById('histoPct');
  const activeGradeBadge = document.getElementById('compareActiveGradeBadge');
  const autoSweepBtn = document.getElementById('autoSweepBtn');
  const autoSweepState = document.getElementById('autoSweepState');

  if (!container || !rawImg || !finalImg || !finalWrap || !handle) {
    return { updateSliderPosition: () => {} };
  }

  const hCtx = histoCanvas ? histoCanvas.getContext('2d') : null;

  rawImg.src = EVENT_CONFIG.compareImageUrl;
  finalImg.src = EVENT_CONFIG.compareImageUrl;
  const fallback = makeFallbackSVG('RAW VS FINAL');
  rawImg.addEventListener('error', () => (rawImg.src = fallback), { once: true });
  finalImg.addEventListener('error', () => (finalImg.src = fallback), { once: true });

  function drawHistogram(percent, grade) {
    if (!hCtx || !histoCanvas) return;
    const w = histoCanvas.width;
    const h = histoCanvas.height;
    hCtx.clearRect(0, 0, w, h);

    const bias = percent / 100;
    const channels = [
      { color: 'rgba(225, 38, 28, 0.55)', shift: grade === 'grade-floodlight' ? 0.16 : 0 },
      { color: 'rgba(180, 180, 175, 0.45)', shift: grade === 'grade-noir' ? 0 : -0.05 },
      { color: 'rgba(244, 244, 242, 0.5)', shift: -0.08 },
    ];

    channels.forEach((ch) => {
      hCtx.fillStyle = ch.color;
      hCtx.beginPath();
      hCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const nx = x / w;
        const center = 0.25 + bias * 0.45 + ch.shift;
        const val =
          Math.exp(-Math.pow((nx - center) * 3.6, 2)) *
          (0.72 + Math.sin(nx * 14 + bias * 5) * 0.16);
        hCtx.lineTo(x, h - Math.max(2, val * h));
      }
      hCtx.lineTo(w, h);
      hCtx.closePath();
      hCtx.fill();
    });
  }

  function updateSliderPosition(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    setState({ comparePercent: clamped });
    handle.style.left = `${clamped}%`;
    finalWrap.style.clipPath = `inset(0 0 0 ${clamped}%)`;
    container.setAttribute('aria-valuenow', String(Math.round(clamped)));
    if (histoPct) histoPct.textContent = `${Math.round(clamped)}%`;
    drawHistogram(clamped, getState().currentGrade);
  }

  function clientXToPercent(clientX) {
    const rect = container.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  }

  let isDragging = false;
  let demoRaf = null;
  let demoPlayed = false;

  function cancelDemoSweep() {
    if (demoRaf) {
      cancelAnimationFrame(demoRaf);
      demoRaf = null;
    }
  }

  function runIntroDemoSweep() {
    if (demoPlayed || getState().autoSweepActive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    demoPlayed = true;
    const startTime = performance.now();
    const duration = 2600;

    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth sine sweep: 50% -> 28% -> 68% -> 50%
      const wave = Math.sin(t * Math.PI * 2) * -19 * Math.sin(t * Math.PI);
      updateSliderPosition(50 + wave);
      if (t < 1) {
        demoRaf = requestAnimationFrame(tick);
      } else {
        demoRaf = null;
        updateSliderPosition(50);
      }
    }
    demoRaf = requestAnimationFrame(tick);
  }

  const demoObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        demoObserver.disconnect();
        setTimeout(runIntroDemoSweep, 550);
      }
    },
    { threshold: 0.45 }
  );
  demoObserver.observe(container);

  container.addEventListener('pointerdown', (e) => {
    cancelDemoSweep();
    isDragging = true;
    setState({ autoSweepActive: false });
    container.setPointerCapture?.(e.pointerId);
    updateSliderPosition(clientXToPercent(e.clientX));
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    updateSliderPosition(clientXToPercent(e.clientX));
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  // Keyboard slider accessibility
  container.addEventListener('keydown', (e) => {
    const current = getState().comparePercent;
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      cancelDemoSweep();
      setState({ autoSweepActive: false });
      updateSliderPosition(current - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      cancelDemoSweep();
      setState({ autoSweepActive: false });
      updateSliderPosition(current + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      cancelDemoSweep();
      setState({ autoSweepActive: false });
      updateSliderPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      cancelDemoSweep();
      setState({ autoSweepActive: false });
      updateSliderPosition(100);
    }
  });

  // Color grade selector buttons
  document.querySelectorAll('.grade-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const grade = btn.dataset.grade;
      setState({ currentGrade: grade });
      finalImg.className = `compare-layer-img ${grade}`;
      if (activeGradeBadge) activeGradeBadge.textContent = btn.textContent.trim();

      document.querySelectorAll('.grade-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      playTick(240);
      drawHistogram(getState().comparePercent, grade);
    });
  });

  // Auto-Sweep toggle
  if (autoSweepBtn) {
    autoSweepBtn.addEventListener('click', () => {
      cancelDemoSweep();
      const next = !getState().autoSweepActive;
      setState({ autoSweepActive: next });
      playTick(180);
    });
  }

  subscribe('autoSweepActive', (state) => {
    if (autoSweepState) autoSweepState.textContent = state.autoSweepActive ? 'ON' : 'OFF';
    if (autoSweepBtn) {
      autoSweepBtn.classList.toggle('is-active', state.autoSweepActive);
      autoSweepBtn.setAttribute('aria-pressed', String(state.autoSweepActive));
    }
  });

  updateSliderPosition(50);

  return { updateSliderPosition };
}

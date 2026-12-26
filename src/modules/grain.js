/**
 * Live Analog Film Grain Overlay
 * Reuses a single ImageData buffer and pauses when the document tab is hidden.
 */
export function initFilmGrain() {
  const canvas = document.getElementById('grainCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const width = 256;
  const height = 256;
  canvas.width = width;
  canvas.height = height;

  const imageData = ctx.createImageData(width, height);
  const buffer = new Uint32Array(imageData.data.buffer);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderFrame() {
    for (let i = 0; i < buffer.length; i++) {
      const v = (Math.random() * 255) | 0;
      buffer[i] = (255 << 24) | (v << 16) | (v << 8) | v;
    }
    ctx.putImageData(imageData, 0, 0);
  }

  renderFrame();
  if (reducedMotion) return;

  setInterval(() => {
    if (!document.hidden) {
      renderFrame();
    }
  }, 90);
}

/**
 * Custom Studio Viewfinder Cursor & Magnetic UI (Desktop Fine Pointer)
 */
const isDesktopPointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initCustomCursor() {
  const desktop = isDesktopPointer();
  const customCursor = document.getElementById('customCursor');
  const cursorLabel = document.getElementById('cursorLabel');

  const pointer = {
    enabled: desktop,
    mouseX: -100,
    mouseY: -100,
    curX: -100,
    curY: -100,
    prevMouseX: 0,
    velX: 0,
    idxCurX: 0,
    idxCurY: 0,
  };

  if (!desktop || !customCursor || !cursorLabel) {
    return pointer;
  }

  document.body.classList.add('has-custom-cursor');

  window.addEventListener(
    'mousemove',
    (e) => {
      pointer.mouseX = e.clientX;
      pointer.mouseY = e.clientY;

      const overInput = e.target.closest('input, textarea, select');
      if (overInput) {
        customCursor.style.opacity = '0';
        return;
      }

      customCursor.style.opacity = '1';
      const target = e.target.closest('[data-cursor]');
      if (target) {
        customCursor.classList.add('is-labeled');
        cursorLabel.textContent = `[ ${target.dataset.cursor} ]`;
      } else {
        customCursor.classList.remove('is-labeled');
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    customCursor.style.opacity = '0';
  });

  // Bind magnetic hover physics
  document.querySelectorAll('.magnetic-el').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  return pointer;
}

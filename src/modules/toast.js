/**
 * Accessible Toast Notification Controller
 */
let toastTimer = null;

export function showToast(message, durationMs = 2400) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.classList.remove('is-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('is-hidden');
  }, durationMs);
}

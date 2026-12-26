/**
 * Clipboard & URL Selection Utilities
 */
export async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildSelectionShareUrl(selectedIds) {
  const url = new URL(window.location.href);
  if (selectedIds && selectedIds.length > 0) {
    url.searchParams.set('selected', selectedIds.join(','));
  } else {
    url.searchParams.delete('selected');
  }
  return url.toString();
}

export function readSelectedIdsFromUrl(validIdsSet) {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('selected');
  if (!raw) return [];
  return raw
    .split(',')
    .map((n) => Number(n.trim()))
    .filter((n) => Number.isInteger(n) && validIdsSet.has(n));
}

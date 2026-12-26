/**
 * Brand & Delivery Configuration
 * Centralized brand identity separated from event content and UI logic.
 */
export const BRAND_CONFIG = Object.freeze({
  defaultName: 'D.oltre',
  tagline: 'studio & beyond',
  deliveryLabel: 'studio & beyond',
  archiveNotice: 'ARCHIVIO PRIVATO CLIENTE',
  validityLabel: 'LINK VALIDO FINO AL 24.12.2026',
  preloaderSubtitle: 'studio & beyond · CALIBRATING RAW ARCHIVE · 45MP',
  endFrameHeadline: 'THIS IS HOW\nWE DELIVER.',
  titleTemplate: (brand, eventTitle) => `${brand} — studio & beyond // ${eventTitle}`,
});

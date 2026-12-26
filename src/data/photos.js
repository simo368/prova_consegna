/**
 * Matchday Photo Archive Catalog & Fallback Generator
 */
export const PHOTOS = Object.freeze([
  {
    id: 1,
    code: '01 / THE HERO SHOT',
    title: 'THE HERO SHOT',
    frame: 'FR.042',
    min: "78'",
    focal: '85MM // F/1.4 // 1/1600S // ISO 400',
    ts: '22:18:04',
    category: ['all', 'highlights', 'second-half'],
    chapter: '78',
    url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1600&q=85',
    isHero: true,
  },
  {
    id: 2,
    code: '02 / MATCH ACTION',
    title: 'MATCH ACTION',
    frame: 'FR.019',
    min: "34'",
    focal: '70-200MM // F/2.8 // 1/2500S // ISO 800',
    ts: '21:19:42',
    category: ['all', 'highlights', 'first-half'],
    chapter: '34',
    url: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 3,
    code: '03 / CROWD & ATMOSPHERE',
    title: 'CROWD & ATMOSPHERE',
    frame: 'FR.007',
    min: "00'",
    focal: '24MM // F/2.0 // 1/500S // ISO 1600',
    ts: '20:46:11',
    category: ['all', 'highlights', 'first-half'],
    chapter: 'all',
    url: 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 4,
    code: '04 / THE BENCH & EMOTIONS',
    title: 'THE BENCH & EMOTIONS',
    frame: 'FR.068',
    min: "45'",
    focal: '50MM // F/1.2 // 1/1000S // ISO 1250',
    ts: '21:41:09',
    category: ['all', 'second-half', 'details'],
    chapter: '45',
    url: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=1200&q=85',
    isMono: true,
  },
  {
    id: 5,
    code: '05 / MATCH DETAILS',
    title: 'MATCH DETAILS',
    frame: 'FR.081',
    min: "12'",
    focal: '135MM // F/1.8 // 1/3200S // ISO 640',
    ts: '21:14:55',
    category: ['all', 'details', 'first-half'],
    chapter: '12',
    url: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 6,
    code: "06 / 12' OPENING GOAL",
    title: "12' OPENING GOAL",
    frame: 'FR.024',
    min: "12'",
    focal: '400MM // F/2.8 // 1/2500S // ISO 1000',
    ts: '20:58:23',
    category: ['all', 'highlights', 'first-half'],
    chapter: '12',
    url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 7,
    code: '07 / NIGHT FLOODLIGHTS',
    title: 'NIGHT FLOODLIGHTS',
    frame: 'FR.031',
    min: "00'",
    focal: '16-35MM // F/2.8 // 1/250S // ISO 800',
    ts: '20:40:02',
    category: ['all', 'highlights', 'details'],
    chapter: 'all',
    url: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 8,
    code: "08 / 63' CRUCIAL SAVE",
    title: "63' CRUCIAL SAVE",
    frame: 'FR.056',
    min: "63'",
    focal: '35MM // F/1.4 // 1/1600S // ISO 2000',
    ts: '22:02:18',
    category: ['all', 'highlights', 'second-half'],
    chapter: '63',
    url: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 9,
    code: "09 / 78' COMEBACK",
    title: "78' COMEBACK",
    frame: 'FR.094',
    min: "78'",
    focal: '70-200MM // F/2.8 // 1/2000S // ISO 1250',
    ts: '22:22:47',
    category: ['all', 'highlights', 'second-half'],
    chapter: '78',
    url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 10,
    code: '10 / WET PITCH DETAIL',
    title: 'WET PITCH DETAIL',
    frame: 'FR.108',
    min: "90'",
    focal: '85MM // F/1.4 // 1/1600S // ISO 500',
    ts: '22:34:12',
    category: ['all', 'highlights', 'details'],
    chapter: '90',
    url: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 11,
    code: '11 / FULL-TIME SALUTE',
    title: 'FULL-TIME SALUTE',
    frame: 'FR.129',
    min: "90+'",
    focal: '24-70MM // F/2.8 // 1/1000S // ISO 1600',
    ts: '22:41:30',
    category: ['all', 'highlights', 'second-half'],
    chapter: '90',
    url: 'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 12,
    code: '12 / POST-MATCH CURVA',
    title: 'POST-MATCH CURVA',
    frame: 'FR.142',
    min: "90+'",
    focal: '35MM // F/1.8 // 1/500S // ISO 2000',
    ts: '22:46:05',
    category: ['all', 'highlights', 'second-half'],
    chapter: '90',
    url: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&w=1200&q=85',
  },
]);

export function getPhotoById(id) {
  return PHOTOS.find((photo) => photo.id === id) || null;
}

export function makeFallbackSVG(label) {
  const safeLabel = String(label || 'FRAME').replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#0B0B0B"/><line x1="0" y1="400" x2="1200" y2="400" stroke="rgba(255,255,255,0.08)"/><line x1="600" y1="0" x2="600" y2="800" stroke="rgba(255,255,255,0.08)"/><text x="600" y="406" fill="rgba(244,244,242,0.5)" font-family="monospace" font-size="20" text-anchor="middle" letter-spacing="4">${safeLabel}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function attachImageFallback(imgEl, label) {
  if (!imgEl) return;
  imgEl.addEventListener(
    'error',
    () => {
      imgEl.src = makeFallbackSVG(label);
    },
    { once: true }
  );
}

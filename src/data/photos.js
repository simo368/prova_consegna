/**
 * Matchday Photo Archive Catalog & Fallback Generator
 * All 12 frames belong to one cohesive rainy night derby shoot at the same stadium.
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
    url: './src/assets/photos/01-hero.jpg',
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
    url: './src/assets/photos/02-action.jpg',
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
    url: './src/assets/photos/03-crowd.jpg',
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
    url: './src/assets/photos/04-bench.jpg',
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
    url: './src/assets/photos/05-details.jpg',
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
    url: './src/assets/photos/06-goal.jpg',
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
    url: './src/assets/photos/07-floodlights.jpg',
  },
  {
    id: 8,
    code: "08 / 63' CRUCIAL SAVE",
    title: "63' CRUCIAL SAVE",
    frame: 'FR.056',
    min: "63'",
    focal: '200MM // F/2.8 // 1/1600S // ISO 2000',
    ts: '22:02:18',
    category: ['all', 'highlights', 'second-half'],
    chapter: '63',
    url: './src/assets/photos/08-save.jpg',
  },
  {
    id: 9,
    code: "09 / 78' COMEBACK",
    title: "78' COMEBACK",
    frame: 'FR.094',
    min: "78'",
    focal: '85MM // F/2.0 // 1/2000S // ISO 1250',
    ts: '22:22:47',
    category: ['all', 'highlights', 'second-half'],
    chapter: '78',
    url: './src/assets/photos/09-comeback.jpg',
  },
  {
    id: 10,
    code: "10 / 90' LATE TACKLE",
    title: "90' LATE TACKLE",
    frame: 'FR.108',
    min: "90'",
    focal: '70-200MM // F/2.8 // 1/2000S // ISO 1250',
    ts: '22:34:12',
    category: ['all', 'highlights', 'second-half'],
    chapter: '90',
    url: './src/assets/photos/10-duel.jpg',
  },
  {
    id: 11,
    code: "11 / 90+' TOUCHLINE TENSION",
    title: "90+' TOUCHLINE TENSION",
    frame: 'FR.129',
    min: "90+'",
    focal: '35MM // F/1.4 // 1/1000S // ISO 1600',
    ts: '22:41:30',
    category: ['all', 'details', 'second-half'],
    chapter: '90',
    url: './src/assets/photos/11-touchline.jpg',
  },
  {
    id: 12,
    code: '12 / POST-MATCH CURVA',
    title: 'POST-MATCH CURVA',
    frame: 'FR.142',
    min: "90+'",
    focal: '135MM // F/2.0 // 1/640S // ISO 2000',
    ts: '22:46:05',
    category: ['all', 'highlights', 'second-half'],
    chapter: '90',
    url: './src/assets/photos/12-curva.jpg',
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

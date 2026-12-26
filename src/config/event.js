/**
 * Event & Editorial Configuration
 * Matchday metadata, scoreboard choreography, timeline chapters, and color grading presets.
 */
export const EVENT_CONFIG = Object.freeze({
  headline: 'MATCHDAY',
  shortTitle: 'Derby Milano 24.10.2026',
  name: 'DERBY MILANO',
  heroSubtitleLine1: 'THE DERBY // MILANO',
  heroSubtitleLine2: '24.10.2026',
  date: '24.10.2026',
  venue: 'STADIO SAN SIRO — OFFICIAL MATCH ARCHIVE',
  cameraSpec: 'SHOT ON 45MP · RAW ARCHIVE',
  totalFrames: 142,
  marqueeText:
    'DERBY MILANO // 24.10.2026 // 142 RAW FRAMES // SHOT ON 45MP // STADIO SAN SIRO // OFFICIAL ARCHIVE //',
  marqueeStatus: 'LIVE DELIVERY',
  scoreboardSequence: [
    { side: 'home', value: 1, delayMs: 950 },
    { side: 'away', value: 1, delayMs: 1750 },
    { side: 'home', value: 2, delayMs: 2550 },
  ],
  compareImageUrl:
    'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=85',
});

export const TIMELINE_CHAPTERS = Object.freeze([
  { id: 'all', label: "00' KICKOFF", progress: 0, thumbIndex: 0, accent: 'primary', align: 'start' },
  { id: '12', label: "12' GOL 1–0", progress: 17, thumbIndex: 5, accent: 'signal', align: 'center' },
  { id: '34', label: "34' TENSIONE", progress: 34, thumbIndex: 1, accent: 'default', align: 'center' },
  { id: '45', label: "45' INTERVALLO", progress: 50, thumbIndex: 3, accent: 'default', align: 'center' },
  { id: '63', label: "63' PARATA", progress: 67, thumbIndex: 7, accent: 'default', align: 'center' },
  { id: '78', label: "78' RIBALTONE 2–1", progress: 83, thumbIndex: 0, accent: 'signal', align: 'center' },
  { id: '90', label: "90+' FISCHIO FINALE", progress: 100, thumbIndex: 10, accent: 'default', align: 'end' },
]);

export const GALLERY_FILTERS = Object.freeze([
  { id: 'all', label: 'ALL' },
  { id: 'highlights', label: 'HIGHLIGHTS' },
  { id: 'first-half', label: 'FIRST HALF' },
  { id: 'second-half', label: 'SECOND HALF' },
  { id: 'details', label: 'DETAILS' },
]);

export const COLOR_GRADES = Object.freeze([
  { id: 'grade-cinema', label: 'MATCHDAY CINEMA' },
  { id: 'grade-noir', label: 'STADIUM NOIR' },
  { id: 'grade-floodlight', label: 'FLOODLIGHT WARM' },
  { id: 'grade-punch', label: 'CONTRAST PUNCH' },
]);

export const CROP_PRESETS = Object.freeze({
  original: { label: 'ORIG', ratio: null, target: null },
  '1x1': { label: 'POST 1:1', ratio: 1, target: '1080×1080' },
  '4x5': { label: 'IG 4:5', ratio: 4 / 5, target: '1080×1350' },
  '9x16': { label: 'STORY 9:16', ratio: 9 / 16, target: '1080×1920' },
  '16x9': { label: 'WEB 16:9', ratio: 16 / 9, target: '1920×1080' },
});

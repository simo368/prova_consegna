import { matchPhotos, type MatchPhoto, type PhotoCategory } from './photos';

export type { MatchPhoto, PhotoCategory };

/**
 * Configurazione centralizzata della partita: sostituisci metadati qui e gestisci
 * le fotografie + coreografia 3D in `src/data/photos.ts` senza modificare i componenti.
 */
export const match = {
  title: 'ARCHIVIO PARTITA',
  subtitle: 'Una partita. Dodici momenti da rivivere.',
  competition: 'PARTITA / 01',
  date: 'DATA DA INSERIRE',
  venue: 'STADIO · NOTTE',
  homeTeam: 'SQUADRA CASA',
  awayTeam: 'SQUADRA OSPITE',
  score: '— : —',
  photographer: 'D.oltre Studio',
  photos: matchPhotos,
};

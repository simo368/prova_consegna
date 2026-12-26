export type PhotoCategory = 'Momenti chiave' | 'Azione' | 'Atmosfera';

export interface PhotoChoreography {
  /** Sequence order (1 = first photo emerging directly at the impact point). */
  order: number;
  /** Target slot index in the editorial HTML gallery grid. */
  gallerySlot: number;
  /** Starting 3D offset relative to the net impact point (metres; negative Z = behind net). */
  initialOffset: [number, number, number];
  /** Initial depth behind the net plane (metres). */
  initialDepth: number;
  /** Initial 3D Euler rotation [rx, ry, rz] in radians as it detaches from the net. */
  initialRotation: [number, number, number];
  /** Controlled 3D mid-flight lane offset relative to impact (metres, non-intersecting). */
  midOffset: [number, number, number];
  /** Mid-flight 3D Euler rotation [rx, ry, rz] in radians (softened before straightening). */
  midRotation: [number, number, number];
  /** Relative scale multiplier during 3D flight. */
  scale: number;
  /** Normalized scroll delay offset within the emergence window. */
  delay: number;
  /** Target DOM identifier (`data-handoff-photo`) in the HTML gallery. */
  destination: string;
}

export interface MatchPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  minute: string;
  category: PhotoCategory;
  featured?: boolean;
  crop?: string;
  choreography: PhotoChoreography;
}

/**
 * Centralized 12-photograph configuration (easily scalable to 16–20 shots).
 * Every entry maps 1:1 from a unique texture in `public/photos/` through its exact 3D
 * net-emergence lane into its corresponding HTML gallery card (`data-handoff-photo`).
 *
 * Notice the non-intersecting radial distribution:
 * - #1 emerges directly at the ball impact pocket.
 * - #2–#12 peel progressively from surrounding stretched net meshes on staggered Z-lanes.
 */
export const matchPhotos: MatchPhoto[] = [
  {
    id: 'scatto-01',
    src: '/photos/01-duello.jpg',
    alt: 'Un attaccante protegge il pallone durante un duello in campo.',
    title: 'Il duello',
    minute: '18′',
    category: 'Azione',
    featured: true,
    crop: '50% 42%',
    choreography: {
      order: 1,
      gallerySlot: 0,
      initialOffset: [-0.08, 0.04, -0.42],
      initialDepth: 0.42,
      initialRotation: [0.18, -0.34, 0.09],
      midOffset: [-1.45, 0.34, 2.15],
      midRotation: [0.06, -0.14, 0.03],
      scale: 1.08,
      delay: 0.0,
      destination: 'scatto-01',
    },
  },
  {
    id: 'scatto-02',
    src: '/photos/02-parata.jpg',
    alt: 'Il portiere si allunga verso l’incrocio per deviare il tiro.',
    title: 'Un istante prima',
    minute: '54′',
    category: 'Momenti chiave',
    crop: '50% 45%',
    choreography: {
      order: 2,
      gallerySlot: 1,
      initialOffset: [0.24, 0.12, -0.56],
      initialDepth: 0.56,
      initialRotation: [-0.16, 0.4, -0.11],
      midOffset: [0.95, 0.46, 1.98],
      midRotation: [-0.05, 0.16, -0.04],
      scale: 1.0,
      delay: 0.008,
      destination: 'scatto-02',
    },
  },
  {
    id: 'scatto-03',
    src: '/photos/03-esultanza.jpg',
    alt: 'Primo piano di un calciatore che esulta dopo un’azione decisiva.',
    title: 'L’urlo',
    minute: '54′',
    category: 'Momenti chiave',
    crop: '50% 38%',
    choreography: {
      order: 3,
      gallerySlot: 2,
      initialOffset: [-0.46, -0.18, -0.68],
      initialDepth: 0.68,
      initialRotation: [0.24, -0.38, -0.13],
      midOffset: [-1.85, -0.44, 1.78],
      midRotation: [0.08, -0.14, -0.04],
      scale: 0.96,
      delay: 0.015,
      destination: 'scatto-03',
    },
  },
  {
    id: 'scatto-04',
    src: '/photos/04-rete.jpg',
    alt: 'I giocatori corrono verso la porta dopo il gol.',
    title: 'Tutti insieme',
    minute: '55′',
    category: 'Atmosfera',
    crop: '50% 48%',
    choreography: {
      order: 4,
      gallerySlot: 3,
      initialOffset: [0.36, -0.26, -0.78],
      initialDepth: 0.78,
      initialRotation: [-0.2, 0.36, 0.12],
      midOffset: [0.65, -0.48, 1.62],
      midRotation: [-0.07, 0.12, 0.04],
      scale: 1.02,
      delay: 0.022,
      destination: 'scatto-04',
    },
  },
  {
    id: 'scatto-05',
    src: '/photos/05-dischetto.jpg',
    alt: 'Il rigorista sistema il pallone sul dischetto sotto i riflettori.',
    title: 'Sul dischetto',
    minute: '53′',
    category: 'Momenti chiave',
    crop: '50% 50%',
    choreography: {
      order: 5,
      gallerySlot: 4,
      initialOffset: [-0.88, 0.16, -0.88],
      initialDepth: 0.88,
      initialRotation: [0.22, -0.44, 0.14],
      midOffset: [-0.55, 0.78, 1.46],
      midRotation: [0.07, -0.16, 0.04],
      scale: 0.94,
      delay: 0.029,
      destination: 'scatto-05',
    },
  },
  {
    id: 'scatto-06',
    src: '/photos/06-contrasto.jpg',
    alt: 'Scivolata pulita sull’erba bagnata durante un contrasto a centrocampo.',
    title: 'Erba bagnata',
    minute: '31′',
    category: 'Azione',
    crop: '50% 52%',
    choreography: {
      order: 6,
      gallerySlot: 5,
      initialOffset: [-0.32, -0.58, -0.96],
      initialDepth: 0.96,
      initialRotation: [0.28, -0.26, -0.15],
      midOffset: [1.55, 0.08, 1.32],
      midRotation: [0.09, -0.08, -0.05],
      scale: 0.92,
      delay: 0.036,
      destination: 'scatto-06',
    },
  },
  {
    id: 'scatto-07',
    src: '/photos/07-colpo-di-testa.jpg',
    alt: 'Stacco aereo nell’area di rigore su calcio d’angolo notturno.',
    title: 'Sopra tutti',
    minute: '41′',
    category: 'Azione',
    crop: '50% 35%',
    choreography: {
      order: 7,
      gallerySlot: 6,
      initialOffset: [-1.35, -0.08, -1.04],
      initialDepth: 1.04,
      initialRotation: [-0.22, -0.46, 0.11],
      midOffset: [-2.25, 0.14, 1.18],
      midRotation: [-0.07, -0.15, 0.03],
      scale: 0.9,
      delay: 0.043,
      destination: 'scatto-07',
    },
  },
  {
    id: 'scatto-08',
    src: '/photos/08-tiro.jpg',
    alt: 'Conclusione al volo dal limite dell’area sotto i riflettori.',
    title: 'Impatto pieno',
    minute: '67′',
    category: 'Momenti chiave',
    crop: '50% 46%',
    choreography: {
      order: 8,
      gallerySlot: 7,
      initialOffset: [0.18, -0.78, -1.12],
      initialDepth: 1.12,
      initialRotation: [-0.26, 0.34, -0.14],
      midOffset: [-0.25, -0.82, 1.04],
      midRotation: [-0.08, 0.11, -0.04],
      scale: 0.92,
      delay: 0.05,
      destination: 'scatto-08',
    },
  },
  {
    id: 'scatto-09',
    src: '/photos/09-tunnel.jpg',
    alt: 'Ingresso delle squadre dal tunnel verso il terreno illuminato.',
    title: 'Prima del fischio',
    minute: '00′',
    category: 'Atmosfera',
    crop: '50% 50%',
    choreography: {
      order: 9,
      gallerySlot: 8,
      initialOffset: [-1.72, -0.46, -1.2],
      initialDepth: 1.2,
      initialRotation: [0.25, -0.38, 0.16],
      midOffset: [-1.52, -0.96, 0.9],
      midRotation: [0.08, -0.12, 0.05],
      scale: 0.88,
      delay: 0.057,
      destination: 'scatto-09',
    },
  },
  {
    id: 'scatto-10',
    src: '/photos/10-sguardo.jpg',
    alt: 'Ritratto ravvicinato del capitano concentrato prima della ripresa.',
    title: 'Lo sguardo',
    minute: '46′',
    category: 'Atmosfera',
    crop: '50% 30%',
    choreography: {
      order: 10,
      gallerySlot: 9,
      initialOffset: [-0.72, -0.94, -1.28],
      initialDepth: 1.28,
      initialRotation: [-0.18, 0.42, 0.12],
      midOffset: [1.38, -0.88, 0.78],
      midRotation: [-0.06, 0.14, 0.04],
      scale: 0.88,
      delay: 0.064,
      destination: 'scatto-10',
    },
  },
  {
    id: 'scatto-11',
    src: '/photos/11-abbraccio.jpg',
    alt: 'Abbraccio collettivo della squadra a bordo campo dopo la rete.',
    title: 'Sotto la curva',
    minute: '56′',
    category: 'Momenti chiave',
    crop: '50% 42%',
    choreography: {
      order: 11,
      gallerySlot: 10,
      initialOffset: [-2.12, 0.02, -1.36],
      initialDepth: 1.36,
      initialRotation: [0.24, -0.42, -0.12],
      midOffset: [-0.95, 0.96, 0.66],
      midRotation: [0.07, -0.14, -0.04],
      scale: 0.86,
      delay: 0.071,
      destination: 'scatto-11',
    },
  },
  {
    id: 'scatto-12',
    src: '/photos/12-curva.jpg',
    alt: 'La curva notturna illuminata dai riflettori avvolta nella foschia dello stadio.',
    title: 'Notte di stadio',
    minute: '90′',
    category: 'Atmosfera',
    crop: '50% 48%',
    choreography: {
      order: 12,
      gallerySlot: 11,
      initialOffset: [-1.18, -1.12, -1.44],
      initialDepth: 1.44,
      initialRotation: [-0.24, 0.36, -0.16],
      midOffset: [0.72, 0.86, 0.54],
      midRotation: [-0.08, 0.12, -0.05],
      scale: 0.86,
      delay: 0.078,
      destination: 'scatto-12',
    },
  },
];

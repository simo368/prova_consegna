export type Category = "architettura" | "ritratto" | "dettaglio" | "lifestyle";

export type Frame = "feature" | "wide" | "bleed" | "portrait" | "tall" | "square";

export type Photo = {
  id: string;
  index: string;
  filename: string;
  title: string;
  category: Category;
  frame: Frame;
  image: string;
  bytes: number;
  width: number;
  height: number;
  camera: string;
  note: string;
};

export type FilterId = "tutte" | Category;

export const PROJECT = {
  name: "Villa Aurea",
  client: "Elena Conti",
  photographer: "Giulia Ferrante",
  studio: "D.OLTRE",
  wordmark: "D.oltre",
  payoff: "STUDIO & BEYOND",
  service: "Editoriale di architettura e ritratto",
  location: "Tremezzo, Lago di Como",
  shoot: "14.11.2026",
  delivery: "20.12.2026",
  cover: "photo-1613490493576-7fde63acd811",
};

const MB = 1048576;

export const PHOTOS: Photo[] = [
  {
    id: "va-001",
    index: "001",
    filename: "VA-001.jpg",
    title: "Facciata al crepuscolo",
    category: "architettura",
    frame: "feature",
    image: "photo-1613490493576-7fde63acd811",
    bytes: Math.round(18.6 * MB),
    width: 7952,
    height: 5304,
    camera: "Hasselblad X2D",
    note: "Tenere questa come apertura della sequenza. La luce è quella delle 17:40.",
  },
  {
    id: "va-002",
    index: "002",
    filename: "VA-002.jpg",
    title: "Ritratto, luce nord",
    category: "ritratto",
    frame: "portrait",
    image: "photo-1534528741775-53994a69daeb",
    bytes: Math.round(14.2 * MB),
    width: 6704,
    height: 8376,
    camera: "Leica M11",
    note: "",
  },
  {
    id: "va-003",
    index: "003",
    filename: "VA-003.jpg",
    title: "La poltrona",
    category: "dettaglio",
    frame: "tall",
    image: "photo-1586023492125-27b2c045efd7",
    bytes: Math.round(11.4 * MB),
    width: 5304,
    height: 7952,
    camera: "Hasselblad X2D",
    note: "Dettaglio del salone. Utile se serve una copertina verticale.",
  },
  {
    id: "va-004",
    index: "004",
    filename: "VA-004.jpg",
    title: "Salone",
    category: "architettura",
    frame: "wide",
    image: "photo-1600210492486-724fe5c67fb0",
    bytes: Math.round(16.8 * MB),
    width: 7952,
    height: 4970,
    camera: "Hasselblad X2D",
    note: "",
  },
  {
    id: "va-005",
    index: "005",
    filename: "VA-005.jpg",
    title: "Nel giardino",
    category: "lifestyle",
    frame: "portrait",
    image: "photo-1524504388940-b1c1722653e1",
    bytes: Math.round(13.1 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "Movimento naturale, non in posa. Preferita in camera.",
  },
  {
    id: "va-006",
    index: "006",
    filename: "VA-006.jpg",
    title: "Tessuti",
    category: "dettaglio",
    frame: "square",
    image: "photo-1490481651871-ab68de25d43d",
    bytes: Math.round(9.8 * MB),
    width: 6144,
    height: 6144,
    camera: "Hasselblad X2D",
    note: "",
  },
  {
    id: "va-007",
    index: "007",
    filename: "VA-007.jpg",
    title: "Profilo",
    category: "ritratto",
    frame: "portrait",
    image: "photo-1506794778202-cad84cf45f1d",
    bytes: Math.round(12.6 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "",
  },
  {
    id: "va-008",
    index: "008",
    filename: "VA-008.jpg",
    title: "La vasca",
    category: "architettura",
    frame: "bleed",
    image: "photo-1512917774080-9991f1c4c750",
    bytes: Math.round(21.4 * MB),
    width: 8256,
    height: 4128,
    camera: "Hasselblad X2D",
    note: "Orizzontale piena. Funziona da sola, a tutta pagina.",
  },
  {
    id: "va-009",
    index: "009",
    filename: "VA-009.jpg",
    title: "Dettaglio del volto",
    category: "ritratto",
    frame: "square",
    image: "photo-1531746020798-e6953c6e8e04",
    bytes: Math.round(10.2 * MB),
    width: 6144,
    height: 6144,
    camera: "Leica M11",
    note: "",
  },
  {
    id: "va-010",
    index: "010",
    filename: "VA-010.jpg",
    title: "Luce sul volume",
    category: "architettura",
    frame: "feature",
    image: "photo-1600607687939-ce8a6c25118c",
    bytes: Math.round(17.9 * MB),
    width: 7952,
    height: 5304,
    camera: "Hasselblad X2D",
    note: "Interno principale. Bilanciamento lasciato neutro.",
  },
  {
    id: "va-011",
    index: "011",
    filename: "VA-011.jpg",
    title: "Il passaggio",
    category: "lifestyle",
    frame: "portrait",
    image: "photo-1469334031218-e382a71b716b",
    bytes: Math.round(12.2 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "",
  },
  {
    id: "va-012",
    index: "012",
    filename: "VA-012.jpg",
    title: "Superfici",
    category: "dettaglio",
    frame: "square",
    image: "photo-1616486338812-3dadae4b4ace",
    bytes: Math.round(9.4 * MB),
    width: 6144,
    height: 6144,
    camera: "Hasselblad X2D",
    note: "",
  },
  {
    id: "va-013",
    index: "013",
    filename: "VA-013.jpg",
    title: "Alla finestra",
    category: "ritratto",
    frame: "portrait",
    image: "photo-1488426862026-3ee34a7d66df",
    bytes: Math.round(13.7 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "Sguardo fuori campo. Non ritagliare la mano.",
  },
  {
    id: "va-014",
    index: "014",
    filename: "VA-014.jpg",
    title: "Cappotto giallo",
    category: "lifestyle",
    frame: "portrait",
    image: "photo-1515886657613-9f3515b0c78f",
    bytes: Math.round(14.8 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "",
  },
  {
    id: "va-015",
    index: "015",
    filename: "VA-015.jpg",
    title: "Cucina",
    category: "architettura",
    frame: "wide",
    image: "photo-1600566753086-00f18fb6b3ea",
    bytes: Math.round(15.5 * MB),
    width: 7952,
    height: 4970,
    camera: "Hasselblad X2D",
    note: "",
  },
  {
    id: "va-016",
    index: "016",
    filename: "VA-016.jpg",
    title: "Verde interno",
    category: "dettaglio",
    frame: "tall",
    image: "photo-1616046229478-9901c5536a45",
    bytes: Math.round(11.1 * MB),
    width: 5304,
    height: 7952,
    camera: "Hasselblad X2D",
    note: "Un verde solo, non una serie di piante.",
  },
  {
    id: "va-017",
    index: "017",
    filename: "VA-017.jpg",
    title: "Studio bianco",
    category: "architettura",
    frame: "square",
    image: "photo-1554995207-c18c203602cb",
    bytes: Math.round(12.9 * MB),
    width: 6144,
    height: 6144,
    camera: "Hasselblad X2D",
    note: "",
  },
  {
    id: "va-018",
    index: "018",
    filename: "VA-018.jpg",
    title: "Atelier",
    category: "lifestyle",
    frame: "portrait",
    image: "photo-1529626455594-4ff0802cfb7e",
    bytes: Math.round(13.4 * MB),
    width: 5580,
    height: 7440,
    camera: "Leica M11",
    note: "Chiusura possibile della selezione ritratti.",
  },
];

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "tutte", label: "Tutte" },
  { id: "architettura", label: "Architettura" },
  { id: "ritratto", label: "Ritratto" },
  { id: "dettaglio", label: "Dettaglio" },
  { id: "lifestyle", label: "Lifestyle" },
];

export function photosFor(filter: FilterId) {
  if (filter === "tutte") return PHOTOS;
  return PHOTOS.filter((photo) => photo.category === filter);
}

export function sumBytes(list: Photo[]) {
  return list.reduce((total, photo) => total + photo.bytes, 0);
}

export function formatSize(bytes: number) {
  const mb = bytes / MB;
  if (mb >= 10) return `${mb.toFixed(0)} MB`;
  return `${mb.toFixed(1)} MB`;
}

export function photoUrl(photo: Pick<Photo, "image">, width: number) {
  return `https://images.unsplash.com/${photo.image}?auto=format&fit=crop&w=${width}&q=72`;
}

export function coverUrl(width: number) {
  return `https://images.unsplash.com/${PROJECT.cover}?auto=format&fit=crop&crop=entropy&w=${width}&q=72`;
}

# D.oltre — 3D Match Archive Experience

Esperienza web immersiva per la consegna di un archivio fotografico calcistico firmata **D.oltre Studio**, costruita con **Vite, React, TypeScript, Three.js, GSAP ScrollTrigger e Lenis**.

Lo scroll controlla in modo deterministico un'intera sequenza cinematografica 3D di un calcio di rigore: preparazione sul dischetto, passo indietro e rincorsa con personaggio umanoide riggato, calcio sincronizzato al contatto piede-pallone, volo curvo verso l'incrocio dei pali, deformazione elastica della rete tramite vertex shader GLSL ed emersione delle fotografie fino all'handoff diretto nella griglia HTML della galleria.

---

## Avvio rapido

Requisiti: **Node.js 20+**.

```bash
npm install
npm run dev
```

Apri l'indirizzo locale stampato da Vite (predefinito `http://localhost:5173`).

Per build di produzione e verifica:

```bash
npm run build
npm run preview
```

---

## Coreografia 3D & Timeline deterministica

Tutta l'introduzione è contenuta in una sezione pinnata di `500svh` guidata da **un'unica variabile progressiva `p ∈ [0, 1]`** (GSAP ScrollTrigger + Lenis sincronizzati su un unico ticker RAF). Lo scroll avanti e indietro ripercorre la timeline in modo deterministico senza animazioni scollegate.

| Intervallo `p` | Fase | Descrizione |
| --- | --- | --- |
| `0.00 – 0.12` | **Preparazione immobile** | Giocatore completamente fermo sul punto di rincorsa, postura concentrata, ginocchia morbide, busto inclinato e sguardo fisso sul pallone. Interfaccia quasi invisibile. |
| `0.12 – 0.36` | **Rincorsa progressiva** | Accelerazione graduale in 3 passi (`Walk → Run`) sincronizzata alla distanza cumulativa degli appoggi + *ground-clamping* per eliminare il *foot sliding*. |
| `0.36 – 0.44` | **Calcio e contatto** | *Plant-foot locking* analitico sul piede d'appoggio sinistro, caricamento gamba destra, **contatto esatto piede-pallone a `p = 0.415`** e *follow-through* scheletrico. |
| `0.415 – 0.63` | **Volo e inseguimento** | Traiettoria balistica cubica (Bézier C²) con spin coerente alla velocità lineare; camera monotona agganciata al pallone mentre la porta cresce nel frame. |
| `0.63 – 0.84` | **Impatto & Rete elastica** | Rete procedurale ad alta densità (`120×68`) con shader GLSL a **fronte d'onda causale radiale**, rigonfiamento profondo (`1.08 m`), tensione delle maglie e oscillazione smorzata con ritorno a riposo. |
| `0.76 – 0.97` | **Emersione 12 foto** | 12 fotografie realmente distinte emergono in sequenza sfalsata dalla zona deformata della rete su corsie 3D non intersecanti, perdono gradualmente la rotazione e si allineano ai rettangoli DOM. |
| `0.97 – 1.00` | **Handoff & Sospensione** | Crossfade pixel-preciso nella galleria HTML e sospensione automatica del renderer WebGL (zero carico GPU durante la navigazione della galleria). |

---

## Provenienza, Licenze & Stato degli Asset 3D

| Asset | Percorso | Provenienza & Licenza | Note |
| --- | --- | --- | --- |
| **Modello umanoide riggato** | `public/intro/player.glb` | `Soldier.glb` dal repository ufficiale [mrdoob/three.js (r170)](https://github.com/mrdoob/three.js/blob/r170/examples/models/gltf/Soldier.glb) — personaggio Adobe Mixamo *Vanguard* (49 ossa, scheletro Mixamo standard, PBR, clip `Idle`, `Walk`, `Run`, `TPose`). Distribuito sotto licenza MIT del repo Three.js / termini royalty-free Adobe Mixamo. | **Nota trasparenza:** il modello incluso è un umanoide riggato realistico PBR (non indossa una divisa calcistica da club e non include una clip motion-capture di calcio dedicata). La fase di tiro è realizzata tramite deformazione scheletrica procedurale diretta sulle ossa del rig (`Hips`, `Spine`, `UpLeg`, `Leg`, `Foot`, `Arm`) in `PlayerRig.ts`. Per passare a un calciatore in divisa con clip Mixamo dedicata, vedi la sezione **Modalità di produzione**. |
| **Pallone 3D** | Procedurale (`Ball.ts`) / opzionale GLB | Generato proceduralmente (32 pannelli stile icosaedro troncato, normal/bump e roughness PBR). | Sostituibile con qualsiasi `.glb` tramite `introConfig.ball.src`. |
| **Rete e Stadio** | Procedurali (`GoalNet.ts`, `Stadium.ts`) | Dimensioni regolamentari FIFA (porta `7.32 × 2.44 m`, dischetto a `11 m`, aree e lunetta, tribune, riflettori e folla). | Colori e texture prato configurabili da `src/data/intro.ts`. |
| **Fotografie demo** | `public/photos/*.jpg` | 12 fotografie calcistiche notturne distinte (`01-duello.jpg` … `12-curva.jpg`), configurate centralmente in `src/data/photos.ts` (scalabile a 16–20 scatti). | Sostituire con gli scatti ufficiali prima della consegna al cliente. |

---

## Struttura Asset & Modalità di Produzione

```text
public/
├── intro/
│   ├── player.glb          # Modello umanoide riggato (scheletro Mixamo-compatibile)
│   └── animations/         # Clip GLB opzionali (es. Mixamo "Soccer Penalty Kick")
├── textures/               # Texture opzionali (es. erba prato tileable)
└── photos/                 # Fotografie HD della partita
```

### Come personalizzare senza modificare il codice della scena

1. **Modello del giocatore, animazioni, pallone, stadio e colori squadra** → modifica `src/data/intro.ts`:
   - `player.src`: percorso del modello `.glb` riggato.
   - `player.extraAnimationSources`: array di `.glb` contenenti clip extra per lo stesso scheletro (es. `['/intro/animations/penalty-kick.glb']`). Se viene trovata una clip `Kick`, `PlayerRig` la utilizza automaticamente sincronizzando `kickClipContactTime` con `PHASE.contact`.
   - `player.materialTint` / `player.hideMeshes`: personalizzazione rapida materiali o mesh.
   - `ball.src` / `ball.panelColor` / `ball.patchColor`: pallone GLB o colori procedurali.
   - `stadium.pitchTexture` / `stadium.homeColor` / `stadium.awayColor`: texture erba e colori squadra su tribune e bordocampo.
   - `shot.target`, `shot.curl`, `shot.apex`: punto d'impatto in rete e curvatura del tiro.
2. **Dati della partita e fotografie** → modifica `src/data/match.ts`:
   - Aggiorna titolo, competizione, data, stadio, squadre, punteggio e array `photos`.
   - Le foto definite in `src/data/match.ts` alimentano automaticamente sia l'emersione 3D dalla rete sia la galleria HTML, il lightbox, il ritaglio 9:16 e il download ZIP.

---

## Architettura del codice

```text
src/
├── App.tsx
├── styles.css
├── data/
│   ├── intro.ts                 # Configurazione asset 3D, clip, colori, traiettoria
│   └── match.ts                 # Metadati partita e fotografie
└── components/
    ├── intro/
    │   ├── IntroExperience.tsx  # Pin 500svh, GSAP ScrollTrigger + Lenis, UI minimale
    │   ├── MatchScene.ts        # Orchestratore WebGL, camera spline, render dirty-flag
    │   ├── PlayerRig.ts         # Caricamento GLB, analisi stride, posa & calcio scheletrico
    │   ├── GoalNet.ts           # Geometria rete procedurale + vertex/fragment shader GLSL
    │   ├── Ball.ts              # Pallone 3D PBR procedurale o GLB
    │   ├── Stadium.ts           # Campo FIFA, tribune, riflettori, folla, luci PBR
    │   ├── PhotoHandoff.ts      # Emersione 3D dietro la rete → allineamento griglia DOM
    │   └── timeline.ts          # Costanti di fase, easing, Catmull-Rom Track, Bézier
    └── gallery/
        ├── Gallery.tsx          # Galleria editoriale, filtri, preferiti, ZIP, export 9:16
        └── Lightbox.tsx         # Lightbox fullscreen accessibile (tastiera + swipe)
```

---

## Performance & Accessibilità

- Pixel ratio WebGL limitato a `2` su desktop e `1.5` su mobile.
- Un solo loop di rendering gestito da `gsap.ticker` con **dirty-flag**: quando lo scroll è fermo, la GPU non renderizza frame inutili.
- Pausa automatica fuori viewport (`IntersectionObserver`) e a tab nascosta (`visibilitychange`).
- Lazy-loading delle texture fotografiche e cleanup completo (`dispose()`) di geometrie, materiali, texture, mixer e contesto WebGL allo smontaggio.
- Supporto `prefers-reduced-motion`: disattiva il pin di 500svh e rende la galleria immediatamente accessibile.

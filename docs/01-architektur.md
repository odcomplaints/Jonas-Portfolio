# 01 – Architektur

## Tech-Stack

| Bereich | Paket | Version | Wofür |
|---|---|---|---|
| Framework | react / react-dom | 19.2 | UI |
| Build | vite + @vitejs/plugin-react | 7.3 / 5.1 | Dev-Server, Build |
| 3D | three, @react-three/fiber, @react-three/drei | 0.182 / 9.5 / 10.7 | Modelle, Hyperspeed, Infinite Menu |
| Post-FX | postprocessing | 6.38 | Hyperspeed-Effekte |
| Animation | gsap, motion | 3.14 / 12.34 | Menü, Karten, Übergänge |
| WebGL | ogl | 1.0 | Shader-Komponenten |
| Daten | d3 | 7.9 | Germany-Algo (Project9) |
| Physik | matter-js | 0.20 | Physik-Spielereien |
| Gesten | @use-gesture/react | 10.3 | Dome-Galerie |
| Mathe | gl-matrix, maath | – | Infinite Menu |
| Debug | leva, r3f-perf | – | Debug-Panels (BMW-Modell) |
| Lint | eslint 9 | – | `npm run lint` |

## Befehle

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # Produktions-Build nach dist/
npm run preview
npm run lint
```

## Ordnerstruktur

```
BosshaftesPortfolio/
├─ docs/                      ← diese Dokumentation
├─ index.html
├─ vite.config.js
├─ package.json
└─ src/
   ├─ main.jsx                Einstieg
   ├─ App.jsx                 Layout, Overlays, Menü, Morph-Logik
   ├─ App.css / index.css     Globale Styles + CSS-Variablen
   ├─ content/
   │  └─ projects.js          ★ ALLE Projektdaten
   ├─ assets/
   │  ├─ 3D/                  GLB-Modelle
   │  ├─ fonts/               fonts.css + OptimusPrinceps.woff2
   │  ├─ glitch.css           Glitch-Effekt Landing
   │  └─ coming-soon.svg …
   └─ components/
      ├─ Admin, CardSwap, ClickSpark, Contact, DebugColors,
      │  FlowingMenu, Footer, Hyperspeed, InfinitMenu, Legal,
      │  LightRays, MagicBento, Model3D, OrbitImages,
      │  PhotoVideo, ProjectDetail, ProjectGrid, StaggeredMenu,
      │  Stepper, Typewriter
      ├─ photography/         Fotos, Profilbild
      ├─ FluidGlass/          leer
      └─ TextPressure/        leer
```

## Aufbau von `App.jsx`

```
<StaggeredMenu/>                      fixe Sidebar rechts
<main.scroll-container>
  #home          Landing: Hyperspeed + Begrüßung + Warp + Home-Footer
  #overview      FlowingMenu: Design & Code / Foto & Video / Über Mich
  #contact-page  Contact (Formular + Orbit) + Footer
</main>
Impressum / Datenschutz / AdminPanel   Modale (nur bei Klick)
ProjectDetail                          Projektseite (Overlay)
Design-Overlay                         Toggle spin|grid → InfiniteMenu | ProjectGrid
Foto-&-Video-Overlay                   PhotoVideo (DomeGallery)
Über-mich-Overlay                      MagicBento (auto-skaliert, ohne Scrollbar)
```

### Wichtige States in `App.jsx`

| State | Bedeutung |
|---|---|
| `showDesigns`, `showPhotoVideo`, `showAbout` | welches Overlay offen ist |
| `showImpressum`, `showDatenschutz`, `showAdmin` | Modale |
| `selectedProject` | geöffnetes Projekt (ProjectDetail) |
| `viewMode` | `'spin'` oder `'grid'` |
| `menuLeaving` | blendet Zurück-Button/Toggle beim Öffnen eines Projekts aus |
| `hyperspeedOptions` | Preset der Landing-Animation (`hyperspeedPresets.one`) |
| `currentFontIndex`, `currentGreetingIndex`, `isGlitching` | Begrüßungs-Wechsel alle 3 s |
| `isWarping` | Maus gedrückt = Warp-Effekt |

## Datenfluss Projekte

```
projects.js ──► App.jsx  designItems (+ „Demnächst"-Platzhalter bis 42)  ──► InfiniteMenu (Spin)
            ├─► App.jsx  designItemsRaw (nur echte Projekte)             ──► ProjectGrid (Grid)
            ├─► ProjectDetail.jsx (Detailseite + „Weitere Projekte")
            ├─► Contact.jsx       (Thumbnails im Herz-Orbit)
            └─► AdminPanel.jsx    (Editor / Datei-Generator)
```

## Morph-Animation Thumbnail ↔ Projektseite

Ablauf in `App.jsx` (`openProject`, `closeProject`, `flyThumbnail`, `flyText`):

1. Klick auf Scheibe im Spin-Menü → Position der Scheibe (`discRect`) wird gelesen.
2. `ProjectDetail` wird gerendert, das Hero-Bild (`.project-hero-media`) liegt **links neben dem Titel**.
3. Ein fixes `div` mit dem Thumbnail fliegt (800 ms, `cubic-bezier(.65,0,.25,1)`) von der Scheibe (rund, gestreckt) ins Hero (eckig, contain).
4. Titel und Lead werden per FLIP aus dem Menütext-Ort eingeflogen.
5. Der Rest der Seite blendet über das `data-morph`-Attribut an `<html>` ein (`open` → `open-late`).
6. Zurück: umgekehrt. **Im Grid-Modus** gibt es kein Zurückfliegen, nur Fade (`menuCtl` ist dort `null`).

## Theme

`document.documentElement` erhält dauerhaft `data-theme="light"`. Der Dark-Mode-Toggle wurde entfernt; dunkle Variablen in `App.css` sind Altlast.

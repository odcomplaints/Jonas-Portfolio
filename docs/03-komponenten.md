# 03 – Komponenten

Pfad-Basis: `src/components/`. Status: ✅ aktiv · ⚠️ ungenutzt · 🗑 leer.

## Layout & Navigation

| Komponente | Datei | Zweck | Verwendet in | Status |
|---|---|---|---|---|
| StaggeredMenu | `StaggeredMenu/StaggeredMenu.jsx/.css` | Fixe Sidebar rechts mit gestaffelten Farbflächen (React Bits) | App | ✅ |
| FlowingMenu | `FlowingMenu/FlowingMenu.jsx/.css` | Übersicht mit Hover-Marquee, 3 Einträge | App (#overview) | ✅ |
| Footer | `Footer/Footer.jsx/.css` | Wortmarke „FOOTER" + Linkreihe | App (#contact-page) | ✅ |
| Contact | `Contact/Contact.jsx/.css` | Formular (mailto) + Orbit | App (#contact-page) | ✅ |
| OrbitImages | `OrbitImages/OrbitImages.jsx/.css` | Bilder auf Pfad, Shapes `ellipse` / `heart`, rAF + ResizeObserver | Contact | ✅ |
| Typewriter | `Typewriter/Typewriter.jsx` | Tipp-Effekt | App | ✅ |

## Hintergrund & Effekte

| Komponente | Datei | Zweck | Status |
|---|---|---|---|
| Hyperspeed | `Hyperspeed/Hyperspeed.jsx/.css` (1348 Z.) | Three.js-Autobahn, 6 Presets (`one`–`six`), Verzerrungen turbulent/mountain/xy/LongRace/deep | ✅ Preset `one` |
| DebugColors | `DebugColors/DebugColors.jsx/.css` | Live-Farbpanel für Hyperspeed | ✅ (Entwickler-Tool, auf Landing sichtbar) |
| LightRays | `LightRays/LightRays.jsx/.css` | OGL-Lichtstrahlen | ⚠️ nur CSS-Verweis in App.css |
| ClickSpark | `ClickSpark/ClickSpark.jsx/.css` | Funken bei Klick | ⚠️ ungenutzt |
| Stepper | `Stepper/Stepper.jsx/.css` | Mehrschritt-Wizard | ⚠️ ungenutzt (nur CSS-Verweis) |

## Projektbereich

| Komponente | Datei | Zweck | Status |
|---|---|---|---|
| InfiniteMenu | `InfinitMenu/src/InfiniteMenu.jsx/.css` (1257 Z.) | WebGL-3D-Kugel mit Scheiben; Props `items`, `leaving`, `controlRef`, `onOpen`; `controlRef` liefert `getDiscRect()`, `setDiscHidden()` | ✅ |
| ProjectGrid | `ProjectGrid/ProjectGrid.jsx/.css` | Grid-Ansicht + Toggle-Styling `.view-toggle` | ✅ |
| ProjectDetail | `ProjectDetail/ProjectDetail.jsx/.css` (459 Z.) | Projektseite, alle Abschnitte (siehe 02) | ✅ |
| CardSwap | `CardSwap/CardSwap.jsx/.css` | Animierter Kartenstapel für Features | ✅ in ProjectDetail |
| Project9 | `InfinitMenu/projects/4/Project9.jsx/.css` | Interaktive Germany-Algo-Visualisierung (Three.js + d3, `germanyPath.js`, `pin.glb`) | ⚠️ importiert, aber im Eintrag nicht als `component` gesetzt |
| Project7 | `InfinitMenu/projects/7/Project7.jsx` | Three.js-Pluto-Viewer (`pluto(1).glb`) | ⚠️ importiert, nicht gesetzt |

## Foto, Video, Über mich

| Komponente | Datei | Zweck | Status |
|---|---|---|---|
| PhotoVideo | `PhotoVideo/PhotoVideo.jsx/.css` | Wrapper, lädt Fotos per glob | ✅ |
| DomeGallery | `PhotoVideo/DomeGallery.jsx/.css` (669 Z.) | Drehbare Kuppel, Drag-Gesten | ✅ |
| MagicBento | `MagicBento/MagicBento.jsx/.css`, `MagicBentoExtra.css` (608 Z.) | Bento-Karten mit Effekten, Werdegang, Tech-Stack, Hobbys | ✅ |
| Model3DViewer | `MagicBento/Model3DViewer.jsx` | GLB-Viewer (4 Modelle) | ✅ in MagicBento |
| PixelTransition | `MagicBento/PixelTransition.jsx/.css` | Pixel-Übergang zwischen zwei Inhalten | ✅ in MagicBento |

## Rechtliches & Admin

| Komponente | Datei | Zweck | Status |
|---|---|---|---|
| Impressum | `Legal/Impressum.jsx` | Modal | ✅ |
| Datenschutz | `Legal/Datenschutz.jsx` | Modal | ✅ |
| Legal.css | `Legal/Legal.css` | Styles beider Modale | ✅ |
| `AdminPanel.jsx/.css` | Projekt-Editor (Title, Description, Tags, Details, Link; Add/Remove; Generate Code als JSON) |

## Ungenutzt / Altlast

| Pfad | Beschreibung |
|---|---|
| `Model3D/BMWModel.jsx`, `BMWDebugPanel.jsx`, `*.css` | BMW-M4-Szene (Seite 3 früher), auf Wunsch entfernt; wird nirgends importiert |
| `FluidGlass/`, `TextPressure/` | leere Ordner |
| `FlowingMenu/BosshaftesPortfolio.code-workspace` | verirrte Workspace-Datei |
| `InfinitMenu/` (`index.html`, `package.json`, `vite.config.js`, `node_modules/`, `src/App.jsx`, `src/main.jsx`, `public/`) | Reste des Standalone-Demo-Projekts; nur `src/InfiniteMenu.jsx/.css` wird genutzt |
| `App.css_debug_patch` (in `src/`) | Backup-Patch |
| `assets/react.svg`, `assets/PULL.svg` | ungenutzt |

## Eigene Anpassungen an Bibliotheks-Komponenten
- **Hyperspeed:** Preset `one` in Sidebar-Farben (lila links, blau rechts).
- **OrbitImages:** React-Portierung aus Svelte-Original, zusätzlich Prop `shape` + Herzpfad.
- **ProjectDetail:** Zwei-Spalten-Hero, Video, CardSwap, Akkordeons.
- **PhotoVideo:** nur Dome (Video wanderte zum Opioid-Projekt).

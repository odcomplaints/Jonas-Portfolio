# 05 – Design-System

## Grundprinzipien
- **Permanent heller Modus** (`data-theme="light"`), Entscheidung liegt beim Betreiber.
- Weiß als Fläche, Schwarz als Text/Linien, **Lila + Blau** als Akzente (aus Sidebar-Palette und Landing-Animation).
- Große Typografie, Vollbild-Overlays, 3D/WebGL als Gestaltungsmittel, Motion über `cubic-bezier(.65,0,.25,1)` (800 ms) für Morphs.

## Farben (globale CSS-Variablen, `src/App.css`)

### Hell (aktiv)
| Variable | Wert | Rolle |
|---|---|---|
| `--primary-bg` / `--bg-color` / `--section-bg` | `#ffffff` | Hintergrund |
| `--primary-bg-darker` | `#f5f5f5` | zweite Fläche |
| `--text-main` | `#000000` | Haupttext |
| `--text-sub` | `#333333` | Sekundärtext |
| `--text-dim` | `#555555` | gedimmt |
| `--border-color` | `#cccccc` | Rahmen |
| `--mouse-border` / `--mouse-bg` | `#555555` / `rgba(0,0,0,.05)` | Scroll-Maus-Icon |
| `--header-bg` | `rgba(255,255,255,.8)` | Header |
| `--btn-border` / `--btn-color` | `#999999` / `#555555` | Buttons |
| `--btn-hover-*` | `--bmw-blue` | Hover |
| `--hyperspeed-filter` | `invert(1) hue-rotate(180deg) brightness(.9)` | Filter für helle Landing |

### Akzent
| Variable | Wert |
|---|---|
| `--purple-primary` | `rgba(132,0,255,1)` (`#8400ff`) |
| `--purple-glow` / `--purple-border` | `rgba(132,0,255,.2)` / `.8` |
| `--bmw-blue` | `#0066B1` |
| `--bmw-lightblue` | `#6F91C9` |
| `--bmw-red` | `#CC1E2C` |

### Dunkel (nur Altlast, wird nicht aktiviert)
`--primary-bg: #000000`, `--text-main: #ffffff`, `--text-sub: #eeeeee`, `--text-dim: #aaaaaa`, `--border-color: #392e4e`.

## Palette Landing-Animation (Hyperspeed Preset `one`)
| Element | Farben |
|---|---|
| Autos links | `#B497CF`, `#8E6BBF`, `#B497CF` (Lila) |
| Autos rechts | `#0066B1`, `#6F91C9`, `#0066B1` (Blau) |
| Lichtstäbe | `#0066B1` |
| Straße / Insel / Hintergrund | `#080808` / `#0a0a0a` / `#000000` |
| Verzerrung | `turbulentDistortion`, 20 Seitenstäbe |

## Palette Sidebar (StaggeredMenu)
`#B497CF` und `#5227FF` (Farbebenen), Akzent `#8400ff`, Menü-Button `#000000`.

## Typografie
| Verwendung | Font | Quelle |
|---|---|---|
| Body (global) | `system-ui, Avenir, Helvetica, Arial, sans-serif` | `index.css` |
| UI-/App-Text | `-apple-system, "SF Pro Display", "Segoe UI", Roboto, Inter, sans-serif` | `App.css` |
| Landing-Begrüßung (wechselt nach jedem Durchlauf) | TechText-Presets Vector, Lens, Mono und Serif | `components/TechText/TechText.jsx` |
| Monospace-Details | `monospace`, `Courier New` | `App.css` |
| OD-Complaints-Brand | Optimus Princeps (lokal: `assets/fonts/OptimusPrinceps.woff2`, in Versalien) + Geist/Inter für UI | Projekt-Eintrag 2 |

Begrüßungen (6 Sprachen): Hallo, 你好, Hello, Ciao, こんにちは, 안녕하세요.

## Effekte & Animationen
| Effekt | Wo | Datei |
|---|---|---|
| TechText mit wechselnden Presets und einer gemeinsamen Auswahl über beide Zeilen | Landing-Begrüßung und Vorstellung | `components/TechText/TechText.jsx` |
| Typewriter | Landing-Beschreibung, Warp-Text | `Typewriter.jsx` |
| Warp (Maus halten) | Landing | `App.jsx` + Hyperspeed |
| Staggered Panels | Sidebar | StaggeredMenu |
| Marquee on hover | Übersicht | FlowingMenu |
| Morph Thumbnail ↔ Detail | Projekte | `App.jsx` (siehe 01) |
| Karten-Stapel | Features | CardSwap |
| Spotlight, Tilt, Sparkles | Über mich | MagicBento |
| Pixel-Übergang | Über mich | PixelTransition |
| Dome-Rotation | Foto & Video | DomeGallery |
| Orbit (Herz) | Kontakt | OrbitImages |

## Layout-Regeln
- Hauptseite: Scroll-Snap zwischen den Bildschirm-Etappen, auch auf mobilen Geräten. Bis 1024 px Breite oder bei geringer Höhe können längere Abschnitte über die Bildschirmhöhe hinauswachsen; Kontakt und Footer fließen untereinander.
- Über mich: Desktop-Komposition wird eingepasst; bis 1024 px Breite oder 700 px Höhe ist das Overlay scrollbar und die Karten bleiben lesbar.
- ProjectDetail: Grid 5fr / 6fr (Bild links, Titel rechts), unter 900 px einspaltig.
- Hero-Bild: quadratisch (`is-square`) bei Bildern, 16:9 bei Komponenten.
- Toggle `spin | grid`: runder Button oben mittig im Design-Overlay.

## Projekt-Brands

### OD Complaints (Tattoo-Studio)
Tagline im Eintrag; Haltung „Consumed by desire. Unmoved by reality."

| Name | Hex | Rolle |
|---|---|---|
| Void | `#0A0A0A` | Hintergrund |
| Regret Red | `#FF3939` | Akzent, Headlines |
| Evil Eye | `#FF6F37` | WebGL-Auge |
| Bone | `#F5F5F5` | Hover, Kontrast |
| Ash | `#A3A3A3` | Fließtext |
| Soot | `#171717` | Flächen |

Prinzipien: Ein Akzent · Rotes 96-px-Raster · Roh statt glatt (eckig, keine Schatten) · Mobile first. Fonts: Optimus Princeps (Brand, Versalien), Geist (UI).

### Dentist Website
| Name | Hex | Rolle |
|---|---|---|
| Akzent | `#ef4444` | Buttons, Highlights |
| Soft | `#f87171` | Hover |
| Tint | `#fee2e2` | Flächen |
| Deep | `#7f1d1d` | Überschriften |

Fonts: Poppins (Überschriften), Inter (Text). Prinzipien: Vertrauen zuerst · Barrierearm · Mobile first.

## Erweiterung
Neues Brand-Objekt in einem Projekt: Feld `design` mit `tagline`, `intro`, `colors[{name,hex,role?}]`, `fonts[{name,role}]`, `principles[{title,text}]` (siehe [07](./07-admin-anleitung.md)).
